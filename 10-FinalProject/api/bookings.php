<?php

require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    try {
        $sql = '
            SELECT
                b.id,
                b.apartment_id,
                a.code AS apartment_code,
                a.slug AS apartment_slug,
                a.title AS apartment_title,
                a.location AS apartment_location,
                b.guest_name,
                b.guest_email,
                b.check_in,
                b.check_out,
                b.guests,
                b.nights,
                b.total_price,
                b.status,
                b.created_at
            FROM bookings b
            INNER JOIN apartments a ON a.id = b.apartment_id
            ORDER BY b.created_at DESC, b.id DESC
        ';

        $stmt = $pdo->query($sql);
        $rows = $stmt->fetchAll();

        $bookings = array_map(function (array $row): array {
            return [
                'id' => (int) $row['id'],
                'apartmentId' => (int) $row['apartment_id'],
                'apartmentCode' => $row['apartment_code'],
                'apartmentSlug' => $row['apartment_slug'],
                'apartmentTitle' => $row['apartment_title'],
                'apartmentLocation' => $row['apartment_location'],
                'guestName' => $row['guest_name'],
                'guestEmail' => $row['guest_email'],
                'checkIn' => $row['check_in'],
                'checkOut' => $row['check_out'],
                'guests' => (int) $row['guests'],
                'nights' => (int) $row['nights'],
                'totalPrice' => (float) $row['total_price'],
                'status' => $row['status'],
                'createdAt' => $row['created_at'],
            ];
        }, $rows);

        echo json_encode($bookings);
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Nepodarilo sa načítať rezervácie.']);
    }
    exit;
}

if ($method === 'POST') {
    $rawInput = file_get_contents('php://input');
    $data = json_decode($rawInput, true);

    if (!is_array($data)) {
        http_response_code(400);
        echo json_encode(['error' => 'Neplatný JSON formát požiadavky.']);
        exit;
    }

    $apartmentId = filter_var($data['apartmentId'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    $guestName = trim((string) ($data['guestName'] ?? ''));
    $guestEmail = trim((string) ($data['guestEmail'] ?? ''));
    $checkInRaw = trim((string) ($data['checkIn'] ?? ''));
    $checkOutRaw = trim((string) ($data['checkOut'] ?? ''));
    $guests = filter_var($data['guests'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);

    if (!$apartmentId || $guestName === '' || !filter_var($guestEmail, FILTER_VALIDATE_EMAIL) || !$guests) {
        http_response_code(422);
        echo json_encode(['error' => 'Vyplňte prosím platné údaje (apartmán, meno, e-mail, dátumy a počet hostí).']);
        exit;
    }

    $checkInDate = DateTimeImmutable::createFromFormat('Y-m-d', $checkInRaw);
    $checkOutDate = DateTimeImmutable::createFromFormat('Y-m-d', $checkOutRaw);

    if (
        !$checkInDate || $checkInDate->format('Y-m-d') !== $checkInRaw ||
        !$checkOutDate || $checkOutDate->format('Y-m-d') !== $checkOutRaw
    ) {
        http_response_code(422);
        echo json_encode(['error' => 'Dátumy musia byť vo formáte YYYY-MM-DD.']);
        exit;
    }

    $nights = (int) $checkInDate->diff($checkOutDate)->format('%r%a');
    if ($nights <= 0) {
        http_response_code(422);
        echo json_encode(['error' => 'Dátum odchodu musí byť aspoň o 1 deň neskôr než dátum príchodu.']);
        exit;
    }

    try {
        $pdo->beginTransaction();

        // Načítanie a uzamknutie apartmánu pre bezpečný výpočet ceny a kontrolu dostupnosti
        $aptStmt = $pdo->prepare('
            SELECT id, code, slug, title, location, price_per_night, min_guests, max_guests
            FROM apartments
            WHERE id = :id
            FOR UPDATE
        ');
        $aptStmt->execute(['id' => $apartmentId]);
        $apartment = $aptStmt->fetch();

        if (!$apartment) {
            $pdo->rollBack();
            http_response_code(404);
            echo json_encode(['error' => 'Vybraný apartmán neexistuje.']);
            exit;
        }

        $minGuests = (int) $apartment['min_guests'];
        $maxGuests = (int) $apartment['max_guests'];
        if ($guests < $minGuests || $guests > $maxGuests) {
            $pdo->rollBack();
            http_response_code(422);
            echo json_encode([
                'error' => "Počet hostí musí byť v rozmedzí {$minGuests} až {$maxGuests}.",
            ]);
            exit;
        }

        // Kontrola prekrývania s existujúcimi potvrdenými rezerváciami:
        // Nový interval [checkIn, checkOut) koliduje s existujúcim [existing_in, existing_out),
        // ak checkIn < existing_out AND checkOut > existing_in
        $overlapStmt = $pdo->prepare('
            SELECT COUNT(*) AS cnt
            FROM bookings
            WHERE apartment_id = :apartment_id
              AND status = \'confirmed\'
              AND check_in < :check_out
              AND check_out > :check_in
        ');
        $overlapStmt->execute([
            'apartment_id' => $apartmentId,
            'check_in' => $checkInRaw,
            'check_out' => $checkOutRaw,
        ]);
        $overlap = (int) $overlapStmt->fetchColumn();

        if ($overlap > 0) {
            $pdo->rollBack();
            http_response_code(409);
            echo json_encode(['error' => 'Zvolený termín už je pre tento apartmán obsadený.']);
            exit;
        }

        $pricePerNight = (float) $apartment['price_per_night'];
        $totalPrice = round($pricePerNight * $nights, 2);

        $insertStmt = $pdo->prepare('
            INSERT INTO bookings (
                apartment_id,
                guest_name,
                guest_email,
                check_in,
                check_out,
                guests,
                nights,
                total_price,
                status
            ) VALUES (
                :apartment_id,
                :guest_name,
                :guest_email,
                :check_in,
                :check_out,
                :guests,
                :nights,
                :total_price,
                \'confirmed\'
            )
        ');
        $insertStmt->execute([
            'apartment_id' => $apartmentId,
            'guest_name' => $guestName,
            'guest_email' => $guestEmail,
            'check_in' => $checkInRaw,
            'check_out' => $checkOutRaw,
            'guests' => $guests,
            'nights' => $nights,
            'total_price' => number_format($totalPrice, 2, '.', ''),
        ]);

        $newId = (int) $pdo->lastInsertId();

        $selectCreated = $pdo->prepare('
            SELECT
                b.id,
                b.apartment_id,
                a.code AS apartment_code,
                a.slug AS apartment_slug,
                a.title AS apartment_title,
                a.location AS apartment_location,
                b.guest_name,
                b.guest_email,
                b.check_in,
                b.check_out,
                b.guests,
                b.nights,
                b.total_price,
                b.status,
                b.created_at
            FROM bookings b
            INNER JOIN apartments a ON a.id = b.apartment_id
            WHERE b.id = :id
        ');
        $selectCreated->execute(['id' => $newId]);
        $created = $selectCreated->fetch();

        $pdo->commit();

        http_response_code(201);
        echo json_encode([
            'id' => (int) $created['id'],
            'apartmentId' => (int) $created['apartment_id'],
            'apartmentCode' => $created['apartment_code'],
            'apartmentSlug' => $created['apartment_slug'],
            'apartmentTitle' => $created['apartment_title'],
            'apartmentLocation' => $created['apartment_location'],
            'guestName' => $created['guest_name'],
            'guestEmail' => $created['guest_email'],
            'checkIn' => $created['check_in'],
            'checkOut' => $created['check_out'],
            'guests' => (int) $created['guests'],
            'nights' => (int) $created['nights'],
            'totalPrice' => (float) $created['total_price'],
            'status' => $created['status'],
            'createdAt' => $created['created_at'],
        ]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        http_response_code(500);
        echo json_encode(['error' => 'Nepodarilo sa vytvoriť rezerváciu.']);
    }
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Metóda nie je povolená.']);
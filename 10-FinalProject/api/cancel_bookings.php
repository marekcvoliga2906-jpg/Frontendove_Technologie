<?php

require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];
if (!in_array($method, ['POST', 'PATCH', 'PUT'], true)) {
    http_response_code(405);
    echo json_encode(['error' => 'Metóda nie je povolená.']);
    exit;
}

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);
if (!is_array($data)) {
    $data = [];
}

$bookingId = filter_var(
    $data['id'] ?? ($_GET['id'] ?? null),
    FILTER_VALIDATE_INT,
    ['options' => ['min_range' => 1]]
);

if (!$bookingId) {
    http_response_code(422);
    echo json_encode(['error' => 'Chýba alebo je neplatné ID rezervácie.']);
    exit;
}

try {
    $checkStmt = $pdo->prepare('SELECT id, status FROM bookings WHERE id = :id');
    $checkStmt->execute(['id' => $bookingId]);
    $booking = $checkStmt->fetch();

    if (!$booking) {
        http_response_code(404);
        echo json_encode(['error' => 'Rezervácia sa nenašla.']);
        exit;
    }

    if ($booking['status'] !== 'cancelled') {
        $updateStmt = $pdo->prepare('UPDATE bookings SET status = \'cancelled\' WHERE id = :id');
        $updateStmt->execute(['id' => $bookingId]);
    }

    $selectStmt = $pdo->prepare('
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
    $selectStmt->execute(['id' => $bookingId]);
    $updated = $selectStmt->fetch();

    echo json_encode([
        'id' => (int) $updated['id'],
        'apartmentId' => (int) $updated['apartment_id'],
        'apartmentCode' => $updated['apartment_code'],
        'apartmentSlug' => $updated['apartment_slug'],
        'apartmentTitle' => $updated['apartment_title'],
        'apartmentLocation' => $updated['apartment_location'],
        'guestName' => $updated['guest_name'],
        'guestEmail' => $updated['guest_email'],
        'checkIn' => $updated['check_in'],
        'checkOut' => $updated['check_out'],
        'guests' => (int) $updated['guests'],
        'nights' => (int) $updated['nights'],
        'totalPrice' => (float) $updated['total_price'],
        'status' => $updated['status'],
        'createdAt' => $updated['created_at'],
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Nepodarilo sa zrušiť rezerváciu.']);
}
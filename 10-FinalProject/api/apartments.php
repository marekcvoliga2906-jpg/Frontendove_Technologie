<?php

require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Metóda nie je povolená.']);
    exit;
}

try {
    $sql = '
        SELECT
            id,
            code,
            slug,
            title,
            location,
            description,
            price_per_night,
            min_guests,
            max_guests,
            amenities,
            images,
            contact_name,
            contact_email,
            contact_phone
        FROM apartments
        ORDER BY id ASC
    ';

    $stmt = $pdo->query($sql);
    $rows = $stmt->fetchAll();

    $apartments = array_map(function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'code' => $row['code'],
            'slug' => $row['slug'],
            'title' => $row['title'],
            'location' => $row['location'],
            'description' => $row['description'],
            'pricePerNight' => (float) $row['price_per_night'],
            'minGuests' => (int) $row['min_guests'],
            'maxGuests' => (int) $row['max_guests'],
            'amenities' => json_decode($row['amenities'], true) ?: [],
            'images' => json_decode($row['images'], true) ?: [],
            'contact' => [
                'name' => $row['contact_name'],
                'email' => $row['contact_email'],
                'phone' => $row['contact_phone'],
            ],
        ];
    }, $rows);

    echo json_encode($apartments);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Nepodarilo sa načítať apartmány.']);
}
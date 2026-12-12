-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 12, 2026 at 05:11 PM
-- Server version: 10.11.19-MariaDB
-- PHP Version: 8.5.13

--DBS NAME : bookingproject
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";

START TRANSACTION;

SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */
;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */
;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */
;
/*!40101 SET NAMES utf8mb4 */
;

--
-- Database: `bookingproject`
--

-- --------------------------------------------------------

--
-- Table structure for table `apartments`
--

CREATE TABLE `apartments` (
    `id` int(10) UNSIGNED NOT NULL,
    `code` varchar(30) NOT NULL,
    `slug` varchar(120) NOT NULL,
    `title` varchar(150) NOT NULL,
    `location` varchar(150) NOT NULL,
    `description` text NOT NULL,
    `price_per_night` decimal(10, 2) NOT NULL,
    `min_guests` tinyint(3) UNSIGNED NOT NULL DEFAULT 1,
    `max_guests` tinyint(3) UNSIGNED NOT NULL DEFAULT 4,
    `amenities` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`amenities`)),
    `images` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`images`)),
    `contact_name` varchar(120) NOT NULL,
    `contact_email` varchar(150) NOT NULL,
    `contact_phone` varchar(40) NOT NULL,
    `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

--
-- Dumping data for table `apartments`
--

INSERT INTO
    `apartments` (
        `id`,
        `code`,
        `slug`,
        `title`,
        `location`,
        `description`,
        `price_per_night`,
        `min_guests`,
        `max_guests`,
        `amenities`,
        `images`,
        `contact_name`,
        `contact_email`,
        `contact_phone`,
        `created_at`
    )
VALUES (
        1,
        'apt-1',
        'apartment-diamond',
        'Apartment Diamond',
        'Slovakia, Podhájska',
        'A beautiful luxury apartment in the heart of the city.',
        50.00,
        1,
        4,
        '[\"Wi-Fi\", \"Air Conditioning\", \"Kitchen\", \"Free Parking\", \"TV\", \"Washer\", \"Dryer\"]',
        '[\"/images/apt1.jpg\"]',
        'Jane Doe',
        'contactemail1@gmail.com',
        '+421 123 456 789',
        '2026-12-08 17:54:42'
    ),
    (
        2,
        'apt-2',
        'apartment-under-the-tatras',
        'Apartment under the Tatras',
        'Slovakia, High Tatras',
        'A cozy studio perfect for a romantic getaway.',
        45.00,
        2,
        6,
        '[\"Wi-Fi\", \"Air Conditioning\", \"Free Parking\", \"TV\"]',
        '[\"/images/apt2.jpg\"]',
        'John Doe',
        'contactemail2@gmail.com',
        '+421 987 654 321',
        '2026-12-08 17:54:42'
    ),
    (
        3,
        'apt-3',
        'apartment-in-the-city-center',
        'Apartment in the City Center',
        'Slovakia, Bratislava',
        'A modern apartment with stunning city views.',
        60.00,
        1,
        4,
        '[\"Wi-Fi\", \"Air Conditioning\", \"Kitchen\", \"Free Parking\", \"TV\", \"Washer\"]',
        '[\"/images/apt3.jpg\"]',
        'Alice Smith',
        'contactemail3@gmail.com',
        '+421 555 555 555',
        '2026-12-08 17:54:42'
    ),
    (
        4,
        'apt-4',
        'apartment-by-the-lake',
        'Apartment by the Lake',
        'Slovakia, Liptov',
        'A serene apartment with a beautiful lake view.',
        70.00,
        2,
        5,
        '[\"Wi-Fi\", \"Air Conditioning\", \"Kitchen\", \"Free Parking\", \"TV\", \"Washer\", \"Dryer\"]',
        '[\"/images/apt4.jpg\"]',
        'Bob Johnson',
        'contactemail4@gmail.com',
        '+421 444 444 444',
        '2026-12-08 17:54:42'
    );

-- --------------------------------------------------------

--
-- Table structure for table `bookings`
--

CREATE TABLE `bookings` (
    `id` int(10) UNSIGNED NOT NULL,
    `apartment_id` int(10) UNSIGNED NOT NULL,
    `guest_name` varchar(120) NOT NULL,
    `guest_email` varchar(150) NOT NULL,
    `check_in` date NOT NULL,
    `check_out` date NOT NULL,
    `guests` tinyint(3) UNSIGNED NOT NULL,
    `nights` smallint(5) UNSIGNED NOT NULL,
    `total_price` decimal(10, 2) NOT NULL,
    `status` enum('confirmed', 'cancelled') NOT NULL DEFAULT 'confirmed',
    `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `apartments`
--
ALTER TABLE `apartments`
ADD PRIMARY KEY (`id`),
ADD UNIQUE KEY `uq_apartments_code` (`code`),
ADD UNIQUE KEY `uq_apartments_slug` (`slug`);

--
-- Indexes for table `bookings`
--
ALTER TABLE `bookings`
ADD PRIMARY KEY (`id`),
ADD KEY `idx_bookings_apartment_dates` (
    `apartment_id`,
    `check_in`,
    `check_out`,
    `status`
);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `apartments`
--
ALTER TABLE `apartments`
MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
AUTO_INCREMENT = 5;

--
-- AUTO_INCREMENT for table `bookings`
--
ALTER TABLE `bookings`
MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
AUTO_INCREMENT = 9;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `bookings`
--
ALTER TABLE `bookings`
ADD CONSTRAINT `fk_bookings_apartment` FOREIGN KEY (`apartment_id`) REFERENCES `apartments` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */
;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */
;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */
;
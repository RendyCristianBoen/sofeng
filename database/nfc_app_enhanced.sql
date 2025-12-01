-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 28, 2025 at 08:46 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `nfc_app_enhanced`
--

-- --------------------------------------------------------

--
-- Table structure for table `fraud_alerts`
--

CREATE TABLE `fraud_alerts` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `transaction_id` int(11) DEFAULT NULL,
  `risk_score` decimal(3,2) DEFAULT NULL,
  `alert_type` varchar(50) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `resolved` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `loyalty_points`
--

CREATE TABLE `loyalty_points` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `points` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `loyalty_points`
--

INSERT INTO `loyalty_points` (`id`, `user_id`, `points`, `created_at`, `updated_at`) VALUES
(1, 1, 150, '2025-11-28 18:17:04', '2025-11-28 18:17:04'),
(2, 2, 75, '2025-11-28 18:17:04', '2025-11-28 18:17:04');

-- --------------------------------------------------------

--
-- Table structure for table `nfc_sessions`
--

CREATE TABLE `nfc_sessions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `session_token` varchar(100) DEFAULT NULL,
  `amount` decimal(10,2) DEFAULT NULL,
  `promo_code` varchar(50) DEFAULT NULL,
  `status` enum('active','completed','expired','failed') DEFAULT 'active',
  `expires_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `retry_count` int(11) DEFAULT 0,
  `device_fingerprint` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `nfc_sessions`
--

INSERT INTO `nfc_sessions` (`id`, `user_id`, `session_token`, `amount`, `promo_code`, `status`, `expires_at`, `retry_count`, `device_fingerprint`, `created_at`) VALUES
(1, 3, 'NFC_de1176fd-d4fc-49c5-b14a-441f455c6539', 20000.00, 'NFC10', 'active', '2025-11-28 18:28:01', 0, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', '2025-11-28 18:27:01');

-- --------------------------------------------------------

--
-- Table structure for table `promotions`
--

CREATE TABLE `promotions` (
  `id` int(11) NOT NULL,
  `title` varchar(100) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `promo_code` varchar(50) DEFAULT NULL,
  `discount_percent` decimal(5,2) DEFAULT NULL,
  `max_cashback` decimal(10,2) DEFAULT NULL,
  `valid_days` varchar(100) DEFAULT NULL,
  `valid_until` date DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `min_amount` decimal(10,2) DEFAULT 0.00,
  `max_uses_per_user` int(11) DEFAULT 1,
  `global_usage_limit` int(11) DEFAULT 1000,
  `current_usage` int(11) DEFAULT 0,
  `applicable_categories` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`applicable_categories`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `promotions`
--

INSERT INTO `promotions` (`id`, `title`, `description`, `promo_code`, `discount_percent`, `max_cashback`, `valid_days`, `valid_until`, `is_active`, `min_amount`, `max_uses_per_user`, `global_usage_limit`, `current_usage`, `applicable_categories`, `created_at`) VALUES
(1, 'Cashback NFC 10%', 'Dapatkan cashback 10% untuk setiap top-up via NFC', 'NFC10', 10.00, 50000.00, 'Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday', '2024-12-31', 1, 50000.00, 3, 10000, 0, NULL, '2025-11-28 18:18:52'),
(2, 'New User Bonus', 'Bonus untuk pengguna baru NFC top-up', 'NEWUSER', 0.00, 10000.00, 'Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday', '2024-12-31', 1, 0.00, 1, 100000, 0, NULL, '2025-11-28 18:18:52'),
(3, 'Weekend Special 15%', 'Bonus spesial 15% setiap weekend', 'WEEKEND15', 15.00, 75000.00, 'Saturday,Sunday', '2024-12-31', 1, 100000.00, 2, 5000, 0, NULL, '2025-11-28 18:18:52');

-- --------------------------------------------------------

--
-- Table structure for table `transactions`
--

CREATE TABLE `transactions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `title` varchar(100) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `type` enum('income','expense') NOT NULL,
  `category` varchar(50) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `transaction_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `status` enum('pending','completed','failed','rolled_back','queued') DEFAULT 'pending',
  `trace_id` varchar(100) DEFAULT NULL,
  `device_fingerprint` varchar(255) DEFAULT NULL,
  `risk_score` decimal(3,2) DEFAULT 0.00,
  `fraud_checked` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `transaction_audit`
--

CREATE TABLE `transaction_audit` (
  `id` int(11) NOT NULL,
  `transaction_id` int(11) DEFAULT NULL,
  `trace_id` varchar(100) DEFAULT NULL,
  `step` varchar(50) NOT NULL,
  `status` varchar(50) NOT NULL,
  `request_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`request_data`)),
  `response_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`response_data`)),
  `error_message` text DEFAULT NULL,
  `timestamp` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `balance` decimal(10,2) DEFAULT 0.00,
  `has_used_nfc_topup` tinyint(1) DEFAULT 0,
  `daily_limit` decimal(10,2) DEFAULT 5000000.00,
  `monthly_limit` decimal(10,2) DEFAULT 10000000.00,
  `phone_number` varchar(20) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `balance`, `has_used_nfc_topup`, `daily_limit`, `monthly_limit`, `phone_number`, `created_at`, `updated_at`) VALUES
(1, 'John Smith', 'john@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 2548.00, 0, 5000000.00, 10000000.00, '+6281234567890', '2025-11-28 18:17:04', '2025-11-28 18:17:04'),
(2, 'Jane Doe', 'jane@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1500.00, 0, 5000000.00, 10000000.00, '+6289876543210', '2025-11-28 18:17:04', '2025-11-28 18:17:04'),
(3, 'rendy', 'rendy', '$2a$10$EJ5nYJVR9/9PdQjVUByjauv510a86KEG/CfwLNeRD7FkJLMWAVSi.', 0.00, 0, 5000000.00, 10000000.00, NULL, '2025-11-28 18:18:02', '2025-11-28 18:18:02');

-- --------------------------------------------------------

--
-- Table structure for table `user_devices`
--

CREATE TABLE `user_devices` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `device_fingerprint` varchar(255) NOT NULL,
  `device_name` varchar(100) DEFAULT NULL,
  `last_used` timestamp NOT NULL DEFAULT current_timestamp(),
  `is_trusted` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_devices`
--

INSERT INTO `user_devices` (`id`, `user_id`, `device_fingerprint`, `device_name`, `last_used`, `is_trusted`, `created_at`) VALUES
(1, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 18:20:34', 1, '2025-11-28 18:20:34'),
(2, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 18:26:46', 1, '2025-11-28 18:26:46'),
(3, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 18:28:51', 1, '2025-11-28 18:28:51'),
(4, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 18:32:47', 1, '2025-11-28 18:32:47'),
(5, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 18:37:00', 1, '2025-11-28 18:37:00'),
(6, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 18:37:00', 1, '2025-11-28 18:37:00'),
(7, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 18:48:54', 1, '2025-11-28 18:48:54'),
(8, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 18:48:54', 1, '2025-11-28 18:48:54'),
(9, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 18:49:06', 1, '2025-11-28 18:49:06'),
(10, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 18:49:06', 1, '2025-11-28 18:49:06'),
(11, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 18:51:54', 1, '2025-11-28 18:51:54'),
(12, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 18:51:54', 1, '2025-11-28 18:51:54'),
(13, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 18:54:50', 1, '2025-11-28 18:54:50'),
(14, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 18:54:50', 1, '2025-11-28 18:54:50'),
(15, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:01:01', 1, '2025-11-28 19:01:01'),
(16, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:01:01', 1, '2025-11-28 19:01:01'),
(17, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:01:14', 1, '2025-11-28 19:01:14'),
(18, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:01:14', 1, '2025-11-28 19:01:14'),
(19, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:01:20', 1, '2025-11-28 19:01:20'),
(20, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:01:20', 1, '2025-11-28 19:01:20'),
(21, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:02:11', 1, '2025-11-28 19:02:11'),
(22, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:02:11', 1, '2025-11-28 19:02:11'),
(23, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:02:24', 1, '2025-11-28 19:02:24'),
(24, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:02:24', 1, '2025-11-28 19:02:24'),
(25, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:09:38', 1, '2025-11-28 19:09:38'),
(26, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:09:38', 1, '2025-11-28 19:09:38'),
(27, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:14:02', 1, '2025-11-28 19:14:02'),
(28, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:14:02', 1, '2025-11-28 19:14:02'),
(29, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:14:12', 1, '2025-11-28 19:14:12'),
(30, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:14:12', 1, '2025-11-28 19:14:12'),
(31, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:14:28', 1, '2025-11-28 19:14:28'),
(32, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:14:28', 1, '2025-11-28 19:14:28'),
(33, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:20:32', 1, '2025-11-28 19:20:32'),
(34, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:20:32', 1, '2025-11-28 19:20:32'),
(35, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:29:11', 1, '2025-11-28 19:29:11'),
(36, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:29:11', 1, '2025-11-28 19:29:11'),
(37, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:29:38', 1, '2025-11-28 19:29:38'),
(38, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:29:38', 1, '2025-11-28 19:29:38'),
(39, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:29:46', 1, '2025-11-28 19:29:46'),
(40, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:29:46', 1, '2025-11-28 19:29:46'),
(41, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:36:37', 1, '2025-11-28 19:36:37'),
(42, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:36:37', 1, '2025-11-28 19:36:37'),
(43, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:40:12', 1, '2025-11-28 19:40:12'),
(44, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:40:12', 1, '2025-11-28 19:40:12'),
(45, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:40:52', 1, '2025-11-28 19:40:52'),
(46, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:40:52', 1, '2025-11-28 19:40:52'),
(47, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:42:15', 1, '2025-11-28 19:42:15'),
(48, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:42:15', 1, '2025-11-28 19:42:15'),
(49, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:45:25', 1, '2025-11-28 19:45:25'),
(50, 3, 'eyJ1c2VyQWdlbnQiOiJNb3ppbGxhLzUuMCAoV2luZG93cyBOVCAxMC4wOyBXaW42NDsgeDY0KSBBcHBsZVdlYktpdC81MzcuMzYgKEtIVE1MLCBsaWtlIEdlY2tvKSBDaHJvbWUvMTQyLjAuMC4wIFNhZmFyaS81MzcuMzYgRWRnLzE0Mi4wLjAuMCIsImxhbmd1YWdlIjoiZW4tVVMiLCJwbGF0Zm9ybSI6IldpbjMyIiwiY29va2llcyI6dHJ', 'Windows PC', '2025-11-28 19:45:25', 1, '2025-11-28 19:45:25');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `fraud_alerts`
--
ALTER TABLE `fraud_alerts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `transaction_id` (`transaction_id`),
  ADD KEY `idx_fraud_alerts_user` (`user_id`,`created_at`);

--
-- Indexes for table `loyalty_points`
--
ALTER TABLE `loyalty_points`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `nfc_sessions`
--
ALTER TABLE `nfc_sessions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `session_token` (`session_token`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `idx_nfc_sessions_token` (`session_token`),
  ADD KEY `idx_nfc_sessions_expires` (`expires_at`);

--
-- Indexes for table `promotions`
--
ALTER TABLE `promotions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `promo_code` (`promo_code`);

--
-- Indexes for table `transactions`
--
ALTER TABLE `transactions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `trace_id` (`trace_id`),
  ADD KEY `idx_transactions_user_id` (`user_id`),
  ADD KEY `idx_transactions_trace_id` (`trace_id`),
  ADD KEY `idx_transactions_device` (`device_fingerprint`),
  ADD KEY `idx_transactions_risk` (`risk_score`);

--
-- Indexes for table `transaction_audit`
--
ALTER TABLE `transaction_audit`
  ADD PRIMARY KEY (`id`),
  ADD KEY `transaction_id` (`transaction_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `user_devices`
--
ALTER TABLE `user_devices`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `idx_user_devices_fingerprint` (`device_fingerprint`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `fraud_alerts`
--
ALTER TABLE `fraud_alerts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `loyalty_points`
--
ALTER TABLE `loyalty_points`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `nfc_sessions`
--
ALTER TABLE `nfc_sessions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `promotions`
--
ALTER TABLE `promotions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `transactions`
--
ALTER TABLE `transactions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `transaction_audit`
--
ALTER TABLE `transaction_audit`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `user_devices`
--
ALTER TABLE `user_devices`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=51;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `fraud_alerts`
--
ALTER TABLE `fraud_alerts`
  ADD CONSTRAINT `fraud_alerts_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `fraud_alerts_ibfk_2` FOREIGN KEY (`transaction_id`) REFERENCES `transactions` (`id`);

--
-- Constraints for table `loyalty_points`
--
ALTER TABLE `loyalty_points`
  ADD CONSTRAINT `loyalty_points_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `nfc_sessions`
--
ALTER TABLE `nfc_sessions`
  ADD CONSTRAINT `nfc_sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `transactions`
--
ALTER TABLE `transactions`
  ADD CONSTRAINT `transactions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `transaction_audit`
--
ALTER TABLE `transaction_audit`
  ADD CONSTRAINT `transaction_audit_ibfk_1` FOREIGN KEY (`transaction_id`) REFERENCES `transactions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_devices`
--
ALTER TABLE `user_devices`
  ADD CONSTRAINT `user_devices_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

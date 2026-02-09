-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 01 Feb 2026 pada 16.49
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `lms-fkip`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `admin`
--

CREATE TABLE `admin` (
  `id_admin` bigint(20) UNSIGNED NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `foto` varchar(255) DEFAULT NULL,
  `prodi` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `admin`
--

INSERT INTO `admin` (`id_admin`, `email`, `password`, `foto`, `prodi`, `created_at`, `updated_at`) VALUES
(1, 'admin_fkip.ac.id@gmail.com', '$2y$12$vo6J7m2LNRDcAOEAZ6yR7.1CL2vIZdu6Aj3ipwR7uG6OjgH06vAR.', NULL, 'PIF', '2026-01-31 00:26:12', '2026-01-31 00:26:12');

-- --------------------------------------------------------

--
-- Struktur dari tabel `chat_messages`
--

CREATE TABLE `chat_messages` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `kode_matkul` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `dosen`
--

CREATE TABLE `dosen` (
  `id_dosen` bigint(20) UNSIGNED NOT NULL,
  `nama` varchar(100) NOT NULL,
  `nip` varchar(30) NOT NULL,
  `gambar` varchar(255) DEFAULT NULL,
  `prodi` varchar(20) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `dosen`
--

INSERT INTO `dosen` (`id_dosen`, `nama`, `nip`, `gambar`, `prodi`, `password`, `created_at`, `updated_at`) VALUES
(1, 'Dr. Ahmad Fauzi', '198701012020011001', 'dosen/ahmad.jpg', 'IPA', '$2y$12$/iHXtBTeGi7h3.NShu6Bmu2RsXZIDTplnn3Z6hYDJ2hBFBvkr63xm', NULL, NULL),
(2, 'Dr. Siti Aminah', '198702022020011002', 'dosen/siti.jpg', 'PBSI', '$2y$12$QzmlBf7mF3C7BuzcKiHgcuyNXUy5WAiD97b2xvFq9ziyeIWWGkCum', NULL, NULL),
(3, 'Dr. Budi Santoso', '198703032020011003', 'dosen/budi.jpg', 'PGSD', '$2y$12$MMjHD/W5yuNCitJ8/oXDAuqC2dER6ASiNz4LT9.d4Edbq6zCoHwfW', NULL, NULL),
(4, 'Dr. Rina Lestari', '198704042020011004', 'dosen/rina.jpg', 'PIF', '$2y$12$BMhhIxCOrP9NE9JqGaRLTeAUbYVhnEws4atnyI.DoeMaDuHNVGcAy', NULL, NULL),
(5, 'Dr. Dewi Anggraini', '198705052020011005', 'dosen/dewi.jpg', 'PAUD', '$2y$12$61ZnY1lBeUQvWSAndurrX.Qf90rRrGrAv8WXa5pBl9qdp/zZPskXa', NULL, NULL);

-- --------------------------------------------------------

--
-- Struktur dari tabel `dosen_kelas_akses`
--

CREATE TABLE `dosen_kelas_akses` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `kelas_id` bigint(20) UNSIGNED NOT NULL,
  `dosen_pemilik_id` bigint(20) UNSIGNED NOT NULL COMMENT 'Dosen yang memiliki kelas asli',
  `dosen_diberi_akses_id` bigint(20) UNSIGNED NOT NULL COMMENT 'Dosen yang diberi akses',
  `akses_materi` tinyint(1) NOT NULL DEFAULT 0,
  `akses_tugas` tinyint(1) NOT NULL DEFAULT 0,
  `akses_presensi` tinyint(1) NOT NULL DEFAULT 0,
  `akses_nilai` tinyint(1) NOT NULL DEFAULT 0,
  `bisa_edit` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `disetujui_pada` timestamp NULL DEFAULT NULL,
  `catatan` text DEFAULT NULL,
  `berlaku_dari` datetime DEFAULT NULL,
  `berlaku_sampai` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `kelas`
--

CREATE TABLE `kelas` (
  `id_kelas` bigint(20) UNSIGNED NOT NULL,
  `nama_kelas` varchar(20) NOT NULL,
  `kode_mata_kuliah` varchar(50) DEFAULT NULL,
  `nama_mata_kuliah` varchar(100) DEFAULT NULL,
  `prodi` varchar(50) NOT NULL,
  `angkatan` varchar(10) NOT NULL,
  `id_dosen` bigint(20) UNSIGNED NOT NULL,
  `id_kelas_mahasiswa` bigint(20) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `kelas`
--

INSERT INTO `kelas` (`id_kelas`, `nama_kelas`, `kode_mata_kuliah`, `nama_mata_kuliah`, `prodi`, `angkatan`, `id_dosen`, `id_kelas_mahasiswa`, `created_at`, `updated_at`) VALUES
(1, 'PIF B', '2021', 'Bahasa Inggris', 'PIF', '2021', 4, 18, '2026-01-31 12:32:29', '2026-01-31 12:32:29'),
(2, 'PIF B', 'ggg', 'tttt', 'PIF', '2021', 4, 18, '2026-01-31 12:46:56', '2026-01-31 12:46:56');

-- --------------------------------------------------------

--
-- Struktur dari tabel `kelas_mahasiswa`
--

CREATE TABLE `kelas_mahasiswa` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `program_studi` varchar(255) NOT NULL,
  `angkatan` year(4) NOT NULL,
  `kelas` varchar(10) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `kelas_mahasiswa`
--

INSERT INTO `kelas_mahasiswa` (`id`, `program_studi`, `angkatan`, `kelas`, `created_at`, `updated_at`) VALUES
(1, 'IPA', '2021', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(2, 'IPA', '2021', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(3, 'IPA', '2021', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(4, 'IPA', '2021', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(5, 'PBSI', '2021', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(6, 'PBSI', '2021', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(7, 'PBSI', '2021', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(8, 'PBSI', '2021', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(9, 'PAUD', '2021', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(10, 'PAUD', '2021', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(11, 'PAUD', '2021', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(12, 'PAUD', '2021', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(13, 'PGSD', '2021', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(14, 'PGSD', '2021', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(15, 'PGSD', '2021', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(16, 'PGSD', '2021', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(17, 'PIF', '2021', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(18, 'PIF', '2021', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(19, 'PIF', '2021', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(20, 'PIF', '2021', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(21, 'IPA', '2022', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(22, 'IPA', '2022', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(23, 'IPA', '2022', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(24, 'IPA', '2022', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(25, 'PBSI', '2022', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(26, 'PBSI', '2022', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(27, 'PBSI', '2022', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(28, 'PBSI', '2022', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(29, 'PAUD', '2022', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(30, 'PAUD', '2022', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(31, 'PAUD', '2022', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(32, 'PAUD', '2022', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(33, 'PGSD', '2022', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(34, 'PGSD', '2022', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(35, 'PGSD', '2022', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(36, 'PGSD', '2022', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(37, 'PIF', '2022', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(38, 'PIF', '2022', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(39, 'PIF', '2022', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(40, 'PIF', '2022', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(41, 'IPA', '2023', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(42, 'IPA', '2023', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(43, 'IPA', '2023', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(44, 'IPA', '2023', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(45, 'PBSI', '2023', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(46, 'PBSI', '2023', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(47, 'PBSI', '2023', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(48, 'PBSI', '2023', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(49, 'PAUD', '2023', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(50, 'PAUD', '2023', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(51, 'PAUD', '2023', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(52, 'PAUD', '2023', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(53, 'PGSD', '2023', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(54, 'PGSD', '2023', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(55, 'PGSD', '2023', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(56, 'PGSD', '2023', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(57, 'PIF', '2023', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(58, 'PIF', '2023', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(59, 'PIF', '2023', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(60, 'PIF', '2023', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(61, 'IPA', '2024', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(62, 'IPA', '2024', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(63, 'IPA', '2024', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(64, 'IPA', '2024', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(65, 'PBSI', '2024', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(66, 'PBSI', '2024', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(67, 'PBSI', '2024', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(68, 'PBSI', '2024', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(69, 'PAUD', '2024', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(70, 'PAUD', '2024', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(71, 'PAUD', '2024', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(72, 'PAUD', '2024', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(73, 'PGSD', '2024', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(74, 'PGSD', '2024', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(75, 'PGSD', '2024', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(76, 'PGSD', '2024', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(77, 'PIF', '2024', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(78, 'PIF', '2024', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(79, 'PIF', '2024', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(80, 'PIF', '2024', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(81, 'IPA', '2025', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(82, 'IPA', '2025', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(83, 'IPA', '2025', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(84, 'IPA', '2025', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(85, 'PBSI', '2025', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(86, 'PBSI', '2025', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(87, 'PBSI', '2025', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(88, 'PBSI', '2025', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(89, 'PAUD', '2025', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(90, 'PAUD', '2025', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(91, 'PAUD', '2025', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(92, 'PAUD', '2025', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(93, 'PGSD', '2025', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(94, 'PGSD', '2025', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(95, 'PGSD', '2025', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(96, 'PGSD', '2025', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(97, 'PIF', '2025', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(98, 'PIF', '2025', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(99, 'PIF', '2025', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(100, 'PIF', '2025', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(101, 'IPA', '2026', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(102, 'IPA', '2026', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(103, 'IPA', '2026', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(104, 'IPA', '2026', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(105, 'PBSI', '2026', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(106, 'PBSI', '2026', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(107, 'PBSI', '2026', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(108, 'PBSI', '2026', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(109, 'PAUD', '2026', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(110, 'PAUD', '2026', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(111, 'PAUD', '2026', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(112, 'PAUD', '2026', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(113, 'PGSD', '2026', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(114, 'PGSD', '2026', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(115, 'PGSD', '2026', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(116, 'PGSD', '2026', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(117, 'PIF', '2026', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(118, 'PIF', '2026', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(119, 'PIF', '2026', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(120, 'PIF', '2026', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(121, 'IPA', '2027', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(122, 'IPA', '2027', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(123, 'IPA', '2027', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(124, 'IPA', '2027', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(125, 'PBSI', '2027', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(126, 'PBSI', '2027', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(127, 'PBSI', '2027', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(128, 'PBSI', '2027', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(129, 'PAUD', '2027', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(130, 'PAUD', '2027', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(131, 'PAUD', '2027', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(132, 'PAUD', '2027', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(133, 'PGSD', '2027', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(134, 'PGSD', '2027', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(135, 'PGSD', '2027', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(136, 'PGSD', '2027', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(137, 'PIF', '2027', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(138, 'PIF', '2027', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(139, 'PIF', '2027', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(140, 'PIF', '2027', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(141, 'IPA', '2028', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(142, 'IPA', '2028', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(143, 'IPA', '2028', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(144, 'IPA', '2028', 'D', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(145, 'PBSI', '2028', 'A', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(146, 'PBSI', '2028', 'B', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(147, 'PBSI', '2028', 'C', '2026-01-31 00:26:11', '2026-01-31 00:26:11'),
(148, 'PBSI', '2028', 'D', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(149, 'PAUD', '2028', 'A', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(150, 'PAUD', '2028', 'B', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(151, 'PAUD', '2028', 'C', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(152, 'PAUD', '2028', 'D', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(153, 'PGSD', '2028', 'A', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(154, 'PGSD', '2028', 'B', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(155, 'PGSD', '2028', 'C', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(156, 'PGSD', '2028', 'D', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(157, 'PIF', '2028', 'A', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(158, 'PIF', '2028', 'B', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(159, 'PIF', '2028', 'C', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(160, 'PIF', '2028', 'D', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(161, 'IPA', '2029', 'A', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(162, 'IPA', '2029', 'B', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(163, 'IPA', '2029', 'C', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(164, 'IPA', '2029', 'D', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(165, 'PBSI', '2029', 'A', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(166, 'PBSI', '2029', 'B', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(167, 'PBSI', '2029', 'C', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(168, 'PBSI', '2029', 'D', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(169, 'PAUD', '2029', 'A', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(170, 'PAUD', '2029', 'B', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(171, 'PAUD', '2029', 'C', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(172, 'PAUD', '2029', 'D', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(173, 'PGSD', '2029', 'A', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(174, 'PGSD', '2029', 'B', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(175, 'PGSD', '2029', 'C', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(176, 'PGSD', '2029', 'D', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(177, 'PIF', '2029', 'A', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(178, 'PIF', '2029', 'B', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(179, 'PIF', '2029', 'C', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(180, 'PIF', '2029', 'D', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(181, 'IPA', '2030', 'A', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(182, 'IPA', '2030', 'B', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(183, 'IPA', '2030', 'C', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(184, 'IPA', '2030', 'D', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(185, 'PBSI', '2030', 'A', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(186, 'PBSI', '2030', 'B', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(187, 'PBSI', '2030', 'C', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(188, 'PBSI', '2030', 'D', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(189, 'PAUD', '2030', 'A', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(190, 'PAUD', '2030', 'B', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(191, 'PAUD', '2030', 'C', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(192, 'PAUD', '2030', 'D', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(193, 'PGSD', '2030', 'A', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(194, 'PGSD', '2030', 'B', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(195, 'PGSD', '2030', 'C', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(196, 'PGSD', '2030', 'D', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(197, 'PIF', '2030', 'A', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(198, 'PIF', '2030', 'B', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(199, 'PIF', '2030', 'C', '2026-01-31 00:26:12', '2026-01-31 00:26:12'),
(200, 'PIF', '2030', 'D', '2026-01-31 00:26:12', '2026-01-31 00:26:12');

-- --------------------------------------------------------

--
-- Struktur dari tabel `materi`
--

CREATE TABLE `materi` (
  `id_materi` bigint(20) UNSIGNED NOT NULL,
  `judul_materi` varchar(255) NOT NULL,
  `deskripsi_materi` text DEFAULT NULL,
  `pertemuan` int(11) DEFAULT NULL,
  `file_materi` varchar(255) DEFAULT NULL,
  `is_video` tinyint(1) NOT NULL DEFAULT 0,
  `video_materi` varchar(255) DEFAULT NULL,
  `id_kelas` bigint(20) UNSIGNED NOT NULL,
  `id_dosen` bigint(20) UNSIGNED NOT NULL,
  `uploaded_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `materi`
--

INSERT INTO `materi` (`id_materi`, `judul_materi`, `deskripsi_materi`, `pertemuan`, `file_materi`, `is_video`, `video_materi`, `id_kelas`, `id_dosen`, `uploaded_at`, `created_at`, `updated_at`) VALUES
(6, 'Pemograman Dasar', 'dcddj', 1, 'materi/file/RcNgucJhw6yTV0H4dvuDmeCxPa0aGoeLyAsoJ8MT.pdf', 0, NULL, 1, 4, '2026-01-31 16:23:43', NULL, NULL),
(7, 'Achma mustofa', 'hhh', 2, NULL, 0, 'materi/video/XWn53BlOlZaVpuCDQUWNyJ67Ls471yH0N3bsnCAd.mp4', 1, 4, '2026-01-31 17:14:43', NULL, NULL);

-- --------------------------------------------------------

--
-- Struktur dari tabel `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '2014_10_12_000000_create_users_table', 1),
(2, '2014_10_12_100000_create_password_reset_tokens_table', 1),
(3, '2019_08_19_000000_create_failed_jobs_table', 1),
(4, '2019_12_14_000001_create_personal_access_tokens_table', 1),
(5, '2025_12_22_110110_create_dosen_table', 1),
(6, '2025_12_23_045714_create_materi_table', 1),
(7, '2025_12_25_054145_create_presensis_table', 1),
(8, '2025_12_25_071305_add_foto_to_presensis_table', 1),
(9, '2025_12_29_072035_create_chat_messages_table', 1),
(10, '2026_01_04_050814_add_kelas_dan_foto_to_users_table', 1),
(11, '2026_01_07_000002_create_kelas_table', 1),
(12, '2026_01_07_175403_create_tugas_table', 1),
(13, '2026_01_07_203426_alter_tipe_soal_on_tugas_table', 1),
(14, '2026_01_08_163100_create_kelas_mahasiswa_table', 1),
(15, '2026_01_09_034633_update_materi_table', 1),
(16, '2026_01_09_152214_add_id_kelas_mahasiswa_to_users_table', 1),
(17, '2026_01_09_161554_drop_prodi_kelas_from_users', 1),
(18, '2026_01_09_195928_add_id_kelas_to_kelas_mahasiswa_table', 1),
(19, '2026_01_10_045029_drop_id_kelas_from_kelas_mahasiswa_table', 1),
(20, '2026_01_10_053937_add_id_kelas_mahasiswa_to_kelas_table', 1),
(21, '2026_01_10_073729_add_mata_kuliah_to_kelas_table', 1),
(22, '2026_01_10_091653_drop_kode_matkul_from_materi_table', 1),
(23, '2026_01_15_135604_remove_kodematkul_from_dosen_table', 1),
(24, '2026_01_18_080235_create_simpan_tugas_table', 1),
(25, '2026_01_19_052108_update_tugas_table_status_column', 1),
(26, '2026_01_21_150542_add_skor_per_soal_to_tugas_table', 1),
(27, '2026_01_26_141606_add_deskripsi_dan_pertemuan_to_materi_table', 1),
(28, '2026_01_26_171206_create_notifications_table', 1),
(29, '2026_01_28_163324_add_verification_columns_if_not_exists', 1),
(30, '2026_01_30_100420_create_dosen_kelas_akses_table', 1),
(31, '2026_01_31_041729_remove_matkul_from_dosen_table', 1),
(32, '2026_01_31_043740_create_admin_table', 1),
(33, '2026_01_31_070424_add_prodi_to_admin_table', 1),
(34, '2026_01_31_072043_remove_id_dosen_from_admin_table', 1);

-- --------------------------------------------------------

--
-- Struktur dari tabel `notifications`
--

CREATE TABLE `notifications` (
  `id` char(36) NOT NULL,
  `type` varchar(255) NOT NULL,
  `notifiable_type` varchar(255) NOT NULL,
  `notifiable_id` bigint(20) UNSIGNED NOT NULL,
  `data` text NOT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `notifications`
--

INSERT INTO `notifications` (`id`, `type`, `notifiable_type`, `notifiable_id`, `data`, `read_at`, `created_at`, `updated_at`) VALUES
('46b5a678-49b6-481a-afc6-58e0ae2d7fba', 'App\\Notifications\\MateriBaruNotification', 'App\\Models\\User', 1, '{\"title\":\"\\ud83d\\udcc4 Materi Baru\",\"message\":\"Materi baru \'Pemograman Dasar\' tersedia untuk mata kuliah Bahasa Inggris\",\"type\":\"materi\",\"data\":{\"id_materi\":6,\"judul_materi\":\"Pemograman Dasar\",\"deskripsi_materi\":\"dcddj\",\"pertemuan\":1,\"file_materi\":\"materi\\/file\\/RcNgucJhw6yTV0H4dvuDmeCxPa0aGoeLyAsoJ8MT.pdf\",\"id_kelas\":1,\"kelas_nama\":\"PIF B\",\"mata_kuliah\":\"Bahasa Inggris\",\"kode_matkul\":\"2021\",\"dosen\":\"Dr. Rina Lestari\",\"uploaded_at\":\"2026-01-31 23:23:43\",\"is_update\":false},\"icon\":\"fas fa-file-alt\",\"color\":\"info\",\"url\":\"\\/mahasiswa\\/materi\\/1\",\"action_url\":\"\\/storage\\/materi\\/file\\/RcNgucJhw6yTV0H4dvuDmeCxPa0aGoeLyAsoJ8MT.pdf\",\"created_at\":\"2026-01-31 23:23:43\"}', '2026-01-31 16:23:52', '2026-01-31 16:23:43', '2026-01-31 16:23:52'),
('6a5c7548-2e68-4b22-a5ce-b10a0af2b4f2', 'App\\Notifications\\TugasBaruNotification', 'App\\Models\\User', 1, '{\"type\":\"tugas_baru\",\"title\":\"\\ud83d\\udcd8 Tugas Baru\",\"message\":\"Tugas baru: Tugas Kurikulum di kelas PIF B\",\"data\":{\"id_tugas\":9,\"judul_tugas\":\"Tugas Kurikulum\",\"kelas\":\"PIF B\",\"deadline\":\"2026-02-06T21:46:00.000000Z\",\"mata_kuliah\":\"Bahasa Inggris\",\"kode_matkul\":\"2021\",\"tipe_soal\":\"single\",\"total_soal\":1,\"url\":\"\\/mahasiswa\\/tugas\\/1\",\"dosen\":\"Dr. Rina Lestari\"},\"icon\":\"fas fa-tasks\",\"color\":\"warning\",\"created_at\":\"2026-01-31T16:40:34.093430Z\"}', '2026-01-31 16:40:49', '2026-01-31 16:40:34', '2026-01-31 16:40:49'),
('c1cf5113-52da-4f1f-9f0c-1b1674e04d49', 'App\\Notifications\\VideoBaruNotification', 'App\\Models\\User', 1, '{\"title\":\"\\ud83c\\udfac Video Pembelajaran Baru\",\"message\":\"Video pembelajaran baru \'Achma mustofa\' tersedia untuk mata kuliah Bahasa Inggris\",\"type\":\"video\",\"data\":{\"id_materi\":7,\"judul_materi\":\"Achma mustofa\",\"deskripsi_materi\":\"hhh\",\"pertemuan\":2,\"video_materi\":\"materi\\/video\\/XWn53BlOlZaVpuCDQUWNyJ67Ls471yH0N3bsnCAd.mp4\",\"id_kelas\":1,\"kelas_nama\":\"PIF B\",\"mata_kuliah\":\"Bahasa Inggris\",\"kode_matkul\":\"2021\",\"dosen\":\"Dr. Rina Lestari\",\"uploaded_at\":\"2026-02-01 00:14:43\",\"is_update\":false},\"icon\":\"fas fa-video\",\"color\":\"success\",\"url\":\"\\/mahasiswa\\/pembelajaran\\/1\",\"action_url\":\"\\/storage\\/materi\\/video\\/XWn53BlOlZaVpuCDQUWNyJ67Ls471yH0N3bsnCAd.mp4\",\"created_at\":\"2026-02-01 00:14:43\"}', '2026-01-31 17:14:59', '2026-01-31 17:14:43', '2026-01-31 17:14:59'),
('ceccba38-5255-4c24-a903-70e6da4f834c', 'App\\Notifications\\MateriBaruNotification', 'App\\Models\\User', 1, '{\"title\":\"\\ud83d\\udcc4 Materi Baru\",\"message\":\"Materi baru \'Pemograman Dasar\' tersedia untuk mata kuliah Bahasa Inggris\",\"type\":\"materi\",\"data\":{\"id_materi\":5,\"judul_materi\":\"Pemograman Dasar\",\"deskripsi_materi\":\"ffffffff\",\"pertemuan\":4,\"file_materi\":\"materi\\/file\\/BPcyXUjch9OcUlgT3RmNHAXKPdtFJjbv5a3WUbCc.pdf\",\"id_kelas\":1,\"kelas_nama\":\"PIF B\",\"mata_kuliah\":\"Bahasa Inggris\",\"kode_matkul\":\"2021\",\"dosen\":\"Dr. Rina Lestari\",\"uploaded_at\":\"2026-01-31 22:57:41\",\"is_update\":false},\"icon\":\"fas fa-file-alt\",\"color\":\"info\",\"url\":\"\\/mahasiswa\\/materi\\/1\",\"action_url\":\"\\/storage\\/materi\\/file\\/BPcyXUjch9OcUlgT3RmNHAXKPdtFJjbv5a3WUbCc.pdf\",\"created_at\":\"2026-01-31 22:57:41\"}', '2026-01-31 15:57:48', '2026-01-31 15:57:41', '2026-01-31 15:57:48'),
('fd4a68c7-16be-405e-8dca-c351c89c30cb', 'App\\Notifications\\TugasBaruNotification', 'App\\Models\\User', 1, '{\"type\":\"tugas_baru\",\"title\":\"\\ud83d\\udcd8 Tugas Baru\",\"message\":\"Tugas baru: Tugas Kurikulum di kelas PIF B\",\"data\":{\"id_tugas\":10,\"judul_tugas\":\"Tugas Kurikulum\",\"kelas\":\"PIF B\",\"deadline\":\"2026-02-06T21:59:00.000000Z\",\"mata_kuliah\":\"Bahasa Inggris\",\"kode_matkul\":\"2021\",\"tipe_soal\":\"single\",\"total_soal\":1,\"url\":\"\\/mahasiswa\\/tugas\\/1\",\"dosen\":\"Dr. Rina Lestari\"},\"icon\":\"fas fa-tasks\",\"color\":\"warning\",\"created_at\":\"2026-01-31T16:53:34.645942Z\"}', '2026-01-31 16:53:42', '2026-01-31 16:53:34', '2026-01-31 16:53:42');

-- --------------------------------------------------------

--
-- Struktur dari tabel `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `presensis`
--

CREATE TABLE `presensis` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `kode_matkul` varchar(255) NOT NULL,
  `desa` varchar(255) DEFAULT NULL,
  `kecamatan` varchar(255) DEFAULT NULL,
  `kabupaten` varchar(255) DEFAULT NULL,
  `jarak_km` decimal(6,2) DEFAULT NULL,
  `jam` varchar(255) DEFAULT NULL,
  `tanggal` date DEFAULT NULL,
  `face_status` varchar(255) DEFAULT NULL,
  `face_score` int(11) DEFAULT NULL,
  `face_motion` varchar(255) DEFAULT NULL,
  `foto` varchar(255) DEFAULT NULL,
  `status` varchar(255) NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `simpan_tugas`
--

CREATE TABLE `simpan_tugas` (
  `id_simpan_tugas` bigint(20) UNSIGNED NOT NULL,
  `id_tugas` bigint(20) UNSIGNED NOT NULL,
  `id_mahasiswa` bigint(20) UNSIGNED NOT NULL,
  `id_kelas` bigint(20) UNSIGNED DEFAULT NULL,
  `jawaban` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`jawaban`)),
  `jawaban_essay` text DEFAULT NULL,
  `file_tugas` varchar(255) DEFAULT NULL,
  `nilai` decimal(5,2) DEFAULT NULL,
  `status` enum('belum_dinilai','dinilai','terlambat') NOT NULL DEFAULT 'belum_dinilai',
  `catatan_dosen` text DEFAULT NULL,
  `waktu_pengumpulan` timestamp NULL DEFAULT NULL,
  `jumlah_percobaan` int(11) NOT NULL DEFAULT 1,
  `log_aktivitas` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`log_aktivitas`)),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `simpan_tugas`
--

INSERT INTO `simpan_tugas` (`id_simpan_tugas`, `id_tugas`, `id_mahasiswa`, `id_kelas`, `jawaban`, `jawaban_essay`, `file_tugas`, `nilai`, `status`, `catatan_dosen`, `waktu_pengumpulan`, `jumlah_percobaan`, `log_aktivitas`, `created_at`, `updated_at`) VALUES
(1, 2, 1, 1, '[\"kk\"]', NULL, NULL, 100.00, 'dinilai', 'oke', '2026-01-31 15:38:44', 1, NULL, '2026-01-31 15:38:44', '2026-02-01 09:03:37');

-- --------------------------------------------------------

--
-- Struktur dari tabel `tugas`
--

CREATE TABLE `tugas` (
  `id_tugas` bigint(20) UNSIGNED NOT NULL,
  `kode_matkul` varchar(255) NOT NULL,
  `id_kelas` bigint(20) UNSIGNED NOT NULL,
  `id_dosen` bigint(20) UNSIGNED NOT NULL,
  `nama_soal` varchar(255) NOT NULL,
  `tipe_soal` varchar(50) NOT NULL,
  `soal` text NOT NULL,
  `skor_per_soal` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`skor_per_soal`)),
  `total_skor` decimal(5,2) NOT NULL DEFAULT 100.00,
  `opsi_jawaban` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`opsi_jawaban`)),
  `jawaban_benar` varchar(255) DEFAULT NULL,
  `deadline` datetime DEFAULT NULL,
  `status` enum('aktif','tidak_aktif') NOT NULL DEFAULT 'aktif',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `tugas`
--

INSERT INTO `tugas` (`id_tugas`, `kode_matkul`, `id_kelas`, `id_dosen`, `nama_soal`, `tipe_soal`, `soal`, `skor_per_soal`, `total_skor`, `opsi_jawaban`, `jawaban_benar`, `deadline`, `status`, `created_at`, `updated_at`) VALUES
(2, '2021', 1, 4, 'Tugas Tes1', 'single', '[{\"tipe_soal\":\"essay\",\"soal\":\"ddd\"}]', '[100]', 100.00, NULL, NULL, '2026-02-02 03:31:00', 'aktif', '2026-01-31 15:32:03', '2026-01-31 15:32:03'),
(10, '2021', 1, 4, 'Tugas Kurikulum', 'single', '[{\"tipe_soal\":\"essay\",\"soal\":\"oiiiiiiiiii\"}]', '[100]', 100.00, NULL, NULL, '2026-02-07 04:59:00', 'aktif', '2026-01-31 16:53:34', '2026-01-31 16:53:34');

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `nim` varchar(255) NOT NULL,
  `id_kelas_mahasiswa` bigint(20) UNSIGNED DEFAULT NULL,
  `foto` varchar(255) DEFAULT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `verification_token` varchar(64) DEFAULT NULL,
  `verification_token_expires_at` timestamp NULL DEFAULT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `nim`, `id_kelas_mahasiswa`, `foto`, `email_verified_at`, `password`, `verification_token`, `verification_token_expires_at`, `remember_token`, `created_at`, `updated_at`) VALUES
(1, 'Achmad Mustofa', 'generasiperubahan5@gmail.com', '210631100069', 57, NULL, '2026-01-31 12:31:34', '$2y$12$.UtEqneYHL0sf0tq.n6EduiguLZ9NrUGzbQbrjZrOJbbDPQxFt/7i', NULL, NULL, NULL, '2026-01-31 12:30:59', '2026-02-01 14:51:34');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `admin`
--
ALTER TABLE `admin`
  ADD PRIMARY KEY (`id_admin`),
  ADD UNIQUE KEY `admin_email_unique` (`email`);

--
-- Indeks untuk tabel `chat_messages`
--
ALTER TABLE `chat_messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `chat_messages_user_id_foreign` (`user_id`);

--
-- Indeks untuk tabel `dosen`
--
ALTER TABLE `dosen`
  ADD PRIMARY KEY (`id_dosen`),
  ADD UNIQUE KEY `dosen_nip_unique` (`nip`);

--
-- Indeks untuk tabel `dosen_kelas_akses`
--
ALTER TABLE `dosen_kelas_akses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_akses_kelas_dosen` (`kelas_id`,`dosen_diberi_akses_id`),
  ADD KEY `dosen_kelas_akses_dosen_pemilik_id_foreign` (`dosen_pemilik_id`),
  ADD KEY `dosen_kelas_akses_dosen_diberi_akses_id_foreign` (`dosen_diberi_akses_id`);

--
-- Indeks untuk tabel `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indeks untuk tabel `kelas`
--
ALTER TABLE `kelas`
  ADD PRIMARY KEY (`id_kelas`),
  ADD KEY `kelas_id_dosen_foreign` (`id_dosen`);

--
-- Indeks untuk tabel `kelas_mahasiswa`
--
ALTER TABLE `kelas_mahasiswa`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `materi`
--
ALTER TABLE `materi`
  ADD PRIMARY KEY (`id_materi`),
  ADD KEY `materi_id_kelas_pertemuan_index` (`id_kelas`,`pertemuan`);

--
-- Indeks untuk tabel `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `notifications_notifiable_type_notifiable_id_index` (`notifiable_type`,`notifiable_id`);

--
-- Indeks untuk tabel `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indeks untuk tabel `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`);

--
-- Indeks untuk tabel `presensis`
--
ALTER TABLE `presensis`
  ADD PRIMARY KEY (`id`),
  ADD KEY `presensis_user_id_foreign` (`user_id`);

--
-- Indeks untuk tabel `simpan_tugas`
--
ALTER TABLE `simpan_tugas`
  ADD PRIMARY KEY (`id_simpan_tugas`),
  ADD UNIQUE KEY `simpan_tugas_id_tugas_id_mahasiswa_unique` (`id_tugas`,`id_mahasiswa`),
  ADD KEY `simpan_tugas_id_tugas_index` (`id_tugas`),
  ADD KEY `simpan_tugas_id_mahasiswa_index` (`id_mahasiswa`),
  ADD KEY `simpan_tugas_id_kelas_index` (`id_kelas`),
  ADD KEY `simpan_tugas_status_index` (`status`),
  ADD KEY `simpan_tugas_waktu_pengumpulan_index` (`waktu_pengumpulan`);

--
-- Indeks untuk tabel `tugas`
--
ALTER TABLE `tugas`
  ADD PRIMARY KEY (`id_tugas`),
  ADD KEY `tugas_id_dosen_foreign` (`id_dosen`),
  ADD KEY `tugas_id_kelas_foreign` (`id_kelas`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`),
  ADD UNIQUE KEY `users_nim_unique` (`nim`),
  ADD KEY `users_id_kelas_mahasiswa_foreign` (`id_kelas_mahasiswa`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `admin`
--
ALTER TABLE `admin`
  MODIFY `id_admin` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `chat_messages`
--
ALTER TABLE `chat_messages`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `dosen`
--
ALTER TABLE `dosen`
  MODIFY `id_dosen` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `dosen_kelas_akses`
--
ALTER TABLE `dosen_kelas_akses`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `kelas`
--
ALTER TABLE `kelas`
  MODIFY `id_kelas` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `kelas_mahasiswa`
--
ALTER TABLE `kelas_mahasiswa`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=201;

--
-- AUTO_INCREMENT untuk tabel `materi`
--
ALTER TABLE `materi`
  MODIFY `id_materi` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT untuk tabel `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT untuk tabel `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `presensis`
--
ALTER TABLE `presensis`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `simpan_tugas`
--
ALTER TABLE `simpan_tugas`
  MODIFY `id_simpan_tugas` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `tugas`
--
ALTER TABLE `tugas`
  MODIFY `id_tugas` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `chat_messages`
--
ALTER TABLE `chat_messages`
  ADD CONSTRAINT `chat_messages_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `dosen_kelas_akses`
--
ALTER TABLE `dosen_kelas_akses`
  ADD CONSTRAINT `dosen_kelas_akses_dosen_diberi_akses_id_foreign` FOREIGN KEY (`dosen_diberi_akses_id`) REFERENCES `dosen` (`id_dosen`) ON DELETE CASCADE,
  ADD CONSTRAINT `dosen_kelas_akses_dosen_pemilik_id_foreign` FOREIGN KEY (`dosen_pemilik_id`) REFERENCES `dosen` (`id_dosen`) ON DELETE CASCADE,
  ADD CONSTRAINT `dosen_kelas_akses_kelas_id_foreign` FOREIGN KEY (`kelas_id`) REFERENCES `kelas` (`id_kelas`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `kelas`
--
ALTER TABLE `kelas`
  ADD CONSTRAINT `kelas_id_dosen_foreign` FOREIGN KEY (`id_dosen`) REFERENCES `dosen` (`id_dosen`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `presensis`
--
ALTER TABLE `presensis`
  ADD CONSTRAINT `presensis_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `simpan_tugas`
--
ALTER TABLE `simpan_tugas`
  ADD CONSTRAINT `simpan_tugas_id_kelas_foreign` FOREIGN KEY (`id_kelas`) REFERENCES `kelas` (`id_kelas`) ON DELETE SET NULL,
  ADD CONSTRAINT `simpan_tugas_id_mahasiswa_foreign` FOREIGN KEY (`id_mahasiswa`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `simpan_tugas_id_tugas_foreign` FOREIGN KEY (`id_tugas`) REFERENCES `tugas` (`id_tugas`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `tugas`
--
ALTER TABLE `tugas`
  ADD CONSTRAINT `tugas_id_dosen_foreign` FOREIGN KEY (`id_dosen`) REFERENCES `dosen` (`id_dosen`) ON DELETE CASCADE,
  ADD CONSTRAINT `tugas_id_kelas_foreign` FOREIGN KEY (`id_kelas`) REFERENCES `kelas` (`id_kelas`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_id_kelas_mahasiswa_foreign` FOREIGN KEY (`id_kelas_mahasiswa`) REFERENCES `kelas_mahasiswa` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

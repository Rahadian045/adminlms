<?php
require_once 'cors.php';
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["message" => "Method not allowed"]);
    exit;
}

// In a real app, verify token here
// $headers = getallheaders();
// ...

try {
    $stats = [];

    // Total Admins
    $stmt = $pdo->query("SELECT COUNT(*) FROM admins");
    $stats['total_admins'] = $stmt->fetchColumn();

    // Total Users
    $stmt = $pdo->query("SELECT COUNT(*) FROM users");
    $stats['total_users'] = $stmt->fetchColumn();

    // Total Dosen
    $stmt = $pdo->query("SELECT COUNT(*) FROM dosen");
    $stats['total_dosen'] = $stmt->fetchColumn();

    // Total Mahasiswa
    $stmt = $pdo->query("SELECT COUNT(*) FROM users WHERE role = 'mahasiswa'");
    $stats['total_mahasiswa'] = $stmt->fetchColumn();

    // Total Kelas
    $stmt = $pdo->query("SELECT COUNT(*) FROM kelas");
    $stats['total_kelas'] = $stmt->fetchColumn();

    // Total Mata Kuliah (materi) - based on prompt
    $stmt = $pdo->query("SELECT COUNT(*) FROM materi");
    $stats['total_materi'] = $stmt->fetchColumn();

    // Total Tugas
    $stmt = $pdo->query("SELECT COUNT(*) FROM tugas");
    $stats['total_tugas'] = $stmt->fetchColumn();

    // Total Presensi
    $stmt = $pdo->query("SELECT COUNT(*) FROM presensis");
    $stats['total_presensi'] = $stmt->fetchColumn();

    echo json_encode([
        "success" => true,
        "data" => $stats
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["message" => "Database error: " . $e->getMessage()]);
}
?>

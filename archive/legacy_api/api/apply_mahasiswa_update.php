<?php
require_once 'config/database.php';
require_once 'vendor/autoload.php'; // For potential future use, standard include

// Allow CORS
header("Access-Control-Allow-Origin: *");
header("Content-Type: text/plain");

try {
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // 1. Apply Schema Update
    $sql = file_get_contents('mahasiswa_schema_update.sql');
    $pdo->exec($sql);
    echo "Schema updated successfully for Mahasiswa table.\n";
    
    // 2. Seed Data
    $pdo->exec("TRUNCATE TABLE mahasiswa");
    
    $stm = $pdo->prepare("INSERT INTO mahasiswa (name, email, nim, id_kelas_mahasiswa, password, foto, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)");
    
    // Get class IDs for random assignment
    $classStmt = $pdo->query("SELECT id FROM classes");
    $classIds = $classStmt->fetchAll(PDO::FETCH_COLUMN);

    if (empty($classIds)) {
        echo "Warning: No classes found. Mahasiswa will have null class.\n";
    }

    $names = [
        "Citra Kirana", "Budi Santoso", "Dewi Lestari", "Eko Kurniawan", "Fajar Nugraha",
        "Gita Gutawa", "Hendra Setiawan", "Indah Permatasari", "Joko Anwar", "Kartika Putri",
        "Lukman Sardi", "Maudy Ayunda", "Nicholas Saputra", "Olla Ramlan", "Prilly Latuconsina"
    ];

    foreach ($names as $i => $name) {
        $nim = '2023' . str_pad($i + 1, 4, '0', STR_PAD_LEFT);
        $email = strtolower(str_replace(' ', '.', $name)) . '@univ.ac.id';
        $pass = password_hash('password123', PASSWORD_DEFAULT);
        $classId = !empty($classIds) ? $classIds[array_rand($classIds)] : null;
        $foto = 'default.jpg';
        $created_at = date('Y-m-d H:i:s', strtotime("-" . rand(1, 30) . " days"));

        $stm->execute([$name, $email, $nim, $classId, $pass, $foto, $created_at]);
    }

    echo "seeded " . count($names) . " mahasiswa records.\n";

} catch (PDOException $e) {
    echo "Error: " . $e->getMessage();
}
?>

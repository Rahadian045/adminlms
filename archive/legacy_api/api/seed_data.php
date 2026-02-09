<?php
require_once 'db.php';

try {
    echo "Running Seeder...<br>";

    // Clear existing data (Optional: remove this if you want to append)
    // $pdo->exec("SET FOREIGN_KEY_CHECKS = 0");
    // $pdo->exec("TRUNCATE TABLE presensis");
    // $pdo->exec("TRUNCATE TABLE simpan_tugas");
    // $pdo->exec("TRUNCATE TABLE tugas");
    // $pdo->exec("TRUNCATE TABLE materi");
    // $pdo->exec("TRUNCATE TABLE kelas_mahasiswa");
    // $pdo->exec("TRUNCATE TABLE kelas");
    // $pdo->exec("TRUNCATE TABLE dosen");
    // $pdo->exec("TRUNCATE TABLE users");
    // $pdo->exec("SET FOREIGN_KEY_CHECKS = 1");

    // 1. Create Admins
    $names = ['Admin Super', 'Admin Staff'];
    foreach ($names as $i => $name) {
        $email = "admin" . ($i+1) . "@lms.com";
        $pass = password_hash('password', PASSWORD_DEFAULT);
        
        $stmt = $pdo->prepare("INSERT IGNORE INTO admins (name, email, password) VALUES (?, ?, ?)");
        $stmt->execute([$name, $email, $pass]);
    }
    echo "Admins seeded.<br>";

    // 2. Create Dosen
    $courses = ['Algoritma', 'Web Dev', 'Mobile App', 'Kalkulus'];
    $prodis = ['Teknik Informatika', 'Sistem Informasi', 'Manajemen Informatika'];
    for ($i = 1; $i <= 5; $i++) {
        $name = "Dosen Pengampu " . $i;
        $email = "dosen$i@lms.com";
        $pass = password_hash('password', PASSWORD_DEFAULT);
        $nip = "100" . $i;
        $matkul = $courses[array_rand($courses)];
        $prodi = $prodis[array_rand($prodis)];
        
        $stmt = $pdo->prepare("INSERT IGNORE INTO dosen (nama, nip, matkul, prodi, password) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$name, $nip, $matkul, $prodi, $pass]);
    }
    echo "Dosen seeded.<br>";

    // 3. Create Mahasiswa (General Users)
    for ($i = 1; $i <= 20; $i++) {
        $name = "Student " . $i;
        $email = "student$i@lms.com";
        $pass = password_hash('password', PASSWORD_DEFAULT);
        
        $stmt = $pdo->prepare("INSERT IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, 'mahasiswa')");
        $stmt->execute([$name, $email, $pass]);
    }
    echo "Mahasiswa seeded.<br>";

    // 4. Create Classes
    $class_samples = [
        ['IF-3A', 'MK001', 'PBO', 'Teknik Informatika', '2023'],
        ['SI-1B', 'MK002', 'Basis Data', 'Sistem Informasi', '2024'],
        ['MI-5A', 'MK003', 'E-Business', 'Manajemen Informatika', '2022'],
        ['IF-2C', 'MK004', 'Struktur Data', 'Teknik Informatika', '2024']
    ];
    
    // Get Dosen IDs
    $dosen_ids = $pdo->query("SELECT id_dosen FROM dosen")->fetchAll(PDO::FETCH_COLUMN);
    
    if (!empty($dosen_ids)) {
        foreach ($class_samples as $cs) {
            $dosen_id = $dosen_ids[array_rand($dosen_ids)];
            $stmt = $pdo->prepare("INSERT INTO kelas (nama_kelas, kode_mata_kuliah, nama_mata_kuliah, prodi, angkatan, id_dosen, id_kelas_mahasiswa) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([$cs[0], $cs[1], $cs[2], $cs[3], $cs[4], $dosen_id, $cs[0]]);
        }
    }
    echo "Classes seeded.<br>";

    echo "<b>Seeding Complete!</b> Login with admin1@lms.com / password";

} catch (PDOException $e) {
    die("Seeding Error: " . $e->getMessage());
}
?>

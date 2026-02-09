<?php
require_once 'db.php';

try {
    $sql = file_get_contents('db_schema_update.sql');
    $pdo->exec($sql);
    echo "Schema updated successfully to match LMS Pengguna structure.";
    
    // Quick re-seed for Dosen to match new structure
    $pdo->exec("TRUNCATE TABLE dosen");
    
    $stm = $pdo->prepare("INSERT INTO dosen (nama, nip, matkul, prodi, password, gambar) VALUES (?, ?, ?, ?, ?, ?)");
    
    $subjects = ['Algoritma', 'Basis Data', 'Pemrograman Web', 'Jaringan Komputer', 'AI'];
    $prodis = ['Teknik Informatika', 'Sistem Informasi', 'Manajemen Informatika'];
    
    for ($i=1; $i<=5; $i++) {
        $nama = "Dosen $i";
        $nip = "19900$i";
        $matkul = $subjects[array_rand($subjects)];
        $prodi = $prodis[array_rand($prodis)];
        $pass = password_hash('password', PASSWORD_DEFAULT);
        $gambar = 'dosen.jpg';
        
        $stm->execute([$nama, $nip, $matkul, $prodi, $pass, $gambar]);
    }
    echo "<br>Dosen data re-seeded with new structure.";

} catch (PDOException $e) {
    echo "Error updating schema: " . $e->getMessage();
}
?>

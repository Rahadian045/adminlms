<?php
$host = 'localhost';
$username = 'root';
$password = '';

try {
    // Connect without DB name
    $pdo = new PDO("mysql:host=$host", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Create DB
    $pdo->exec("CREATE DATABASE IF NOT EXISTS lms_admin");
    echo "Database 'lms_admin' created successfully.<br>";

    // Select DB
    $pdo->exec("USE lms_admin");

    // Read schema
    $schema = file_get_contents(__DIR__ . '/db_schema.sql');
    
    // Execute schema (split by ;)
    // Note: This is a simple splitter, might break on complex stored procs but fine for this schema
    $statements = array_filter(array_map('trim', explode(';', $schema)));

    foreach ($statements as $stmt) {
        if (!empty($stmt)) {
            $pdo->exec($stmt);
        }
    }
    echo "Tables created successfully.<br>";
    
    // Create Default Admin
    $password = password_hash('admin123', PASSWORD_DEFAULT);
    $check = $pdo->query("SELECT * FROM admins WHERE email = 'admin@lms.com'");
    if ($check->rowCount() == 0) {
        $sql = "INSERT INTO admins (name, email, password) VALUES ('Super Admin', 'admin@lms.com', '$password')";
        $pdo->exec($sql);
        echo "Default admin created (admin@lms.com / admin123).<br>";
    } else {
        echo "Default admin already exists.<br>";
    }

} catch (PDOException $e) {
    die("DB Error: " . $e->getMessage());
}
?>

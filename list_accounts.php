<?php
try {
    $pdo = new PDO('mysql:host=127.0.0.1;dbname=lms_fkip', 'root', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    echo "=== RECENT USERS ===\n";
    $stmt = $pdo->query("SELECT name, email, verification_token, email_verified_at FROM users ORDER BY id DESC LIMIT 5");
    while($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        echo "Name: {$row['name']} | Email: {$row['email']} | Token: {$row['verification_token']} | Verified: " . ($row['email_verified_at'] ? "YES" : "NO") . "\n";
    }
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}

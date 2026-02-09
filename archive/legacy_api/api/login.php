<?php
require_once 'cors.php';
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["message" => "Method not allowed"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"));

if (!isset($data->email) || !isset($data->password)) {
    http_response_code(400);
    echo json_encode(["message" => "Incomplete data"]);
    exit;
}

$email = $data->email;
$password = $data->password;

// Check in admins table
$query = "SELECT * FROM admins WHERE email = :email LIMIT 1";
$stmt = $pdo->prepare($query);
$stmt->bindParam(":email", $email);
$stmt->execute();

if ($stmt->rowCount() > 0) {
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if (password_verify($password, $row['password'])) {
        // Authenticated
        $token = bin2hex(random_bytes(32)); // Simple token for now (MVP)
        // In real app, store token in DB with expiration
        
        // Remove password from response
        unset($row['password']);
        
        echo json_encode([
            "success" => true,
            "message" => "Login successful",
            "token" => $token,
            "user" => $row
        ]);
    } else {
        http_response_code(401);
        echo json_encode(["message" => "Invalid credentials"]);
    }
} else {
    http_response_code(401);
    echo json_encode(["message" => "Invalid credentials"]);
}
?>

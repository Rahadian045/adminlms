<?php
require_once 'cors.php';
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'GET':
        $stmt = $pdo->query("SELECT id, name, email, created_at FROM admins ORDER BY created_at DESC");
        echo json_encode(["success" => true, "data" => $stmt->fetchAll()]);
        break;

    case 'POST':
        $stmt = $pdo->prepare("INSERT INTO admins (name, email, password) VALUES (?, ?, ?)");
        $pass = password_hash($input['password'], PASSWORD_DEFAULT);
        $stmt->execute([$input['name'], $input['email'], $pass]);
        echo json_encode(["success" => true, "message" => "Admin created"]);
        break;

    case 'DELETE':
        $id = $_GET['id'];
        $pdo->prepare("DELETE FROM admins WHERE id = ?")->execute([$id]);
        echo json_encode(["success" => true, "message" => "Admin deleted"]);
        break;
}
?>

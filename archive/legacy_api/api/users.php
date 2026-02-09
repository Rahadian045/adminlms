<?php
require_once 'cors.php';
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];

// Helper to get input data
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'GET':
        // List users
        try {
            $stmt = $pdo->query("SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC");
            $users = $stmt->fetchAll();
            echo json_encode(["success" => true, "data" => $users]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => $e->getMessage()]);
        }
        break;

    case 'POST':
        // Create user
        if (!isset($input['name']) || !isset($input['email']) || !isset($input['password'])) {
            http_response_code(400);
            echo json_encode(["message" => "Missing fields"]);
            exit;
        }
        
        try {
            $hash = password_hash($input['password'], PASSWORD_DEFAULT);
            $role = isset($input['role']) ? $input['role'] : 'mahasiswa';
            
            $stmt = $pdo->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
            $stmt->execute([$input['name'], $input['email'], $hash, $role]);
            
            echo json_encode(["success" => true, "message" => "User created", "id" => $pdo->lastInsertId()]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => $e->getMessage()]);
        }
        break;

    case 'PUT':
        // Update user
        if (!isset($input['id'])) {
            http_response_code(400);
            echo json_encode(["message" => "ID required"]);
            exit;
        }

        try {
            $fields = [];
            $params = [];
            
            if (isset($input['name'])) { $fields[] = "name = ?"; $params[] = $input['name']; }
            if (isset($input['role'])) { $fields[] = "role = ?"; $params[] = $input['role']; }
            // Password update logic if needed
            if (isset($input['password']) && !empty($input['password'])) {
                $fields[] = "password = ?"; 
                $params[] = password_hash($input['password'], PASSWORD_DEFAULT);
            }
            
            if (empty($fields)) {
                echo json_encode(["success" => true, "message" => "Nothing to update"]);
                exit;
            }
            
            $params[] = $input['id'];
            $sql = "UPDATE users SET " . implode(", ", $fields) . " WHERE id = ?";
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            
            echo json_encode(["success" => true, "message" => "User updated"]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => $e->getMessage()]);
        }
        break;

    case 'DELETE':
        // Delete user
        // Usually passed via query param or input. Let's support query param ?id=
        $id = isset($_GET['id']) ? $_GET['id'] : (isset($input['id']) ? $input['id'] : null);
        
        if (!$id) {
            http_response_code(400);
            echo json_encode(["message" => "ID required"]);
            exit;
        }

        try {
            $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["success" => true, "message" => "User deleted"]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => $e->getMessage()]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed"]);
        break;
}
?>

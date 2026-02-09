<?php
require_once 'cors.php';
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'GET':
        try {
            // Select matching the new schema
            $stmt = $pdo->query("SELECT id, name, email, nim, id_kelas_mahasiswa, foto, created_at FROM users ORDER BY created_at DESC");
            echo json_encode(["success" => true, "data" => $stmt->fetchAll()]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => $e->getMessage()]);
        }
        break;

    case 'POST':
        // Insert matching new schema: name, email, nim, id_kelas_mahasiswa, password
        if (!isset($input['name']) || !isset($input['email']) || !isset($input['nim']) || !isset($input['password'])) {
            http_response_code(400);
            echo json_encode(["message" => "Missing required fields (name, email, nim, password)"]);
            exit;
        }
        
        try {
            $hash = password_hash($input['password'], PASSWORD_DEFAULT);
            $foto = 'default_mahasiswa.png';
            
            $stmt = $pdo->prepare("INSERT INTO users (name, email, nim, id_kelas_mahasiswa, password, foto) VALUES (?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $input['name'], 
                $input['email'], 
                $input['nim'], 
                $input['id_kelas_mahasiswa'] ?? null, 
                $hash, 
                $foto
            ]);
            
            echo json_encode(["success" => true, "message" => "Mahasiswa created", "id" => $pdo->lastInsertId()]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => $e->getMessage()]);
        }
        break;

    case 'PUT':
        if (!isset($input['id'])) {
            http_response_code(400);
            echo json_encode(["message" => "ID required"]);
            exit;
        }
        try {
            $fields = ["name = ?", "email = ?", "nim = ?"];
            $params = [$input['name'], $input['email'], $input['nim']];
            
            if (isset($input['id_kelas_mahasiswa'])) {
                $fields[] = "id_kelas_mahasiswa = ?";
                $params[] = $input['id_kelas_mahasiswa'];
            }

            if (isset($input['password']) && !empty($input['password'])) {
                $fields[] = "password = ?";
                $params[] = password_hash($input['password'], PASSWORD_DEFAULT);
            }
            
            $params[] = $input['id'];
            $sql = "UPDATE users SET " . implode(", ", $fields) . " WHERE id = ?";
            $pdo->prepare($sql)->execute($params);
            
            echo json_encode(["success" => true, "message" => "Mahasiswa updated"]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => $e->getMessage()]);
        }
        break;

    case 'DELETE':
        $id = isset($_GET['id']) ? $_GET['id'] : null;
        if (!$id) {
            http_response_code(400);
            echo json_encode(["message" => "ID required"]);
            exit;
        }
        try {
            $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["success" => true, "message" => "Mahasiswa deleted"]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => $e->getMessage()]);
        }
        break;
}
?>

<?php
require_once 'cors.php';
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'GET':
        // Fetch matching the new schema
        $stmt = $pdo->query("SELECT * FROM dosen ORDER BY created_at DESC");
        echo json_encode(["success" => true, "data" => $stmt->fetchAll()]);
        break;

    case 'POST':
        // Insert matching new schema: nama, nip, matkul, prodi, password, gambar
        try {
            $stmt = $pdo->prepare("INSERT INTO dosen (nama, nip, matkul, prodi, password, gambar) VALUES (?, ?, ?, ?, ?, ?)");
            $pass = password_hash($input['password'], PASSWORD_DEFAULT);
            $gambar = 'default.jpg'; // Placeholder for now
            $stmt->execute([
                $input['nama'],
                $input['nip'],
                $input['matkul'],
                $input['prodi'],
                $pass,
                $gambar
            ]);
            echo json_encode(["success" => true, "message" => "Dosen created"]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => $e->getMessage()]);
        }
        break;

    case 'PUT':
        // Update
        $id = $input['id_dosen'];
        $fields = [];
        $params = [];
        
        if (isset($input['nama'])) { $fields[] = "nama=?"; $params[] = $input['nama']; }
        if (isset($input['nip'])) { $fields[] = "nip=?"; $params[] = $input['nip']; }
        if (isset($input['matkul'])) { $fields[] = "matkul=?"; $params[] = $input['matkul']; }
        if (isset($input['prodi'])) { $fields[] = "prodi=?"; $params[] = $input['prodi']; }
        
        if (!empty($fields)) {
            $params[] = $id;
            $sql = "UPDATE dosen SET " . implode(", ", $fields) . " WHERE id_dosen=?";
            $pdo->prepare($sql)->execute($params);
        }
        echo json_encode(["success" => true, "message" => "Dosen updated"]);
        break;

    case 'DELETE':
        $id = $_GET['id'];
        $pdo->prepare("DELETE FROM dosen WHERE id_dosen = ?")->execute([$id]);
        echo json_encode(["success" => true, "message" => "Dosen deleted"]);
        break;
}
?>

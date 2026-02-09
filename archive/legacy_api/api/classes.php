<?php
require_once 'cors.php';
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

switch ($method) {
    case 'GET':
        try {
            // Join with Lecturer (Dosen) name
            $sql = "SELECT k.*, d.nama as dosen_name 
                    FROM kelas k 
                    LEFT JOIN dosen d ON k.id_dosen = d.id_dosen 
                    ORDER BY k.created_at DESC";
            $stmt = $pdo->query($sql);
            $data = $stmt->fetchAll();
            echo json_encode(["success" => true, "data" => $data]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => $e->getMessage()]);
        }
        break;

    case 'POST':
        if (!isset($input['nama_kelas'])) {
            http_response_code(400);
            echo json_encode(["message" => " nama_kelas is required"]);
            exit;
        }
        try {
            $sql = "INSERT INTO kelas (nama_kelas, kode_mata_kuliah, nama_mata_kuliah, prodi, angkatan, id_dosen, id_kelas_mahasiswa) 
                    VALUES (?, ?, ?, ?, ?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $input['nama_kelas'],
                $input['kode_mata_kuliah'] ?? '',
                $input['nama_mata_kuliah'] ?? '',
                $input['prodi'] ?? '',
                $input['angkatan'] ?? '',
                $input['id_dosen'] ?? null,
                $input['id_kelas_mahasiswa'] ?? ''
            ]);
            
            echo json_encode(["success" => true, "message" => "Class created", "id" => $pdo->lastInsertId()]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => $e->getMessage()]);
        }
        break;

    case 'PUT':
        if (!isset($input['id_kelas'])) {
            http_response_code(400);
            echo json_encode(["message" => "id_kelas is required"]);
            exit;
        }
        try {
            $sql = "UPDATE kelas SET 
                    nama_kelas = ?, 
                    kode_mata_kuliah = ?, 
                    nama_mata_kuliah = ?, 
                    prodi = ?, 
                    angkatan = ?, 
                    id_dosen = ?, 
                    id_kelas_mahasiswa = ? 
                    WHERE id_kelas = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $input['nama_kelas'],
                $input['kode_mata_kuliah'] ?? '',
                $input['nama_mata_kuliah'] ?? '',
                $input['prodi'] ?? '',
                $input['angkatan'] ?? '',
                $input['id_dosen'] ?? null,
                $input['id_kelas_mahasiswa'] ?? '',
                $input['id_kelas']
            ]);
            echo json_encode(["success" => true, "message" => "Class updated"]);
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
            $stmt = $pdo->prepare("DELETE FROM kelas WHERE id_kelas = ?");
            $stmt->execute([$id]);
            echo json_encode(["success" => true, "message" => "Class deleted"]);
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

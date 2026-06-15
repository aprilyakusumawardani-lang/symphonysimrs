<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config.php';
session_start();

// Get all pasien or single pasien by ID
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : null;
    
    if ($id) {
        // Get single pasien
        $sql = "SELECT * FROM pasien WHERE id = $id";
    } else {
        // For non-admin users, only return patients created by the logged-in user
        $user_id = isset($_SESSION['user_id']) ? intval($_SESSION['user_id']) : null;
        $user_role = isset($_SESSION['role']) ? $_SESSION['role'] : null;

        if (!$user_id) {
            // Not logged in: return empty set
            echo json_encode([
                'status' => 'success',
                'data' => [],
                'count' => 0
            ]);
            exit;
        }

        if ($user_role === 'admin') {
            $sql = "SELECT * FROM pasien ORDER BY created_at DESC";
        } else {
            $sql = "SELECT * FROM pasien WHERE created_by = $user_id ORDER BY created_at DESC";
        }
    }
    
    $result = $conn->query($sql);
    
    if ($result->num_rows > 0) {
        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
        echo json_encode([
            'status' => 'success',
            'data' => $id ? $data[0] : $data,
            'count' => count($data)
        ]);
    } else {
        echo json_encode([
            'status' => 'success',
            'data' => $id ? null : [],
            'message' => 'No data found'
        ]);
    }
} else {
    echo json_encode([
        'status' => 'error',
        'message' => 'Invalid request method'
    ]);
}
?>

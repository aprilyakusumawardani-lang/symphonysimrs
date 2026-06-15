<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config.php';
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Get all audit logs
    $sql = "SELECT al.*, u.username FROM audit_logs al 
            LEFT JOIN users u ON al.user_id = u.id 
            ORDER BY al.created_at DESC 
            LIMIT 1000";
    
    $result = $conn->query($sql);
    $logs = [];
    
    if ($result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $logs[] = $row;
        }
    }
    
    echo json_encode([
        'status' => 'success',
        'data' => $logs,
        'count' => count($logs)
    ]);
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Create new audit log
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!isset($data['action']) || !isset($data['module'])) {
        echo json_encode([
            'status' => 'error',
            'message' => 'Action and module are required'
        ]);
        exit;
    }
    
    $user_id = isset($_SESSION['user_id']) ? intval($_SESSION['user_id']) : null;
    $action = $conn->real_escape_string($data['action']);
    $module = $conn->real_escape_string($data['module']);
    $details = isset($data['details']) ? $conn->real_escape_string($data['details']) : '';
    $ip_address = $_SERVER['REMOTE_ADDR'];
    
    $sql = "INSERT INTO audit_logs (user_id, action, module, details, ip_address) 
            VALUES (" . ($user_id ? $user_id : "NULL") . ", '$action', '$module', '$details', '$ip_address')";
    
    if ($conn->query($sql) === TRUE) {
        echo json_encode([
            'status' => 'success',
            'message' => 'Audit log created successfully'
        ]);
    } else {
        echo json_encode([
            'status' => 'error',
            'message' => 'Error: ' . $conn->error
        ]);
    }
} else {
    echo json_encode([
        'status' => 'error',
        'message' => 'Invalid request method'
    ]);
}
?>

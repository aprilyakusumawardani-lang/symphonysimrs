<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: PUT');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config.php';

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (!isset($data['id'])) {
        echo json_encode([
            'status' => 'error',
            'message' => 'ID is required'
        ]);
        exit;
    }
    
    $id = intval($data['id']);
    
    // Build UPDATE query dynamically
    $updates = [];
    $allowed_fields = ['noRM', 'nama', 'nik', 'tglLahir', 'usia', 'jk', 'penjamin', 'klinik', 'pelayanan', 'tensi', 'nadi', 'suhu', 's', 'o', 'a', 'p', 'koding', 'icdUtama', 'icdSekunder', 'rak', 'scanPDF', 'lengkap'];
    
    foreach ($allowed_fields as $field) {
        if (isset($data[$field])) {
            $value = $data[$field];
            if (in_array($field, ['pelayanan', 'koding', 'scanPDF', 'lengkap'])) {
                $value = $value ? 1 : 0;
            } else {
                $value = $conn->real_escape_string($value);
                $value = "'$value'";
            }
            $updates[] = "$field = $value";
        }
    }
    
    if (empty($updates)) {
        echo json_encode([
            'status' => 'error',
            'message' => 'No fields to update'
        ]);
        exit;
    }
    
    $sql = "UPDATE pasien SET " . implode(', ', $updates) . " WHERE id = $id";
    
    if ($conn->query($sql) === TRUE) {
        echo json_encode([
            'status' => 'success',
            'message' => 'Patient updated successfully'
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

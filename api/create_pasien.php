<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config.php';
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    // Validate required fields
    if (!isset($data['noRM']) || !isset($data['nama'])) {
        echo json_encode([
            'status' => 'error',
            'message' => 'noRM and nama are required'
        ]);
        exit;
    }
    
    // Prepare values
    $noRM = $conn->real_escape_string($data['noRM']);
    $nama = $conn->real_escape_string($data['nama']);
    $nik = isset($data['nik']) ? $conn->real_escape_string($data['nik']) : '';
    $tglLahir = isset($data['tglLahir']) ? $conn->real_escape_string($data['tglLahir']) : null;
    $usia = isset($data['usia']) ? intval($data['usia']) : 0;
    $jk = isset($data['jk']) ? $conn->real_escape_string($data['jk']) : '';
    $penjamin = isset($data['penjamin']) ? $conn->real_escape_string($data['penjamin']) : '';
    $klinik = isset($data['klinik']) ? $conn->real_escape_string($data['klinik']) : '';
    $pelayanan = isset($data['pelayanan']) ? ($data['pelayanan'] ? 1 : 0) : 0;
    $tensi = isset($data['tensi']) ? $conn->real_escape_string($data['tensi']) : '';
    $nadi = isset($data['nadi']) ? intval($data['nadi']) : 0;
    $suhu = isset($data['suhu']) ? floatval($data['suhu']) : 0;
    $s = isset($data['s']) ? $conn->real_escape_string($data['s']) : '';
    $o = isset($data['o']) ? $conn->real_escape_string($data['o']) : '';
    $a = isset($data['a']) ? $conn->real_escape_string($data['a']) : '';
    $p = isset($data['p']) ? $conn->real_escape_string($data['p']) : '';
    $koding = isset($data['koding']) ? ($data['koding'] ? 1 : 0) : 0;
    $icdUtama = isset($data['icdUtama']) ? $conn->real_escape_string($data['icdUtama']) : '';
    $icdSekunder = isset($data['icdSekunder']) ? $conn->real_escape_string($data['icdSekunder']) : '';
    $rak = isset($data['rak']) ? $conn->real_escape_string($data['rak']) : '';
    $scanPDF = isset($data['scanPDF']) ? ($data['scanPDF'] ? 1 : 0) : 0;
    $lengkap = isset($data['lengkap']) ? ($data['lengkap'] ? 1 : 0) : 0;
    // Attach creator (from session) if available
    $created_by = isset($_SESSION['user_id']) ? intval($_SESSION['user_id']) : 'NULL';
    
    // Insert data
        $sql = "INSERT INTO pasien (noRM, nama, nik, tglLahir, usia, jk, penjamin, klinik, pelayanan, tensi, nadi, suhu, s, o, a, p, koding, icdUtama, icdSekunder, rak, scanPDF, lengkap, created_by) 
            VALUES ('$noRM', '$nama', '$nik', '$tglLahir', $usia, '$jk', '$penjamin', '$klinik', $pelayanan, '$tensi', $nadi, $suhu, '$s', '$o', '$a', '$p', $koding, '$icdUtama', '$icdSekunder', '$rak', $scanPDF, $lengkap, " . ($created_by === 'NULL' ? 'NULL' : $created_by) . ")";
    
    if ($conn->query($sql) === TRUE) {
        echo json_encode([
            'status' => 'success',
            'message' => 'Patient created successfully',
            'id' => $conn->insert_id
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

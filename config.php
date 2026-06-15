<?php
// Database Configuration
define('DB_HOST', 'localhost');          // Your database host
define('DB_USER', 'root');               // Your phpMyAdmin username
define('DB_PASS', '');                   // Your phpMyAdmin password (usually empty for localhost)
define('DB_NAME', 'simrs_db');           // Your database name

// Create connection
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);

// Check connection
if ($conn->connect_error) {
    die(json_encode([
        'status' => 'error',
        'message' => 'Connection failed: ' . $conn->connect_error
    ]));
}

// Set charset to UTF-8
$conn->set_charset("utf8mb4");

// Return connection
?>

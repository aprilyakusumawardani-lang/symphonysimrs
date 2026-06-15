<?php
header('Content-Type: text/html; charset=utf-8');

require_once 'config.php';

echo "<h1>Database Migration: Add created_by column</h1>";
echo "<hr>";

// Check if created_by column exists
$result = $conn->query("SHOW COLUMNS FROM pasien LIKE 'created_by'");

if ($result && $result->num_rows > 0) {
    echo "<p style='color: green; font-weight: bold;'>✓ Column 'created_by' already exists. No migration needed.</p>";
} else {
    echo "<p>Adding 'created_by' column to pasien table...</p>";
    
    // Add created_by column with default NULL
    if ($conn->query("ALTER TABLE pasien ADD COLUMN created_by INT DEFAULT NULL AFTER id") === TRUE) {
        echo "<p style='color: green;'>✓ Column 'created_by' added successfully.</p>";
    } else {
        echo "<p style='color: red;'>✗ Error adding column: " . $conn->error . "</p>";
        exit;
    }
}

// Update existing rows to set created_by = 1 (admin)
echo "<p>Updating existing patients to assign to admin (user_id = 1)...</p>";

$update_result = $conn->query("UPDATE pasien SET created_by = 1 WHERE created_by IS NULL");
if ($update_result) {
    $affected = $conn->affected_rows;
    echo "<p style='color: green;'>✓ Updated $affected patient record(s) to created_by = 1.</p>";
} else {
    echo "<p style='color: red;'>✗ Error updating records: " . $conn->error . "</p>";
    exit;
}

// Verify the change
$verify = $conn->query("SELECT COUNT(*) as total, COUNT(created_by) as with_owner FROM pasien");
if ($verify) {
    $row = $verify->fetch_assoc();
    echo "<p><strong>Verification:</strong></p>";
    echo "<ul>";
    echo "<li>Total patients: " . $row['total'] . "</li>";
    echo "<li>Patients with owner: " . $row['with_owner'] . "</li>";
    echo "</ul>";
}

echo "<hr>";
echo "<p style='color: green; font-weight: bold;'>✓ Migration completed successfully!</p>";
echo "<p><a href='index.html'>← Back to Application</a></p>";

?>

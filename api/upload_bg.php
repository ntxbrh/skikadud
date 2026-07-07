<?php
require_once 'db.php';
header('Content-Type: application/json');

// Must be admin
if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
    echo json_encode(['success' => false, 'error' => 'Unauthorized - not logged in as admin']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'error' => 'Invalid method']);
    exit;
}

// Check file was sent
if (!isset($_FILES['bg_image']) || $_FILES['bg_image']['error'] !== UPLOAD_ERR_OK) {
    $err_code = $_FILES['bg_image']['error'] ?? 'no file';
    echo json_encode(['success' => false, 'error' => "Upload error code: $err_code"]);
    exit;
}

// Check file type
$allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
$file_type = mime_content_type($_FILES['bg_image']['tmp_name']);
if (!in_array($file_type, $allowed_types)) {
    echo json_encode(['success' => false, 'error' => "Invalid file type: $file_type"]);
    exit;
}

// Ensure uploads dir exists and is writable
$uploads_dir = __DIR__ . '/../uploads';
if (!is_dir($uploads_dir)) {
    mkdir($uploads_dir, 0777, true);
}
@chmod($uploads_dir, 0777);

if (!is_writable($uploads_dir)) {
    echo json_encode(['success' => false, 'error' => "Uploads folder is not writable: $uploads_dir"]);
    exit;
}

// Ensure db dir exists and is writable
$db_dir = __DIR__ . '/../db';
if (!is_dir($db_dir)) {
    mkdir($db_dir, 0777, true);
}
@chmod($db_dir, 0777);

if (!is_writable($db_dir)) {
    echo json_encode(['success' => false, 'error' => "DB folder is not writable: $db_dir"]);
    exit;
}

// Save the image
$ext = pathinfo($_FILES['bg_image']['name'], PATHINFO_EXTENSION);
$filename = 'bg_' . time() . '.' . $ext;
$dest = $uploads_dir . '/' . $filename;

if (move_uploaded_file($_FILES['bg_image']['tmp_name'], $dest)) {
    @chmod($dest, 0777);
    $image_path = 'uploads/' . $filename;

    // Save path to bg.txt
    $bg_txt_path = $db_dir . '/bg.txt';
    $write_result = file_put_contents($bg_txt_path, $image_path);
    if ($write_result === false) {
        echo json_encode(['success' => false, 'error' => "Image saved but could not write bg.txt at: $bg_txt_path"]);
        exit;
    }
    @chmod($bg_txt_path, 0777);

    echo json_encode(['success' => true, 'path' => $image_path]);
} else {
    echo json_encode(['success' => false, 'error' => "Failed to move uploaded file to: $dest"]);
}
?>

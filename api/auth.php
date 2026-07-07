<?php
require_once 'db.php';
header('Content-Type: application/json');

$admin_password = 'shickadushadmin'; // Simple hardcoded password

$action = $_GET['action'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    if ($action === 'login') {
        $pass = $data['password'] ?? '';
        if ($pass === $admin_password) {
            $_SESSION['admin_logged_in'] = true;
            echo json_encode(['success' => true]);
        } else {
            echo json_encode(['success' => false, 'error' => 'Incorrect password']);
        }
    }
} else if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if ($action === 'check') {
        echo json_encode(['logged_in' => isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true]);
    } else if ($action === 'logout') {
        session_destroy();
        echo json_encode(['success' => true]);
    }
}
?>

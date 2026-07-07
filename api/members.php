<?php
require_once 'db.php';
header('Content-Type: application/json');

$method = $_SERVER['REQUEST_METHOD'];

// Helper to check admin
function isAdmin() {
    return isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
}

if ($method === 'GET') {
    // Fetch members and groups
    $action = $_GET['action'] ?? 'all';
    
    if ($action === 'all') {
        // Get groups
        $stmt_groups = $db->query("SELECT * FROM groups");
        $groups = $stmt_groups->fetchAll(PDO::FETCH_ASSOC);
        
        // Get members
        $stmt_members = $db->query("SELECT * FROM members");
        $members = $stmt_members->fetchAll(PDO::FETCH_ASSOC);
        
        $data = [];
        foreach ($groups as $g) {
            $g['members'] = [];
            foreach ($members as $m) {
                if ($m['group_id'] == $g['id']) {
                    $g['members'][] = $m;
                }
            }
            $data[] = $g;
        }
        echo json_encode(['success' => true, 'data' => $data, 'groups' => $groups, 'admin' => isAdmin()]);
    }
} elseif ($method === 'POST') {
    if (!isAdmin()) {
        echo json_encode(['success' => false, 'error' => 'Unauthorized']);
        exit;
    }
    
    $action = $_POST['action'] ?? '';
    
    if ($action === 'add' || $action === 'edit') {
        $id = $_POST['id'] ?? null;
        $name = $_POST['name'] ?? '';
        $role = $_POST['role'] ?? 'Member';
        $group_id = $_POST['group_id'] ?? 1;
        $social_link = $_POST['social_link'] ?? '';
        $status = $_POST['status'] ?? 'Active';
        
        // Handle image upload
        $image_path = $_POST['existing_image'] ?? '';
        if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
            $filename = uniqid() . '.' . $ext;
            $dest = '../uploads/' . $filename;
            if (move_uploaded_file($_FILES['image']['tmp_name'], $dest)) {
                chmod($dest, 0777);
                $image_path = 'uploads/' . $filename;
            }
        }
        
        if ($action === 'add') {
            $stmt = $db->prepare("INSERT INTO members (group_id, name, role, social_link, status, image_path) VALUES (?, ?, ?, ?, ?, ?)");
            $stmt->execute([$group_id, $name, $role, $social_link, $status, $image_path]);
        } else {
            if ($image_path) {
                $stmt = $db->prepare("UPDATE members SET group_id=?, name=?, role=?, social_link=?, status=?, image_path=? WHERE id=?");
                $stmt->execute([$group_id, $name, $role, $social_link, $status, $image_path, $id]);
            } else {
                $stmt = $db->prepare("UPDATE members SET group_id=?, name=?, role=?, social_link=?, status=? WHERE id=?");
                $stmt->execute([$group_id, $name, $role, $social_link, $status, $id]);
            }
        }
        echo json_encode(['success' => true]);
    } elseif ($action === 'delete') {
        $id = $_POST['id'] ?? null;
        if ($id) {
            $stmt = $db->prepare("DELETE FROM members WHERE id=?");
            $stmt->execute([$id]);
            echo json_encode(['success' => true]);
        }
    }
}
?>

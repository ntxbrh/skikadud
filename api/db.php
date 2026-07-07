<?php
// Start session for auth
if (session_status() == PHP_SESSION_NONE) {
    session_start();
}

$db_file = __DIR__ . '/../db/database.sqlite';
$is_new_db = !file_exists($db_file);

try {
    $db = new PDO("sqlite:" . $db_file);
    // Set error mode to exceptions
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    if ($is_new_db || filesize($db_file) === 0) {
        chmod($db_file, 0777);
        // Initialize tables
        $db->exec("
            CREATE TABLE IF NOT EXISTS groups (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT
            );

            CREATE TABLE IF NOT EXISTS members (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                group_id INTEGER,
                name TEXT NOT NULL,
                role TEXT,
                social_link TEXT,
                status TEXT DEFAULT 'Active',
                image_path TEXT,
                FOREIGN KEY (group_id) REFERENCES groups(id)
            );
        ");

        // Insert default groups for Shickadushstyle
        $db->exec("
            INSERT INTO groups (name, description) VALUES ('Founders', 'The visionary leaders of Shickadush');
            INSERT INTO groups (name, description) VALUES ('Executives', 'Core executive members');
            INSERT INTO groups (name, description) VALUES ('Associates', 'General associates');
        ");
    }

} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => "Database Connection Error: " . $e->getMessage()]);
    exit();
}
?>

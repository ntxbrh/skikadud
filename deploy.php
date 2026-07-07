<?php
$ftp_server = "ftpupload.net";
$ftp_user_name = "if0_41550525";
$ftp_user_pass = "JWQwsayktDEQ";

echo "Connecting to $ftp_server...\n";
$conn_id = ftp_connect($ftp_server);

if (!$conn_id) {
    die("Could not connect to $ftp_server\n");
}

if (@ftp_login($conn_id, $ftp_user_name, $ftp_user_pass)) {
    echo "Connected as $ftp_user_name\n";
    ftp_pasv($conn_id, true);

    if (ftp_chdir($conn_id, "htdocs")) {
        echo "Changed directory to htdocs.\n";
    } else {
        die("Couldn't change directory to htdocs\n");
    }

    echo "Deleting index2.html if it exists...\n";
    @ftp_delete($conn_id, "index2.html");
    
    // Directory mapping for upload
    function upload_folder($conn_id, $local_dir, $remote_dir) {
        $files = scandir($local_dir);
        foreach ($files as $file) {
            if ($file != "." && $file != ".." && $file != "deploy.php" && $file != "unzipper.php" && $file != ".DS_Store") {
                $local_path = $local_dir . '/' . $file;
                $remote_path = $remote_dir . '/' . $file;
                
                if (is_dir($local_path)) {
                    echo "Creating remote directory: $remote_path\n";
                    @ftp_mkdir($conn_id, $remote_path);
                    upload_folder($conn_id, $local_path, $remote_path);
                } else {
                    echo "Uploading: $local_path...\n";
                    if (ftp_put($conn_id, $remote_path, $local_path, FTP_BINARY)) {
                        echo "  [OK] $file\n";
                    } else {
                        echo "  [FAIL] $file\n";
                    }
                }
            }
        }
    }
    
    echo "Starting upload process...\n";
    upload_folder($conn_id, ".", ".");
    
    ftp_close($conn_id);
    echo "Deployment Complete!\n";

} else {
    echo "Couldn't login with credentials provided.\n";
}
?>

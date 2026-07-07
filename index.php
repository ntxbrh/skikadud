<?php
// Read dynamic background if set
$bg_txt = __DIR__ . '/db/bg.txt';
$dynamic_bg = '';
if (file_exists($bg_txt)) {
    $dynamic_bg = trim(file_get_contents($bg_txt));
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Shickadushstyle Directory</title>
    <!-- Cinematic Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Inter:wght@300;400;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="css/style.css?v=7">
    <?php if ($dynamic_bg): ?>
    <style>
        .bg-layer { background-image: radial-gradient(circle at center, rgba(10,10,12,0.1) 0%, rgba(10,10,12,0.8) 100%), url('<?= htmlspecialchars($dynamic_bg) ?>') !important; background-size: cover !important; background-position: center !important; }
    </style>
    <?php endif; ?>
    <!-- Animation Libraries -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/vanilla-tilt/1.8.0/vanilla-tilt.min.js"></script>
</head>
<body>

    <!-- Animation Canvases -->
    <canvas id="feathersCanvas"></canvas>
    <canvas id="cursorTrail"></canvas>

    <!-- Cinematic Background -->
    <div class="bg-layer">
        <div class="bg-gradient"></div>
        <!-- Optional pseudo-elements in CSS will add texture/noise -->
    </div>

    <!-- Public Facing Directory -->
    <main id="public-view" class="view-section active">
        <nav class="navbar">
            <div class="logo">
                <h1 class="gold-gradient">SHICKADUSH<span>BOYS</span></h1>
            </div>
            <div class="nav-links">
                <a href="#" class="active" onclick="showPublicView()">DIRECTORY</a>
                <a href="#" id="admin-login-btn" onclick="showAdminLogin()">ADMIN PORTAL <i class="fa fa-lock"></i></a>
            </div>
        </nav>

        <header class="hero">
            <div class="glass-quote tilt-element" data-tilt data-tilt-max="5" data-tilt-speed="400" data-tilt-glare="true" data-tilt-max-glare="0.2">
                <h2 id="glitch-text" class="glitch gold-gradient" data-text="Shickadushstyle">Shickadushstyle</h2>
                <div class="glow-line"></div>
                <p class="typing-text gold-gradient">ELEVATING THE STANDARD. WE NEVER LOSE.</p>
            </div>
        </header>

        <section class="directory-section">
            <div class="controls">
                <div class="search-container">
                    <i class="fa fa-search"></i>
                    <input type="text" id="searchInput" placeholder="Search members by name or role...">
                </div>
                <div class="groups-tabs" id="groupsTabs">
                    <!-- Populated via JS -->
                </div>
            </div>

            <div class="members-grid" id="membersGrid">
                <!-- Member cards populated via JS -->
            </div>
            <div id="loading" class="loading-spinner" style="display:none;"><i class="fa fa-spinner fa-spin"></i></div>
            <div id="no-results" class="no-results" style="display:none;">No members found.</div>
        </section>

        <footer>
            <p>&copy; 2026 Shickadushstyle. All rights reserved.</p>
        </footer>
    </main>

    <!-- Admin Login Modal -->
    <div id="login-modal" class="modal">
        <div class="modal-content glass-panel">
            <span class="close-btn" onclick="closeLoginModal()">&times;</span>
            <h2>Admin Login</h2>
            <form id="loginForm">
                <div class="input-group">
                    <i class="fa fa-key"></i>
                    <input type="password" id="adminPassword" placeholder="Enter password" required>
                </div>
                <button type="submit" class="btn-primary">ACCESS PANEL</button>
                <div id="loginError" class="error-msg"></div>
            </form>
        </div>
    </div>

    <!-- Admin Dashboard View -->
    <main id="admin-view" class="view-section">
        <nav class="navbar admin-navbar">
            <div class="logo">
                <h1>ADMIN<span>PANEL</span></h1>
            </div>
            <div class="nav-links">
                <a href="#" onclick="showPublicView()"><i class="fa fa-arrow-left"></i> BACK TO SITE</a>
                <a href="#" onclick="logoutAdmin()" class="logout-btn">LOGOUT <i class="fa fa-sign-out-alt"></i></a>
            </div>
        </nav>

        <section class="admin-dashboard">
            <!-- Background Changer Section -->
            <div class="bg-changer-panel glass-panel">
                <div class="bg-changer-header">
                    <div>
                        <h3><i class="fa fa-image"></i> Background Image</h3>
                        <p class="bg-changer-desc">Upload a new background image for the website</p>
                    </div>
                </div>
                <div class="bg-changer-body">
                    <div id="bgPreviewWrap" class="bg-preview-wrap">
                        <?php if ($dynamic_bg): ?>
                        <img id="bgCurrentPreview" src="<?= htmlspecialchars($dynamic_bg) ?>" alt="Current Background">
                        <?php else: ?>
                        <div id="bgCurrentPreview" class="bg-preview-placeholder"><i class="fa fa-image"></i><span>No custom background set</span></div>
                        <?php endif; ?>
                    </div>
                    <div class="bg-upload-controls">
                        <label for="bgImageInput" class="btn-upload-bg"><i class="fa fa-cloud-upload-alt"></i> Choose New Background</label>
                        <input type="file" id="bgImageInput" accept="image/*" style="display:none;">
                        <div id="bgNewPreview" class="bg-new-preview" style="display:none;"></div>
                        <button id="bgUploadBtn" class="btn-primary" style="display:none;" onclick="uploadBackground()"><i class="fa fa-check"></i> SET AS BACKGROUND</button>
                        <div id="bgUploadStatus"></div>
                    </div>
                </div>
            </div>

            <div class="admin-header">
                <h2>Manage Directory</h2>
                <button class="btn-primary" onclick="openMemberModal()">+ ADD NEW MEMBER</button>
            </div>

            <div class="table-container glass-panel">
                <table id="adminTable">
                    <thead>
                        <tr>
                            <th>Avatar</th>
                            <th>Name</th>
                            <th>Role</th>
                            <th>Group</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="adminTableBody">
                        <!-- Populated via JS -->
                    </tbody>
                </table>
            </div>
        </section>
    </main>

    <!-- Add/Edit Member Modal -->
    <div id="member-modal" class="modal">
        <div class="modal-content glass-panel">
            <span class="close-btn" onclick="closeMemberModal()">&times;</span>
            <h2 id="modalTitle">Add Member</h2>
            <form id="memberForm" enctype="multipart/form-data">
                <input type="hidden" id="memberId" name="id">
                <input type="hidden" id="existingImage" name="existing_image">
                <input type="hidden" id="formAction" name="action" value="add">
                
                <div class="form-grid">
                    <div class="input-group">
                        <label>Name</label>
                        <input type="text" id="memberName" name="name" required placeholder="e.g. Thomas Winterfell">
                    </div>
                    
                    <div class="input-group">
                        <label>Role</label>
                        <input type="text" id="memberRole" name="role" required placeholder="e.g. Founder, Leader">
                    </div>
                    
                    <div class="input-group">
                        <label>Group</label>
                        <select id="memberGroup" name="group_id" required>
                            <!-- Populated via JS -->
                        </select>
                    </div>
                    
                    <div class="input-group">
                        <label>Social Link (FB/IG)</label>
                        <input type="url" id="memberSocial" name="social_link" placeholder="https://...">
                    </div>
                    
                    <div class="input-group">
                        <label>Status</label>
                        <select id="memberStatus" name="status">
                            <option value="Active">Active 🟢</option>
                            <option value="Offline">Offline ⚪</option>
                            <option value="Away">Away 🟡</option>
                        </select>
                    </div>
                    
                    <div class="input-group full-width">
                        <label>Profile Picture</label>
                        <input type="file" id="memberImage" name="image" accept="image/*">
                        <div id="imagePreview" class="image-preview"></div>
                    </div>
                </div>
                
                <button type="submit" class="btn-primary full-width" id="saveMemberBtn">SAVE MEMBER</button>
            </form>
        </div>
    </div>

    <!-- Background Music (Optional, hidden audio player for dramatic effect) -->
    <!-- <audio id="bgMusic" loop src="path/to/music.mp3"></audio> -->

    <!-- Notifications -->
    <div id="toast" class="toast"></div>

    <script src="js/main.js?v=4"></script>
</body>
</html>

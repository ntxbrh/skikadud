const API_URL = 'api/';

// State
let members = [];
let groups = [];
let currentGroupId = 'all';
let isAdmin = false;

// DOM Elements
const views = document.querySelectorAll('.view-section');
const publicView = document.getElementById('public-view');
const adminView = document.getElementById('admin-view');
const groupsTabs = document.getElementById('groupsTabs');
const membersGrid = document.getElementById('membersGrid');
const searchInput = document.getElementById('searchInput');

// Modals
const loginModal = document.getElementById('login-modal');
const memberModal = document.getElementById('member-modal');
const memberForm = document.getElementById('memberForm');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    fetchData();
    initFeathers(); // Golden Feathers Init
    initCursorTrail(); // Mouse Trail Init
    
    // Search listener
    searchInput.addEventListener('input', renderMembers);

    // Login Form
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const pwd = document.getElementById('adminPassword').value;
        const res = await fetch(API_URL + 'auth.php?action=login', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({password: pwd})
        });
        const data = await res.json();
        if (data.success) {
            closeLoginModal();
            isAdmin = true;
            showAdminView();
            renderAdminTable();
        } else {
            document.getElementById('loginError').textContent = data.error;
        }
    });

    // Member Form Upload
    memberForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(memberForm);
        
        try {
            const res = await fetch(API_URL + 'members.php', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (data.success) {
                closeMemberModal();
                showToast('Member saved successfully!');
                await fetchData();
            } else {
                alert('Error processing request.');
            }
        } catch (err) {
            console.error(err);
        }
    });

    // Image preview
    document.getElementById('memberImage').addEventListener('change', function(e) {
        if (this.files && this.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('imagePreview').innerHTML = `<img src="${e.target.result}">`;
            }
            reader.readAsDataURL(this.files[0]);
        }
    });
});

async function checkAuthStatus() {
    const res = await fetch(API_URL + 'auth.php?action=check');
    const data = await res.json();
    isAdmin = data.logged_in;
    if (isAdmin) {
        document.getElementById('admin-login-btn').innerHTML = 'ADMIN PORTAL <i class="fa fa-tachometer-alt"></i>';
    }
}

async function fetchData() {
    document.getElementById('loading').style.display = 'block';
    
    const res = await fetch(API_URL + 'members.php?action=all');
    const data = await res.json();
    if (data.success) {
        groups = data.groups;
        
        // Flatten members
        members = [];
        data.data.forEach(g => {
            if(g.members) members = members.concat(g.members);
        });
        
        isAdmin = data.admin;
        
        renderTabs();
        renderMembers();
        if(adminView.classList.contains('active')) renderAdminTable();
    }
    
    document.getElementById('loading').style.display = 'none';
}

function renderTabs() {
    let html = `<button class="tab-btn ${currentGroupId === 'all' ? 'active' : ''}" onclick="setGroup('all')">ALL MEMBERS</button>`;
    groups.forEach(g => {
        html += `<button class="tab-btn ${currentGroupId == g.id ? 'active' : ''}" onclick="setGroup(${g.id})">${g.name.toUpperCase()}</button>`;
    });
    groupsTabs.innerHTML = html;
    
    // Update Add Form Select
    let options = '';
    groups.forEach(g => {
        options += `<option value="${g.id}">${g.name}</option>`;
    });
    document.getElementById('memberGroup').innerHTML = options;
}

function setGroup(id) {
    currentGroupId = id;
    renderTabs();
    renderMembers();
}

function renderMembers() {
    const term = searchInput.value.toLowerCase();
    
    let filtered = members.filter(m => {
        const matchGroup = currentGroupId === 'all' || m.group_id == currentGroupId;
        const matchSearch = m.name.toLowerCase().includes(term) || m.role.toLowerCase().includes(term);
        return matchGroup && matchSearch;
    });

    if (filtered.length === 0) {
        membersGrid.innerHTML = '';
        document.getElementById('no-results').style.display = 'block';
        return;
    }
    document.getElementById('no-results').style.display = 'none';

    // Grouping
    const leaders = filtered.filter(m => m.role.toLowerCase() === 'leader');
    const coleaders = filtered.filter(m => m.role.toLowerCase() === 'co-leader');
    const generalMembers = filtered.filter(m => m.role.toLowerCase() !== 'leader' && m.role.toLowerCase() !== 'co-leader');

    generalMembers.sort((a, b) => a.name.localeCompare(b.name));

    const renderCard = (m, extraClass, index) => {
        const placeholderImg = `https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}&background=141418&color=d4af37&size=400`;
        const imgSrc = m.image_path ? m.image_path : placeholderImg;
        // In case there is no social link, just don't render it, or we could keep the FB icon linking to '#'. We will only render if exists.
        const socialHtml = m.social_link ? `<a href="${m.social_link}" target="_blank" class="social-link"><i class="fab fa-facebook-f"></i></a>` : '';
        
        return `
            <div class="member-card ${extraClass} show" style="animation-delay: ${0.1 * index}s">
                <div class="card-img-wrapper">
                    <img src="${imgSrc}" alt="${m.name}" loading="lazy">
                    <div class="img-gradient-overlay"></div>
                    <div class="status-dot ${m.status}"></div>
                </div>
                <div class="card-info">
                    <div class="card-info-content">
                        <span class="role-badge">${m.role}</span>
                        <h3 class="member-name">${m.name}</h3>
                        ${socialHtml}
                    </div>
                </div>
            </div>
        `;
    };

    let html = '';

    if (leaders.length > 0) {
        html += `<h2 class="role-section-title">THE LEADER</h2>`;
        html += `<div class="role-grid">`;
        leaders.forEach((m, index) => html += renderCard(m, 'card-leader', index));
        html += `</div>`;
    }

    if (coleaders.length > 0) {
        html += `<h2 class="role-section-title">CO-LEADER</h2>`;
        html += `<div class="role-grid">`;
        coleaders.forEach((m, index) => html += renderCard(m, 'card-coleader', index));
        html += `</div>`;
    }

    if (generalMembers.length > 0) {
        html += `<h2 class="role-section-title">MEMBERS</h2>`;
        html += `<div class="role-grid">`;
        generalMembers.forEach((m, index) => html += renderCard(m, '', index));
        html += `</div>`;
    }

    membersGrid.innerHTML = html;
    
    // Initialize 3D Tilt Effect on cards
    if (typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(document.querySelectorAll(".member-card"), {
            max: 15,
            speed: 400,
            glare: true,
            "max-glare": 0.3,
            scale: 1.03
        });
    }
}

// Navigation visibility
function showPublicView() {
    adminView.classList.remove('active');
    publicView.classList.add('active');
    fetchData(); // Refresh data
}

function showAdminLogin() {
    if (isAdmin) {
        showAdminView();
    } else {
        loginModal.classList.add('active');
        document.getElementById('loginError').textContent = '';
        document.getElementById('adminPassword').value = '';
    }
}

function closeLoginModal() {
    loginModal.classList.remove('active');
}

function showAdminView() {
    publicView.classList.remove('active');
    adminView.classList.add('active');
    renderAdminTable();
}

async function logoutAdmin() {
    await fetch(API_URL + 'auth.php?action=logout');
    isAdmin = false;
    document.getElementById('admin-login-btn').innerHTML = 'ADMIN PORTAL <i class="fa fa-lock"></i>';
    showPublicView();
}

// Admin Operations
function renderAdminTable() {
    const tbody = document.getElementById('adminTableBody');
    let html = '';
    members.forEach(m => {
        const placeholderImg = `https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}&background=141418&color=d4af37&size=50`;
        const imgSrc = m.image_path ? m.image_path : placeholderImg;
        const groupName = groups.find(g => g.id == m.group_id)?.name || 'Unknown';
        
        html += `
            <tr>
                <td><img src="${imgSrc}" class="admin-avatar"></td>
                <td><strong>${m.name}</strong></td>
                <td>${m.role}</td>
                <td>${groupName}</td>
                <td><span style="color: ${m.status==='Active'?'#00ff00':'#a0a0a5'}">${m.status}</span></td>
                <td>
                    <button class="action-btn edit" onclick="editMember(${m.id})"><i class="fa fa-edit"></i></button>
                    <button class="action-btn delete" onclick="deleteMember(${m.id})"><i class="fa fa-trash"></i></button>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
}

function openMemberModal(action='add') {
    memberModal.classList.add('active');
    if(action === 'add'){
        document.getElementById('modalTitle').textContent = 'Add New Member';
        document.getElementById('formAction').value = 'add';
        memberForm.reset();
        document.getElementById('memberId').value = '';
        document.getElementById('existingImage').value = '';
        document.getElementById('imagePreview').innerHTML = '';
    }
}

function closeMemberModal() {
    memberModal.classList.remove('active');
}

function editMember(id) {
    const m = members.find(x => x.id === id);
    if(!m) return;
    
    document.getElementById('modalTitle').textContent = 'Edit Member';
    document.getElementById('formAction').value = 'edit';
    document.getElementById('memberId').value = m.id;
    document.getElementById('memberName').value = m.name;
    document.getElementById('memberRole').value = m.role;
    document.getElementById('memberGroup').value = m.group_id;
    document.getElementById('memberSocial').value = m.social_link || '';
    document.getElementById('memberStatus').value = m.status;
    document.getElementById('existingImage').value = m.image_path || '';
    
    if(m.image_path) {
        document.getElementById('imagePreview').innerHTML = `<img src="${m.image_path}">`;
    } else {
        document.getElementById('imagePreview').innerHTML = '';
    }
    
    memberModal.classList.add('active');
}

async function deleteMember(id) {
    if(confirm('Are you sure you want to delete this member?')) {
        const formData = new FormData();
        formData.append('action', 'delete');
        formData.append('id', id);
        
        await fetch(API_URL + 'members.php', {
            method: 'POST',
            body: formData
        });
        showToast('Member deleted');
        fetchData();
    }
}

// Utilities
function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => {
        t.classList.remove('show');
    }, 3000);
}

// Advanced Effects: Cursor Trail
function initCursorTrail() {
    const canvas = document.getElementById("cursorTrail");
    if(!canvas) return;
    const ctx = canvas.getContext("2d");
    
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    window.addEventListener("resize", () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    });

    const particles = [];
    let mouse = { x: width/2, y: height/2 };

    window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        // Don't add too many at once
        if(Math.random() > 0.2) particles.push(new Particle(mouse.x, mouse.y));
    });

    class Particle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 4 + 1;
            this.speedX = Math.random() * 2 - 1;
            this.speedY = Math.random() * 2 - 1;
            this.color = 'rgba(212, 175, 55, ' + (Math.random() * 0.5 + 0.1) + ')'; // Gold accent
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.size > 0.1) this.size -= 0.05;
        }
        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
            if (particles[i].size <= 0.1) {
                particles.splice(i, 1);
                i--;
            }
        }
        requestAnimationFrame(animate);
    }
    animate();
}

// ===== BACKGROUND CHANGER =====
let bgFileSelected = null;

document.addEventListener('DOMContentLoaded', () => {
    const bgInput = document.getElementById('bgImageInput');
    if (bgInput) {
        bgInput.addEventListener('change', function() {
            if (this.files && this.files[0]) {
                bgFileSelected = this.files[0];
                const reader = new FileReader();
                reader.onload = function(e) {
                    const previewDiv = document.getElementById('bgNewPreview');
                    previewDiv.style.display = 'block';
                    previewDiv.innerHTML = `<img src="${e.target.result}" alt="New Background Preview">`;
                    document.getElementById('bgUploadBtn').style.display = 'inline-flex';
                };
                reader.readAsDataURL(this.files[0]);
            }
        });
    }
});

async function uploadBackground() {
    if (!bgFileSelected) return;

    const btn = document.getElementById('bgUploadBtn');
    const status = document.getElementById('bgUploadStatus');
    
    btn.disabled = true;
    btn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Uploading...';
    status.textContent = '';

    const formData = new FormData();
    formData.append('bg_image', bgFileSelected);

    try {
        const res = await fetch('api/upload_bg.php', {
            method: 'POST',
            body: formData
        });
        const data = await res.json();
        if (data.success) {
            // Update background on the page in real-time
            document.querySelector('.bg-layer').style.backgroundImage = 
                `radial-gradient(circle at center, rgba(10,10,12,0.1) 0%, rgba(10,10,12,0.8) 100%), url('${data.path}')`;
            
            // Update current preview
            const currentPreview = document.getElementById('bgCurrentPreview');
            currentPreview.outerHTML = `<img id="bgCurrentPreview" src="${data.path}" alt="Current Background">`;
            
            // Hide new preview / button
            document.getElementById('bgNewPreview').style.display = 'none';
            btn.style.display = 'none';
            bgFileSelected = null;
            document.getElementById('bgImageInput').value = '';

            status.innerHTML = `<span style="color:#00e676;"><i class="fa fa-check-circle"></i> Background updated successfully!</span>`;
            showToast('🎉 Background updated!');
        } else {
            status.innerHTML = `<span style="color:#ff5252;"><i class="fa fa-times-circle"></i> Error: ${data.error}</span>`;
        }
    } catch(err) {
        status.innerHTML = `<span style="color:#ff5252;">Upload failed. Please try again.</span>`;
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa fa-check"></i> SET AS BACKGROUND';
    }
}

// Advanced Effects: Glowing Falling Golden Feathers & Dust
function initFeathers() {
    const canvas = document.getElementById("feathersCanvas");
    if(!canvas) return;
    const ctx = canvas.getContext("2d");
    
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const particles = [];
    
    const mouseData = { x: -1000, y: -1000 };
    window.addEventListener('mousemove', (e) => {
        mouseData.x = e.clientX;
        mouseData.y = e.clientY;
    });

    class Feather {
        constructor(w, h) {
            this.w = w;
            this.h = h;
            this.reset(true);
        }
        reset(randomY = false) {
            this.x = Math.random() * this.w;
            this.y = randomY ? Math.random() * this.h : -50;
            this.size = Math.random() * 15 + 10; // 10px to 25px
            this.speed = Math.random() * 1.2 + 0.3; // Very slow relaxing drift
            this.swaySpeed = Math.random() * 0.02 + 0.01;
            this.swaySize = Math.random() * 1.5 + 0.5;
            this.angle = Math.random() * Math.PI * 2;
            this.spin = (Math.random() - 0.5) * 0.04;
            this.spinAngle = Math.random() * Math.PI * 2;
            this.color = `rgba(212, 175, 55, ${Math.random() * 0.6 + 0.4})`; // Radiant gold
        }
        update() {
            this.y += this.speed;
            this.x += Math.sin(this.angle) * this.swaySize;
            this.angle += this.swaySpeed;
            this.spinAngle += this.spin;
            
            // Grand Interactive Mouse Physics
            const dx = this.x - mouseData.x;
            const dy = this.y - mouseData.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < 180) {
                const force = (180 - dist) / 180;
                this.x += (dx / dist) * force * 6;
                this.y += (dy / dist) * force * 6;
            }

            if (this.y > this.h + 50) this.reset();
            // Wrap around horizontal
            if (this.x > this.w + 50) this.x = -50;
            if (this.x < -50) this.x = this.w + 50;
        }
        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.spinAngle);
            
            // Restored elegant, simple bezier feather shape
            ctx.fillStyle = this.color;
            ctx.shadowColor = 'rgba(212, 175, 55, 0.5)';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.moveTo(0, -this.size);
            ctx.bezierCurveTo(this.size/2, -this.size/2, this.size/2, this.size/2, 0, this.size);
            ctx.bezierCurveTo(-this.size/2, this.size/2, -this.size/2, -this.size/2, 0, -this.size);
            ctx.fill();
            
            ctx.restore();
        }
    }

    class Dust {
        constructor(w, h) {
            this.w = w;
            this.h = h;
            this.reset(true);
        }
        reset(randomY = false) {
            this.x = Math.random() * this.w;
            this.y = randomY ? Math.random() * this.h : -10;
            this.size = Math.random() * 2.5 + 0.5;
            this.speed = Math.random() * 0.8 + 0.1;
            this.opacity = Math.random() * 0.5 + 0.1;
        }
        update() {
            this.y += this.speed;
            
            // Grand Interactive Mouse Physics
            const dx = this.x - mouseData.x;
            const dy = this.y - mouseData.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < 120) {
                const force = (120 - dist) / 120;
                this.x += (dx / dist) * force * 4;
                this.y += (dy / dist) * force * 4;
            }

            if (this.y > this.h + 10) this.reset();
            if (this.x > this.w + 10) this.x = -10;
            if (this.x < -10) this.x = this.w + 10;
        }
        draw() {
            ctx.fillStyle = `rgba(255, 230, 153, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Create Feathers (like the target reference: smaller, numerous, slow-drifting)
    for(let i=0; i<60; i++) { 
        particles.push(new Feather(width, height));
    }
    // Create Background Dust (adds the full-screen cinematic depth from the target site)
    for(let i=0; i<80; i++) {
        particles.push(new Dust(width, height));
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }
    animate();
}

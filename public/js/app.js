// Global variables
let currentUser = null;
let html5QrCode = null;
let currentScanMode = 'check_in'; // Default scan mode

// DOM Elements
const loginPage = document.getElementById('login-page');
const scannerPage = document.getElementById('scanner-page');
const adminDashboard = document.getElementById('admin-dashboard');
const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('logout-btn');
const backToLoginBtn = document.getElementById('back-to-login');
const notificationContainer = document.getElementById('notification-container');

// Scanner mode elements
const scanModeButtons = document.querySelectorAll('.scan-mode-btn');
const scanCheckInBtn = document.getElementById('scan-check-in');
const scanCheckOutBtn = document.getElementById('scan-check-out');

// Tab elements
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

// Student elements
const addStudentBtn = document.getElementById('add-student-btn');
const studentModal = document.getElementById('student-modal');
const studentForm = document.getElementById('student-form');
const closeModalBtns = document.querySelectorAll('.close');

// User elements
const addUserBtn = document.getElementById('add-user-btn');
const userModal = document.getElementById('user-modal');
const userForm = document.getElementById('user-form');

// QR Code elements
const qrcodeModal = document.getElementById('qrcode-modal');

// Report elements
const generateReportBtn = document.getElementById('generate-report-btn');
const exportExcelBtn = document.getElementById('export-excel-btn');

// Settings elements
const saveSettingsBtn = document.getElementById('save-settings-btn');

// Account elements
const accountForm = document.getElementById('account-form');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    // Check if user is already logged in
    const token = localStorage.getItem('token');
    if (token) {
        verifyToken(token);
    }
    
    // Event listeners
    loginForm.addEventListener('submit', handleLogin);
    logoutBtn.addEventListener('click', handleLogout);
    backToLoginBtn.addEventListener('click', showLoginPage);
    
    // Scanner mode selection
    scanModeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            scanModeButtons.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');
            // Set current scan mode
            currentScanMode = btn.getAttribute('data-mode');
        });
    });
    
    // Tab switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.getAttribute('data-tab');
            switchTab(tab);
        });
    });
    
    // Modal closing
    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            studentModal.style.display = 'none';
            userModal.style.display = 'none';
            qrcodeModal.style.display = 'none';
        });
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === studentModal) {
            studentModal.style.display = 'none';
        }
        if (e.target === userModal) {
            userModal.style.display = 'none';
        }
        if (e.target === qrcodeModal) {
            qrcodeModal.style.display = 'none';
        }
    });
    
    // Student form submission
    studentForm.addEventListener('submit', handleStudentFormSubmit);
    
    // User form submission
    userForm.addEventListener('submit', handleUserFormSubmit);
    
    // Account form submission
    accountForm.addEventListener('submit', handleAccountFormSubmit);
    
    // Add student button
    addStudentBtn.addEventListener('click', () => {
        document.getElementById('modal-title').textContent = 'Tambah Siswa';
        studentForm.reset();
        document.getElementById('student-id').value = '';
        studentModal.style.display = 'block';
    });
    
    // Add user button
    addUserBtn.addEventListener('click', () => {
        document.getElementById('user-modal-title').textContent = 'Tambah Pengguna';
        userForm.reset();
        document.getElementById('user-id').value = '';
        userModal.style.display = 'block';
    });
    
    // Save settings button
    saveSettingsBtn.addEventListener('click', saveSettings);
    
    // Report buttons
    generateReportBtn.addEventListener('click', generateReport);
    exportExcelBtn.addEventListener('click', exportToExcel);
    
    // Load initial data
    loadClasses();
});

// API Functions
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };
    
    if (token) {
        defaultOptions.headers['Authorization'] = `Bearer ${token}`;
    }
    
    const config = {
        ...defaultOptions,
        ...options,
    };
    
    try {
        const response = await fetch(`http://localhost:3000/api${endpoint}`, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Terjadi kesalahan');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Notification Functions
function showNotification(notification) {
    // Create notification element
    const notificationElement = document.createElement('div');
    notificationElement.className = `notification ${notification.type}`;
    notificationElement.innerHTML = `
        <strong>${notification.title}</strong>
        <p>${notification.message}</p>
        ${notification.telegramSent ? '<small>✓ Notifikasi Telegram terkirim</small>' : ''}
    `;
    
    // Add to container
    notificationContainer.appendChild(notificationElement);
    
    // Show notification
    setTimeout(() => {
        notificationElement.classList.add('show');
    }, 100);
    
    // Hide after duration
    setTimeout(() => {
        notificationElement.classList.remove('show');
        setTimeout(() => {
            if (notificationElement.parentNode) {
                notificationElement.parentNode.removeChild(notificationElement);
            }
        }, 300);
    }, notification.duration || 3000);
}

// Auth Functions
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('login-error');
    
    try {
        const data = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password }),
        });
        
        localStorage.setItem('token', data.token);
        currentUser = data.user;
        
        if (data.user.role === 'admin') {
            showAdminDashboard();
            loadStudents();
            loadUsers();
            loadSettings();
            displayCurrentUser();
        } else {
            showScannerPage();
            initializeScanner();
        }
    } catch (error) {
        errorDiv.textContent = error.message;
    }
}

function handleLogout() {
    localStorage.removeItem('token');
    currentUser = null;
    showLoginPage();
}

async function verifyToken(token) {
    try {
        const data = await apiRequest('/auth/me');
        currentUser = data.user;
        
        if (data.user.role === 'admin') {
            showAdminDashboard();
            loadStudents();
            loadUsers();
            loadSettings();
            displayCurrentUser();
        } else {
            showScannerPage();
            initializeScanner();
        }
    } catch (error) {
        localStorage.removeItem('token');
        showLoginPage();
    }
}

function displayCurrentUser() {
    const currentUserElement = document.getElementById('current-user');
    if (currentUserElement) {
        currentUserElement.textContent = `Halo, ${currentUser.username}`;
    }
    
    // Populate account form with current user data
    document.getElementById('account-username').value = currentUser.username;
}

// UI Functions
function showLoginPage() {
    loginPage.classList.add('active');
    scannerPage.classList.remove('active');
    adminDashboard.classList.remove('active');
}

function showScannerPage() {
    loginPage.classList.remove('active');
    scannerPage.classList.add('active');
    adminDashboard.classList.remove('active');
    
    // Initialize scanner when showing scanner page
    initializeScanner();
}

function showAdminDashboard() {
    loginPage.classList.remove('active');
    scannerPage.classList.remove('active');
    adminDashboard.classList.add('active');
}

function switchTab(tabName) {
    // Update tab buttons
    tabBtns.forEach(btn => {
        if (btn.getAttribute('data-tab') === tabName) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // Update tab content
    tabContents.forEach(content => {
        if (content.id === `${tabName}-tab`) {
            content.classList.add('active');
        } else {
            content.classList.remove('active');
        }
    });
    
    // Load data based on tab
    if (tabName === 'students') {
        loadStudents();
    } else if (tabName === 'users') {
        loadUsers();
    } else if (tabName === 'settings') {
        loadSettings();
    } else if (tabName === 'account') {
        displayCurrentUser();
    }
}

// Student Functions
async function loadStudents() {
    try {
        const data = await apiRequest('/students');
        renderStudents(data.students);
    } catch (error) {
        console.error('Error loading students:', error);
    }
}

function renderStudents(students) {
    const tbody = document.querySelector('#students-table tbody');
    tbody.innerHTML = '';
    
    students.forEach(student => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${student.nis}</td>
            <td>${student.full_name}</td>
            <td>${student.class_name}</td>
            <td>${student.parent_phone || '-'}</td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="generateQRCode(${student.id})">QR Code</button>
                <button class="btn btn-secondary btn-sm" onclick="editStudent(${student.id})">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteStudent(${student.id})">Hapus</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function handleStudentFormSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('student-id').value;
    const nis = document.getElementById('nis').value;
    const fullName = document.getElementById('full-name').value;
    const className = document.getElementById('class-name').value;
    const parentPhone = document.getElementById('parent-phone').value;
    
    try {
        if (id) {
            // Update existing student
            await apiRequest(`/students/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ nis, full_name: fullName, class_name: className, parent_phone: parentPhone }),
            });
        } else {
            // Create new student
            await apiRequest('/students', {
                method: 'POST',
                body: JSON.stringify({ nis, full_name: fullName, class_name: className, parent_phone: parentPhone }),
            });
        }
        
        studentModal.style.display = 'none';
        loadStudents();
    } catch (error) {
        console.error('Error saving student:', error);
        alert(error.message);
    }
}

async function editStudent(id) {
    try {
        const data = await apiRequest(`/students/${id}`);
        const student = data.student;
        
        document.getElementById('modal-title').textContent = 'Edit Siswa';
        document.getElementById('student-id').value = student.id;
        document.getElementById('nis').value = student.nis;
        document.getElementById('full-name').value = student.full_name;
        document.getElementById('class-name').value = student.class_name;
        document.getElementById('parent-phone').value = student.parent_phone || '';
        
        studentModal.style.display = 'block';
    } catch (error) {
        console.error('Error loading student:', error);
        alert(error.message);
    }
}

async function deleteStudent(id) {
    if (!confirm('Apakah Anda yakin ingin menghapus siswa ini?')) {
        return;
    }
    
    try {
        await apiRequest(`/students/${id}`, {
            method: 'DELETE',
        });
        
        loadStudents();
    } catch (error) {
        console.error('Error deleting student:', error);
        alert(error.message);
    }
}

async function generateQRCode(studentId) {
    try {
        const data = await apiRequest(`/students/${studentId}/qrcode`);
        const student = data.student;
        
        document.getElementById('qrcode-container').innerHTML = `<img src="${data.qrCode}" alt="QR Code">`;
        document.getElementById('student-info').textContent = `${student.full_name} (${student.nis}) - ${student.class_name}`;
        
        qrcodeModal.style.display = 'block';
    } catch (error) {
        console.error('Error generating QR code:', error);
        alert(error.message);
    }
}

// User Functions
async function loadUsers() {
    try {
        const data = await apiRequest('/auth/users');
        renderUsers(data.users);
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

function renderUsers(users) {
    const tbody = document.querySelector('#users-table tbody');
    tbody.innerHTML = '';
    
    users.forEach(user => {
        // Don't show current user in the list to prevent self-deletion
        if (user.id === currentUser.id) return;
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${user.username}</td>
            <td>${user.role === 'admin' ? 'Admin' : 'Guru'}</td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="editUser(${user.id})">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteUser(${user.id})">Hapus</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function handleUserFormSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('user-id').value;
    const username = document.getElementById('user-username').value;
    const password = document.getElementById('user-password').value;
    const role = document.getElementById('user-role').value;
    
    try {
        if (id) {
            // Update existing user
            const userData = { username, role };
            // Only include password if it's not empty
            if (password) {
                userData.password = password;
            }
            
            await apiRequest(`/auth/users/${id}`, {
                method: 'PUT',
                body: JSON.stringify(userData),
            });
        } else {
            // Create new user
            await apiRequest('/auth/register', {
                method: 'POST',
                body: JSON.stringify({ username, password, role }),
            });
        }
        
        userModal.style.display = 'none';
        loadUsers();
    } catch (error) {
        console.error('Error saving user:', error);
        alert(error.message);
    }
}

async function editUser(id) {
    try {
        const data = await apiRequest(`/auth/users/${id}`);
        const user = data.user;
        
        document.getElementById('user-modal-title').textContent = 'Edit Pengguna';
        document.getElementById('user-id').value = user.id;
        document.getElementById('user-username').value = user.username;
        document.getElementById('user-password').value = ''; // Clear password field
        document.getElementById('user-role').value = user.role;
        
        userModal.style.display = 'block';
    } catch (error) {
        console.error('Error loading user:', error);
        alert(error.message);
    }
}

async function deleteUser(id) {
    if (!confirm('Apakah Anda yakin ingin menghapus pengguna ini?')) {
        return;
    }
    
    try {
        await apiRequest(`/auth/users/${id}`, {
            method: 'DELETE',
        });
        
        loadUsers();
    } catch (error) {
        console.error('Error deleting user:', error);
        alert(error.message);
    }
}

// Settings Functions
async function loadSettings() {
    try {
        const data = await apiRequest('/settings');
        const settings = data.settings;
        
        // Find check-in and check-out time settings
        const checkInSetting = settings.find(s => s.setting_name === 'check_in_time');
        const checkOutSetting = settings.find(s => s.setting_name === 'check_out_time');
        const telegramTokenSetting = settings.find(s => s.setting_name === 'telegram_token');
        const telegramChatIdSetting = settings.find(s => s.setting_name === 'telegram_chat_id');
        
        if (checkInSetting) {
            document.getElementById('check-in-time').value = checkInSetting.setting_value;
        }
        
        if (checkOutSetting) {
            document.getElementById('check-out-time').value = checkOutSetting.setting_value;
        }
        
        if (telegramTokenSetting) {
            document.getElementById('telegram-token').value = telegramTokenSetting.setting_value;
        }
        
        if (telegramChatIdSetting) {
            document.getElementById('telegram-chat-id').value = telegramChatIdSetting.setting_value;
        }
    } catch (error) {
        console.error('Error loading settings:', error);
    }
}

async function saveSettings() {
    try {
        const checkInTime = document.getElementById('check-in-time').value;
        const checkOutTime = document.getElementById('check-out-time').value;
        const telegramToken = document.getElementById('telegram-token').value;
        const telegramChatId = document.getElementById('telegram-chat-id').value;
        
        // Save check-in time
        await apiRequest('/settings/check_in_time', {
            method: 'PUT',
            body: JSON.stringify({ setting_value: checkInTime }),
        });
        
        // Save check-out time
        await apiRequest('/settings/check_out_time', {
            method: 'PUT',
            body: JSON.stringify({ setting_value: checkOutTime }),
        });
        
        // Save Telegram settings
        await apiRequest('/settings/telegram_token', {
            method: 'PUT',
            body: JSON.stringify({ setting_value: telegramToken }),
        });
        
        await apiRequest('/settings/telegram_chat_id', {
            method: 'PUT',
            body: JSON.stringify({ setting_value: telegramChatId }),
        });
        
        showNotification({
            type: 'success',
            title: 'Berhasil',
            message: 'Pengaturan berhasil disimpan',
            duration: 3000
        });
    } catch (error) {
        console.error('Error saving settings:', error);
        showNotification({
            type: 'error',
            title: 'Error',
            message: error.message,
            duration: 3000
        });
    }
}

// Account Functions
async function handleAccountFormSubmit(e) {
    e.preventDefault();
    
    const username = document.getElementById('account-username').value;
    const password = document.getElementById('account-password').value;
    
    try {
        const userData = { username };
        // Only include password if it's not empty
        if (password) {
            userData.password = password;
        }
        
        const data = await apiRequest('/auth/me', {
            method: 'PUT',
            body: JSON.stringify(userData),
        });
        
        // Update current user data
        currentUser = data.user;
        displayCurrentUser();
        
        showNotification({
            type: 'success',
            title: 'Berhasil',
            message: 'Profil berhasil diperbarui',
            duration: 3000
        });
    } catch (error) {
        console.error('Error updating account:', error);
        showNotification({
            type: 'error',
            title: 'Error',
            message: error.message,
            duration: 3000
        });
    }
}

// Scanner Functions
function initializeScanner() {
    // Clear existing scanner if it exists
    if (html5QrCode) {
        html5QrCode.clear().catch(error => {
            console.warn('Error clearing scanner:', error);
        });
    }
    
    // Create new scanner instance
    html5QrCode = new Html5Qrcode("qr-reader");
    
    const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 }
    };
    
    html5QrCode.start(
        { facingMode: "environment" },
        config,
        onScanSuccess,
        onScanFailure
    ).catch(err => {
        console.error(`Unable to start scanning: ${err}`);
        showNotification({
            type: 'error',
            title: 'Error Scanner',
            message: 'Tidak dapat memulai kamera. Pastikan izin kamera telah diberikan.',
            duration: 5000
        });
    });
}

function onScanSuccess(decodedText, decodedResult) {
    // Send QR code data to server with current scan mode
    sendAttendance(decodedText, currentScanMode);
}

function onScanFailure(error) {
    // Handle scan failure silently
    // console.warn(`Scan failure: ${error}`);
}

async function sendAttendance(uniqueId, scanMode) {
    const resultDiv = document.getElementById('scanner-result');
    
    try {
        // Send attendance request with selected scan mode
        const data = await apiRequest('/attendance/scan', {
            method: 'POST',
            body: JSON.stringify({ unique_id: uniqueId, type: scanMode }),
        });
        
        // Show result message
        resultDiv.textContent = data.message;
        resultDiv.className = `scanner-result ${data.notification.type}`;
        
        // Show notification if available
        if (data.notification) {
            showNotification(data.notification);
        }
        
        // Clear result after 3 seconds
        setTimeout(() => {
            resultDiv.textContent = '';
            resultDiv.className = 'scanner-result';
        }, 3000);
    } catch (error) {
        resultDiv.textContent = error.message;
        resultDiv.className = 'scanner-result error';
        
        // Show error notification
        showNotification({
            type: 'error',
            title: 'Error',
            message: error.message,
            duration: 3000
        });
        
        // Clear result after 3 seconds
        setTimeout(() => {
            resultDiv.textContent = '';
            resultDiv.className = 'scanner-result';
        }, 3000);
    }
}

// Report Functions
async function loadClasses() {
    try {
        const data = await apiRequest('/students');
        const classes = [...new Set(data.students.map(s => s.class_name))];
        
        const classFilter = document.getElementById('class-filter');
        classFilter.innerHTML = '<option value="">Semua Kelas</option>';
        
        classes.forEach(className => {
            const option = document.createElement('option');
            option.value = className;
            option.textContent = className;
            classFilter.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading classes:', error);
    }
}

async function generateReport() {
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;
    const className = document.getElementById('class-filter').value;
    
    try {
        let url = '/reports';
        const params = [];
        
        if (startDate) params.push(`startDate=${startDate}`);
        if (endDate) params.push(`endDate=${endDate}`);
        if (className) params.push(`className=${className}`);
        
        if (params.length > 0) {
            url += '?' + params.join('&');
        }
        
        const data = await apiRequest(url);
        renderReport(data.reportData);
    } catch (error) {
        console.error('Error generating report:', error);
        alert(error.message);
    }
}

function renderReport(reportData) {
    const tbody = document.querySelector('#reports-table tbody');
    tbody.innerHTML = '';
    
    reportData.forEach(record => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${record.Tanggal}</td>
            <td>${record.NIS}</td>
            <td>${record['Nama Siswa']}</td>
            <td>${record.Kelas}</td>
            <td>${record['Jam Masuk']}</td>
            <td>${record['Jam Pulang']}</td>
            <td>${record.Durasi}</td>
            <td>${record.Status}</td>
        `;
        tbody.appendChild(tr);
    });
}

async function exportToExcel() {
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;
    const className = document.getElementById('class-filter').value;
    
    try {
        let url = '/reports/excel';
        const params = [];
        
        if (startDate) params.push(`startDate=${startDate}`);
        if (endDate) params.push(`endDate=${endDate}`);
        if (className) params.push(`className=${className}`);
        
        if (params.length > 0) {
            url += '?' + params.join('&');
        }
        
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:3000/api${url}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Terjadi kesalahan');
        }
        
        // Create blob and download
        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = 'laporan-absensi.xlsx';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
        console.error('Error exporting to Excel:', error);
        alert(error.message);
    }
}

// Make functions available globally
window.generateQRCode = generateQRCode;
window.editStudent = editStudent;
window.deleteStudent = deleteStudent;
window.editUser = editUser;
window.deleteUser = deleteUser;
// ============================================
// Login Page Logic
// ============================================

// Demo user accounts
const DEMO_USERS = [
    { username: 'admin', password: 'admin123', role: 'admin', name: 'Administrator' },
    { username: 'finance', password: 'finance123', role: 'finance', name: 'Finance User' },
    { username: 'purchasing', password: 'purchasing123', role: 'purchasing', name: 'Purchasing User' },
    { username: 'logistics', password: 'logistics123', role: 'logistics', name: 'Logistics User' }
];

// Storage key for current user
const CURRENT_USER_KEY = 'paymentManager_currentUser';

// Initialize login page
function initLoginPage() {
    const loginForm = document.getElementById('loginForm');
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    // Check if already logged in
    const currentUser = getCurrentUser();
    if (currentUser) {
        redirectToApp();
        return;
    }

    // Password toggle
    togglePassword.addEventListener('click', () => {
        const type = passwordInput.type === 'password' ? 'text' : 'password';
        passwordInput.type = type;
        togglePassword.classList.toggle('active');
    });

    // Form submission
    loginForm.addEventListener('submit', handleLogin);
}

function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    // Find user
    const user = DEMO_USERS.find(u => u.username === username && u.password === password);

    if (user) {
        // Store user session
        const userSession = {
            username: user.username,
            role: user.role,
            name: user.name,
            loginTime: new Date().toISOString(),
            rememberMe: rememberMe
        };

        setLocalStorage(CURRENT_USER_KEY, userSession);

        showToast(`Welcome back, ${user.name}!`, 'success');

        // Redirect after short delay
        setTimeout(() => {
            redirectToApp();
        }, 1000);
    } else {
        showToast('Invalid username or password', 'error');

        // Shake animation on error
        const loginCard = document.querySelector('.login-card');
        loginCard.style.animation = 'shake 0.5s';
        setTimeout(() => {
            loginCard.style.animation = '';
        }, 500);
    }
}

function redirectToApp() {
    window.location.href = 'index.html';
}

// Add shake animation
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);

// Initialize on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLoginPage);
} else {
    initLoginPage();
}

// Helper function to get current user
function getCurrentUser() {
    return getLocalStorage(CURRENT_USER_KEY, null);
}

// Helper function to logout
function logout() {
    removeLocalStorage(CURRENT_USER_KEY);
    window.location.href = 'login.html';
}

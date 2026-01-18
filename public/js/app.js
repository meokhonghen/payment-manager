// ============================================
// Main Application Logic
// ============================================

// Application state
const App = {
    currentPage: 'dashboard',
    theme: 'light',
    currentUser: null
};

// Storage key for current user
const CURRENT_USER_KEY = 'paymentManager_currentUser';

// ===== Initialize Application =====
function initializeApp() {
    // Check authentication
    const user = getCurrentUser();
    if (!user) {
        // Redirect to login if not authenticated
        window.location.href = 'login.html';
        return;
    }

    App.currentUser = user;

    // Update UI with user info
    updateUserProfile(user); // Load theme
    loadTheme();

    // Set up navigation
    setupNavigation();

    // Set up theme toggle
    setupThemeToggle();

    // Set up sidebar toggle for mobile
    setupSidebarToggle();
    setupLogoutButton();

    // Initialize modules
    initDashboard();
    initFinance();
    initPurchasing();
    initLogistics();

    // Set up global refresh and export buttons
    setupGlobalActions();

    // Navigate to initial page
    navigateToPage('dashboard');
}

// ===== User Profile Management =====
function updateUserProfile(user) {
    document.getElementById('userName').textContent = user.name;
    document.getElementById('logoutBtn').style.display = 'flex';

    // Show admin nav if user is admin
    if (user.role === 'admin') {
        document.getElementById('adminNavItem').style.display = 'flex';
    }
}

function setupLogoutButton() {
    const logoutBtn = document.getElementById('logoutBtn');
    logoutBtn.addEventListener('click', () => {
        if (confirm('Ar you sure you want to logout?')) {
            removeLocalStorage(CURRENT_USER_KEY);
            window.location.href = 'login.html';
        }
    });
}

function getCurrentUser() {
    return getLocalStorage(CURRENT_USER_KEY, null);
}

// ===== Theme Management =====
function loadTheme() {
    const savedTheme = getLocalStorage(STORAGE_KEYS.THEME, 'light');
    App.theme = savedTheme;
    document.documentElement.setAttribute('data-theme', savedTheme);
}

function setupThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', () => {
        App.theme = App.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', App.theme);
        setLocalStorage(STORAGE_KEYS.THEME, App.theme);
    });
}

// ===== Navigation =====
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.getAttribute('data-page');
            navigateToPage(page);
        });
    });
}

function navigateToPage(page) {
    App.currentPage = page;

    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.getAttribute('data-page') === page);
    });

    // Update views
    document.querySelectorAll('.view-section').forEach(section => {
        section.classList.toggle('active', section.id === `${page}View`);
    });

    // Update page header
    const titles = {
        dashboard: {
            title: 'Dashboard',
            subtitle: 'Overview of payment status across all departments'
        },
        finance: {
            title: 'Finance',
            subtitle: 'Upload and manage Account Payable records'
        },
        purchasing: {
            title: 'Purchasing',
            subtitle: 'Upload and manage E-Invoice XML files'
        },
        logistics: {
            title: 'Logistics',
            subtitle: 'Upload and manage Custom Document information'
        }
    };

    const pageInfo = titles[page] || titles.dashboard;
    document.getElementById('pageTitle').textContent = pageInfo.title;
    document.getElementById('pageSubtitle').textContent = pageInfo.subtitle;

    // Refresh current page data
    refreshPage(page);
}

function refreshPage(page) {
    switch (page) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'finance':
            loadFinanceData();
            break;
        case 'purchasing':
            loadPurchasingData();
            break;
        case 'logistics':
            loadLogisticsData();
            break;
        case 'admin':
            if (App.currentUser && App.currentUser.role === 'admin') {
                loadAdminUsers();
            }
            break;
    }
}

// ===== Sidebar Toggle (Mobile) =====
function setupSidebarToggle() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');

    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 1024) {
            if (!sidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        }
    });
}

// ===== Global Actions =====
function setupGlobalActions() {
    const refreshBtn = document.getElementById('refreshBtn');
    const exportBtn = document.getElementById('exportBtn');

    refreshBtn.addEventListener('click', () => {
        refreshPage(App.currentPage);
        showToast('Data refreshed successfully', 'success');
    });

    exportBtn.addEventListener('click', () => {
        exportData();
    });
}

function exportData() {
    try {
        const data = {
            apRecords: APService.getAll(),
            invoices: InvoiceService.getAll(),
            cdRecords: CDService.getAll(),
            vendorSummary: DashboardService.getVendorSummary(),
            exportDate: new Date().toISOString()
        };

        const jsonStr = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `payment-manager-export-${formatDateISO(new Date())}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showToast('Data exported successfully', 'success');
    } catch (error) {
        console.error('Export error:', error);
        showToast('Failed to export data', 'error');
    }
}

// ===== Initialize on DOM Ready =====
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

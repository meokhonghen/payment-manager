// ============================================
// Admin Module - User Account Management
// ============================================

// User storage key
const USERS_STORAGE_KEY = 'paymentManager_users';

function initAdmin() {
    // Initialize user storage if doesn't exist
    if (!getLocalStorage(USERS_STORAGE_KEY)) {
        // Initialize with demo users
        setLocalStorage(USERS_STORAGE_KEY, [...DEMO_USERS]);
    }

    // Set up add user button
    const addUserBtn = document.getElementById('addUserBtn');
    if (addUserBtn) {
        addUserBtn.addEventListener('click', showAddUserForm);
    }

    // Load users table
    loadAdminUsers();
}

function loadAdminUsers() {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;

    const users = getLocalStorage(USERS_STORAGE_KEY, []);

    if (users.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-state">
                <td colspan="5">
                    <div class="empty-message">
                        <p>No users found</p>
                        <span>Add a user to get started</span>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = users.map(user => `
        <tr>
            <td><strong>${user.username}</strong></td>
            <td>${user.name}</td>
            <td>
                <span class="status-badge ${getRoleBadgeClass(user.role)}">
                    ${capitalizeFirst(user.role)}
                </span>
            </td>
            <td>Active</td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="editUser('${user.username}')">
                    Edit
                </button>
                <button class="btn btn-secondary btn-sm" onclick="deleteUser('${user.username}')">
                    Delete
                </button>
            </td>
        </tr>
    `).join('');
}

function getRoleBadgeClass(role) {
    const classes = {
        'admin': 'complete',
        'finance': 'missing-invoice',
        'purchasing': 'missing-cd',
        'logistics': 'amount-mismatch'
    };
    return classes[role] || 'complete';
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function showAddUserForm() {
    // Simple prompt for now - can be enhanced with a modal
    const username = prompt('Enter username:');
    if (!username) return;

    const name = prompt('Enter full name:');
    if (!name) return;

    const role = prompt('Enter role (admin/finance/purchasing/logistics):');
    if (!['admin', 'finance', 'purchasing', 'logistics'].includes(role)) {
        showToast('Invalid role. Must be admin, finance, purchasing, or logistics', 'error');
        return;
    }

    const password = prompt('Enter password:');
    if (!password) return;

    const users = getLocalStorage(USERS_STORAGE_KEY, []);

    // Check if username exists
    if (users.find(u => u.username === username)) {
        showToast('Username already exists', 'error');
        return;
    }

    users.push({ username, name, role, password });
    setLocalStorage(USERS_STORAGE_KEY, users);

    showToast('User added successfully', 'success');
    loadAdminUsers();
}

function editUser(username) {
    const users = getLocalStorage(USERS_STORAGE_KEY, []);
    const user = users.find(u => u.username === username);

    if (!user) return;

    const newName = prompt('Enter new name:', user.name);
    if (newName) user.name = newName;

    const newRole = prompt('Enter new role (admin/finance/purchasing/logistics):', user.role);
    if (newRole && ['admin', 'finance', 'purchasing', 'logistics'].includes(newRole)) {
        user.role = newRole;
    }

    const changePassword = confirm('Change password?');
    if (changePassword) {
        const newPassword = prompt('Enter new password:');
        if (newPassword) user.password = newPassword;
    }

    setLocalStorage(USERS_STORAGE_KEY, users);
    showToast('User updated successfully', 'success');
    loadAdminUsers();
}

function deleteUser(username) {
    if (username === 'admin') {
        showToast('Cannot delete admin user', 'error');
        return;
    }

    if (!confirm(`Delete user "${username}"?`)) return;

    const users = getLocalStorage(USERS_STORAGE_KEY, []);
    const filtered = users.filter(u => u.username !== username);
    setLocalStorage(USERS_STORAGE_KEY, filtered);

    showToast('User deleted successfully', 'success');
    loadAdminUsers();
}

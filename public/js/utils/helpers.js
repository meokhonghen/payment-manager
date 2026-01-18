// ============================================
// Helper Functions - Utilities
// ============================================

/**
 * Format number as Vietnamese Dong currency
 * @param {number} amount - Amount to format
 * @returns {string} Formatted currency string
 */
function formatCurrency(amount) {
    if (amount === null || amount === undefined) return '₫0';
    return `₫${amount.toLocaleString('vi-VN')}`;
}

/**
 * Format date to Vietnamese format (DD/MM/YYYY)
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted date string
 */
function formatDate(date) {
    if (!date) return '-';
    const d = typeof date === 'string' ? new Date(date) : date;
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
}

/**
 * Format date to ISO format (YYYY-MM-DD) for input fields
 * @param {string|Date} date - Date to format
 * @returns {string} ISO formatted date string
 */
function formatDateISO(date) {
    if (!date) return '';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toISOString().split('T')[0];
}

/**
 * Show toast notification
 * @param {string} message - Message to display
 * @param {string} type - Type of notification (success, error, warning, info)
 */
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const toastIcon = toast.querySelector('.toast-icon');

    toastMessage.textContent = message;

    // Icon based on type
    const icons = {
        success: `<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>`,
        error: `<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>`,
        warning: `<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>`,
        info: `<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>`
    };

    toastIcon.innerHTML = icons[type] || icons.success;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

/**
 * Parse CSV file content
 * @param {string} csvContent - CSV file content
 * @returns {Array} Array of objects
 */
function parseCSV(csvContent) {
    const lines = csvContent.trim().split('\n');
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim());
    const data = [];

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        const obj = {};
        headers.forEach((header, index) => {
            obj[header] = values[index] ? values[index].trim() : '';
        });
        data.push(obj);
    }

    return data;
}

/**
 * Parse XML E-Invoice file
 * @param {string} xmlContent - XML file content
 * @returns {Object} Parsed invoice data
 */
function parseEInvoiceXML(xmlContent) {
    try {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlContent, 'text/xml');

        // Check for parsing errors
        const parserError = xmlDoc.querySelector('parsererror');
        if (parserError) {
            throw new Error('Invalid XML format');
        }

        // XML Field Mappings (configurable)
        const fieldMappings = {
            invoiceSymbol: 'KHMSHDon',
            invoiceSeries: 'KHHDon',
            invoiceNo: 'SHDon',
            invoiceDate: 'NLap',
            vendorMST: 'NBan > MST',
            vendorName: 'NBan > Ten',
            totalAmount: 'TToan > TgTTTBSo',
            digitalSignature: 'TTKhac > TTin'
        };

        // Helper function to get XML value by path
        const getXMLValue = (path) => {
            const parts = path.split(' > ');
            let element = xmlDoc;

            for (const part of parts) {
                element = element.querySelector(part);
                if (!element) return '';
            }

            return element.textContent.trim();
        };

        // Parse digital signature (conditional logic)
        const getMaTC = () => {
            const ttinElements = xmlDoc.querySelectorAll('TTKhac > TTin');
            for (const ttin of ttinElements) {
                const ttruong = ttin.querySelector('TTruong');
                if (ttruong && ttruong.textContent.includes('Mã TC')) {
                    const dlieu = ttin.querySelector('DLieu');
                    return dlieu ? dlieu.textContent.trim() : '';
                }
            }
            return '';
        };

        const invoice = {
            invoiceSymbol: getXMLValue(fieldMappings.invoiceSymbol),
            invoiceSeries: getXMLValue(fieldMappings.invoiceSeries),
            invoiceNo: getXMLValue(fieldMappings.invoiceNo),
            invoiceDate: getXMLValue(fieldMappings.invoiceDate),
            vendorCode: getXMLValue(fieldMappings.vendorMST),
            vendorName: getXMLValue(fieldMappings.vendorName),
            totalAmount: parseFloat(getXMLValue(fieldMappings.totalAmount).replace(/,/g, '')) || 0,
            digitalSignature: getMaTC(),
            uploadDate: new Date().toISOString(),
            hasCD: false
        };

        return invoice;
    } catch (error) {
        console.error('Error parsing E-Invoice XML:', error);
        throw error;
    }
}

/**
 * Generate unique ID
 * @returns {string} Unique ID
 */
function generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Debounce function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function} Debounced function
 */
function debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Get value from localStorage
 * @param {string} key - Storage key
 * @param {*} defaultValue - Default value if key doesn't exist
 * @returns {*} Stored value or default
 */
function getLocalStorage(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error(`Error reading from localStorage: ${key}`, error);
        return defaultValue;
    }
}

/**
 * Set value to localStorage
 * @param {string} key - Storage key
 * @param {*} value - Value to store
 */
function setLocalStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error(`Error writing to localStorage: ${key}`, error);
    }
}

/**
 * Remove item from localStorage
 * @param {string} key - Storage key
 */
function removeLocalStorage(key) {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.error(`Error removing from localStorage: ${key}`, error);
    }
}

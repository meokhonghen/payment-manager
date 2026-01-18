// ============================================
// Dashboard Module
// ============================================

function initDashboard() {
    // Set up search and filter
    const vendorSearch = document.getElementById('vendorSearch');
    const statusFilter = document.getElementById('statusFilter');

    vendorSearch.addEventListener('input', debounce(() => {
        filterVendorTable();
    }, 300));

    statusFilter.addEventListener('change', () => {
        filterVendorTable();
    });
}

function loadDashboard() {
    // Update stats
    updateDashboardStats();

    // Load vendor table
    loadVendorTable();
}

function updateDashboardStats() {
    const stats = DashboardService.getStats();

    document.getElementById('totalAPAmount').textContent = formatCurrency(stats.totalAPAmount);
    document.getElementById('totalInvoiceAmount').textContent = formatCurrency(stats.totalInvoiceAmount);
    document.getElementById('missingInvoices').textContent = stats.missingInvoices;
    document.getElementById('missingCDs').textContent = stats.missingCDs;
}

function loadVendorTable() {
    const tbody = document.getElementById('vendorTableBody');
    const summary = DashboardService.getVendorSummary();

    if (summary.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-state">
                <td colspan="9">
                    <div class="empty-message">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"/>
                            <line x1="12" y1="16" x2="12" y2="12"/>
                            <line x1="12" y1="8" x2="12.01" y2="8"/>
                        </svg>
                        <p>No data available</p>
                        <span>Upload data in Finance, Purchasing, or Logistics modules to get started</span>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = summary.map(vendor => {
        const statusInfo = getStatusBadge(vendor.status);
        return `
            <tr>
                <td><strong>${vendor.vendorCode}</strong></td>
                <td>${formatCurrency(vendor.apAmount)}</td>
                <td>${vendor.apCurrency || 'VND'}</td>
                <td>${formatCurrency(vendor.invoiceAmount)}</td>
                <td>${vendor.invoiceCurrency || 'VND'}</td>
                <td>${vendor.invoiceCount}</td>
                <td>${vendor.cdCount}${vendor.missingCDCount > 0 ? ` <span style="color: var(--color-warning)">(-${vendor.missingCDCount})</span>` : ''}</td>
                <td>${statusInfo}</td>
                <td>
                    <button class="btn btn-secondary btn-sm" onclick="viewVendorDetails('${vendor.vendorCode}')">
                        View Details
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    // Store summary for filtering
    window.vendorSummaryData = summary;
}

function getStatusBadge(status) {
    const badges = {
        'complete': `
            <span class="status-badge complete">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"/>
                </svg>
                Complete
            </span>
        `,
        'missing-invoice': `
            <span class="status-badge missing-invoice">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                Missing Invoice
            </span>
        `,
        'missing-cd': `
            <span class="status-badge missing-cd">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                Missing CD
            </span>
        `,
        'amount-mismatch': `
            <span class="status-badge amount-mismatch">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                    <line x1="12" y1="9" x2="12" y2="13"/>
                    <line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
                Amount Mismatch
            </span>
        `
    };

    return badges[status] || badges.complete;
}

function filterVendorTable() {
    const searchTerm = document.getElementById('vendorSearch').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;

    if (!window.vendorSummaryData) return;

    const tbody = document.getElementById('vendorTableBody');
    const filtered = window.vendorSummaryData.filter(vendor => {
        const matchesSearch = vendor.vendorCode.toLowerCase().includes(searchTerm);
        const matchesStatus = statusFilter === 'all' || vendor.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-state">
                <td colspan="9">
                    <div class="empty-message">
                        <p>No matching vendors found</p>
                        <span>Try adjusting your search or filter criteria</span>
                    </div>
                </td>
            </tr>
        `;
    } else {
        tbody.innerHTML = filtered.map(vendor => {
            const statusInfo = getStatusBadge(vendor.status);
            return `
                <tr>
                    <td><strong>${vendor.vendorCode}</strong></td>
                    <td>${formatCurrency(vendor.apAmount)}</td>
                    <td>${vendor.apCurrency || 'VND'}</td>
                    <td>${formatCurrency(vendor.invoiceAmount)}</td>
                    <td>${vendor.invoiceCurrency || 'VND'}</td>
                    <td>${vendor.invoiceCount}</td>
                    <td>${vendor.cdCount}${vendor.missingCDCount > 0 ? ` <span style="color: var(--color-warning)">(-${vendor.missingCDCount})</span>` : ''}</td>
                    <td>${statusInfo}</td>
                    <td>
                        <button class="btn btn-secondary btn-sm" onclick="viewVendorDetails('${vendor.vendorCode}')">
                            View Details
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }
}

function viewVendorDetails(vendorCode) {
    // Simple alert for now - could be enhanced with a modal
    const apRecords = APService.getAll().filter(ap => ap.vendorCode === vendorCode);
    const invoices = InvoiceService.getAll().filter(inv => inv.vendorCode === vendorCode);
    const cdRecords = CDService.getAll().filter(cd => cd.vendorCode === vendorCode);

    const details = `
Vendor: ${vendorCode}

AP Records: ${apRecords.length}
Invoices: ${invoices.length}
Custom Documents: ${cdRecords.length}

AP Amount: ${formatCurrency(apRecords.reduce((sum, ap) => sum + parseFloat(ap.amount || 0), 0))}
Invoice Amount: ${formatCurrency(invoices.reduce((sum, inv) => sum + parseFloat(inv.totalAmount || 0), 0))}
    `;

    alert(details.trim());
}

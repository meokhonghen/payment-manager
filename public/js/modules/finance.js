// ============================================
// Finance Module - Account Payable
// ============================================

function initFinance() {
    // Set up file upload
    const apDropzone = document.getElementById('apDropzone');
    const apFileInput = document.getElementById('apFileInput');
    const apBrowseBtn = document.getElementById('apBrowseBtn');
    const clearAPBtn = document.getElementById('clearAPBtn');

    // Browse button
    apBrowseBtn.addEventListener('click', (e) => {
        e.preventDefault();
        apFileInput.click();
    });

    // File input change
    apFileInput.addEventListener('change', (e) => {
        handleAPFileUpload(e.target.files);
    });

    // Drag and drop
    apDropzone.addEventListener('click', () => {
        apFileInput.click();
    });

    apDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        apDropzone.classList.add('drag-over');
    });

    apDropzone.addEventListener('dragleave', () => {
        apDropzone.classList.remove('drag-over');
    });

    apDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        apDropzone.classList.remove('drag-over');
        handleAPFileUpload(e.dataTransfer.files);
    });

    // Clear all button
    clearAPBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete all Account Payable records?')) {
            APService.clearAll();
            loadFinanceData();
            showToast('All AP records cleared', 'success');

            // Refresh dashboard if needed
            if (App.currentPage === 'dashboard') {
                loadDashboard();
            }
        }
    });
}

function handleAPFileUpload(files) {
    if (files.length === 0) return;

    const file = files[0];
    const fileExt = file.name.split('.').pop().toLowerCase();

    if (!['csv', 'xlsx', 'xls'].includes(fileExt)) {
        showToast('Invalid file format. Please upload CSV or Excel files.', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const content = e.target.result;

            if (fileExt === 'csv') {
                const apRecords = parseAPFromCSV(content);
                APService.addBulk(apRecords);
                showToast(`Successfully uploaded ${apRecords.length} AP records`, 'success');
            } else {
                showToast('Excel file upload coming soon. Please use CSV format.', 'info');
            }

            loadFinanceData();

            // Reset file input
            document.getElementById('apFileInput').value = '';
        } catch (error) {
            console.error('Upload error:', error);
            showToast('Failed to process file. Please check the format.', 'error');
        }
    };

    reader.readAsText(file);
}

function parseAPFromCSV(csvContent) {
    const data = parseCSV(csvContent);

    // Expected CSV columns: VendorCode, SettlementNo, Amount, PaymentDueDate, Currency
    return data.map(row => ({
        vendorCode: row.VendorCode || row.vendorCode || row['Vendor code'] || '',
        settlementNo: row.SettlementNo || row.settlementNo || row['Settlement No'] || '',
        amount: parseFloat(row.Amount || row.amount || 0),
        paymentDueDate: row.PaymentDueDate || row.paymentDueDate || row['Payment Due Date'] || '',
        currency: row.Currency || row.currency || 'VND',
        status: 'pending'
    })).filter(record => record.vendorCode && record.settlementNo);
}

function loadFinanceData() {
    const tbody = document.getElementById('apTableBody');
    const records = APService.getAll();

    if (records.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-state">
                <td colspan="7">
                    <div class="empty-message">
                        <p>No records yet</p>
                        <span>Upload a file to get started</span>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = records.map(record => `
        <tr>
            <td><strong>${record.vendorCode}</strong></td>
            <td>${record.settlementNo}</td>
            <td>${formatCurrency(record.amount)}</td>
            <td>${record.currency || 'VND'}</td>
            <td>${formatDate(record.paymentDueDate)}</td>
            <td>${formatDate(record.uploadDate)}</td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="deleteAPRecord('${record.id}')">
                    Delete
                </button>
            </td>
        </tr>
    `).join('');
}

function deleteAPRecord(id) {
    if (confirm('Delete this record?')) {
        APService.delete(id);
        loadFinanceData();
        showToast('Record deleted', 'success');

        // Refresh dashboard if needed
        if (App.currentPage === 'dashboard') {
            loadDashboard();
        }
    }
}

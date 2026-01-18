// ============================================
// Logistics Module - Custom Documents
// ============================================

function initLogistics() {
    // Set up file upload
    const cdDropzone = document.getElementById('cdDropzone');
    const cdFileInput = document.getElementById('cdFileInput');
    const cdBrowseBtn = document.getElementById('cdBrowseBtn');
    const clearCDBtn = document.getElementById('clearCDBtn');

    // Browse button
    cdBrowseBtn.addEventListener('click', (e) => {
        e.preventDefault();
        cdFileInput.click();
    });

    // File input change
    cdFileInput.addEventListener('change', (e) => {
        handleCDFileUpload(e.target.files);
    });

    // Drag and drop
    cdDropzone.addEventListener('click', () => {
        cdFileInput.click();
    });

    cdDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        cdDropzone.classList.add('drag-over');
    });

    cdDropzone.addEventListener('dragleave', () => {
        cdDropzone.classList.remove('drag-over');
    });

    cdDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        cdDropzone.classList.remove('drag-over');
        handleCDFileUpload(e.dataTransfer.files);
    });

    // Clear all button
    clearCDBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete all Custom Document records?')) {
            CDService.clearAll();
            loadLogisticsData();
            showToast('All CD records cleared', 'success');

            // Refresh dashboard and purchasing views
            if (App.currentPage === 'dashboard') {
                loadDashboard();
            }
            // Reload invoices to update hasCD status
            loadPurchasingData();
        }
    });
}

function handleCDFileUpload(files) {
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
                const cdRecords = parseCDFromCSV(content);
                CDService.addBulk(cdRecords);
                showToast(`Successfully uploaded ${cdRecords.length} CD records`, 'success');

                // Reload logistics data
                loadLogisticsData();

                // Reload purchasing data to update hasCD status
                loadPurchasingData();
            } else {
                showToast('Excel file upload coming soon. Please use CSV format.', 'info');
            }

            // Reset file input
            document.getElementById('cdFileInput').value = '';
        } catch (error) {
            console.error('Upload error:', error);
            showToast('Failed to process file. Please check the format.', 'error');
        }
    };

    reader.readAsText(file);
}

function parseCDFromCSV(csvContent) {
    const data = parseCSV(csvContent);

    // Expected CSV columns: Vendor code, Invoice no., BL no, CD no., CD date, CD Qty, CD Amount, Currency
    return data.map(row => ({
        vendorCode: row.VendorCode || row.vendorCode || row['Vendor code'] || '',
        invoiceNo: row.InvoiceNo || row.invoiceNo || row['Invoice no.'] || row['Invoice no'] || '',
        blNo: row.BLNo || row.blNo || row['BL no'] || row['BL no.'] || '',
        cdNo: row.CDNo || row.cdNo || row['CD no'] || row['CD no.'] || '',
        cdDate: row.CDDate || row.cdDate || row['CD date'] || '',
        cdQty: parseFloat(row.CDQty || row.cdQty || row['CD Qty'] || 0) || null,
        cdAmount: parseFloat(row.CDAmount || row.cdAmount || row['CD Amount'] || 0) || null,
        currency: row.Currency || row.currency || ''
    })).filter(record => record.vendorCode && record.invoiceNo);
}

function loadLogisticsData() {
    const tbody = document.getElementById('cdTableBody');
    const records = CDService.getAll();

    if (records.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-state">
                <td colspan="10">
                    <div class="empty-message">
                        <p>No custom documents yet</p>
                        <span>Upload a file to get started</span>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = records.map(record => `
        <tr>
            <td>${record.vendorCode}</td>
            <td>${record.invoiceNo}</td>
            <td>${record.blNo || '-'}</td>
            <td><strong>${record.cdNo || '-'}</strong></td>
            <td>${record.cdDate ? formatDate(record.cdDate) : '-'}</td>
            <td>${record.cdQty ? record.cdQty : '-'}</td>
            <td>${record.cdAmount ? formatCurrency(record.cdAmount) : '-'}</td>
            <td>${record.currency || '-'}</td>
            <td>${formatDate(record.uploadDate)}</td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="deleteCDRecord('${record.id}')">
                    Delete
                </button>
            </td>
        </tr>
    `).join('');
}

function deleteCDRecord(id) {
    if (confirm('Delete this record?')) {
        CDService.delete(id);
        loadLogisticsData();
        showToast('Record deleted', 'success');

        // Refresh dashboard if needed
        if (App.currentPage === 'dashboard') {
            loadDashboard();
        }

        // Reload purchasing data to update hasCD status
        loadPurchasingData();
    }
}

// ============================================
// Purchasing Module - E-Invoice
// ============================================

function initPurchasing() {
    // Set up file upload
    const invoiceDropzone = document.getElementById('invoiceDropzone');
    const invoiceFileInput = document.getElementById('invoiceFileInput');
    const invoiceBrowseBtn = document.getElementById('invoiceBrowseBtn');
    const clearInvoiceBtn = document.getElementById('clearInvoiceBtn');

    // Browse button
    invoiceBrowseBtn.addEventListener('click', (e) => {
        e.preventDefault();
        invoiceFileInput.click();
    });

    // File input change
    invoiceFileInput.addEventListener('change', (e) => {
        handleInvoiceFileUpload(e.target.files);
    });

    // Drag and drop
    invoiceDropzone.addEventListener('click', () => {
        invoiceFileInput.click();
    });

    invoiceDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        invoiceDropzone.classList.add('drag-over');
    });

    invoiceDropzone.addEventListener('dragleave', () => {
        invoiceDropzone.classList.remove('drag-over');
    });

    invoiceDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        invoiceDropzone.classList.remove('drag-over');
        handleInvoiceFileUpload(e.dataTransfer.files);
    });

    // Clear all button
    clearInvoiceBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete all E-Invoice records?')) {
            InvoiceService.clearAll();
            loadPurchasingData();
            showToast('All invoices cleared', 'success');

            // Refresh dashboard if needed
            if (App.currentPage === 'dashboard') {
                loadDashboard();
            }
        }
    });
}

function handleInvoiceFileUpload(files) {
    if (files.length === 0) return;

    let successCount = 0;
    let errorCount = 0;

    Array.from(files).forEach(file => {
        const fileExt = file.name.split('.').pop().toLowerCase();

        if (fileExt !== 'xml') {
            errorCount++;
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const xmlContent = e.target.result;
                const invoice = parseEInvoiceXML(xmlContent);
                InvoiceService.add(invoice);
                successCount++;

                // Update UI after all files processed
                if (successCount + errorCount === files.length) {
                    if (successCount > 0) {
                        showToast(`Successfully uploaded ${successCount} invoice(s)`, 'success');
                        loadPurchasingData();
                    }
                    if (errorCount > 0) {
                        showToast(`Failed to upload ${errorCount} file(s)`, 'warning');
                    }
                }
            } catch (error) {
                console.error('XML parsing error:', error);
                errorCount++;

                if (successCount + errorCount === files.length) {
                    if (successCount > 0) {
                        showToast(`Successfully uploaded ${successCount} invoice(s)`, 'success');
                        loadPurchasingData();
                    }
                    if (errorCount > 0) {
                        showToast(`Failed to upload ${errorCount} file(s)`, 'error');
                    }
                }
            }
        };

        reader.readAsText(file);
    });

    // Reset file input
    document.getElementById('invoiceFileInput').value = '';
}

function loadPurchasingData() {
    const tbody = document.getElementById('invoiceTableBody');
    const invoices = InvoiceService.getAll();

    if (invoices.length === 0) {
        tbody.innerHTML = `
            <tr class="empty-state">
                <td colspan="11">
                    <div class="empty-message">
                        <p>No invoices yet</p>
                        <span>Upload XML files to get started</span>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = invoices.map(invoice => `
        <tr>
            <td>${invoice.invoiceSymbol || '-'}</td>
            <td><strong>${invoice.invoiceSeries || '-'}</strong></td>
            <td>${invoice.invoiceNo}</td>
            <td>${formatDate(invoice.invoiceDate)}</td>
            <td>${invoice.vendorCode}</td>
            <td title="${invoice.vendorName}">${truncate(invoice.vendorName, 30)}</td>
            <td>${formatCurrency(invoice.totalAmount)}</td>
            <td>${invoice.currency || 'VND'}</td>
            <td>${invoice.digitalSignature || '-'}</td>
            <td>
                ${invoice.hasCD
            ? '<span class="status-badge complete">Yes</span>'
            : '<span class="status-badge missing-cd">No</span>'}
            </td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="deleteInvoice('${invoice.id}')">
                    Delete
                </button>
            </td>
        </tr>
    `).join('');
}

function deleteInvoice(id) {
    if (confirm('Delete this invoice?')) {
        InvoiceService.delete(id);
        loadPurchasingData();
        showToast('Invoice deleted', 'success');

        // Refresh dashboard if needed
        if (App.currentPage === 'dashboard') {
            loadDashboard();
        }
    }
}

function truncate(str, maxLength) {
    if (!str) return '-';
    return str.length > maxLength ? str.substring(0, maxLength) + '...' : str;
}

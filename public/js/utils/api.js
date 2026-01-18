// ============================================
// API Service - Data Storage (LocalStorage)
// ============================================

// Storage keys
const STORAGE_KEYS = {
    AP_RECORDS: 'paymentManager_apRecords',
    INVOICES: 'paymentManager_invoices',
    CD_RECORDS: 'paymentManager_cdRecords',
    THEME: 'paymentManager_theme'
};

// ===== Account Payable API =====
const APService = {
    /**
     * Get all AP records
     * @returns {Array} All AP records
     */
    getAll() {
        return getLocalStorage(STORAGE_KEYS.AP_RECORDS, []);
    },

    /**
     * Add new AP record
     * @param {Object} record - AP record to add
     * @returns {Object} Added record with ID
     */
    add(record) {
        const records = this.getAll();
        const newRecord = {
            ...record,
            id: generateId(),
            uploadDate: new Date().toISOString()
        };
        records.push(newRecord);
        setLocalStorage(STORAGE_KEYS.AP_RECORDS, records);
        return newRecord;
    },

    /**
     * Add multiple AP records
     * @param {Array} records - Array of AP records
     * @returns {Array} Added records
     */
    addBulk(records) {
        const existing = this.getAll();
        const newRecords = records.map(record => ({
            ...record,
            id: generateId(),
            uploadDate: new Date().toISOString()
        }));
        const updated = [...existing, ...newRecords];
        setLocalStorage(STORAGE_KEYS.AP_RECORDS, updated);
        return newRecords;
    },

    /**
     * Update AP record
     * @param {string} id - Record ID
     * @param {Object} updates - Fields to update
     * @returns {Object|null} Updated record or null
     */
    update(id, updates) {
        const records = this.getAll();
        const index = records.findIndex(r => r.id === id);
        if (index === -1) return null;

        records[index] = { ...records[index], ...updates };
        setLocalStorage(STORAGE_KEYS.AP_RECORDS, records);
        return records[index];
    },

    /**
     * Delete AP record
     * @param {string} id - Record ID
     * @returns {boolean} Success status
     */
    delete(id) {
        const records = this.getAll();
        const filtered = records.filter(r => r.id !== id);
        setLocalStorage(STORAGE_KEYS.AP_RECORDS, filtered);
        return true;
    },

    /**
     * Clear all AP records
     */
    clearAll() {
        setLocalStorage(STORAGE_KEYS.AP_RECORDS, []);
    }
};

// ===== Invoice API =====
const InvoiceService = {
    /**
     * Get all invoices
     * @returns {Array} All invoices
     */
    getAll() {
        return getLocalStorage(STORAGE_KEYS.INVOICES, []);
    },

    /**
     * Add new invoice
     * @param {Object} invoice - Invoice to add
     * @returns {Object} Added invoice with ID
     */
    add(invoice) {
        const invoices = this.getAll();
        const newInvoice = {
            ...invoice,
            id: generateId(),
            uploadDate: new Date().toISOString(),
            hasCD: false
        };
        invoices.push(newInvoice);
        setLocalStorage(STORAGE_KEYS.INVOICES, invoices);
        return newInvoice;
    },

    /**
     * Add multiple invoices
     * @param {Array} invoices - Array of invoices
     * @returns {Array} Added invoices
     */
    addBulk(invoices) {
        const existing = this.getAll();
        const newInvoices = invoices.map(invoice => ({
            ...invoice,
            id: generateId(),
            uploadDate: new Date().toISOString(),
            hasCD: false
        }));
        const updated = [...existing, ...newInvoices];
        setLocalStorage(STORAGE_KEYS.INVOICES, updated);
        return newInvoices;
    },

    /**
     * Update invoice
     * @param {string} id - Invoice ID
     * @param {Object} updates - Fields to update
     * @returns {Object|null} Updated invoice or null
     */
    update(id, updates) {
        const invoices = this.getAll();
        const index = invoices.findIndex(inv => inv.id === id);
        if (index === -1) return null;

        invoices[index] = { ...invoices[index], ...updates };
        setLocalStorage(STORAGE_KEYS.INVOICES, invoices);
        return invoices[index];
    },

    /**
     * Mark invoice as having CD
     * @param {string} invoiceNo - Invoice number
     */
    markHasCD(invoiceNo) {
        const invoices = this.getAll();
        const invoice = invoices.find(inv => inv.invoiceNo === invoiceNo);
        if (invoice) {
            this.update(invoice.id, { hasCD: true });
        }
    },

    /**
     * Delete invoice
     * @param {string} id - Invoice ID
     * @returns {boolean} Success status
     */
    delete(id) {
        const invoices = this.getAll();
        const filtered = invoices.filter(inv => inv.id !== id);
        setLocalStorage(STORAGE_KEYS.INVOICES, filtered);
        return true;
    },

    /**
     * Clear all invoices
     */
    clearAll() {
        setLocalStorage(STORAGE_KEYS.INVOICES, []);
    }
};

// ===== Custom Document API =====
const CDService = {
    /**
     * Get all CD records
     * @returns {Array} All CD records
     */
    getAll() {
        return getLocalStorage(STORAGE_KEYS.CD_RECORDS, []);
    },

    /**
     * Add new CD record
     * @param {Object} cdRecord - CD record to add
     * @returns {Object} Added record with ID
     */
    add(cdRecord) {
        const records = this.getAll();
        const newRecord = {
            ...cdRecord,
            id: generateId(),
            uploadDate: new Date().toISOString()
        };
        records.push(newRecord);
        setLocalStorage(STORAGE_KEYS.CD_RECORDS, records);

        // Mark related invoice as having CD
        InvoiceService.markHasCD(cdRecord.invoiceNo);

        return newRecord;
    },

    /**
     * Add multiple CD records
     * @param {Array} records - Array of CD records
     * @returns {Array} Added records
     */
    addBulk(records) {
        const existing = this.getAll();
        const newRecords = records.map(record => ({
            ...record,
            id: generateId(),
            uploadDate: new Date().toISOString()
        }));
        const updated = [...existing, ...newRecords];
        setLocalStorage(STORAGE_KEYS.CD_RECORDS, updated);

        // Mark related invoices as having CD
        newRecords.forEach(record => {
            InvoiceService.markHasCD(record.invoiceNo);
        });

        return newRecords;
    },

    /**
     * Update CD record
     * @param {string} id - Record ID
     * @param {Object} updates - Fields to update
     * @returns {Object|null} Updated record or null
     */
    update(id, updates) {
        const records = this.getAll();
        const index = records.findIndex(r => r.id === id);
        if (index === -1) return null;

        records[index] = { ...records[index], ...updates };
        setLocalStorage(STORAGE_KEYS.CD_RECORDS, records);
        return records[index];
    },

    /**
     * Delete CD record
     * @param {string} id - Record ID
     * @returns {boolean} Success status
     */
    delete(id) {
        const records = this.getAll();
        const filtered = records.filter(r => r.id !== id);
        setLocalStorage(STORAGE_KEYS.CD_RECORDS, filtered);
        return true;
    },

    /**
     * Clear all CD records
     */
    clearAll() {
        setLocalStorage(STORAGE_KEYS.CD_RECORDS, []);
    }
};

// ===== Dashboard API =====
const DashboardService = {
    /**
     * Get vendor summary for dashboard
     * @returns {Array} Vendor summary data
     */
    getVendorSummary() {
        const apRecords = APService.getAll();
        const invoices = InvoiceService.getAll();
        const cdRecords = CDService.getAll();

        // Collect all unique vendor codes
        const vendorCodes = new Set([
            ...apRecords.map(ap => ap.vendorCode),
            ...invoices.map(inv => inv.vendorCode)
        ]);

        // Build summary for each vendor
        const summary = [];
        vendorCodes.forEach(vendorCode => {
            const vendorAP = apRecords.filter(ap => ap.vendorCode === vendorCode);
            const vendorInvoices = invoices.filter(inv => inv.vendorCode === vendorCode);

            const apAmount = vendorAP.reduce((sum, ap) => sum + (parseFloat(ap.amount) || 0), 0);
            const invoiceAmount = vendorInvoices.reduce((sum, inv) => sum + (parseFloat(inv.totalAmount) || 0), 0);

            // Get currencies (take first record's currency)
            const apCurrency = vendorAP.length > 0 ? (vendorAP[0].currency || 'VND') : 'VND';
            const invoiceCurrency = vendorInvoices.length > 0 ? (vendorInvoices[0].currency || 'VND') : 'VND';

            const hasInvoice = vendorInvoices.length > 0;
            const invoicesWithCD = vendorInvoices.filter(inv => inv.hasCD).length;
            const invoicesWithoutCD = vendorInvoices.length - invoicesWithCD;

            const amountMatch = Math.abs(apAmount - invoiceAmount) < 0.01;

            // Determine status
            let status = 'complete';
            if (!hasInvoice) status = 'missing-invoice';
            else if (invoicesWithoutCD > 0) status = 'missing-cd';
            else if (!amountMatch) status = 'amount-mismatch';

            summary.push({
                vendorCode,
                apAmount,
                apCurrency,
                invoiceAmount,
                invoiceCurrency,
                hasInvoice,
                hasCD: invoicesWithCD > 0,
                amountMatch,
                invoiceCount: vendorInvoices.length,
                cdCount: invoicesWithCD,
                missingCDCount: invoicesWithoutCD,
                status
            });
        });

        return summary;
    },

    /**
     * Get dashboard statistics
     * @returns {Object} Dashboard stats
     */
    getStats() {
        const apRecords = APService.getAll();
        const invoices = InvoiceService.getAll();
        const summary = this.getVendorSummary();

        const totalAPAmount = apRecords.reduce((sum, ap) => sum + (parseFloat(ap.amount) || 0), 0);
        const totalInvoiceAmount = invoices.reduce((sum, inv) => sum + (parseFloat(inv.totalAmount) || 0), 0);

        const missingInvoices = summary.filter(v => v.status === 'missing-invoice').length;
        const missingCDs = summary.reduce((sum, v) => sum + v.missingCDCount, 0);

        return {
            totalAPAmount,
            totalInvoiceAmount,
            missingInvoices,
            missingCDs
        };
    }
};

# Purchasing Module - Backend Implementation Plan

## Current Status

**Frontend (✅ Complete):**
- Premium UI with drag-and-drop XML file upload
- Vietnamese E-Invoice XML parser (configurable field mappings)
- Multiple file upload support
- E-Invoice table display with hasCD tracking
- CRUD operations using localStorage

**Backend (⏳ Pending):**
- Node.js Express server
- MS SQL Server database connection
- REST API endpoints for E-Invoice management
- Server-side XML parsing and validation
- File storage management

---

## Implementation Steps

### Step 1: Database Setup (MS SQL Server)

**What to do:**
1. Create `Invoices` table in `PaymentManagementDB`
2. Add indexes for performance
3. Add additional fields for Vietnamese E-Invoice format

**SQL Script to Run:**
```sql
USE PaymentManagementDB;
GO

-- Create Invoices table with Vietnamese E-Invoice fields
CREATE TABLE Invoices (
    Id INT PRIMARY KEY IDENTITY(1,1),
    VendorCode NVARCHAR(50) NOT NULL,
    VendorName NVARCHAR(200),
    InvoiceSymbol NVARCHAR(10),              -- KHMSHDon
    InvoiceSeries NVARCHAR(20),              -- KHHDon
    InvoiceNo NVARCHAR(100) NOT NULL,        -- SHDon
    InvoiceDate DATE NOT NULL,               -- NLap
    Amount DECIMAL(18, 2),
    TaxAmount DECIMAL(18, 2),
    TotalAmount DECIMAL(18, 2) NOT NULL,     -- TToan/TgTTTBSo
    Currency NVARCHAR(10) DEFAULT 'VND',      -- DVTTe
    DigitalSignature NVARCHAR(100),          -- Mã TC
    XmlFilePath NVARCHAR(500),               -- Path to original XML file
    UploadDate DATETIME NOT NULL DEFAULT GETDATE(),
    HasCD BIT DEFAULT 0,
    UploadedBy NVARCHAR(100),
    CONSTRAINT UQ_InvoiceNo UNIQUE(InvoiceNo)
);
GO

-- Create indexes for better query performance
CREATE INDEX IX_InvoiceVendor ON Invoices(VendorCode);
CREATE INDEX IX_InvoiceDate ON Invoices(InvoiceDate);
CREATE INDEX IX_InvoiceSeries ON Invoices(InvoiceSeries);
CREATE INDEX IX_HasCD ON Invoices(HasCD);
GO

-- Verify table creation
SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Invoices';
SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Invoices';
```

**Verification:**
- [ ] Table `Invoices` created successfully
- [ ] All Vietnamese E-Invoice fields included
- [ ] Indexes created on VendorCode, InvoiceDate, InvoiceSeries, HasCD
- [ ] Unique constraint on InvoiceNo

---

### Step 2: XML Parser Service (Server-Side)

**What to do:**
1. Install XML parsing library
2. Create server-side XML parser service
3. Implement Vietnamese E-Invoice field extraction

**Install dependency:**
```bash
npm install fast-xml-parser
```

**File: `server/services/xmlParser.js`**
- Parse Vietnamese E-Invoice XML files
- Extract all required fields with configurable mappings
- Validate XML structure
- Error handling for malformed XML
- Return structured data for database insertion

**Vietnamese E-Invoice Field Mappings:**
```javascript
const VIETNAMESE_INVOICE_FIELDS = {
    invoiceSymbol: 'HDon.DLHDon.TTChung.KHMSHDon',
    invoiceSeries: 'HDon.DLHDon.TTChung.KHHDon',
    invoiceNo: 'HDon.DLHDon.TTChung.SHDon',
    invoiceDate: 'HDon.DLHDon.TTChung.NLap',
    vendorTaxCode: 'HDon.DLHDon.NDHDon.NBan.MST',
    vendorName: 'HDon.DLHDon.NDHDon.NBan.Ten',
    totalAmount: 'HDon.DLHDon.TToan.TgTTTBSo',
    currency: 'HDon.DLHDon.TToan.DVTTe', // Currency field
    digitalSignature: 'HDon.DSCKS' // Special handling for Mã TC
};
```

**Parser Function Structure:**
```javascript
async function parseVietnameseInvoiceXML(xmlContent) {
    try {
        // Parse XML to JSON
        // Extract fields using configured mappings
        // Handle digital signature extraction (TTKhac/TTin)
        // Validate required fields
        // Return structured invoice object
        
        return {
            invoiceSymbol: '1',
            invoiceSeries: 'K25TCE',
            invoiceNo: '32230',
            invoiceDate: '2025-08-14',
            vendorCode: '0313055543-001',
            vendorName: 'CÔNG TY TNHH...',
            totalAmount: 11030800,
            currency: 'VND',
            digitalSignature: 'O1IKOFCS',
            amount: 10000000,
            taxAmount: 1030800
        };
    } catch (error) {
        throw new Error('XML parsing failed: ' + error.message);
    }
}
```

**Verification:**
- [ ] XML parser installed (fast-xml-parser)
- [ ] Parser service created
- [ ] Field mappings configured
- [ ] Digital signature extraction working

---

### Step 3: File Storage Service

**What to do:**
1. Configure Multer for XML file uploads
2. Set up file storage directory
3. Implement file naming convention
4. Add file validation

**File: `server/services/fileHandler.js`** (Update)
```javascript
const multer = require('multer');
const path = require('path');

// Configure storage for XML files
const xmlStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'server/database/uploads/xml/');
    },
    filename: (req, file, cb) => {
        // Format: INVOICE_SERIES_NUMBER_TIMESTAMP.xml
        const timestamp = Date.now();
        cb(null, `invoice_${timestamp}_${file.originalname}`);
    }
});

// File filter - only allow XML
const xmlFileFilter = (req, file, cb) => {
    if (path.extname(file.originalname).toLowerCase() === '.xml') {
        cb(null, true);
    } else {
        cb(new Error('Only XML files are allowed'), false);
    }
};

const uploadXML = multer({
    storage: xmlStorage,
    fileFilter: xmlFileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

module.exports = { uploadXML };
```

**Directory structure:**
```
server/database/uploads/
├── xml/              # E-Invoice XML files
├── csv/              # AP and CD CSV files
└── excel/            # Excel files
```

**Verification:**
- [ ] Upload directory created
- [ ] Multer configured for XML files
- [ ] File size limit set (5MB)
- [ ] File naming convention implemented

---

### Step 4: Purchasing API Routes

**What to do:**
1. Create routes for E-Invoice management
2. Implement XML upload endpoint
3. Add CRUD endpoints

**File: `server/routes/purchasing.js`**

**API Endpoints:**
```
GET    /api/purchasing/invoices              - Get all invoices
GET    /api/purchasing/invoices/:id          - Get single invoice
POST   /api/purchasing/invoices/upload       - Upload XML file(s)
PUT    /api/purchasing/invoices/:id          - Update invoice
DELETE /api/purchasing/invoices/:id          - Delete invoice
DELETE /api/purchasing/invoices/all          - Clear all invoices
GET    /api/purchasing/invoices/vendor/:code - Get invoices by vendor
```

**Request/Response Examples:**

**POST /api/purchasing/invoices/upload** (Multiple files)
```javascript
// Request (multipart/form-data)
{
  "files": [<XML file 1>, <XML file 2>, <XML file 3>]
}

// Response
{
  "success": true,
  "message": "Successfully processed 3 invoices",
  "results": [
    {
      "filename": "invoice1.xml",
      "status": "success",
      "invoiceNo": "32230",
      "id": 1
    },
    {
      "filename": "invoice2.xml",
      "status": "success",
      "invoiceNo": "32231",
      "id": 2
    },
    {
      "filename": "invalid.xml",
      "status": "failed",
      "error": "Missing required field: InvoiceNo"
    }
  ],
  "successful": 2,
  "failed": 1
}
```

**GET /api/purchasing/invoices**
```javascript
// Response
{
  "success": true,
  "data": [
    {
      "id": 1,
      "vendorCode": "0313055543-001",
      "vendorName": "CÔNG TY TNHH...",
      "invoiceSymbol": "1",
      "invoiceSeries": "K25TCE",
      "invoiceNo": "32230",
      "invoiceDate": "2025-08-14",
      "totalAmount": 11030800,
      "currency": "VND",
      "digitalSignature": "O1IKOFCS",
      "hasCD": false,
      "uploadDate": "2026-01-18T20:00:00"
    }
  ],
  "count": 1
}
```

---

### Step 5: Database Service (Update)

**File: `server/services/dbService.js`** (Add Invoice functions)

**Functions to implement:**
```javascript
// Get all invoices
async function getAllInvoices() {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request().query(`
        SELECT * FROM Invoices 
        ORDER BY InvoiceDate DESC, UploadDate DESC
    `);
    return result.recordset;
}

// Insert single invoice
async function insertInvoice(invoice) {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
        .input('VendorCode', sql.NVarChar(50), invoice.vendorCode)
        .input('VendorName', sql.NVarChar(200), invoice.vendorName)
        .input('InvoiceSymbol', sql.NVarChar(10), invoice.invoiceSymbol)
        .input('InvoiceSeries', sql.NVarChar(20), invoice.invoiceSeries)
        .input('InvoiceNo', sql.NVarChar(100), invoice.invoiceNo)
        .input('InvoiceDate', sql.Date, invoice.invoiceDate)
        .input('Amount', sql.Decimal(18, 2), invoice.amount)
        .input('TaxAmount', sql.Decimal(18, 2), invoice.taxAmount)
        .input('TotalAmount', sql.Decimal(18, 2), invoice.totalAmount)
        .input('Currency', sql.NVarChar(10), invoice.currency || 'VND')
        .input('DigitalSignature', sql.NVarChar(100), invoice.digitalSignature)
        .input('XmlFilePath', sql.NVarChar(500), invoice.xmlFilePath)
        .input('UploadedBy', sql.NVarChar(100), invoice.uploadedBy)
        .query(`
            INSERT INTO Invoices 
            (VendorCode, VendorName, InvoiceSymbol, InvoiceSeries, InvoiceNo, 
             InvoiceDate, Amount, TaxAmount, TotalAmount, Currency, DigitalSignature, 
             XmlFilePath, UploadedBy)
            OUTPUT INSERTED.Id
            VALUES 
            (@VendorCode, @VendorName, @InvoiceSymbol, @InvoiceSeries, @InvoiceNo,
             @InvoiceDate, @Amount, @TaxAmount, @TotalAmount, @Currency, @DigitalSignature,
             @XmlFilePath, @UploadedBy)
        `);
    return result.recordset[0].Id;
}

// Update hasCD status
async function updateInvoiceHasCD(invoiceNo, hasCD) {
    const pool = await sql.connect(dbConfig);
    await pool.request()
        .input('InvoiceNo', sql.NVarChar(100), invoiceNo)
        .input('HasCD', sql.Bit, hasCD)
        .query(`
            UPDATE Invoices 
            SET HasCD = @HasCD 
            WHERE InvoiceNo = @InvoiceNo
        `);
}

// Delete invoice
async function deleteInvoice(id) {
    const pool = await sql.connect(dbConfig);
    await pool.request()
        .input('Id', sql.Int, id)
        .query('DELETE FROM Invoices WHERE Id = @Id');
}

// Clear all invoices
async function clearAllInvoices() {
    const pool = await sql.connect(dbConfig);
    await pool.request().query('DELETE FROM Invoices');
}

// Get invoices by vendor
async function getInvoicesByVendor(vendorCode) {
    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
        .input('VendorCode', sql.NVarChar(50), vendorCode)
        .query('SELECT * FROM Invoices WHERE VendorCode = @VendorCode');
    return result.recordset;
}
```

---

### Step 6: Frontend Integration

**File: `public/js/utils/api.js`** (Update InvoiceService)

**Replace localStorage with API calls:**
```javascript
const InvoiceService = {
    async getAll() {
        const response = await fetch('/api/purchasing/invoices');
        const data = await response.json();
        return data.data || [];
    },
    
    async add(invoice) {
        // Not used - upload XML instead
    },
    
    async addBulk(invoices) {
        // Not used - upload XML instead
    },
    
    async uploadXML(files) {
        const formData = new FormData();
        Array.from(files).forEach(file => {
            formData.append('files', file);
        });
        
        const response = await fetch('/api/purchasing/invoices/upload', {
            method: 'POST',
            body: formData
        });
        return await response.json();
    },
    
    async update(id, updates) {
        const response = await fetch(`/api/purchasing/invoices/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates)
        });
        return await response.json();
    },
    
    async delete(id) {
        const response = await fetch(`/api/purchasing/invoices/${id}`, {
            method: 'DELETE'
        });
        return await response.json();
    },
    
    async clearAll() {
        const response = await fetch('/api/purchasing/invoices/all', {
            method: 'DELETE'
        });
        return await response.json();
    }
};
```

**File: `public/js/modules/purchasing.js`** (Update)

**Update file upload handler:**
```javascript
function handleInvoiceFileUpload(files) {
    if (files.length === 0) return;
    
    // Show loading indicator
    showLoading(`Uploading ${files.length} file(s)...`);
    
    InvoiceService.uploadXML(files)
        .then(data => {
            hideLoading();
            
            if (data.success) {
                showToast(
                    `Successfully processed ${data.successful} invoice(s). Failed: ${data.failed}`,
                    data.failed > 0 ? 'warning' : 'success'
                );
                
                // Show detailed results if there are failures
                if (data.failed > 0) {
                    const failures = data.results.filter(r => r.status === 'failed');
                    console.error('Failed uploads:', failures);
                }
                
                loadPurchasingData(); // Refresh table
            } else {
                showToast('Upload failed: ' + data.message, 'error');
            }
        })
        .catch(error => {
            hideLoading();
            showToast('Upload error: ' + error.message, 'error');
        });
    
    // Reset file input
    document.getElementById('invoiceFileInput').value = '';
}
```

---

### Step 7: XML Parsing Flow

**Complete workflow:**

1. **User uploads XML file(s)**
   ```
   Frontend → POST /api/purchasing/invoices/upload (multipart/form-data)
   ```

2. **Server receives files**
   ```
   Multer middleware → Save to server/database/uploads/xml/
   ```

3. **Parse each XML file**
   ```
   xmlParser.parseVietnameseInvoiceXML(fileContent)
   → Extract all fields
   → Validate required fields
   → Return structured invoice object
   ```

4. **Save to database**
   ```
   dbService.insertInvoice(parsedInvoice)
   → Parameterized query
   → Return inserted ID
   ```

5. **Return results**
   ```
   Response with success/failure for each file
   → Frontend displays results
   → Refresh invoice table
   ```

---

### Step 8: Testing

**Test Cases:**

1. **XML Parsing**
   - [ ] Parse valid Vietnamese E-Invoice XML
   - [ ] Extract all required fields correctly
   - [ ] Handle missing fields gracefully
   - [ ] Validate XML structure
   - [ ] Parse digital signature (Mã TC)

2. **File Upload**
   - [ ] Upload single XML file
   - [ ] Upload multiple XML files simultaneously
   - [ ] Handle duplicate invoice numbers
   - [ ] Reject non-XML files
   - [ ] Handle file size limits (5MB)

3. **API Endpoints**
   - [ ] GET /api/purchasing/invoices returns all records
   - [ ] POST /upload processes XML correctly
   - [ ] DELETE removes invoice and XML file
   - [ ] GET by vendor code works

4. **Database Operations**
   - [ ] Invoice inserted with all fields
   - [ ] Unique constraint on InvoiceNo enforced
   - [ ] hasCD status updates correctly
   - [ ] Indexes improve query performance

5. **Frontend Integration**
   - [ ] Table displays invoices from database
   - [ ] Multi-file upload works
   - [ ] Loading indicators shown
   - [ ] Error messages displayed
   - [ ] hasCD status shown correctly

6. **Vietnamese E-Invoice Format**
   - [ ] Invoice Symbol (KHMSHDon) extracted
   - [ ] Invoice Series (KHHDon) extracted
   - [ ] Invoice Number (SHDon) extracted
   - [ ] Invoice Date (NLap) parsed
   - [ ] Vendor Tax Code (MST) extracted
   - [ ] Vendor Name extracted
   - [ ] Total Amount (TgTTTBSo) calculated
   - [ ] Currency (DVTTe) extracted (VND)
   - [ ] Digital Signature (Mã TC) found

---

## Summary of Next Actions

**Implementation Order:**
1. **Database Setup** (Step 1) - Create Invoices table
2. **XML Parser** (Step 2) - Install library and create parser service
3. **File Storage** (Step 3) - Configure Multer for XML uploads
4. **API Routes** (Step 4) - Create Purchasing endpoints
5. **Database Service** (Step 5) - Add Invoice CRUD functions
6. **Frontend Integration** (Step 6) - Update API service and upload handler
7. **Testing** (Step 8) - Verify end-to-end workflow

---

## Key Considerations

**Vietnamese E-Invoice Specifics:**
- XML structure may vary between invoice providers
- Need sample XML files for testing
- Field mappings should be configurable
- Digital signature extraction requires special handling

**File Management:**
- Store original XML files for audit trail
- Implement file cleanup strategy (delete old files)
- Consider file versioning if re-uploading same invoice

**Performance:**
- Multiple file upload should be handled asynchronously
- Large XML files may need streaming parser
- Database indexes crucial for search performance

**Error Handling:**
- Invalid XML structure
- Missing required fields
- Duplicate invoice numbers
- File storage failures
- Database transaction rollback on error

Let me know when you're ready to proceed with implementation!

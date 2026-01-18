# Logistics Module - Backend Implementation Plan

## Current Status

**Frontend (✅ Complete):**
- UI for uploading Custom Document (CD) files
- CSV/Excel file parsing
- Data table display
- CRUD operations using localStorage
- Automatic linking to Invoices

**Backend (⏳ Pending):**
- Node.js Express server
- MS SQL Server database connection
- REST API endpoints
- Database persistence with foreign key constraints

---

## Data Structure

**Input File Format (Excel/CSV):**
> [!NOTE]
> Based on user specification:
> `| Vendor code | Invoice no. | BL no | CD no. | CD date | CD Qty | CD Amount | Currency |`

**Database Schema:**

Table: `CustomDocuments`
```sql
CREATE TABLE CustomDocuments (
    Id INT PRIMARY KEY IDENTITY(1,1),
    VendorCode NVARCHAR(50) NOT NULL,
    InvoiceNo NVARCHAR(100) NOT NULL,
    BLNo NVARCHAR(100),
    CDNo NVARCHAR(100),
    CDDate DATE,
    CDQty DECIMAL(18, 2),
    CDAmount DECIMAL(18, 2),
    Currency NVARCHAR(10),
    UploadDate DATETIME NOT NULL DEFAULT GETDATE(),
    UploadedBy NVARCHAR(100),
    -- Note: We generally want to verify Invoice existence, but for robust upload
    -- we might allow uploading CD even if Invoice doesn't exist yet, 
    -- OR enforce strict referential integrity. 
    -- Plan: Enforce FK to ensure clean data linking.
    CONSTRAINT FK_Invoice FOREIGN KEY (InvoiceNo) 
        REFERENCES Invoices(InvoiceNo) -- ON DELETE CASCADE (Optional)
);
CREATE INDEX IX_CDInvoice ON CustomDocuments(InvoiceNo);
CREATE INDEX IX_CDVendor ON CustomDocuments(VendorCode);
CREATE INDEX IX_BLNo ON CustomDocuments(BLNo);
```

---

## Implementation Steps

### Step 1: Database Setup

**What to do:**
1. Create `CustomDocuments` table
2. Create Indexes

**SQL Script:**
```sql
USE PaymentManagementDB;
GO

IF OBJECT_ID('dbo.CustomDocuments', 'U') IS NOT NULL
DROP TABLE dbo.CustomDocuments;
GO

CREATE TABLE CustomDocuments (
    Id INT PRIMARY KEY IDENTITY(1,1),
    VendorCode NVARCHAR(50) NOT NULL,
    InvoiceNo NVARCHAR(100) NOT NULL,
    BLNo NVARCHAR(100),
    CDNo NVARCHAR(100),
    CDDate DATE,
    CDQty DECIMAL(18, 2),
    CDAmount DECIMAL(18, 2),
    Currency NVARCHAR(10),
    UploadDate DATETIME NOT NULL DEFAULT GETDATE(),
    UploadedBy NVARCHAR(100)
);
GO

-- Create Indexes
CREATE INDEX IX_CDInvoice ON CustomDocuments(InvoiceNo);
CREATE INDEX IX_CDVendor ON CustomDocuments(VendorCode);
GO
```
> [!IMPORTANT]
> **Foreign Key Strategy**: To prevent upload failures when Logistics uploads data *before* Purchasing, we will **NOT** enforce a hard Foreign Key constraint initially. Instead, the application layer will check for matches and update the "HasCD" status on Invoices dynamically or via a background process/query.

### Step 2: Logistics API Routes

**File: `server/routes/logistics.js`**

**Endpoints:**
```
GET    /api/logistics/cd           - Get all CD records
POST   /api/logistics/cd/upload    - Upload CSV/Excel file
DELETE /api/logistics/cd/:id       - Delete record
DELETE /api/logistics/cd/all       - Clear all records
```

**JSON Response Model:**
```javascript
{
  "id": 1,
  "vendorCode": "DT7S",
  "invoiceNo": "T23N2915",
  "blNo": "1K25TCE/32230",
  "cdNo": null,
  "cdDate": null,
  "cdQty": null,
  "cdAmount": 2000000.00,
  "currency": "USD",
  "uploadDate": "2026-01-18T21:30:00"
}
```

### Step 3: Database Service Update

**File: `server/services/dbService.js`**

**Functions:**
```javascript
async function getAllCDs() {
    // Select all CDs
}

async function insertCD(cd) {
    // Insert into CustomDocuments
    // Return ID
}

async function checkInvoiceMatch(invoiceNo) {
    // Check if invoice exists to update UI status/flags potentially
}
```

### Step 4: File Handler Service

**File: `server/services/fileHandler.js`**

**Logic:**
1. Parse Excel/CSV using `xlsx`.
2. Map columns:
   - `Vendor code` -> `VendorCode`
   - `Invoice no.` -> `InvoiceNo`
   - `BL no` -> `BLNo`
   - `CD no.` -> `CDNo`
   - `CD date` -> `CDDate` (Handle Excel date numbers)
   - `CD Qty` -> `CDQty`
   - `CD Amount` -> `CDAmount`
   - `Currency` -> `Currency`
3. Validate required fields (`VendorCode`, `InvoiceNo`).

### Step 5: Frontend Integration

**File: `public/js/utils/api.js`**

**Update `CDService`:**
```javascript
const CDService = {
    async getAll() {
        const response = await fetch('/api/logistics/cd');
        return await response.json();
    },
    
    async upload(file) {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch('/api/logistics/cd/upload', {
            method: 'POST',
            body: formData
        });
        return await response.json();
    },
    
    // ... delete, clearAll methods
};
```

**File: `public/js/modules/logistics.js`**
- Update to use `CDService.upload(file)`
- Handle success/error response
- Refresh table

### Step 6: Testing

**Test Cases:**
1. **Upload:** User provided sample file format.
2. **Missing Fields:** Handle rows where `CD no.` or `CD date` are empty.
3. **Data Types:** Verify `CDAmount` and `CDQty` are stored numerically.
4. **Linking:** Verify Logic checks if `InvoiceNo` matches an existing Invoice (for Dashboard status).

---

## Next Actions
1. Confirm this plan meets requirements.
2. Proceed with Implementation (Database -> Server -> Frontend).

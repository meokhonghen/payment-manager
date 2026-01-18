# Finance Module - Backend Implementation Plan

## Current Status

**Frontend (✅ Complete):**
- Premium UI with drag-and-drop file upload
- CSV parsing and data display
- CRUD operations using localStorage
- Data validation and error handling

**Backend (⏳ Pending):**
- Node.js Express server
- MS SQL Server database connection
- REST API endpoints
- Real database persistence

---

## Implementation Steps

### Step 1: Database Setup (MS SQL Server)

**What to do:**
1. Create database `PaymentManagementDB`
2. Create `AccountsPayable` table
3. Add indexes for performance

**SQL Script to Run:**
```sql
-- Create database (if needed)
CREATE DATABASE PaymentManagementDB;
GO

USE PaymentManagementDB;
GO

-- Create AccountsPayable table
CREATE TABLE AccountsPayable (
    Id INT PRIMARY KEY IDENTITY(1,1),
    VendorCode NVARCHAR(50) NOT NULL,
    SettlementNo NVARCHAR(100) NOT NULL,
    Amount DECIMAL(18, 2) NOT NULL,
    PaymentDueDate DATE NOT NULL,
    Currency NVARCHAR(10) DEFAULT 'VND',
    UploadDate DATETIME NOT NULL DEFAULT GETDATE(),
    Status NVARCHAR(20) DEFAULT 'pending',
    UploadedBy NVARCHAR(100),
    CONSTRAINT UQ_SettlementNo UNIQUE(SettlementNo)
);
GO

-- Create indexes for better query performance
CREATE INDEX IX_VendorCode ON AccountsPayable(VendorCode);
CREATE INDEX IX_DueDate ON AccountsPayable(PaymentDueDate);
GO

-- Verify table creation
SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'AccountsPayable';
```

**Verification:**
- [ ] Database `PaymentManagementDB` exists
- [ ] Table `AccountsPayable` created successfully
- [ ] Indexes created on VendorCode and PaymentDueDate

---

### Step 2: Node.js Project Setup

**What to do:**
1. Initialize Node.js project
2. Install required dependencies
3. Create project structure

**Commands to run:**
```bash
# Navigate to project directory
cd c:\Users\Test\.gemini\antigravity\playground\fusion-oort

# Initialize package.json
npm init -y

# Install dependencies
npm install express mssql multer cors dotenv xlsx

# Create server directory structure
mkdir -p server/config server/routes server/services server/database/uploads
```

**Files to create:**
- `package.json` - Project configuration
- `.env` - Database connection credentials
- `server/server.js` - Express server
- `server/config/database.js` - SQL Server connection
- `server/routes/finance.js` - Finance API routes
- `server/services/dbService.js` - Database operations
- `server/services/fileHandler.js` - File upload handling

**Verification:**
- [ ] `package.json` created with dependencies
- [ ] All server directories created
- [ ] Dependencies installed successfully

---

### Step 3: Database Configuration

**File: `.env`**
```env
# MS SQL Server Configuration
DB_SERVER=localhost
DB_DATABASE=PaymentManagementDB
DB_USER=your_username
DB_PASSWORD=your_password
DB_PORT=1433

# Server Configuration
PORT=3000
NODE_ENV=development
```

**File: `server/config/database.js`**
```javascript
const sql = require('mssql');
require('dotenv').config();

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    port: parseInt(process.env.DB_PORT),
    options: {
        encrypt: false, // For local development
        trustServerCertificate: true,
        enableArithAbort: true
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

module.exports = config;
```

**Verification:**
- [ ] `.env` file created with correct credentials
- [ ] Database config file created

---

### Step 4: Express Server Setup

**File: `server/server.js`**
- Set up Express app
- Configure CORS for local network access
- Add file upload middleware (Multer)
- Connect to SQL Server
- Mount API routes
- Serve static files from `public/`
- Error handling middleware

**API Endpoints to create:**
```
GET    /api/finance/ap           - Get all AP records
POST   /api/finance/ap           - Create single AP record
POST   /api/finance/ap/upload    - Upload CSV/Excel file
DELETE /api/finance/ap/:id       - Delete AP record
DELETE /api/finance/ap/all       - Clear all AP records
```

**Verification:**
- [ ] Server starts without errors
- [ ] Database connection successful
- [ ] CORS configured correctly
- [ ] Static files served from `public/`

---

### Step 5: Finance API Routes

**File: `server/routes/finance.js`**
- Handle file uploads
- Parse CSV/Excel files
- Validate data
- Insert into database
- Return JSON responses

**Request/Response examples:**

**GET /api/finance/ap**
```javascript
// Response
{
  "success": true,
  "data": [
    {
      "id": 1,
      "vendorCode": "VND-12345",
      "settlementNo": "SET-2026-001",
      "amount": 150000.00,
      "paymentDueDate": "2026-02-15",
      "currency": "VND",
      "uploadDate": "2026-01-18T19:30:00",
      "status": "pending"
    }
  ],
  "count": 1
}
```

**POST /api/finance/ap/upload**
```javascript
// Request (multipart/form-data)
{
  "file": <CSV or Excel file>
}

// Response
{
  "success": true,
  "message": "Successfully uploaded 25 records",
  "inserted": 25,
  "failed": 0
}
```

---

### Step 6: Database Service

**File: `server/services/dbService.js`**
- Execute parameterized queries
- Handle transactions
- Error handling
- Result mapping to JSON

**Functions to implement:**
```javascript
// Get all AP records
async function getAllAP()

// Insert single AP record
async function insertAP(record)

// Insert multiple AP records (transaction)
async function insertBulkAP(records)

// Delete AP record by ID
async function deleteAP(id)

// Clear all AP records
async function clearAllAP()
```

---

### Step 7: File Handler Service

**File: `server/services/fileHandler.js`**
- Configure Multer for file uploads
- Parse CSV files using custom parser or library
- Parse Excel files using `xlsx` library
- Data validation
- Error handling

**CSV Format Expected:**
```csv
VendorCode,SettlementNo,Amount,PaymentDueDate
VND-12345,SET-2026-001,150000.00,2026-02-15
VND-67890,SET-2026-002,250000.50,2026-02-20
```

---

### Step 8: Frontend Integration

**File: `public/js/utils/api.js`**
- Replace localStorage CRUD with fetch() API calls
- Update `APService` methods

**Changes needed:**
```javascript
const APService = {
    // Before: getLocalStorage(STORAGE_KEYS.AP_RECORDS, [])
    // After: fetch('http://localhost:3000/api/finance/ap')
    
    async getAll() {
        const response = await fetch('/api/finance/ap');
        const data = await response.json();
        return data.data || [];
    },
    
    async addBulk(records) {
        const response = await fetch('/api/finance/ap/bulk', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ records })
        });
        return await response.json();
    },
    
    //... other methods
};
```

**File: `public/js/modules/finance.js`**
- Update file upload to send to server instead of parsing locally
- Handle loading states
- Handle API errors

**Changes needed:**
```javascript
function handleAPFileUpload(files) {
    const formData = new FormData();
    formData.append('file', files[0]);
    
    // Show loading indicator
    showLoading();
    
    fetch('/api/finance/ap/upload', {
        method: 'POST',
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        hideLoading();
        showToast(`Successfully uploaded ${data.inserted} records`, 'success');
        loadFinanceData(); // Refresh table
    })
    .catch(error => {
        hideLoading();
        showToast('Upload failed: ' + error.message, 'error');
    });
}
```

---

### Step 9: Testing

**Test Cases:**
1. **Database Connection**
   - [ ] Server connects to SQL Server successfully
   - [ ] Connection pool works correctly

2. **File Upload**
   - [ ] Upload CSV file with 10 records
   - [ ] Upload Excel file with 20 records
   - [ ] Handle duplicate SettlementNo (should fail gracefully)
   - [ ] Handle invalid data formats

3. **API Endpoints**
   - [ ] GET /api/finance/ap returns all records
   - [ ] POST creates new record
   - [ ] DELETE removes record
   - [ ] DELETE /all clears all records

4. **Frontend Integration**
   - [ ] Table displays data from database
   - [ ] File upload works end-to-end
   - [ ] Delete operations update database
   - [ ] Error messages shown correctly

5. **Network Access**
   - [ ] Access app from another computer on network
   - [ ] Multiple users can upload simultaneously

---

## Summary of Next Actions

**Option A: Full Backend Implementation**
1. Run SQL script to create database and table
2. Create Node.js project structure
3. Implement Express server with Finance API
4. Update frontend to use API instead of localStorage
5. Test end-to-end workflow

**Option B: Step-by-Step (Recommended)**
1. **First:** Set up database (Step 1)
2. **Second:** Create basic Express server (Steps 2-4)
3. **Third:** Implement Finance API (Steps 5-7)
4. **Fourth:** Update frontend integration (Step 8)
5. **Finally:** Test everything (Step 9)

---

## Key Questions Before We Start

1. **Database Credentials:**
   - Do you have MS SQL Server installed?
   - What are the connection credentials (server, username, password)?
   - Can I proceed with localhost default setup?

2. **Network Deployment:**
   - Will this run on your local machine initially?
   - What IP address/port should the server use?

3. **Approach Preference:**
   - Should I implement all backend files at once?
   - Or step-by-step with testing at each stage?

Let me know your preferences and I'll proceed with the implementation!

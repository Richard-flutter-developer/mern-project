# REST API Specification & Endpoint Catalog
## Painting Business Work Management and Monitoring System

**Base API URL:** `http://localhost:5000/api`  
**Authentication Scheme:** Bearer Token via HTTP Header: `Authorization: Bearer <jwt_token>`  
**Default Content-Type:** `application/json`

---

## 1. Standard Response Envelope

All API endpoints return JSON conforming to the standardized API response structure:

### 1.1 Success Response (`200 OK`, `201 Created`)
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
```

### 1.2 Error Response (`400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `500 Internal Error`)
```json
{
  "success": false,
  "message": "Human readable error description",
  "errors": [
    {
      "field": "phone",
      "message": "Must be a valid 10-digit Indian mobile number"
    }
  ]
}
```

---

## 2. Authentication & User Management

### `POST /api/auth/login`
- **Access:** Public
- **Description:** Authenticates user credentials and issues a JWT token.
- **Request Body:**
  ```json
  {
    "email": "owner@trichypainting.in",
    "password": "Password@123"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Authentication successful",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR...",
      "user": {
        "_id": "671cc81...",
        "name": "Muruganandam S.",
        "email": "owner@trichypainting.in",
        "role": "owner",
        "assignedTrichyAreas": ["All"]
      }
    }
  }
  ```

### `GET /api/auth/me`
- **Access:** Any authenticated user
- **Description:** Validates stored token and returns fresh user profile.

### `GET /api/auth/users`
- **Access:** `owner` only
- **Description:** Lists all system user accounts.

### `POST /api/auth/users`
- **Access:** `owner` only
- **Description:** Creates a new staff user (supervisor, accountant, worker).

---

## 3. Executive Dashboard & Attention Feed

### `GET /api/dashboard/overview`
- **Access:** Any authenticated user
- **Description:** Aggregates live metrics answering the owner's 10 daily operational questions without fake calculations.
- **Response (200 OK):**
  ```json
  {
    "success": true,
    "data": {
      "counts": {
        "activeProjects": 8,
        "delayedProjects": 2,
        "workersPresentToday": 14,
        "totalWorkers": 16,
        "sqFtPaintedToday": 3200,
        "lowStockItems": 3,
        "pendingFollowUpsToday": 4,
        "unpaidInvoicesCount": 3
      },
      "financials": {
        "monthlyRevenue": 485000,
        "monthlyExpenses": 262000,
        "netMargin": 223000,
        "pendingReceivables": 380000
      },
      "projectHealth": [
        {
          "_id": "671cc81...",
          "title": "Thillai Nagar Luxury Villa Exterior",
          "completionPercent": 75,
          "riskLevel": "Low",
          "status": "In Progress",
          "expectedEndDate": "2026-11-15T00:00:00.000Z"
        }
      ],
      "todayWorkforce": {
        "present": 14,
        "halfDay": 1,
        "absent": 1,
        "bySite": [
          { "projectName": "Thillai Nagar Villa", "workerCount": 6 },
          { "projectName": "Cantonment Showroom", "workerCount": 8 }
        ]
      }
    }
  }
  ```

### `GET /api/dashboard/attention-items`
- **Access:** Any authenticated user
- **Description:** Returns real-time alerts requiring immediate decision-making (stockouts, overdue milestones, missing work reports).

---

## 4. CRM & Leads Management

### `GET /api/leads`
- **Access:** `owner`, `supervisor`
- **Query Parameters:** `page`, `limit`, `search`, `status`, `area`
- **Response (200 OK):** Paginated leads array with populated supervisor information.

### `POST /api/leads`
- **Access:** `owner`, `supervisor`
- **Request Body:**
  ```json
  {
    "customerName": "Ramesh Kumar",
    "phone": "9842412345",
    "email": "ramesh@example.com",
    "siteAddress": {
      "street": "12, 10th Cross East",
      "area": "Thillai Nagar",
      "landmark": "Near Shastri Park"
    },
    "serviceRequired": "Full Painting",
    "estimatedSqFt": 3400,
    "estimatedBudget": 180000,
    "source": "Referral",
    "assignedTo": "671cc81...",
    "nextFollowUpDate": "2026-10-28T09:00:00.000Z"
  }
  ```

### `GET /api/leads/:id`
- **Description:** Fetches detailed lead view with chronological interaction history.

### `POST /api/leads/:id/activity`
- **Description:** Appends a phone call, WhatsApp conversation, site inspection, or meeting log.

---

## 5. Quotation Engine

### `GET /api/quotations`
- **Access:** `owner`, `supervisor`, `accountant`
- **Description:** Lists all generated commercial proposals with totals and status filters.

### `POST /api/quotations`
- **Access:** `owner`, `supervisor`
- **Description:** Automatically calculates item totals, 18% GST (CGST 9% + SGST 9%), and grand total.
- **Request Body:**
  ```json
  {
    "customerId": "671cc81...",
    "projectTitle": "Vayalur Road Duplex Repainting",
    "siteLocation": { "area": "Vayalur Road", "address": "Plot 42, Sri Krishna Nagar" },
    "items": [
      {
        "areaType": "Interior Living & Bedrooms",
        "paintBrand": "Asian Paints",
        "paintProduct": "Royale Luxury Emulsion (2 Coats)",
        "sqFt": 2800,
        "ratePerSqFt": 28,
        "amount": 78400
      },
      {
        "areaType": "Exterior Weatherproofing",
        "paintBrand": "Asian Paints",
        "paintProduct": "Apex Ultima Protek",
        "sqFt": 1800,
        "ratePerSqFt": 34,
        "amount": 61200
      }
    ],
    "discountAmount": 5000,
    "taxPercent": 18,
    "validUntil": "2026-11-26"
  }
  ```

### `POST /api/quotations/:id/convert-to-project`
- **Access:** `owner`, `supervisor`
- **Description:** Atomically transitions an accepted quotation into an active execution project with initial budget baselines.

---

## 6. Projects & Daily Work Execution

### `GET /api/projects`
- **Access:** All roles
- **Query Parameters:** `status`, `supervisorId`, `search`

### `GET /api/projects/:id`
- **Description:** Comprehensive project workspace containing timeline, budget vs actual expenses, progress %, daily logs, and invoice list.

### `PATCH /api/projects/:id`
- **Description:** Update project status, completion %, supervisor allocation, or milestones.

### `POST /api/daily-reports`
- **Access:** `owner`, `supervisor`
- **Description:** Submits evening progress report.
- **Request Body:**
  ```json
  {
    "projectId": "671cc81...",
    "reportDate": "2026-10-26",
    "workDescription": "Applied 1st coat Apex Ultima on south facade. Scraped and putty repaired east bedroom walls.",
    "sqFtCompletedToday": 650,
    "workerCount": 5,
    "materialsUsed": [
      { "materialId": "671cc81...", "quantity": 15, "unit": "Liters" }
    ],
    "issuesOrDelays": "None. Weather was clear throughout the day."
  }
  ```

### `PATCH /api/daily-reports/:id/verify`
- **Access:** `owner` only
- **Description:** Owner review and verification of submitted field work.

---

## 7. Workforce & Daily Attendance Muster

### `GET /api/workers`
- **Access:** `owner`, `supervisor`
- **Description:** Roster of master painters, texture artists, polishers, and helpers with wage rates.

### `POST /api/attendance/mark`
- **Access:** `owner`, `supervisor`
- **Description:** Batch marks daily muster roll for multiple workers at a site.
- **Request Body:**
  ```json
  {
    "date": "2026-10-26",
    "projectId": "671cc81...",
    "records": [
      { "workerId": "671cc81...", "status": "Present", "overtimeHours": 2 },
      { "workerId": "671cc82...", "status": "Present", "overtimeHours": 0 },
      { "workerId": "671cc83...", "status": "Half Day", "overtimeHours": 0 }
    ]
  }
  ```

---

## 8. Inventory & Stock Movement Ledger

### `GET /api/inventory/materials`
- **Description:** Lists all warehouse paint materials, stock levels, and reorder alerts.

### `POST /api/inventory/issue`
- **Access:** `owner`, `supervisor`
- **Description:** Issues paint/materials to a site. Verifies that `currentStock >= quantity` before reducing stock.
- **Request Body:**
  ```json
  {
    "materialId": "671cc81...",
    "projectId": "671cc81...",
    "quantity": 20,
    "notes": "Issued for 2nd coat exterior painting"
  }
  ```

### `POST /api/inventory/receive`
- **Access:** `owner`, `accountant`
- **Description:** Records vendor delivery into Central Godown stock.

---

## 9. Invoices, Payments & Expenses

### `POST /api/invoices`
- **Access:** `owner`, `accountant`
- **Description:** Generates GST tax invoice for a project milestone.

### `POST /api/invoices/:id/payments`
- **Access:** `owner`, `accountant`
- **Description:** Records a client payment. Automatically calculates remaining balance and marks invoice as `Paid` or `Partially Paid`.

### `POST /api/expenses`
- **Access:** `owner`, `accountant`, `supervisor`
- **Description:** Logs direct site or operational expenditure with receipt details.

---

## 10. Financial & Operational Reports

### `GET /api/reports/pnl`
- **Access:** `owner`, `accountant`
- **Description:** Returns monthly or project-by-project Profit & Loss breakdown (Revenue vs Materials vs Labor vs Overheads).

### `GET /api/reports/worker-productivity`
- **Description:** Attendance frequency, total wages earned, and square footage completed per site supervisor.

# System Architecture & Technical Design
## Painting Business Work Management and Monitoring System

---

## 1. High-Level Architecture Overview

The system is constructed as a modern, decoupled **MERN stack** (MongoDB, Express.js, React, Node.js) single-page application and RESTful API, designed for sub-second page loads, resilient offline capability on mobile viewports, and atomic data integrity.

```mermaid
graph TD
    subgraph ClientLayer ["Client Presentation Layer (Vite + React 18 SPA)"]
        UI["Desktop / Mobile Browser"]
        AuthCtx["Auth Context (JWT + LocalStorage)"]
        NotifCtx["Notification Context & Toast Manager"]
        Router["React Router v6 Protected Hierarchy"]
        Pages["21 Module Pages & Reusable Components"]
        UI --> Router
        Router --> Pages
        Pages --> AuthCtx
        Pages --> NotifCtx
    end

    subgraph APILayer ["API & Business Logic Layer (Node.js + Express)"]
        Nginx["Reverse Proxy / Port 5000"]
        SecurityMW["Helmet, CORS & Rate Limiter"]
        AuthMW["JWT Authentication & RBAC Middleware"]
        ValidateMW["Zod Schema Validation Middleware"]
        Controllers["14 Domain Controllers"]
        AuditLog["Audit Logger & Notification Dispatcher"]

        Nginx --> SecurityMW
        SecurityMW --> AuthMW
        AuthMW --> ValidateMW
        ValidateMW --> Controllers
        Controllers --> AuditLog
    end

    subgraph DataLayer ["Data & Storage Layer (MongoDB Atlas)"]
        Mongoose["Mongoose ODM (Schema & Indexes)"]
        DB[("MongoDB 7.0 Cluster\n(18 Business Collections)")]
        Controllers --> Mongoose
        Mongoose --> DB
    end

    Pages -- "REST / JSON (Axios Bearer Auth)" --> Nginx
```

---

## 2. Monorepo Repository Structure

The project follows a clean, decoupled monorepo structure where backend and frontend run independently or concurrently via root scripts:

```
mern-project/
├── backend/                        # Node.js + Express REST API
│   ├── config/                     # Database connection & env configurations
│   │   └── db.js
│   ├── controllers/                # 14 Domain Business Logic Controllers
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── leadController.js
│   │   ├── quotationController.js
│   │   ├── projectController.js
│   │   ├── dailyReportController.js
│   │   ├── workerController.js
│   │   ├── attendanceController.js
│   │   ├── inventoryController.js
│   │   ├── expenseController.js
│   │   ├── invoiceController.js
│   │   ├── reportController.js
│   │   ├── notificationController.js
│   │   └── settingsController.js
│   ├── middleware/                 # Express Middlewares
│   │   ├── auth.js                 # JWT verification & RBAC check
│   │   ├── validate.js             # Zod schema validation
│   │   └── errorHandler.js         # Centralized error handler & status mapping
│   ├── models/                     # 18 Mongoose Domain Models
│   ├── routes/                     # Express REST Route Handlers
│   ├── scripts/                    # Database Seeder & Maintenance utilities
│   │   └── seed.js
│   ├── tests/                      # Jest Integration Tests
│   │   └── api.test.js
│   ├── utils/                      # ApiResponse, AuditLogger, GST Calculator
│   ├── .env.example
│   ├── package.json
│   └── server.js                   # Express app initialization
├── frontend/                       # React 18 + Vite + Tailwind CSS SPA
│   ├── public/                     # Static icons and assets
│   ├── src/
│   │   ├── components/             # Common UI, Dashboard, and Layout components
│   │   │   ├── common/             # Button, Input, Modal, StatusBadge, DataTable, StatCard
│   │   │   ├── dashboard/          # MetricsGrid, AttentionAlerts, ProjectHealthTable, Charts
│   │   │   └── layout/             # Sidebar, TopNavbar, AppLayout
│   │   ├── context/                # AuthContext, NotificationContext
│   │   ├── pages/                  # 21 Application Screen Views
│   │   ├── services/               # Axios API client service modules
│   │   ├── test/                   # Vitest unit and component tests
│   │   ├── utils/                  # Currency (INR), date, phone formatters
│   │   ├── App.jsx                 # Routing tree and RBAC route guards
│   │   ├── index.css               # Tailwind directives & theme styles
│   │   └── main.jsx                # React DOM root entry
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── docs/                           # Architecture, Requirements, Schemas, Guides
│   ├── requirements.md
│   ├── architecture.md
│   ├── database-schema.md
│   ├── api-documentation.md
│   └── setup-guide.md
├── package.json                    # Root script manager (concurrently)
└── README.md                       # High-level overview & quickstart
```

---

## 3. Core Business Data Flows

### 3.1 Lead to Cash Lifecycle
```mermaid
sequenceDiagram
    autonumber
    actor Customer as Client / Lead
    actor Supervisor as Site Supervisor
    actor Owner as Business Owner
    actor Accountant as Accountant
    participant System as Painting Management Platform
    participant DB as MongoDB Atlas

    Customer->>Supervisor: Enquiry received for Thillai Nagar Villa
    Supervisor->>System: Create Lead (Name, Phone, Square Feet, Area)
    Supervisor->>System: Schedule & complete Site Measurement Inspection
    Supervisor->>System: Build Quotation (Surface Prep, Primer, 2-Coat Emulsion, 18% GST)
    System->>Owner: Auto-alert for quotation review
    Owner->>System: Approve Quotation & Send to Client
    Customer->>Supervisor: Quotation Accepted!
    Supervisor->>System: Convert Quotation -> Create Active Project
    System->>DB: Initialize Project with milestones, budget & assigned supervisor
    Supervisor->>System: Submit Daily Work Reports & Worker Attendance
    Accountant->>System: Issue Milestone 1 Advance Invoice
    Customer->>Accountant: Payment made via GPay / Cheque
    Accountant->>System: Record Payment receipt -> Update Invoice status to Paid
```

---

## 4. Inventory Ledger Pattern & Anti-Theft Safeguards

Paint materials are high-value and easily diverted. To guarantee zero unaccounted inventory losses, the platform implements an **audited double-entry style stock ledger**:

```mermaid
flowchart TD
    PO[Vendor Purchase Order Received] --> SM1[Create Stock Movement: PURCHASE_RECEIPT]
    SM1 --> UpdateStock[Increment Material currentStock]
    
    SiteReq[Supervisor Requests 40L Apex Ultima for Site] --> CheckStock{Available Stock >= Requested?}
    CheckStock -- No --> Error[Reject Request: Insufficient Godown Stock]
    CheckStock -- Yes --> SM2[Create Stock Movement: ISSUE_TO_SITE]
    SM2 --> DecStock[Decrement Material currentStock]
    DecStock --> CheckReorder{currentStock <= reorderLevel?}
    CheckReorder -- Yes --> Alert[Dispatch Low-Stock Attention Alert to Owner]
    CheckReorder -- No --> Done[Issue Completed]

    SiteReturn[Job Finished: 5L Leftover Paint] --> SM3[Create Stock Movement: RETURN_FROM_SITE]
    SM3 --> IncStock[Increment Material currentStock]
```

### Ledger Invariants:
1. Material documents store a cached `currentStock` field for high-speed indexing.
2. Every stock modification must be accompanied by an immutable record in `StockMovement`.
3. In backend controllers, stock changes check inventory levels atomically before execution.

---

## 5. Security & Authentication Architecture

### 5.1 Defense in Depth
- **Password Security:** Salted and hashed using `bcryptjs` with 10 salt rounds. Plaintext passwords are never saved or returned in JSON responses (`select: false` on Mongoose schema).
- **Stateless Tokens:** JSON Web Tokens (JWT) signed with a high-entropy secret (`JWT_SECRET`) and a 7-day expiration window.
- **Role Enforcement at Route Level:**
  ```javascript
  // Backend route protection
  router.get('/users', authenticateToken, requireRole('owner'), userController.getUsers);
  router.post('/invoices', authenticateToken, requireRole('owner', 'accountant'), invoiceController.create);
  ```
- **HTTP Header Hardening:** `helmet` applies XSS protection, MIME type sniffing blocks, Content Security Policy, and clickjacking defenses (`X-Frame-Options: SAMEORIGIN`).
- **Rate Limiting:** Protects `/api/auth/login` from brute-force dictionary attacks (maximum 100 requests per 15-minute window per IP).
- **Data Validation:** Incoming request bodies are sanitized and parsed through `zod` schemas before touching any Mongoose query or database operation.

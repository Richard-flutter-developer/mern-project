# Trichy Royal Painting Contractors
## Work Management and Monitoring System (MERN Stack)

> A production-grade, full-stack business management and monitoring platform tailored for professional painting contractors in **Tiruchirappalli (Trichy), Tamil Nadu, India**.

---

## 🎨 System Overview

This platform centralizes the complete lifecycle of a painting contracting enterprise into a unified command center, eliminating paper-based guesswork, stock shrinkage, and billing delays. It directly answers the owner's 10 daily operational questions using live database queries.

### 🌟 Key Feature Highlights
- **Executive Command Center:** Real-time visibility into active projects, delayed sites, low-stock warnings, today's deployed workforce, and monthly P&L.
- **CRM & Estimations:** Trichy-localized lead tracking (Thillai Nagar, KK Nagar, Srirangam, Cantonment), site inspection notes, and multi-surface estimation with automated 18% GST calculation.
- **Project Tracking & Daily Work Reports:** Milestone schedules, daily square footage tracking, photo logs, and supervisor progress reporting.
- **Workforce & Daily Muster Roll:** Attendance logging for master painters, polishers, and helpers with overtime tracking and daily wage calculation.
- **Audited Stock Movement Ledger:** Double-entry style material ledger tracking purchasing, site issues, returns, and automatic low-stock alerts.
- **Financial Invoicing & Profitability:** Milestone tax invoices, payment receipts (GPay, Cash, Cheque, NEFT), direct expense logging, and project-by-project gross margin analytics.
- **Role-Based Access Control (RBAC):** Strict 4-tier authorization (`owner`, `supervisor`, `accountant`, `worker`) enforced on both backend API routes and frontend navigation.

---

## 🏗️ Architecture & Monorepo Structure

```
mern-project/
├── backend/               # Express.js REST API with Mongoose ODM
│   ├── config/            # Database connection & env management
│   ├── controllers/       # 14 Domain controllers
│   ├── middleware/        # JWT auth, RBAC, Zod validation, error handler
│   ├── models/            # 18 Mongoose domain models
│   ├── routes/            # REST endpoint definitions
│   ├── scripts/seed.js    # Comprehensive Trichy database seeder
│   └── tests/api.test.js  # Jest integration test suite (9/9 passing)
├── frontend/              # React 18 + Vite + Tailwind CSS SPA
│   ├── src/
│   │   ├── components/    # Reusable UI, dashboard, and layout elements
│   │   ├── context/       # AuthContext and NotificationContext
│   │   ├── pages/         # 21 Application module views
│   │   ├── services/      # Axios API client layer
│   │   ├── test/          # Vitest unit test suite (7/7 passing)
│   │   ├── utils/         # Currency (INR), date, phone formatters
│   │   └── App.jsx        # Routing tree with role-protected guards
├── docs/                  # Detailed engineering documentation
│   ├── requirements.md    # Business specs & Trichy domain details
│   ├── architecture.md    # System design & stock ledger pattern
│   ├── database-schema.md # ER diagrams & 18 collection specifications
│   ├── api-documentation.md # REST API endpoint reference
│   └── setup-guide.md     # Installation & troubleshooting guide
└── package.json           # Root scripts with concurrently runner
```

---

## ⚡ Quick Start

### 1. Prerequisites
- **Node.js** v18+ & **npm** v9+
- Active **MongoDB** instance (Local or Atlas)

### 2. Install Dependencies
```bash
npm install
cd backend && npm install
cd ../frontend && npm install
cd ..
```

### 3. Configure Backend Environment
Ensure `backend/.env` is configured with your MongoDB URI:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/painting_business
JWT_SECRET=your_super_secret_jwt_key_here
CLIENT_URL=http://localhost:5173
```

### 4. Seed Database with Realistic Data
Populate the database with pre-configured Trichy painting contracts, materials, workers, and past transactions:
```bash
cd backend && npm run seed && cd ..
```

### 5. Launch the Full Application
Start both the backend API (port 5000) and frontend development server (port 5173) with a single command:
```bash
npm run dev
```

Open your browser at **`http://localhost:5173`**.

---

## 🔐 Default Demonstration Accounts

| Role | Email | Password | Primary Capabilities |
|---|---|---|---|
| **Business Owner** | `owner@trichypainting.in` | `Password@123` | Full administrative control, all 21 modules, user management, financial margins. |
| **Site Supervisor** | `supervisor@trichypainting.in` | `Password@123` | Leads, site inspections, daily work reports, attendance, stock requests. |
| **Accountant** | `accountant@trichypainting.in` | `Password@123` | Invoices, client payments, vendor expenses, tax reports. |
| **Worker / Painter** | `worker@trichypainting.in` | `Password@123` | Assigned site tasks, attendance check, daily progress notes. |

---

## 🧪 Testing & Verification

### Run Backend Integration Tests (9/9 Passed)
```bash
cd backend && npm test
```

### Run Frontend Unit Tests (7/7 Passed)
```bash
cd frontend && npm test
```

### Build Frontend for Production
```bash
cd frontend && npm run build
```

---

## 📚 Complete Engineering Documentation
Detailed documentation is maintained in the [`docs/`](./docs/) directory:
- [Business Requirements & Domain Specifications](./docs/requirements.md)
- [System Architecture & Stock Ledger Pattern](./docs/architecture.md)
- [Database Schema & ER Reference](./docs/database-schema.md)
- [REST API Endpoint Catalog](./docs/api-documentation.md)
- [Local Setup & Deployment Guide](./docs/setup-guide.md)

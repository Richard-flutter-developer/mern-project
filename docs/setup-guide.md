# Installation & Local Setup Guide
## Painting Business Work Management and Monitoring System

---

## 1. Prerequisites

Before installing, ensure your environment meets the following requirements:
- **Node.js:** v18.0.0 or higher (v20+ LTS recommended)
- **npm:** v9.0.0 or higher
- **MongoDB:** MongoDB Community Server v6.0+ locally, or a free/dedicated MongoDB Atlas cluster.
- **Modern Web Browser:** Chrome, Edge, Safari, or Firefox with ES6+ support.

---

## 2. Environment Configuration

### 2.1 Backend Environment (`backend/.env`)
Create a `.env` file inside `mern-project/backend/` (or copy from `.env.example`):

```bash
cp backend/.env.example backend/.env
```

Ensure the configuration variables are set:

```env
# Server Port
PORT=5000

# Execution Environment
NODE_ENV=development

# MongoDB Connection String (Atlas or Local)
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.example.mongodb.net/painting_business?retryWrites=true&w=majority

# JWT Signing Secret (minimum 32 random characters)
JWT_SECRET=trichy_royal_painting_jwt_secret_2026_super_secure_key

# Frontend Client URL for CORS Whitelisting
CLIENT_URL=http://localhost:5173
```

### 2.2 Frontend Configuration (`frontend/vite.config.js`)
The frontend is pre-configured with a Vite development proxy pointing `/api` to `http://localhost:5000`. No mandatory frontend `.env` is required for local development.

---

## 3. Installation Steps

### Step 1: Install Dependencies
From the root `mern-project/` directory, install root, backend, and frontend dependencies:

```bash
# Install root script orchestrator
npm install

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
cd ..
```

---

## 4. Populating the Database (Seeding)

The system includes a realistic database seeder pre-configured for Trichy, Tamil Nadu with real areas (Thillai Nagar, KK Nagar, Cantonment, Srirangam), authentic paint catalogs (Asian Paints Royale, Apex Ultima Protek, Berger, Birla White), realistic project milestones, daily reports, attendance records, invoices, and expenses.

To seed the database:

```bash
cd backend
npm run seed
cd ..
```

Expected output:
```text
[MongoDB] Connected to database: painting_business
[Seed] Purging previous collections...
[Seed] Created 4 System Users (Owner, Supervisor, Accountant, Worker)
[Seed] Created 6 Trichy Customers & 6 Leads
[Seed] Created 5 Realistic Quotations
[Seed] Created 5 Active & Completed Painting Projects
[Seed] Created 10 Workers & Today's Attendance Muster
[Seed] Created 18 Paint Materials & Central Godown Stock
[Seed] Created 10 Stock Movement Audit Ledger Entries
[Seed] Created 6 Invoices & 4 Verified Payment Receipts
[Seed] Database seed completed successfully!
```

---

## 5. Default Demonstration Accounts

Once seeded, you can sign in to the application using any of the pre-configured accounts:

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Business Owner** | `owner@trichypainting.in` | `Password@123` | Full access to all 21 modules, executive dashboard, user administration, and profitability analytics. |
| **Site Supervisor** | `supervisor@trichypainting.in` | `Password@123` | Leads, quotations, site projects, daily progress reports, worker attendance, and material requests. |
| **Accountant** | `accountant@trichypainting.in` | `Password@123` | Invoices, client payments, vendor expense entries, stock value audits, and tax reports. |
| **Worker / Painter** | `worker@trichypainting.in` | `Password@123` | Assigned site tasks, daily muster attendance confirmation, and work progress submissions. |

---

## 6. Running the Application Locally

### Option A: Run Both Backend and Frontend Concurrently (Recommended)
From the root directory `mern-project/`:

```bash
npm run dev
```

This starts:
- **Backend API:** `http://localhost:5000`
- **Frontend App:** `http://localhost:5173`

### Option B: Run in Separate Terminals

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

Open your browser and navigate to:
```
http://localhost:5173
```

---

## 7. Running the Automated Test Suites

### 7.1 Backend Integration Tests (Jest + Supertest)
Tests authentication, RBAC authorization, dashboard metrics calculation, lead creation, quotation GST calculations, and stock balance protection:

```bash
cd backend
npm test
```
*Result: 9/9 integration tests passing.*

### 7.2 Frontend Unit Tests (Vitest + Testing Library)
Tests Indian Rupee formatters, date localization, phone number formatting, and core reusable UI components (`Button`, `StatusBadge`, `StatCard`):

```bash
cd frontend
npm test
```
*Result: 7/7 unit tests passing.*

---

## 8. Production Build

To verify and produce an optimized production bundle:

```bash
cd frontend
npm run build
```

The compiled assets will be output to `frontend/dist/`. For a full production deployment, the static files can be served directly via Nginx, AWS S3/CloudFront, Vercel, or through Express static file serving.

---

## 9. Troubleshooting & Common Questions

### Issue: `MongooseServerSelectionError: connection timed out`
- **Cause:** Your current IP address is not whitelisted in MongoDB Atlas Network Access.
- **Solution:** Log in to your MongoDB Atlas dashboard ➔ **Network Access** ➔ Click **Add IP Address** ➔ Choose **Allow Access from Anywhere (`0.0.0.0/0`)** or add your current external IP.

### Issue: Port 5000 is already in use
- **Cause:** Another local service (or macOS AirPlay Receiver) is occupying port 5000.
- **Solution:** On macOS, turn off AirPlay Receiver in **System Settings > General > AirDrop & Handoff**, or change `PORT=5001` in `backend/.env` and update the proxy port in `frontend/vite.config.js`.

### Issue: Login session immediately logs out on page refresh
- **Cause:** Local storage token expired or backend rejected token verification during `authApi.getMe()`.
- **Solution:** Verify that the `JWT_SECRET` in `backend/.env` has not changed between server restarts. Re-login using the credentials table above.

# Business Requirements & Domain Specification
## Painting Business Work Management and Monitoring System
**Target Business:** Trichy Royal Painting Contractors  
**Operating Location:** Tiruchirappalli (Trichy), Tamil Nadu, India  
**System Type:** Full-Stack MERN Work Management, CRM, Financial & Operations Tracking Platform  

---

## 1. Executive Summary & Problem Statement

Painting contractor businesses in Tier-2 Indian hubs like Tiruchirappalli frequently handle dozens of residential villas, apartment complexes, commercial showrooms, and heritage renovation sites simultaneously. In the absence of a unified digital platform, contracting firms suffer from:

1. **Lost Revenue & Stale Follow-ups:** Enquiries arriving from Thillai Nagar, KK Nagar, Cantonment, and Srirangam sit uncontacted, losing high-margin jobs to competitors.
2. **Measurement & Estimation Discrepancies:** Quotations calculated manually on paper lead to miscalculated square footage, undercharged labor, or forgotten 18% GST.
3. **Dead Stock & Material Theft:** Expensive primers, exterior emulsions (Apex Ultima, Weathercoat), putty, and enamels get dispatched to job sites without strict stock ledger tracking, resulting in shrinkage and double-purchasing.
4. **Attendance & Payroll Leakage:** Daily muster rolls on physical notebooks allow proxy attendance, disputed daily wage rates for skilled painters vs helpers, and unaccounted site travel allowances.
5. **Project Slippage & Blind Spots:** Owners cannot easily identify which projects are delayed, which supervisors have not submitted daily progress reports, or which clients have overdue stage-payment invoices.

This system centralizes all operational, financial, workforce, inventory, and client interactions into a single, high-performance web dashboard answering the owner's critical questions in real time.

---

## 2. Business Objectives & The Owner's 10 Core Questions

The primary operational mandate of the platform is to instantly answer the contractor owner's 10 daily operational questions directly from live MongoDB database transactions:

| # | Owner's Operational Question | System Metric / Source |
|---|-----------------------------|------------------------|
| **1** | How many painting projects are currently active? | Count of projects in `in_progress` or `planned` status. |
| **2** | Which projects are delayed, at risk, or falling behind schedule? | Projects where `endDate < today` while status is not `completed`, or flagged `high` risk. |
| **3** | How many painters and helpers are working today, and at which job sites? | Live attendance records for today grouped by `project` and `status` (`present` / `half_day`). |
| **4** | What painting work was actually completed today across all sites? | Aggregated square footage painted and qualitative progress from today's `DailyWorkReport` submissions. |
| **5** | Which materials, paints, primers, or thinners are low on stock? | Material items where `currentStock <= reorderLevel`. |
| **6** | What is the total money spent vs total money collected this month? | Aggregated sum of approved `Expense` entries vs verified `Payment` receipts for the current calendar month. |
| **7** | Which customers have pending payments, overdue milestone invoices, or retainage balances? | Invoices in `unpaid` or `partially_paid` status with outstanding balances, sorted by due date. |
| **8** | How many enquiries need immediate follow-up today? | Leads with status `new` or `contacted` where `nextFollowUpDate <= today`. |
| **9** | Which projects are profitable, and which projects are running at a loss? | Project financial reconciliation: `totalRevenue` (invoiced/collected) vs `totalCost` (materials consumed + labor paid + direct site expenses). |
| **10** | What critical issues need my immediate attention right now? | Automated attention feed: stockouts, unsubmitted reports, overdue invoices, at-risk sites. |

---

## 3. User Personas & Role-Based Access Control (RBAC)

The application enforces strict multi-role authorization at both API middleware level and frontend route/view level.

### Persona 1: Business Owner (`owner`)
- **Profile:** Muruganandam S., Founder & Managing Director, Trichy Royal Painting.
- **Responsibilities:** Oversees total business health, approves large estimates (>₹2,00,000), monitors gross margins, inspects daily workforce counts, resolves client payment bottlenecks.
- **Permissions:** Unrestricted access to all modules, administrative settings, user management, audit logs, and profitability reports.

### Persona 2: Site Supervisor (`supervisor`)
- **Profile:** Field supervisors (e.g., Saravanan, Karthik) assigned to clusters of sites in Trichy (e.g., Cantonment, Srirangam).
- **Responsibilities:** Takes on-site measurements, creates lead notes, logs daily work reports, verifies worker attendance (skilled vs helper), requests material issues from godown.
- **Permissions:** Full read/write for assigned leads, customers, quotations, daily reports, attendance, and stock issue requests. Blocked from viewing company-wide margin reports, owner settings, and user administration.

### Persona 3: Site Painter / Field Worker (`worker`)
- **Profile:** On-site painters, polishers, and helpers.
- **Responsibilities:** Reviews assigned project locations, views daily tasks, clocks check-in/out timestamps.
- **Permissions:** Self-service attendance view, assigned project details, submission of daily progress notes. Read-only access to relevant job instructions; zero access to financial or customer billing modules.

### Persona 4: Accountant / Billing Officer (`accountant`)
- **Profile:** Financial clerk managing supplier invoices, vendor payments, GST returns, and client receipts.
- **Responsibilities:** Generates milestone tax invoices, logs customer payment checks / NEFT transactions, enters paint store expenses (Asian Paints / Nippon dealers), audits supplier balances.
- **Permissions:** Invoices, payments, expense vouchers, vendor ledgers, quotations, and financial tax reports.

---

## 4. Trichy Regional Domain Specifics

The platform is customized to the operating realities of Tiruchirappalli, Tamil Nadu:

### 4.1 Geographical Coverage & Hotspots
- **Thillai Nagar & KK Nagar:** High-end residential villas, interior repainting, luxury textures (Royale Play), PU wood finishes.
- **Cantonment & Central Bus Stand:** Commercial showrooms, retail outlets, banks, exterior elastomeric weatherproofing.
- **Srirangam & Woraiyur:** Traditional homes, heritage agraharam renovations, temple-adjacent dampness treatment, waterproof primer applications.
- **Vayalur Road, Kattur, Karumandapam:** New residential apartment complexes, builder contracts, high-volume primer + double-coat emulsion work.
- **NIT Trichy / BHEL Township / Ariyamangalam:** Institutional maintenance, industrial coating, metal enamel painting.

### 4.2 Material Catalogue & Preferred Brands
- **Interior Emulsions:** Asian Paints Royale Luxury Emulsion, Tractor Emulsion, Berger Silk Glamor, Dulux Velvet Touch.
- **Exterior Weatherproof Coatings:** Asian Paints Apex Ultima Protek, Berger WeatherCoat Long Life, Nippon Weatherbond.
- **Primers & Undercoats:** Asian Paints Decoprime Wall Primer (Water Based & Solvent Based), Damp Proof undercoats.
- **Surface Prep:** Birla White Wall Care Putty, JK WallX, Asian Paints TruCare Sanding Discs (80/120/180 grit).
- **Enamels & Wood Finishes:** Asian Paints Apcolite Premium Gloss Enamel, PU Palette Wood Sealer & Polish, NC Sanding Sealer.

### 4.3 Units of Measurement & Estimation Rates
- **Wall Surface Area:** Measured in Square Feet (`sq ft`).
- **Paint Quantities:** Liters (`L`), 20L Buckets, 4L Cans, 1L Tins.
- **Putty & Cementitious Powders:** Kilograms (`kg`), 40kg Bags.
- **Thinners / Solvents / NC Polish:** Liters (`L`), 5L Cans.
- **Standard Local Labor Wages (Daily Muster):**
  - Skilled Painter / Texture Specialist: ₹850 – ₹1,000 / day
  - Assistant Painter / Sanding Worker: ₹650 – ₹750 / day
  - Helper / Material Handler: ₹500 – ₹600 / day

---

## 5. Functional Scope & Workflows

### 5.1 CRM & Lead-to-Project Pipeline
1. **Lead Capture:** New enquiry logged with contact info, site address, Trichy area, service type (interior, exterior, full repainting, commercial), and estimated square footage.
2. **Site Inspection & Measurements:** Supervisor schedules site visit, calculates carpet wall area, and enters surface condition notes (dampness, cracks, peeling plaster).
3. **Quotation Generation:** Multi-item estimation with automated calculation of area, rate per sq ft, labor overheads, material estimates, and 18% GST. Supports status progression: `Draft` ➔ `Sent` ➔ `Negotiation` ➔ `Accepted` / `Lost`.
4. **Project Conversion:** One-click conversion of an `Accepted` quotation into an active `Project` with milestone schedules and predefined budget ceilings.

### 5.2 Daily Operations & Progress Monitoring
1. **Worker Attendance:** Supervisors log morning muster roll, specifying attendance status (`Present`, `Half Day`, `Absent`, `Overtime Hours`) and assigning each worker to a specific site.
2. **Daily Work Reports (DWR):** Submitted every evening by the supervisor detailing:
   - Scope covered today (e.g., "Living room 2nd coat Royale applied, exterior parapet wall scraping completed").
   - Square footage completed today.
   - Materials consumed from site stock.
   - Photos uploaded (before/after).
   - Issues or delays encountered (e.g., rain in Srirangam, power outage, customer color change).

### 5.3 Stock Ledger & Material Safeguards
1. **Central Godown vs Site Allocation:** Materials are received from suppliers into Central Godown stock.
2. **Audited Stock Movements:** Every stock change creates an immutable `StockMovement` entry (`PURCHASE_RECEIPT`, `ISSUE_TO_SITE`, `RETURN_FROM_SITE`, `DAMAGE_SCRAP`, `AUDIT_ADJUSTMENT`).
3. **Negative Stock Prevention:** The backend strictly verifies that available stock `≥` requested quantity before permitting any material issue.
4. **Automated Low-Stock Triggering:** When current quantity falls below `reorderLevel`, real-time alerts appear in the Attention feed and Inventory table.

### 5.4 Financial Management & Project Profitability
1. **Client Invoicing:** Milestone-based tax invoicing (`Advance Payment`, `Plaster & Putty Phase`, `Primer & First Coat`, `Final Finish & Handover`).
2. **Payment Tracking:** Recording client payments via Cash, GPay/UPI, NEFT, or Cheque with receipt numbers and bank reference IDs.
3. **Expense Management:** Tracking direct site costs (material purchases, diesel for sprayers, scaffolding rent, transport) and general overheads with tax breakdowns.
4. **Project Margin Reconciliation:** Real-time formula evaluating:
   $$\text{Gross Profit} = \text{Total Invoiced Revenue} - (\text{Material Cost} + \text{Labor Cost} + \text{Direct Expenses})$$
   $$\text{Margin \%} = \frac{\text{Gross Profit}}{\text{Total Invoiced Revenue}} \times 100$$

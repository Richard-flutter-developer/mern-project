# Database Schema & Entity-Relationship Reference
## Painting Business Work Management and Monitoring System

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    User ||--o{ Lead : manages
    User ||--o{ Project : supervises
    User ||--o{ DailyWorkReport : submits
    User ||--o{ Attendance : marks
    User ||--o{ AuditLog : performs
    
    Customer ||--o{ Lead : initiates
    Customer ||--o{ Quotation : receives
    Customer ||--o{ Project : owns
    Customer ||--o{ Invoice : billed_to
    
    Lead ||--o{ LeadActivity : logs
    Lead ||--o{ Quotation : generates
    
    Quotation ||--o| Project : converted_to
    
    Project ||--o{ DailyWorkReport : tracks
    Project ||--o{ Attendance : allocates
    Project ||--o{ Expense : incurs
    Project ||--o{ Invoice : charges
    Project ||--o{ StockMovement : consumes
    
    Worker ||--o{ Attendance : recorded_for
    Worker ||--o{ Project : assigned_to
    
    Supplier ||--o{ Material : supplies
    Supplier ||--o{ Expense : billed_from
    
    Material ||--o{ StockMovement : audited_by
    
    Invoice ||--o{ Payment : satisfied_by
```

---

## 2. Detailed Collection Schemas

### 2.1 `users`
Stores system accounts for owners, supervisors, workers, and accountants.

| Field | Type | Required | Unique | Default / Enum | Description |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | Yes | Auto | Primary Key |
| `name` | String | Yes | No | — | Full name of user |
| `email` | String | Yes | Yes | — | Unique login email (lowercased) |
| `password` | String | Yes | No | — | Salted bcrypt hash (`select: false`) |
| `phone` | String | Yes | No | — | 10-digit Indian phone number |
| `role` | String | Yes | No | `owner`, `supervisor`, `worker`, `accountant` | Access control role |
| `assignedTrichyAreas` | [String] | No | No | `[]` | Sub-regions (e.g., Thillai Nagar, Cantonment) |
| `isActive` | Boolean | Yes | No | `true` | Account active status flag |
| `lastLogin` | Date | No | No | `null` | Timestamp of last successful session |
| `createdAt` / `updatedAt` | Date | Yes | No | Timestamp | Mongoose timestamp |

**Indexes:**
- `email: 1` (Unique)
- `role: 1`
- `isActive: 1`

---

### 2.2 `customers`
Clients who have requested quotations or contracted painting projects.

| Field | Type | Required | Unique | Default / Enum | Description |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | Yes | Auto | Primary Key |
| `name` | String | Yes | No | — | Customer / Entity contact name |
| `phone` | String | Yes | No | — | Primary contact number |
| `alternatePhone` | String | No | No | `null` | Secondary phone or spouse's number |
| `email` | String | No | No | `null` | Billing email |
| `address` | Object | Yes | No | — | `{ street, area, city, pincode, landmark }` |
| `customerType` | String | Yes | No | `Residential`, `Commercial`, `Builder`, `Institutional` | Segment classification |
| `gstNumber` | String | No | No | `null` | 15-character GSTIN for commercial clients |
| `totalProjectsCount` | Number | No | No | `0` | Cached total projects |
| `totalBilledAmount` | Number | No | No | `0` | Lifetime billed value in INR |
| `outstandingBalance` | Number | No | No | `0` | Unpaid balance in INR |
| `createdAt` / `updatedAt` | Date | Yes | No | Timestamp | Mongoose timestamp |

**Indexes:**
- `phone: 1`
- `customerType: 1`
- `"address.area": 1`

---

### 2.3 `leads`
Prospects and enquiries captured from online, walk-in, or word-of-mouth.

| Field | Type | Required | Unique | Default / Enum | Description |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | Yes | Auto | Primary Key |
| `leadNumber` | String | Yes | Yes | Auto (`LD-YYMM-XXXX`) | Unique lead tracking code |
| `customerName` | String | Yes | No | — | Prospect name |
| `phone` | String | Yes | No | — | Contact phone number |
| `email` | String | No | No | `null` | Prospect email |
| `siteAddress` | Object | Yes | No | — | `{ street, area, landmark }` |
| `serviceRequired` | String | Yes | No | `Interior`, `Exterior`, `Full Painting`, `Waterproofing`, `Texture/Polishing` | Primary requirement |
| `estimatedSqFt` | Number | No | No | `0` | Approximate surface area |
| `estimatedBudget` | Number | No | No | `0` | Indicative budget in INR |
| `source` | String | Yes | No | `Justdial`, `Google`, `Referral`, `Walk-in`, `Architect`, `Signage` | Lead acquisition channel |
| `status` | String | Yes | No | `New`, `Contacted`, `Site Visit Scheduled`, `Quotation Sent`, `Negotiation`, `Won`, `Lost` | Pipeline stage |
| `assignedTo` | ObjectId | No | No | Ref: `User` | Assigned supervisor |
| `nextFollowUpDate` | Date | No | No | `null` | Calendar date for next action |
| `lostReason` | String | No | No | `null` | Reason if lost (e.g. Budget high) |
| `createdAt` / `updatedAt` | Date | Yes | No | Timestamp | Mongoose timestamp |

**Indexes:**
- `leadNumber: 1` (Unique)
- `status: 1`
- `nextFollowUpDate: 1`
- `assignedTo: 1`
- `"siteAddress.area": 1`

---

### 2.4 `quotations`
Itemized commercial estimates with surface area, paint systems, and 18% GST.

| Field | Type | Required | Unique | Default / Enum | Description |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | Yes | Auto | Primary Key |
| `quotationNumber` | String | Yes | Yes | Auto (`QT-YYMM-XXXX`) | Document reference code |
| `leadId` | ObjectId | No | No | Ref: `Lead` | Associated lead |
| `customerId` | ObjectId | Yes | No | Ref: `Customer` | Client reference |
| `projectTitle` | String | Yes | No | — | Project / Estimate name |
| `siteLocation` | Object | Yes | No | — | `{ area, address }` |
| `items` | [Object] | Yes | No | `[]` | Line items: `{ areaType, paintBrand, paintProduct, sqFt, ratePerSqFt, amount, description }` |
| `subtotal` | Number | Yes | No | `0` | Sum of item amounts |
| `discountAmount` | Number | No | No | `0` | Applied discount |
| `taxPercent` | Number | Yes | No | `18` | GST percentage (CGST 9% + SGST 9%) |
| `taxAmount` | Number | Yes | No | `0` | Calculated tax in INR |
| `grandTotal` | Number | Yes | No | `0` | `(subtotal - discount) + taxAmount` |
| `status` | String | Yes | No | `Draft`, `Sent`, `Negotiation`, `Accepted`, `Rejected`, `Expired` | Acceptance status |
| `validUntil` | Date | Yes | No | `+30 days` | Expiry date of quote |
| `notes` | String | No | No | `null` | Scope terms & exclusions |
| `createdBy` | ObjectId | Yes | No | Ref: `User` | Author user |
| `createdAt` / `updatedAt` | Date | Yes | No | Timestamp | Mongoose timestamp |

**Indexes:**
- `quotationNumber: 1` (Unique)
- `customerId: 1`
- `status: 1`

---

### 2.5 `projects`
Active or completed painting contracts.

| Field | Type | Required | Unique | Default / Enum | Description |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | Yes | Auto | Primary Key |
| `projectNumber` | String | Yes | Yes | Auto (`PRJ-YYMM-XXXX`) | Unique contract code |
| `quotationId` | ObjectId | No | No | Ref: `Quotation` | Source estimate |
| `customerId` | ObjectId | Yes | No | Ref: `Customer` | Client reference |
| `title` | String | Yes | No | — | Contract title |
| `projectType` | String | Yes | No | `Residential`, `Commercial`, `Heritage`, `Apartment Complex` | Scope classification |
| `siteAddress` | Object | Yes | No | — | Detailed site address & landmark |
| `supervisorId` | ObjectId | Yes | No | Ref: `User` | Dedicated site supervisor |
| `startDate` | Date | Yes | No | — | Work commencement date |
| `expectedEndDate` | Date | Yes | No | — | Planned completion deadline |
| `actualEndDate` | Date | No | No | `null` | Real completion date |
| `contractValue` | Number | Yes | No | `0` | Agreed contract value in INR |
| `budgetedMaterialCost` | Number | No | No | `0` | Estimated material ceiling |
| `budgetedLaborCost` | Number | No | No | `0` | Estimated labor ceiling |
| `actualMaterialCost` | Number | No | No | `0` | Consumed paint & stock cost |
| `actualLaborCost` | Number | No | No | `0` | Paid daily wages |
| `actualOtherCost` | Number | No | No | `0` | Scaffolding, fuel, travel |
| `totalInvoiced` | Number | No | No | `0` | Sum of issued invoices |
| `totalCollected` | Number | No | No | `0` | Sum of received payments |
| `completionPercent` | Number | Yes | No | `0` | Progress gauge (0 – 100%) |
| `status` | String | Yes | No | `Planned`, `In Progress`, `On Hold`, `Completed`, `Delayed`, `Cancelled` | Execution state |
| `riskLevel` | String | Yes | No | `Low`, `Medium`, `High` | Delay / cost overrun risk |
| `createdAt` / `updatedAt` | Date | Yes | No | Timestamp | Mongoose timestamp |

**Indexes:**
- `projectNumber: 1` (Unique)
- `status: 1`
- `supervisorId: 1`
- `customerId: 1`
- `expectedEndDate: 1`

---

### 2.6 `dailyworkreports`
End-of-day progress logs from field sites.

| Field | Type | Required | Unique | Default / Enum | Description |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | Yes | Auto | Primary Key |
| `projectId` | ObjectId | Yes | No | Ref: `Project` | Target project |
| `reportDate` | Date | Yes | No | Today | Reporting day |
| `supervisorId` | ObjectId | Yes | No | Ref: `User` | Submitting supervisor |
| `workDescription` | String | Yes | No | — | Qualitative narrative |
| `sqFtCompletedToday` | Number | Yes | No | `0` | Measured area coated today |
| `workerCount` | Number | Yes | No | `0` | Workers deployed on site |
| `materialsUsed` | [Object] | No | No | `[]` | `{ materialId, quantity, unit }` |
| `issuesOrDelays` | String | No | No | `null` | Rain, power loss, client delay |
| `completionPercentToday` | Number | No | No | `0` | Cumulative % reported |
| `photos` | [String] | No | No | `[]` | Photo URLs |
| `isVerifiedByOwner` | Boolean | Yes | No | `false` | Owner audit sign-off |
| `createdAt` / `updatedAt` | Date | Yes | No | Timestamp | Mongoose timestamp |

**Indexes:**
- `projectId: 1, reportDate: -1`
- `supervisorId: 1`

---

### 2.7 `workers`
Painters, texture artists, wood polishers, and helpers on the contractor roster.

| Field | Type | Required | Unique | Default / Enum | Description |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | Yes | Auto | Primary Key |
| `workerId` | String | Yes | Yes | Auto (`WRK-XXXX`) | Employee identifier |
| `name` | String | Yes | No | — | Worker full name |
| `phone` | String | Yes | No | — | Mobile phone |
| `skillCategory` | String | Yes | No | `Master Painter`, `Painter`, `Polish Specialist`, `Helper/Muster` | Skill grade |
| `dailyWageRate` | Number | Yes | No | — | Daily pay in INR (e.g. ₹900) |
| `overtimeHourlyRate` | Number | Yes | No | — | Overtime rate in INR (e.g. ₹150) |
| `assignedProject` | ObjectId | No | No | Ref: `Project` | Current site allocation |
| `isActive` | Boolean | Yes | No | `true` | Active employment status |
| `emergencyContact` | String | No | No | `null` | Emergency relative's phone |
| `createdAt` / `updatedAt` | Date | Yes | No | Timestamp | Mongoose timestamp |

**Indexes:**
- `workerId: 1` (Unique)
- `skillCategory: 1`
- `isActive: 1`

---

### 2.8 `attendances`
Daily muster roll capturing attendance, site location, and wage computation.

| Field | Type | Required | Unique | Default / Enum | Description |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | Yes | Auto | Primary Key |
| `workerId` | ObjectId | Yes | No | Ref: `Worker` | Worker reference |
| `projectId` | ObjectId | Yes | No | Ref: `Project` | Site where work occurred |
| `date` | Date | Yes | No | Today (normalized) | Muster date |
| `status` | String | Yes | No | `Present`, `Half Day`, `Absent`, `Leave`, `Holiday` | Attendance state |
| `overtimeHours` | Number | Yes | No | `0` | Approved extra hours |
| `calculatedWage` | Number | Yes | No | `0` | Daily pay calculated from status & OT |
| `markedBy` | ObjectId | Yes | No | Ref: `User` | Supervisor who recorded muster |
| `notes` | String | No | No | `null` | Remarks |
| `createdAt` / `updatedAt` | Date | Yes | No | Timestamp | Mongoose timestamp |

**Indexes:**
- `workerId: 1, date: 1` (Compound)
- `projectId: 1, date: 1`

---

### 2.9 `materials` & `stockmovements`
Stock inventory and immutable audit movement ledger.

#### `materials`
| Field | Type | Required | Unique | Default / Enum | Description |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | Yes | Auto | Primary Key |
| `sku` | String | Yes | Yes | Auto (`MAT-XXXX`) | Stock Keeping Unit |
| `name` | String | Yes | No | — | Product name (e.g., Apex Ultima) |
| `category` | String | Yes | No | `Interior Paint`, `Exterior Paint`, `Primer`, `Putty`, `Enamel/Wood`, `Tools/Accessories` | Category |
| `brand` | String | Yes | No | `Asian Paints`, `Berger`, `Dulux`, `Nippon`, `Birla White`, `Other` | Manufacturer |
| `unit` | String | Yes | No | `Liters`, `Kg`, `Bags`, `Rolls`, `Pieces`, `Boxes` | Unit of measure |
| `currentStock` | Number | Yes | No | `0` | Available balance in godown |
| `reorderLevel` | Number | Yes | No | `10` | Low-stock threshold |
| `unitCost` | Number | Yes | No | `0` | Average purchase cost in INR |
| `supplierId` | ObjectId | No | No | Ref: `Supplier` | Preferred supplier |
| `location` | String | No | No | `Central Godown, Trichy` | Storage facility |

#### `stockmovements`
| Field | Type | Required | Unique | Default / Enum | Description |
|---|---|---|---|---|---|
| `_id` | ObjectId | Yes | Yes | Auto | Primary Key |
| `materialId` | ObjectId | Yes | No | Ref: `Material` | Material reference |
| `movementType` | String | Yes | No | `PURCHASE_RECEIPT`, `ISSUE_TO_SITE`, `RETURN_FROM_SITE`, `DAMAGE_SCRAP`, `AUDIT_ADJUSTMENT` | Transaction type |
| `quantity` | Number | Yes | No | — | Quantity transacted |
| `previousStock` | Number | Yes | No | — | Balance before transaction |
| `newStock` | Number | Yes | No | — | Balance after transaction |
| `projectId` | ObjectId | No | No | Ref: `Project` | Site involved (if issued/returned) |
| `referenceNumber` | String | No | No | `null` | Supplier invoice / MRN number |
| `performedBy` | ObjectId | Yes | No | Ref: `User` | Actor recording the transaction |
| `notes` | String | No | No | `null` | Purpose / reason |
| `createdAt` | Date | Yes | No | Timestamp | Immutable log date |

---

### 2.10 Financial Collections: `invoices`, `payments`, `expenses`

#### `invoices`
Tax invoices generated for client milestones. Contains `invoiceNumber` (`INV-YYMM-XXXX`), `customerId`, `projectId`, `items`, `taxableAmount`, `gstRate` (18%), `cgst`, `sgst`, `totalAmount`, `paidAmount`, `balanceDue`, `dueDate`, `status` (`Draft`, `Issued`, `Partially Paid`, `Paid`, `Overdue`, `Cancelled`).

#### `payments`
Recorded receipts against invoices. Contains `paymentNumber` (`PAY-YYMM-XXXX`), `invoiceId`, `customerId`, `projectId`, `amount`, `paymentMethod` (`Cash`, `GPay/UPI`, `NEFT/RTGS`, `Cheque`), `transactionReference`, `paymentDate`, `receiptNotes`.

#### `expenses`
Direct and operational disbursements. Contains `expenseNumber` (`EXP-YYMM-XXXX`), `category` (`Materials`, `Labor Advance`, `Equipment/Scaffolding Rent`, `Transport/Fuel`, `Site Sundry`, `Office/Utilities`), `amount`, `projectId` (null if company overhead), `supplierId`, `paymentMode`, `receiptUrl`, `approvedBy`.

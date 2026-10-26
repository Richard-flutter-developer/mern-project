const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const BusinessSettings = require('../models/BusinessSettings');
const Supplier = require('../models/Supplier');
const Material = require('../models/Material');
const Worker = require('../models/Worker');
const Customer = require('../models/Customer');
const Lead = require('../models/Lead');
const LeadActivity = require('../models/LeadActivity');
const Quotation = require('../models/Quotation');
const Project = require('../models/Project');
const DailyWorkReport = require('../models/DailyWorkReport');
const Attendance = require('../models/Attendance');
const StockMovement = require('../models/StockMovement');
const Expense = require('../models/Expense');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

const seedData = async () => {
  try {
    console.log('[Seed] Connecting to MongoDB...');
    await connectDB();

    console.log('[Seed] Clearing existing collections...');
    await Promise.all([
      User.deleteMany(),
      BusinessSettings.deleteMany(),
      Supplier.deleteMany(),
      Material.deleteMany(),
      Worker.deleteMany(),
      Customer.deleteMany(),
      Lead.deleteMany(),
      LeadActivity.deleteMany(),
      Quotation.deleteMany(),
      Project.deleteMany(),
      DailyWorkReport.deleteMany(),
      Attendance.deleteMany(),
      StockMovement.deleteMany(),
      Expense.deleteMany(),
      Invoice.deleteMany(),
      Payment.deleteMany(),
      Notification.deleteMany(),
      AuditLog.deleteMany(),
    ]);

    console.log('[Seed] Seeding Business Profile...');
    await BusinessSettings.create({
      businessName: 'Trichy Royal Painting Contractors',
      tagline: 'Leading Residential, Commercial & Architectural Painting Specialists in Trichy',
      phone: '+91 98424 56789',
      email: 'contact@trichypainting.in',
      address: {
        street: '14, Salai Road, Opp. Anna Statue',
        area: 'Thillai Nagar',
        city: 'Tiruchirappalli (Trichy)',
        state: 'Tamil Nadu',
        pincode: '620018',
      },
      gstNumber: '33AABCT1234F1Z5',
      defaultTaxRate: 18,
      currencySymbol: '₹',
      bankDetails: {
        bankName: 'State Bank of India, Thillai Nagar Branch',
        accountHolder: 'Trichy Royal Painting Contractors',
        accountNumber: '38920194821',
        ifscCode: 'SBIN0001234',
        upiId: 'trichypainting@sbi',
      },
    });

    console.log('[Seed] Creating User Accounts...');
    const owner = await User.create({
      name: 'Murugan Swaminathan',
      email: 'owner@trichypainting.in',
      password: 'Password@123',
      role: 'owner',
      phone: '+91 98424 56789',
      status: 'active',
    });

    const supervisor = await User.create({
      name: 'Selvamani Rajendran',
      email: 'supervisor@trichypainting.in',
      password: 'Password@123',
      role: 'supervisor',
      phone: '+91 94431 22334',
      status: 'active',
    });

    const accountant = await User.create({
      name: 'Karthikeyan Balan',
      email: 'accountant@trichypainting.in',
      password: 'Password@123',
      role: 'accountant',
      phone: '+91 98940 33445',
      status: 'active',
    });

    const workerUser = await User.create({
      name: 'Mani Painter',
      email: 'worker@trichypainting.in',
      password: 'Password@123',
      role: 'worker',
      phone: '+91 97890 12345',
      status: 'active',
    });

    console.log('[Seed] Creating Suppliers...');
    const sup1 = await Supplier.create({
      name: 'Asian Paints Regional Depot & Dealership',
      contactPerson: 'Ramesh Sundaram',
      phone: '+91 98424 11223',
      email: 'ramesh.paints@gmail.com',
      address: 'Industrial Estate, Ariyamangalam, Trichy',
      gstNumber: '33AABCA9988K1ZV',
    });

    const sup2 = await Supplier.create({
      name: 'Sri Balaji Hardware & Tool Mart',
      contactPerson: 'Senthil Kumar',
      phone: '+91 94432 77889',
      email: 'balajihardware.trichy@gmail.com',
      address: 'Main Road, KK Nagar, Trichy',
      gstNumber: '33BBBCS5544J1ZN',
    });

    console.log('[Seed] Creating Materials Inventory...');
    const mat1 = await Material.create({
      name: 'Asian Paints Apex Ultima Exterior Emulsion (White)',
      sku: 'MAT-EXT-001',
      category: 'Paint',
      brand: 'Asian Paints',
      unit: 'Liters',
      currentStock: 45,
      reorderLevel: 20,
      purchasePrice: 380,
      defaultSupplierId: sup1._id,
      storageLocation: 'Trichy Godown - Rack A1',
    });

    const mat2 = await Material.create({
      name: 'Asian Paints Royale Luxury Interior Emulsion (Ivory)',
      sku: 'MAT-INT-002',
      category: 'Paint',
      brand: 'Asian Paints',
      unit: 'Liters',
      currentStock: 12, // Low stock!
      reorderLevel: 25,
      purchasePrice: 490,
      defaultSupplierId: sup1._id,
      storageLocation: 'Trichy Godown - Rack A2',
    });

    const mat3 = await Material.create({
      name: 'Asian Paints TruCare Acrylic Wall Putty 40kg',
      sku: 'MAT-PUT-003',
      category: 'Wall Putty',
      brand: 'Asian Paints',
      unit: 'Packets',
      currentStock: 60,
      reorderLevel: 30,
      purchasePrice: 920,
      defaultSupplierId: sup1._id,
      storageLocation: 'Trichy Godown - Bay B',
    });

    const mat4 = await Material.create({
      name: 'Asian Paints Decoprime Water Thinnable Primer',
      sku: 'MAT-PRM-004',
      category: 'Primer',
      brand: 'Asian Paints',
      unit: 'Liters',
      currentStock: 8, // Low stock!
      reorderLevel: 15,
      purchasePrice: 185,
      defaultSupplierId: sup1._id,
      storageLocation: 'Trichy Godown - Rack A3',
    });

    const mat5 = await Material.create({
      name: 'Super Roller 9-inch Paint Applicator',
      sku: 'MAT-TLS-005',
      category: 'Brushes & Rollers',
      brand: 'Other',
      unit: 'Pieces',
      currentStock: 35,
      reorderLevel: 10,
      purchasePrice: 140,
      defaultSupplierId: sup2._id,
      storageLocation: 'Tool Room - Shelf 1',
    });

    const mat6 = await Material.create({
      name: 'Waterproof Sandpaper Grit 120 (Pack of 50)',
      sku: 'MAT-ABR-006',
      category: 'Sandpaper & Abrasives',
      brand: '3M',
      unit: 'Sheets',
      currentStock: 150,
      reorderLevel: 50,
      purchasePrice: 18,
      defaultSupplierId: sup2._id,
      storageLocation: 'Tool Room - Shelf 2',
    });

    console.log('[Seed] Creating Workers...');
    const w1 = await Worker.create({
      workerId: 'WKR-001',
      name: 'Mani Arumugam',
      phone: '+91 97890 12345',
      trade: 'Master Painter',
      employmentStatus: 'Daily Wage',
      dailyWage: 1100,
      assignedSupervisor: supervisor._id,
      joiningDate: new Date('2024-01-15'),
    });

    const w2 = await Worker.create({
      workerId: 'WKR-002',
      name: 'Prakash Chinnasamy',
      phone: '+91 98432 99881',
      trade: 'Wall Putty Specialist',
      employmentStatus: 'Daily Wage',
      dailyWage: 950,
      assignedSupervisor: supervisor._id,
      joiningDate: new Date('2024-03-10'),
    });

    const w3 = await Worker.create({
      workerId: 'WKR-003',
      name: 'Ramu Velayutham',
      phone: '+91 99420 55667',
      trade: 'Wood Polisher',
      employmentStatus: 'Daily Wage',
      dailyWage: 1000,
      assignedSupervisor: supervisor._id,
      joiningDate: new Date('2024-04-01'),
    });

    const w4 = await Worker.create({
      workerId: 'WKR-004',
      name: 'Kandasamy Muthu',
      phone: '+91 96554 11229',
      trade: 'Helper',
      employmentStatus: 'Daily Wage',
      dailyWage: 750,
      assignedSupervisor: supervisor._id,
      joiningDate: new Date('2024-06-20'),
    });

    const w5 = await Worker.create({
      workerId: 'WKR-005',
      name: 'Suresh Pandian',
      phone: '+91 97881 33442',
      trade: 'Scaffolding Expert',
      employmentStatus: 'Contract',
      dailyWage: 1200,
      assignedSupervisor: supervisor._id,
      joiningDate: new Date('2024-02-01'),
    });

    console.log('[Seed] Creating Customers...');
    const c1 = await Customer.create({
      name: 'Dr. S. Ranganathan',
      phone: '+91 98424 66778',
      email: 'dr.ranganathan.trichy@gmail.com',
      siteAddress: {
        street: '8, 5th Cross Street',
        area: 'Thillai Nagar',
        city: 'Trichy',
        state: 'Tamil Nadu',
        pincode: '620018',
      },
      notes: '3-storey residential villa repainting. Prefers Royale Luxury finish.',
      totalProjects: 1,
      createdBy: owner._id,
    });

    const c2 = await Customer.create({
      name: 'Sundarraj Real Estates Pvt Ltd',
      phone: '+91 94431 44556',
      email: 'projects@sundarrajestate.com',
      siteAddress: {
        street: 'Plot 42, Vayalur Road',
        area: 'KK Nagar',
        city: 'Trichy',
        state: 'Tamil Nadu',
        pincode: '620021',
      },
      notes: 'New 6-apartment complex exterior & interior painting.',
      totalProjects: 1,
      createdBy: owner._id,
    });

    const c3 = await Customer.create({
      name: 'A. Meenakshi Sundaram',
      phone: '+91 98941 77880',
      email: 'meenakshi.s@gmail.com',
      siteAddress: {
        street: '22, Sannathi Street',
        area: 'Srirangam',
        city: 'Trichy',
        state: 'Tamil Nadu',
        pincode: '620006',
      },
      notes: 'Traditional heritage bungalow repainting with teakwood polishing.',
      totalProjects: 1,
      createdBy: owner._id,
    });

    console.log('[Seed] Creating Leads & Activity CRM...');
    const l1 = await Lead.create({
      customerName: 'K. Balaji Architect',
      phone: '+91 98424 00112',
      email: 'balaji.architects@gmail.com',
      siteAddress: {
        street: '12, Lawson’s Road',
        area: 'Cantonment',
        city: 'Trichy',
        state: 'Tamil Nadu',
        pincode: '620001',
      },
      propertyType: 'Commercial Office / Showroom',
      paintingRequirements: ['Interior Painting', 'Wall Putty & Primer', 'Texture Design Painting'],
      estimatedAreaSqFt: 4800,
      estimatedBudget: 240000,
      leadSource: 'Architect / Builder Referral',
      assignedSalesperson: supervisor._id,
      status: 'Qualified',
      nextFollowUpDate: new Date(), // Due today!
      notes: 'Needs premium texture finish on reception wall and Royale emulsion in conference rooms.',
      createdBy: owner._id,
    });

    await LeadActivity.create({
      leadId: l1._id,
      activityType: 'Site Visit',
      notes: 'Visited Cantonment office site with architect. Measured walls, checked dampness, discussed shade catalogue.',
      outcome: 'Architect liked our portfolio. Awaiting final room layout drawing to prepare quotation.',
      scheduledNextDate: new Date(),
      performedBy: supervisor._id,
    });

    const l2 = await Lead.create({
      customerName: 'Prof. N. Venkatachalam',
      phone: '+91 94433 88990',
      email: 'prof.venkat.nit@gmail.com',
      siteAddress: {
        street: 'TVS Tollgate Main Road',
        area: 'TVS Tollgate',
        city: 'Trichy',
        state: 'Tamil Nadu',
        pincode: '620020',
      },
      propertyType: 'Residential Independent House',
      paintingRequirements: ['Interior Painting', 'Exterior Painting', 'Waterproofing'],
      estimatedAreaSqFt: 3200,
      estimatedBudget: 185000,
      leadSource: 'Google / Website',
      assignedSalesperson: owner._id,
      status: 'Quotation Sent',
      nextFollowUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      notes: 'Quotation sent via WhatsApp. Client comparing with another contractor.',
      createdBy: owner._id,
    });

    console.log('[Seed] Creating Quotations...');
    const q1 = await Quotation.create({
      quotationNumber: 'QT-2026-0001',
      customerId: c1._id,
      siteAddress: c1.siteAddress,
      propertyType: 'Residential Independent House',
      lineItems: [
        {
          description: 'Surface Preparation, Scraping, and 2 Coats of Acrylic Wall Putty',
          category: 'Wall Putty & Primer',
          brand: 'Asian Paints',
          product: 'TruCare Acrylic Wall Putty',
          quantity: 3500,
          unit: 'sq ft',
          materialRate: 8,
          laborRate: 6,
          unitPrice: 14,
          amount: 49000,
        },
        {
          description: '1 Coat Interior Decoprime Primer Application',
          category: 'Wall Putty & Primer',
          brand: 'Asian Paints',
          product: 'Decoprime Water Thinnable',
          quantity: 3500,
          unit: 'sq ft',
          materialRate: 4,
          laborRate: 3,
          unitPrice: 7,
          amount: 24500,
        },
        {
          description: '2 Coats Asian Paints Royale Luxury Interior Emulsion (Ivory & Warm Glow)',
          category: 'Interior Painting',
          brand: 'Asian Paints',
          product: 'Royale Luxury Emulsion',
          quantity: 3500,
          unit: 'sq ft',
          materialRate: 18,
          laborRate: 9,
          unitPrice: 27,
          amount: 94500,
        },
        {
          description: '2 Coats Asian Paints Apex Ultima Exterior Weatherproof Coating',
          category: 'Exterior Painting',
          brand: 'Asian Paints',
          product: 'Apex Ultima',
          quantity: 2800,
          unit: 'sq ft',
          materialRate: 15,
          laborRate: 8,
          unitPrice: 23,
          amount: 64400,
        },
      ],
      surfacePrepCost: 10000,
      laborCost: 15000,
      scaffoldingCost: 8000,
      otherCost: 2000,
      subtotal: 267400,
      discountPercent: 5,
      discountAmount: 13370,
      taxRatePercent: 18,
      taxAmount: 45725.4,
      grandTotal: 299755.4,
      status: 'Accepted',
      approvedBy: owner._id,
      createdBy: owner._id,
    });

    console.log('[Seed] Creating Projects...');
    // Project 1: In Progress, healthy
    const p1 = await Project.create({
      projectNumber: 'PRJ-2026-0001',
      title: 'Dr. Ranganathan Villa Full Repainting - Thillai Nagar',
      customerId: c1._id,
      quotationId: q1._id,
      siteAddress: c1.siteAddress,
      propertyType: 'Residential Independent House',
      scopeOfWork: [
        'Wall Putty and Sanding',
        'Decoprime Primer Application',
        'Royale Interior Emulsion (2 Coats)',
        'Apex Ultima Exterior Weatherproofing',
        'Wood Polishing of main doors',
      ],
      startDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
      expectedCompletionDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      agreedAmount: 300000,
      budgetAmount: 210000,
      supervisorId: supervisor._id,
      assignedWorkers: [w1._id, w2._id, w4._id],
      status: 'In Progress',
      priority: 'High',
      progressPercentage: 65,
      completionChecklist: [
        { task: 'Scaffolding erection and exterior surface scraping', isCompleted: true, completedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
        { task: 'Wall crack filling & waterproof polymer coating', isCompleted: true, completedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000) },
        { task: '2 coats of TruCare putty application & sanding', isCompleted: true, completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
        { task: 'Interior Royale first coat completed', isCompleted: true, completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
        { task: 'Exterior Apex Ultima second coat', isCompleted: false },
        { task: 'Touch-up, window tape removal and site deep cleaning', isCompleted: false },
      ],
      notes: 'Supervision daily at 9:00 AM. Client satisfied with shade approval in master bedroom.',
      createdBy: owner._id,
    });
    q1.convertedToProjectId = p1._id;
    await q1.save();

    // Project 2: Delayed project!
    const p2 = await Project.create({
      projectNumber: 'PRJ-2026-0002',
      title: 'Sundarraj Apartments - 6 Flats Exterior Coating - KK Nagar',
      customerId: c2._id,
      siteAddress: c2.siteAddress,
      propertyType: 'Apartment / Flat',
      scopeOfWork: [
        'High-pressure water washing of exterior plaster',
        'Dampproof exterior primer',
        'Apex Ultima weather defense coating',
      ],
      startDate: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
      expectedCompletionDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // Overdue!
      agreedAmount: 480000,
      budgetAmount: 330000,
      supervisorId: supervisor._id,
      assignedWorkers: [w1._id, w3._id, w5._id],
      status: 'Delayed',
      priority: 'Urgent',
      progressPercentage: 70,
      delayReason: 'Heavy unexpected monsoon rain delayed exterior high-scaffold spray coating by 6 days.',
      correctiveAction: 'De-deployed 2 extra painters from Central depot and arranged floodlights for extended evening shifts.',
      completionChecklist: [
        { task: 'High-pressure wash', isCompleted: true },
        { task: 'Primer application', isCompleted: true },
        { task: 'First coat exterior paint', isCompleted: true },
        { task: 'Final weather defense coat', isCompleted: false },
      ],
      notes: 'Client requested daily photo proof before release of stage 3 payment.',
      createdBy: owner._id,
    });

    // Project 3: Completed project
    const p3 = await Project.create({
      projectNumber: 'PRJ-2026-0003',
      title: 'Srirangam Heritage Bungalow Varnish & Repainting',
      customerId: c3._id,
      siteAddress: c3.siteAddress,
      propertyType: 'Residential Independent House',
      scopeOfWork: [
        'Teakwood door & window PU polish',
        'Lime plaster restoration and breathable paint',
      ],
      startDate: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
      expectedCompletionDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      actualCompletionDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
      agreedAmount: 175000,
      budgetAmount: 115000,
      supervisorId: supervisor._id,
      assignedWorkers: [w3._id, w4._id],
      status: 'Completed',
      priority: 'Medium',
      progressPercentage: 100,
      completionChecklist: [
        { task: 'Wood stripping and sanding', isCompleted: true },
        { task: 'PU seal and finish coats', isCompleted: true },
        { task: 'Wall repainting', isCompleted: true },
        { task: 'Customer sign-off & warranty card handed over', isCompleted: true },
      ],
      createdBy: owner._id,
    });

    console.log('[Seed] Creating Daily Work Reports...');
    await DailyWorkReport.create({
      projectId: p1._id,
      workDate: new Date(),
      supervisorId: supervisor._id,
      assignedWorkers: [w1._id, w2._id, w4._id],
      plannedActivities: 'Complete second coat of Royale emulsion in dining room and begin hallway masking.',
      workCompletedSummary: 'Applied 2nd coat Royale Ivory in living & dining room (approx 850 sq ft). Sanded hallway walls.',
      workRemainingSummary: 'Hallway primer coat and stairway texture finish remaining.',
      measurements: [
        { item: 'Living room Royale Emulsion', quantity: 850, unit: 'sq ft' },
        { item: 'Hallway wall putty sanding', quantity: 350, unit: 'sq ft' },
      ],
      materialsConsumed: [
        { materialId: mat2._id, materialName: mat2.name, quantity: 8, unit: 'Liters' },
        { materialId: mat6._id, materialName: mat6.name, quantity: 15, unit: 'Sheets' },
      ],
      hoursWorked: 8.5,
      siteConditions: 'Hot and dry weather, ideal paint drying condition.',
      safetyNotes: 'Safety goggles and 3M particulate dust masks worn during wall sanding.',
      delaysEncountered: '',
      issuesRequiringOwnerApproval: '',
      status: 'Approved',
      approvedBy: owner._id,
      approvalNotes: 'Clean workmanship verified by owner.',
      createdBy: supervisor._id,
    });

    console.log('[Seed] Creating Attendance Logs...');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await Attendance.create([
      { date: today, workerId: w1._id, projectId: p1._id, status: 'Present', checkInTime: '08:30 AM', checkOutTime: '05:30 PM', hoursWorked: 8, recordedBy: supervisor._id },
      { date: today, workerId: w2._id, projectId: p1._id, status: 'Present', checkInTime: '08:35 AM', checkOutTime: '05:30 PM', hoursWorked: 8, recordedBy: supervisor._id },
      { date: today, workerId: w3._id, projectId: p2._id, status: 'Present', checkInTime: '08:45 AM', checkOutTime: '06:00 PM', hoursWorked: 8.5, recordedBy: supervisor._id },
      { date: today, workerId: w4._id, projectId: p1._id, status: 'Half Day', checkInTime: '08:30 AM', checkOutTime: '01:00 PM', hoursWorked: 4, notes: 'Left early for temple festival', recordedBy: supervisor._id },
      { date: today, workerId: w5._id, projectId: p2._id, status: 'Present', checkInTime: '08:15 AM', checkOutTime: '05:30 PM', hoursWorked: 8, recordedBy: supervisor._id },
    ]);

    console.log('[Seed] Creating Stock Movements...');
    await StockMovement.create([
      {
        materialId: mat1._id,
        movementType: 'Purchase',
        quantity: 50,
        unitPrice: 380,
        totalCost: 19000,
        supplierId: sup1._id,
        notes: 'Bulk stock arrival for Vayalur Road and Thillai Nagar sites',
        recordedBy: owner._id,
      },
      {
        materialId: mat1._id,
        movementType: 'Issue to Project',
        quantity: 15,
        unitPrice: 380,
        totalCost: 5700,
        projectId: p1._id,
        notes: 'Dispatched to Dr. Ranganathan site',
        recordedBy: supervisor._id,
      },
    ]);

    console.log('[Seed] Creating Invoices & Payments...');
    // Invoice 1 for Project 1: Partial paid
    const inv1 = await Invoice.create({
      invoiceNumber: 'INV-2026-0001',
      customerId: c1._id,
      projectId: p1._id,
      quotationId: q1._id,
      issueDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      lineItems: [
        { description: 'Mobilization & Surface Preparation Advance (40%)', quantity: 1, unit: 'Milestone', unitPrice: 120000, amount: 120000 },
      ],
      subtotal: 120000,
      taxRatePercent: 18,
      taxAmount: 21600,
      totalAmount: 141600,
      amountPaid: 141600,
      balanceDue: 0,
      status: 'Paid',
      createdBy: accountant._id,
    });

    await Payment.create({
      paymentNumber: 'PAY-2026-0001',
      paymentType: 'Customer Inflow',
      customerId: c1._id,
      invoiceId: inv1._id,
      projectId: p1._id,
      amount: 141600,
      date: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
      paymentMethod: 'Bank Transfer (NEFT/IMPS)',
      transactionReference: 'NEFT-SBI-492019482',
      verificationStatus: 'Verified',
      recordedBy: accountant._id,
      verifiedBy: owner._id,
      notes: 'Stage 1 Advance payment received in SBI Current Account.',
    });

    // Invoice 2 for Project 2: Overdue pending balance
    const inv2 = await Invoice.create({
      invoiceNumber: 'INV-2026-0002',
      customerId: c2._id,
      projectId: p2._id,
      issueDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // Overdue!
      lineItems: [
        { description: 'Stage 2 Primer & First Coat Milestone', quantity: 1, unit: 'Milestone', unitPrice: 200000, amount: 200000 },
      ],
      subtotal: 200000,
      taxRatePercent: 18,
      taxAmount: 36000,
      totalAmount: 236000,
      amountPaid: 100000,
      balanceDue: 136000,
      status: 'Overdue',
      createdBy: accountant._id,
    });

    await Payment.create({
      paymentNumber: 'PAY-2026-0002',
      paymentType: 'Customer Inflow',
      customerId: c2._id,
      invoiceId: inv2._id,
      projectId: p2._id,
      amount: 100000,
      date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
      paymentMethod: 'UPI / GPay',
      transactionReference: 'UPI-GPAY-9842194821',
      verificationStatus: 'Verified',
      recordedBy: accountant._id,
      verifiedBy: owner._id,
      notes: 'Partial milestone payment received. Balance 1,36,000 pending.',
    });

    console.log('[Seed] Creating Project Expenses...');
    await Expense.create([
      {
        date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        projectId: p1._id,
        category: 'Materials',
        amount: 38500,
        payee: 'Asian Paints Dealer Thillai Nagar',
        paymentMethod: 'UPI / GPay',
        referenceNumber: 'UPI-BILL-38492',
        approvalStatus: 'Approved',
        approvedBy: owner._id,
        recordedBy: supervisor._id,
      },
      {
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        projectId: p1._id,
        category: 'Labor Wages',
        amount: 24200,
        payee: 'Weekly Site Crew (Mani, Prakash, Kandasamy)',
        paymentMethod: 'Cash',
        referenceNumber: 'CASH-VOUCHER-084',
        approvalStatus: 'Approved',
        approvedBy: owner._id,
        recordedBy: supervisor._id,
      },
      {
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        projectId: p1._id,
        category: 'Equipment & Scaffolding Rental',
        amount: 7500,
        payee: 'Trichy Steel Scaffolding Hirers',
        paymentMethod: 'UPI / GPay',
        referenceNumber: 'UPI-SCAF-112',
        approvalStatus: 'Approved',
        approvedBy: owner._id,
        recordedBy: supervisor._id,
      },
      {
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        projectId: p2._id,
        category: 'Transport & Fuel',
        amount: 3200,
        payee: 'Tempo Rental Ariyamangalam to KK Nagar',
        paymentMethod: 'Cash',
        referenceNumber: 'TRUCK-RECEIPT-99',
        approvalStatus: 'Approved',
        approvedBy: owner._id,
        recordedBy: supervisor._id,
      },
    ]);

    console.log('[Seed] Creating System Notifications...');
    await Notification.create([
      {
        title: 'Project Delay Warning',
        message: 'Sundarraj Apartments (KK Nagar) is 3 days past the expected completion date.',
        type: 'project_delay',
        priority: 'urgent',
        linkUrl: `/projects/${p2._id}`,
        relatedEntity: { entityType: 'Project', entityId: p2._id },
        targetRoles: ['owner', 'supervisor'],
      },
      {
        title: 'Low Stock Alert: Royale Luxury Emulsion',
        message: 'Current stock of Asian Paints Royale Interior (Ivory) is only 12 Liters (Reorder level: 25 Liters).',
        type: 'low_stock',
        priority: 'high',
        linkUrl: `/inventory/${mat2._id}`,
        relatedEntity: { entityType: 'Material', entityId: mat2._id },
        targetRoles: ['owner', 'supervisor'],
      },
      {
        title: 'Sales Follow-up Due Today',
        message: 'Follow-up with K. Balaji Architect for Cantonment commercial office enquiry.',
        type: 'lead_followup',
        priority: 'medium',
        linkUrl: `/leads/${l1._id}`,
        relatedEntity: { entityType: 'Lead', entityId: l1._id },
        targetRoles: ['owner', 'supervisor'],
      },
      {
        title: 'Invoice Overdue Notice',
        message: 'Invoice #INV-2026-0002 for Sundarraj Real Estates has an overdue balance of ₹1,36,000.',
        type: 'invoice_overdue',
        priority: 'high',
        linkUrl: `/invoices/${inv2._id}`,
        relatedEntity: { entityType: 'Invoice', entityId: inv2._id },
        targetRoles: ['owner', 'accountant'],
      },
    ]);

    console.log('----------------------------------------------------');
    console.log('✅ SEED COMPLETED SUCCESSFULLY!');
    console.log('Credentials:');
    console.log('Owner:      owner@trichypainting.in      / Password@123');
    console.log('Supervisor: supervisor@trichypainting.in / Password@123');
    console.log('Accountant: accountant@trichypainting.in / Password@123');
    console.log('Worker:     worker@trichypainting.in     / Password@123');
    console.log('----------------------------------------------------');

    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('[Seed Error]:', err);
    process.exit(1);
  }
};

seedData();

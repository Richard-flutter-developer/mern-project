const mongoose = require('mongoose');
const Project = require('../models/Project');
const DailyWorkReport = require('../models/DailyWorkReport');
const Expense = require('../models/Expense');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const StockMovement = require('../models/StockMovement');
const Material = require('../models/Material');
const Supplier = require('../models/Supplier');
const Attendance = require('../models/Attendance');
const Worker = require('../models/Worker');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// List projects
const getProjects = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const { status, priority, supervisorId, search, delayedOnly } = req.query;

    const query = {};
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (supervisorId) query.supervisorId = supervisorId;

    // Filter by delayed projects
    if (delayedOnly === 'true') {
      query.$or = [
        { status: 'Delayed' },
        {
          expectedCompletionDate: { $lt: new Date() },
          status: { $in: ['Planned', 'Scheduled', 'In Progress', 'On Hold'] },
        },
      ];
    }

    if (search) {
      query.$or = [
        { projectNumber: { $regex: search.trim(), $options: 'i' } },
        { title: { $regex: search.trim(), $options: 'i' } },
        { 'siteAddress.area': { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const [projects, total] = await Promise.all([
      Project.find(query)
        .populate('customerId', 'name phone siteAddress')
        .populate('supervisorId', 'name phone email')
        .populate('assignedWorkers', 'workerId name trade dailyWage')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit),
      Project.countDocuments(query),
    ]);

    return paginatedResponse(res, projects, { total, page, limit });
  } catch (err) {
    next(err);
  }
};

// Get single project with 360-degree financials, material consumption & accurate P&L
const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('customerId')
      .populate('quotationId')
      .populate('supervisorId', 'name email phone')
      .populate('assignedWorkers');

    if (!project) {
      return errorResponse(res, 'Project not found', null, 404);
    }

    // Parallel fetch related operational data including material movements and worker attendance
    const [dailyReports, expenses, invoices, payments, materialMovements, attendances] = await Promise.all([
      DailyWorkReport.find({ projectId: project._id })
        .populate('supervisorId', 'name')
        .populate('assignedWorkers', 'workerId name trade')
        .sort({ workDate: -1 }),
      Expense.find({ projectId: project._id }).sort({ date: -1 }),
      Invoice.find({ projectId: project._id }).sort({ issueDate: -1 }),
      Payment.find({ projectId: project._id, verificationStatus: 'Verified' }).sort({ date: -1 }),
      StockMovement.find({ projectId: project._id })
        .populate('materialId')
        .populate('supplierId', 'name phone contactPerson')
        .populate('recordedBy', 'name email')
        .sort({ movementDate: -1 }),
      Attendance.find({ projectId: project._id })
        .populate('workerId', 'workerId name phone trade dailyWage')
        .populate('recordedBy', 'name email')
        .sort({ date: -1 }),
    ]);

    // Financial revenue & collection calculations
    const agreedRevenue = project.agreedAmount || project.contractValue || 0;
    const totalInvoiced = invoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
    const totalCollected = payments
      .filter((p) => p.paymentType === 'Customer Inflow')
      .reduce((sum, p) => sum + (p.amount || 0), 0);
    const outstandingInvoiced = Math.max(0, totalInvoiced - totalCollected);
    const pendingCustomerPayment = Math.max(0, agreedRevenue - totalCollected);
    const collectionPercentage = agreedRevenue > 0
      ? Number(((totalCollected / agreedRevenue) * 100).toFixed(1))
      : 0;

    // Track linked expense IDs from material movements to prevent double counting
    const linkedExpenseIds = new Set();
    let totalMaterialMovementsCost = 0;

    materialMovements.forEach((m) => {
      if (m.expenseId) {
        linkedExpenseIds.add(m.expenseId.toString());
      }
      if (m.movementType === 'Return from Project') {
        totalMaterialMovementsCost -= (m.totalCost || 0);
      } else if (['Issue to Project', 'Purchase'].includes(m.movementType)) {
        totalMaterialMovementsCost += (m.totalCost || 0);
      }
    });

    // Check for any unlinked direct expenses under category Materials
    let unlinkedMaterialExpenses = 0;
    expenses.forEach((e) => {
      const isMat = e.category === 'Materials' || e.category === 'Asian Paints & Materials';
      if (isMat && !linkedExpenseIds.has(e._id.toString()) && !e.stockMovementId) {
        unlinkedMaterialExpenses += (e.amount || 0);
      }
    });

    // Accurate category cost breakdown
    const totalMaterialCost = Math.max(0, totalMaterialMovementsCost + unlinkedMaterialExpenses);

    // Calculate site labour cost from daywise worker attendance
    let attendanceLaborCost = 0;
    attendances.forEach((att) => {
      const wage = att.dailyWage || att.workerId?.dailyWage || 0;
      let cost = 0;
      if (att.status === 'Present') cost = wage;
      else if (att.status === 'Half Day') cost = wage * 0.5;
      if (att.hoursWorked > 8) cost += (att.hoursWorked - 8) * (wage / 8);
      attendanceLaborCost += cost;
    });

    // Site labour expenses from vouchers
    const voucherLaborCost = expenses
      .filter((e) => e.category === 'Labor Wages' || e.category === 'Painter Daily Wages')
      .reduce((sum, e) => sum + (e.amount || 0), 0);

    // Use attendance-based daywise labour cost if present, otherwise voucher labour cost
    const totalLaborCost = attendanceLaborCost > 0 ? attendanceLaborCost : voucherLaborCost;

    const totalEquipmentCost = expenses
      .filter((e) => e.category === 'Equipment & Scaffolding Rental')
      .reduce((sum, e) => sum + (e.amount || 0), 0);

    const totalTransportCost = expenses
      .filter((e) => e.category === 'Transport & Fuel')
      .reduce((sum, e) => sum + (e.amount || 0), 0);

    const totalFoodCost = expenses
      .filter((e) => e.category === 'Food & Refreshments' || e.category === 'Food & Site Refreshments')
      .reduce((sum, e) => sum + (e.amount || 0), 0);

    const totalMiscCost = expenses
      .filter((e) => {
        const isMat = e.category === 'Materials' || e.category === 'Asian Paints & Materials';
        const isLabor = e.category === 'Labor Wages' || e.category === 'Painter Daily Wages';
        const isEquip = e.category === 'Equipment & Scaffolding Rental';
        const isTrans = e.category === 'Transport & Fuel';
        const isFood = e.category === 'Food & Refreshments' || e.category === 'Food & Site Refreshments';
        return !isMat && !isLabor && !isEquip && !isTrans && !isFood;
      })
      .reduce((sum, e) => sum + (e.amount || 0), 0);

    // Total Direct Site Cost (airtight and auditable)
    const totalDirectCost = totalMaterialCost + totalLaborCost + totalEquipmentCost + totalTransportCost + totalFoodCost + totalMiscCost;

    // Total Expenses recorded in vouchers table
    const totalExpenses = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);

    // Profitability & P&L metrics
    const budgetedCost = project.budgetAmount || 0;
    const costVariance = totalDirectCost - budgetedCost; // positive = over budget, negative = under budget (savings)
    const grossProfit = agreedRevenue - totalDirectCost;
    const grossMarginPercentage = agreedRevenue > 0
      ? Number(((grossProfit / agreedRevenue) * 100).toFixed(2))
      : 0;

    const realizedProfit = totalCollected - totalDirectCost;
    const budgetConsumptionPercentage = budgetedCost > 0
      ? Number(((totalDirectCost / budgetedCost) * 100).toFixed(1))
      : 0;

    return successResponse(res, {
      project,
      dailyReports,
      expenses,
      invoices,
      payments,
      materialMovements,
      attendances,
      financials: {
        agreedRevenue,
        budgetedCost,
        totalExpenses,
        totalInvoiced,
        totalCollected,
        pendingCustomerPayment,
        collectionPercentage,
        outstandingInvoiced,
        costVariance,
        estimatedProfit: grossProfit,
        profitMarginPercentage: grossMarginPercentage,
      },
      pnl: {
        agreedRevenue,
        totalInvoiced,
        totalCollected,
        pendingCustomerPayment,
        collectionPercentage,
        outstandingInvoiced,
        budgetedCost,
        totalDirectCost,
        breakdown: {
          materialCost: totalMaterialCost,
          materialMovementsCost: totalMaterialMovementsCost,
          unlinkedMaterialExpenses,
          laborCost: totalLaborCost,
          attendanceLaborCost,
          voucherLaborCost,
          equipmentCost: totalEquipmentCost,
          transportCost: totalTransportCost,
          foodCost: totalFoodCost,
          miscCost: totalMiscCost,
        },
        grossProfit,
        grossMarginPercentage,
        realizedProfit,
        costVariance,
        budgetConsumptionPercentage,
        isOverBudget: costVariance > 0,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Create Project
const createProject = async (req, res, next) => {
  try {
    const count = await Project.countDocuments();
    const projectNumber = `PRJ-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    if (req.body.completionPercent !== undefined && req.body.progressPercentage === undefined) {
      req.body.progressPercentage = Number(req.body.completionPercent) || 0;
    }
    if (req.body.contractValue !== undefined && req.body.agreedAmount === undefined) {
      req.body.agreedAmount = Number(req.body.contractValue) || 0;
    }

    const project = await Project.create({
      projectNumber,
      ...req.body,
      createdBy: req.user._id,
    });

    await logAudit({
      action: 'CREATE_PROJECT',
      entityType: 'Project',
      entityId: project._id,
      details: { projectNumber: project.projectNumber, title: project.title },
      user: req.user,
      req,
    });

    return successResponse(res, project, 'Project created successfully', 201);
  } catch (err) {
    next(err);
  }
};

// Update Project
const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return errorResponse(res, 'Project not found', null, 404);
    }

    // Support field aliases
    if (req.body.completionPercent !== undefined && req.body.progressPercentage === undefined) {
      req.body.progressPercentage = Number(req.body.completionPercent);
    }
    if (req.body.contractValue !== undefined && req.body.agreedAmount === undefined) {
      req.body.agreedAmount = Number(req.body.contractValue);
    }

    // Normalize completionChecklist if provided
    if (req.body.completionChecklist && Array.isArray(req.body.completionChecklist)) {
      req.body.completionChecklist = req.body.completionChecklist.map((item) => ({
        task: item.task || item.taskName || 'Quality Check',
        isCompleted: Boolean(item.isCompleted),
        completedAt: item.completedAt || (item.isCompleted ? new Date() : null),
        notes: item.notes || '',
      }));

      // Only auto-calculate progress if progressPercentage was NOT explicitly provided
      if (req.body.progressPercentage === undefined) {
        const totalTasks = req.body.completionChecklist.length;
        if (totalTasks > 0) {
          const completedTasks = req.body.completionChecklist.filter((t) => t.isCompleted).length;
          req.body.progressPercentage = Math.round((completedTasks / totalTasks) * 100);
        }
      }
    }

    // Direct progress percentage update
    if (req.body.progressPercentage !== undefined) {
      req.body.progressPercentage = Math.max(0, Math.min(100, Number(req.body.progressPercentage) || 0));
      if (req.body.progressPercentage === 100 && req.body.status !== 'Completed') {
        req.body.status = 'Completed';
      }
    }

    // If marked Completed, set actualCompletionDate
    if (req.body.status === 'Completed' && !project.actualCompletionDate) {
      req.body.actualCompletionDate = new Date();
      if (req.body.progressPercentage === undefined) {
        req.body.progressPercentage = 100;
      }
    } else if (req.body.status && req.body.status !== 'Completed' && project.status === 'Completed') {
      project.actualCompletionDate = null;
    }

    Object.assign(project, req.body);
    await project.save();

    await logAudit({
      action: 'UPDATE_PROJECT',
      entityType: 'Project',
      entityId: project._id,
      details: { status: project.status, progress: project.progressPercentage },
      user: req.user,
      req,
    });

    return successResponse(res, project, 'Project updated successfully');
  } catch (err) {
    next(err);
  }
};

// Delete Project
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return errorResponse(res, 'Project not found', null, 404);
    }

    await Project.findByIdAndDelete(req.params.id);

    await logAudit({
      action: 'DELETE_PROJECT',
      entityType: 'Project',
      entityId: project._id,
      details: { projectNumber: project.projectNumber },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Project deleted successfully');
  } catch (err) {
    next(err);
  }
};

// Add / Record Material Purchase or Site Issue against Project
const addProjectMaterial = async (req, res, next) => {
  try {
    const {
      materialId,
      customItemName,
      category,
      brand,
      movementType, // 'Purchase' (Direct Site Purchase) or 'Issue to Project' (From Central Godown)
      quantity,
      unit,
      unitPrice,
      supplierId,
      supplierName,
      billNumber,
      paymentMethod,
      movementDate,
      notes,
      createExpenseVoucher, // Boolean, default true for direct site purchase
    } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) {
      return errorResponse(res, 'Project not found', null, 404);
    }

    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      return errorResponse(res, 'Quantity must be greater than zero', null, 400);
    }

    const price = Number(unitPrice) || 0;
    const totalCost = Number((qty * price).toFixed(2));

    let matDoc = null;
    if (materialId) {
      matDoc = await Material.findById(materialId);
    }

    // If custom item entered, find or create material
    if (!matDoc && customItemName) {
      const autoSku = `MAT-SITE-${Date.now().toString().slice(-6)}`;
      matDoc = await Material.create({
        name: customItemName.trim(),
        sku: autoSku,
        category: category || 'Paint',
        brand: brand || 'Asian Paints',
        unit: unit || 'Liters',
        purchasePrice: price,
        currentStock: movementType === 'Issue to Project' ? qty : 0,
      });
    }

    if (!matDoc) {
      return errorResponse(res, 'Material catalog selection or Item Name is required', null, 400);
    }

    // Safeguard for godown stock issues
    if (movementType === 'Issue to Project' && matDoc.currentStock < qty) {
      return errorResponse(
        res,
        `Cannot issue ${qty} ${matDoc.unit}. Current available godown stock is only ${matDoc.currentStock} ${matDoc.unit}.`,
        null,
        400
      );
    }

    // Resolve supplier
    let resolvedSupplierId = supplierId || null;
    let payeeName = supplierName || 'Material Supplier';
    if (resolvedSupplierId) {
      const sup = await Supplier.findById(resolvedSupplierId);
      if (sup) payeeName = sup.name;
    }

    // 1. Create StockMovement against project
    const movement = await StockMovement.create({
      materialId: matDoc._id,
      movementType: movementType || 'Purchase',
      quantity: qty,
      unitPrice: price,
      totalCost,
      projectId: project._id,
      supplierId: resolvedSupplierId,
      billNumber: billNumber || '',
      paymentMethod: paymentMethod || 'UPI / GPay',
      notes: notes || '',
      customItemName: matDoc.name,
      recordedBy: req.user._id,
      movementDate: movementDate || new Date(),
    });

    // 2. Adjust central godown stock balance
    if (movementType === 'Issue to Project') {
      matDoc.currentStock -= qty;
      await matDoc.save();
    } else if (movementType === 'Return from Project') {
      matDoc.currentStock += qty;
      await matDoc.save();
    }

    // 3. For Direct Site Purchase, create linked Expense voucher
    let expenseDoc = null;
    const shouldCreateExpense = createExpenseVoucher !== false && movementType === 'Purchase';
    if (shouldCreateExpense) {
      const count = await Expense.countDocuments();
      const expNumber = `EXP-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

      expenseDoc = await Expense.create({
        expenseNumber: expNumber,
        projectId: project._id,
        category: 'Materials',
        amount: totalCost,
        payee: payeeName,
        paymentMethod: paymentMethod || 'UPI / GPay',
        referenceNumber: billNumber || `BILL-${Date.now().toString().slice(-6)}`,
        date: movementDate || new Date(),
        description: `Site Material Purchase: ${qty} ${matDoc.unit} of ${matDoc.name}`,
        stockMovementId: movement._id,
        materialId: matDoc._id,
        quantity: qty,
        unit: matDoc.unit,
        unitPrice: price,
        recordedBy: req.user._id,
      });

      // Link expense back to movement
      movement.expenseId = expenseDoc._id;
      await movement.save();
    }

    await logAudit({
      action: `PROJECT_MATERIAL_${(movementType || 'Purchase').toUpperCase().replace(/\s+/g, '_')}`,
      entityType: 'StockMovement',
      entityId: movement._id,
      details: {
        project: project.title,
        material: matDoc.name,
        quantity: qty,
        totalCost,
        hasExpense: !!expenseDoc,
      },
      user: req.user,
      req,
    });

    return successResponse(
      res,
      { movement, expense: expenseDoc },
      `Material ${movementType === 'Issue to Project' ? 'issued from godown' : 'purchase recorded'} successfully against site`,
      201
    );
  } catch (err) {
    next(err);
  }
};

// Delete / Reverse Project Material Allocation
const deleteProjectMaterial = async (req, res, next) => {
  try {
    const movement = await StockMovement.findOne({
      _id: req.params.movementId,
      projectId: req.params.id,
    });

    if (!movement) {
      return errorResponse(res, 'Material allocation record not found', null, 404);
    }

    // Revert stock adjustment if it was an issue or return
    if (movement.movementType === 'Issue to Project') {
      await Material.findByIdAndUpdate(movement.materialId, {
        $inc: { currentStock: movement.quantity },
      });
    } else if (movement.movementType === 'Return from Project') {
      await Material.findByIdAndUpdate(movement.materialId, {
        $inc: { currentStock: -movement.quantity },
      });
    }

    // Delete linked expense voucher if one was created
    if (movement.expenseId) {
      await Expense.findByIdAndDelete(movement.expenseId);
    } else {
      await Expense.findOneAndDelete({ stockMovementId: movement._id });
    }

    await StockMovement.findByIdAndDelete(movement._id);

    await logAudit({
      action: 'DELETE_PROJECT_MATERIAL',
      entityType: 'StockMovement',
      entityId: movement._id,
      details: { movementType: movement.movementType, totalCost: movement.totalCost },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Material allocation record removed and ledger updated');
  } catch (err) {
    next(err);
  }
};

// Log Daily Worker Attendance for this Site
const logProjectWorkerAttendance = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return errorResponse(res, 'Project not found', null, 404);
    }

    const {
      workerId,
      date,
      status = 'Present',
      hoursWorked = 8,
      dailyWage,
      checkInTime = '08:30 AM',
      checkOutTime = '05:30 PM',
      notes = '',
    } = req.body;

    if (!workerId) {
      return errorResponse(res, 'Worker is required', null, 400);
    }

    const worker = await Worker.findById(workerId);
    if (!worker) {
      return errorResponse(res, 'Worker not found', null, 404);
    }

    const wage = Number(dailyWage) > 0 ? Number(dailyWage) : (worker.dailyWage || 0);

    const attDate = date ? new Date(date) : new Date();
    attDate.setHours(0, 0, 0, 0);

    let attendance = await Attendance.findOne({
      workerId: worker._id,
      date: attDate,
    });

    if (attendance) {
      attendance.projectId = project._id;
      attendance.status = status;
      attendance.hoursWorked = Number(hoursWorked) || 8;
      attendance.dailyWage = wage;
      attendance.checkInTime = checkInTime;
      attendance.checkOutTime = checkOutTime;
      if (notes) attendance.notes = notes;
      attendance.recordedBy = req.user._id;
      await attendance.save();
    } else {
      attendance = await Attendance.create({
        date: attDate,
        workerId: worker._id,
        projectId: project._id,
        status,
        hoursWorked: Number(hoursWorked) || 8,
        dailyWage: wage,
        checkInTime,
        checkOutTime,
        notes,
        recordedBy: req.user._id,
        approvalStatus: 'Approved',
        approvedBy: req.user._id,
      });
    }

    await attendance.populate('workerId', 'workerId name phone trade dailyWage');
    await attendance.populate('recordedBy', 'name email');

    await logAudit({
      action: 'LOG_PROJECT_WORKER_ATTENDANCE',
      entityType: 'Attendance',
      entityId: attendance._id,
      details: { projectNumber: project.projectNumber, workerName: worker.name, status, date: attDate },
      user: req.user,
      req,
    });

    return successResponse(res, attendance, 'Worker attendance & daywise wage recorded for site', 201);
  } catch (err) {
    next(err);
  }
};

// Delete / Reverse Project Worker Attendance Record
const deleteProjectWorkerAttendance = async (req, res, next) => {
  try {
    const attendance = await Attendance.findOne({
      _id: req.params.attendanceId,
      projectId: req.params.id,
    });

    if (!attendance) {
      return errorResponse(res, 'Attendance record not found for this project', null, 404);
    }

    await Attendance.findByIdAndDelete(attendance._id);

    await logAudit({
      action: 'DELETE_PROJECT_WORKER_ATTENDANCE',
      entityType: 'Attendance',
      entityId: attendance._id,
      details: { projectId: req.params.id },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Worker site record removed successfully');
  } catch (err) {
    next(err);
  }
};

// Record Customer Payment / Money Received for this Project
const recordProjectCustomerPayment = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return errorResponse(res, 'Project not found', null, 404);
    }

    const {
      amount,
      paymentMethod = 'UPI / GPay',
      date,
      transactionReference = '',
      notes = '',
      invoiceId = null,
    } = req.body;

    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      return errorResponse(res, 'Payment amount must be greater than zero', null, 400);
    }

    const count = await Payment.countDocuments();
    const paymentNumber = `PAY-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const payment = await Payment.create({
      paymentNumber,
      paymentType: 'Customer Inflow',
      customerId: project.customerId,
      projectId: project._id,
      invoiceId: invoiceId || undefined,
      amount: numAmount,
      date: date ? new Date(date) : new Date(),
      paymentMethod,
      transactionReference,
      notes,
      verificationStatus: 'Verified',
      recordedBy: req.user._id,
      verifiedBy: req.user._id,
      verifiedAt: new Date(),
    });

    // If linked to an invoice, update paidAmount
    if (invoiceId) {
      const invoice = await Invoice.findById(invoiceId);
      if (invoice) {
        invoice.paidAmount = (invoice.paidAmount || 0) + numAmount;
        if (invoice.paidAmount >= invoice.totalAmount) {
          invoice.status = 'Paid';
        } else if (invoice.paidAmount > 0) {
          invoice.status = 'Partially Paid';
        }
        await invoice.save();
      }
    }

    await logAudit({
      action: 'RECORD_PROJECT_CUSTOMER_PAYMENT',
      entityType: 'Payment',
      entityId: payment._id,
      details: { projectNumber: project.projectNumber, paymentNumber, amount: numAmount },
      user: req.user,
      req,
    });

    return successResponse(res, payment, 'Customer payment recorded and pending balance updated', 201);
  } catch (err) {
    next(err);
  }
};

// Delete Customer Payment Entry
const deleteProjectCustomerPayment = async (req, res, next) => {
  try {
    const payment = await Payment.findOne({
      _id: req.params.paymentId,
      projectId: req.params.id,
    });

    if (!payment) {
      return errorResponse(res, 'Payment record not found', null, 404);
    }

    if (payment.invoiceId) {
      const invoice = await Invoice.findById(payment.invoiceId);
      if (invoice) {
        invoice.paidAmount = Math.max(0, (invoice.paidAmount || 0) - payment.amount);
        if (invoice.paidAmount === 0) {
          invoice.status = 'Issued';
        } else if (invoice.paidAmount < invoice.totalAmount) {
          invoice.status = 'Partially Paid';
        }
        await invoice.save();
      }
    }

    await Payment.findByIdAndDelete(payment._id);

    await logAudit({
      action: 'DELETE_PROJECT_CUSTOMER_PAYMENT',
      entityType: 'Payment',
      entityId: payment._id,
      details: { projectId: req.params.id, amount: payment.amount },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Payment entry removed and balance updated');
  } catch (err) {
    next(err);
  }
};

// Public endpoint for Client Transparency Portal
const getProjectByPortalToken = async (req, res, next) => {
  try {
    const { token } = req.params;
    const crypto = require('crypto');

    // Query either by clientPortalToken, or fallback by _id if token is valid ObjectId
    const isObjectId = mongoose.Types.ObjectId.isValid(token);
    let project = await Project.findOne(
      isObjectId
        ? { $or: [{ clientPortalToken: token }, { _id: token }] }
        : { clientPortalToken: token }
    )
      .populate('customerId', 'name phone siteAddress email')
      .populate('supervisorId', 'name phone')
      .populate('quotationId', 'quotationNumber subtotal grandTotal lineItems');

    if (!project) {
      return errorResponse(res, 'Client portal link is invalid or expired', null, 404);
    }

    if (!project.clientPortalToken) {
      project.clientPortalToken = crypto.randomBytes(8).toString('hex');
      await project.save({ validateBeforeSave: false });
    }

    // Pull approved/submitted daily work reports with photos
    const dailyReports = await DailyWorkReport.find({
      projectId: project._id,
      status: { $in: ['Approved', 'Submitted'] },
    })
      .sort({ workDate: -1 })
      .limit(15)
      .select('workDate workCompletedSummary sqFtPainted photos issuesOrDelays supervisorId')
      .populate('supervisorId', 'name');

    // Pull customer invoices
    const invoices = await Invoice.find({ projectId: project._id })
      .sort({ issueDate: 1 })
      .select('invoiceNumber title amount balanceDue status dueDate paymentMilestone paymentTerms');

    // Pull verified payments
    const payments = await Payment.find({
      projectId: project._id,
      verificationStatus: 'Verified',
    })
      .sort({ date: -1 })
      .select('paymentNumber amount paymentMethod date referenceNumber notes');

    const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalInvoiced = invoices.reduce((sum, inv) => sum + (inv.amount || 0), 0);
    const balanceDue = invoices.reduce((sum, inv) => sum + (inv.balanceDue || 0), 0);

    return successResponse(res, {
      project: {
        id: project._id,
        projectNumber: project.projectNumber,
        title: project.title,
        status: project.status,
        propertyType: project.propertyType,
        siteAddress: project.siteAddress,
        startDate: project.startDate,
        expectedCompletionDate: project.expectedCompletionDate,
        actualCompletionDate: project.actualCompletionDate,
        agreedAmount: project.agreedAmount,
        progressPercentage: project.progressPercentage,
        milestones: project.milestones,
        moistureReadings: project.moistureReadings || [],
        warranty: project.warranty || {},
        shadeSelection: project.shadeSelection || [],
        clientPortalToken: project.clientPortalToken,
        customer: {
          name: project.customerId?.name,
          phone: project.customerId?.phone,
        },
        supervisor: {
          name: project.supervisorId?.name || 'Trichy Royal Ops',
          phone: project.supervisorId?.phone,
        },
      },
      dailyReports,
      invoices,
      payments,
      financialSummary: {
        totalAgreed: project.agreedAmount,
        totalInvoiced,
        totalPaid,
        balanceDue,
      },
      upiDetails: {
        vpa: 'trichypainting@okhdfcbank',
        payeeName: 'Trichy Royal Painting Contractors',
      },
    });
  } catch (err) {
    next(err);
  }
};

// Update project shade selection
const updateProjectShades = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { shadeSelection } = req.body;

    const project = await Project.findById(id);
    if (!project) {
      return errorResponse(res, 'Project not found', null, 404);
    }

    project.shadeSelection = shadeSelection;
    await project.save();

    await logAudit({
      action: 'UPDATE_PROJECT_SHADES',
      entityType: 'Project',
      entityId: project._id,
      details: { shadesCount: shadeSelection?.length },
      user: req.user,
      req,
    });

    return successResponse(res, project.shadeSelection, 'Project shades updated successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addProjectMaterial,
  deleteProjectMaterial,
  logProjectWorkerAttendance,
  deleteProjectWorkerAttendance,
  recordProjectCustomerPayment,
  deleteProjectCustomerPayment,
  getProjectByPortalToken,
  updateProjectShades,
};


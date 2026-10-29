const Material = require('../models/Material');
const StockMovement = require('../models/StockMovement');
const Supplier = require('../models/Supplier');
const Notification = require('../models/Notification');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// List materials with filters
const getMaterials = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 30;
    const skip = (page - 1) * limit;
    const { category, brand, lowStockOnly, search } = req.query;

    const query = { isActive: true };
    if (category) query.category = category;
    if (brand) query.brand = brand;

    if (lowStockOnly === 'true') {
      query.$expr = { $lte: ['$currentStock', '$reorderLevel'] };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { sku: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const [materials, total] = await Promise.all([
      Material.find(query)
        .populate('defaultSupplierId', 'name phone')
        .sort({ category: 1, name: 1 })
        .skip(skip)
        .limit(limit),
      Material.countDocuments(query),
    ]);

    return paginatedResponse(res, materials, { total, page, limit });
  } catch (err) {
    next(err);
  }
};

// Get single material with stock movement history
const getMaterialById = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id).populate('defaultSupplierId');
    if (!material) {
      return errorResponse(res, 'Material not found', null, 404);
    }

    const movements = await StockMovement.find({ materialId: material._id })
      .populate('projectId', 'projectNumber title')
      .populate('supplierId', 'name')
      .populate('recordedBy', 'name')
      .sort({ movementDate: -1 })
      .limit(50);

    return successResponse(res, { material, movements });
  } catch (err) {
    next(err);
  }
};

// Create Material
const createMaterial = async (req, res, next) => {
  try {
    const material = await Material.create(req.body);

    // Initial stock movement if currentStock > 0
    if (material.currentStock > 0) {
      await StockMovement.create({
        materialId: material._id,
        movementType: 'Purchase',
        quantity: material.currentStock,
        unitPrice: material.purchasePrice,
        totalCost: material.currentStock * material.purchasePrice,
        notes: 'Initial opening stock ledger entry',
        recordedBy: req.user._id,
      });
    }

    await logAudit({
      action: 'CREATE_MATERIAL',
      entityType: 'Material',
      entityId: material._id,
      details: { name: material.name, sku: material.sku },
      user: req.user,
      req,
    });

    return successResponse(res, material, 'Material registered successfully', 201);
  } catch (err) {
    next(err);
  }
};

// Update Material
const updateMaterial = async (req, res, next) => {
  try {
    const material = await Material.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!material) {
      return errorResponse(res, 'Material not found', null, 404);
    }

    return successResponse(res, material, 'Material updated successfully');
  } catch (err) {
    next(err);
  }
};

// Record Stock Movement (Auditable ledger with negative stock prevention)
const recordStockMovement = async (req, res, next) => {
  try {
    const {
      materialId,
      movementType,
      quantity,
      unitPrice,
      projectId,
      supplierId,
      notes,
      movementDate,
    } = req.body;

    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      return errorResponse(res, 'Quantity must be a positive number', null, 400);
    }

    const material = await Material.findById(materialId);
    if (!material) {
      return errorResponse(res, 'Material not found', null, 404);
    }

    // Anti-negative stock safeguard for outgoing movements
    const isOutgoing = ['Issue to Project', 'Wastage', 'Damaged'].includes(movementType);
    if (isOutgoing && material.currentStock < qty) {
      return errorResponse(
        res,
        `Cannot issue ${qty} ${material.unit}. Current available stock is only ${material.currentStock} ${material.unit}.`,
        null,
        400
      );
    }

    const price = typeof unitPrice !== 'undefined' ? Number(unitPrice) : material.purchasePrice;
    const totalCost = Number((qty * price).toFixed(2));

    // Create ledger movement
    const movement = await StockMovement.create({
      materialId: material._id,
      movementType,
      quantity: qty,
      unitPrice: price,
      totalCost,
      projectId,
      supplierId,
      notes,
      recordedBy: req.user._id,
      movementDate: movementDate || new Date(),
    });

    // Update material stock balance
    if (movementType === 'Purchase' || movementType === 'Return from Project') {
      material.currentStock += qty;
    } else if (isOutgoing) {
      material.currentStock -= qty;
    } else if (movementType === 'Audit Adjustment') {
      material.currentStock = qty; // direct adjustment
    }

    await material.save();

    // Low stock notification trigger
    if (material.currentStock <= material.reorderLevel) {
      await Notification.create({
        title: `Low Stock Alert: ${material.name}`,
        message: `${material.name} stock has reached ${material.currentStock} ${material.unit} (Reorder level: ${material.reorderLevel} ${material.unit}).`,
        type: 'low_stock',
        priority: 'high',
        linkUrl: `/inventory/${material._id}`,
        relatedEntity: { entityType: 'Material', entityId: material._id },
        targetRoles: ['owner', 'supervisor'],
      });
    }

    await logAudit({
      action: `STOCK_MOVEMENT_${movementType.toUpperCase().replace(/\s+/g, '_')}`,
      entityType: 'StockMovement',
      entityId: movement._id,
      details: { material: material.name, type: movementType, quantity: qty, newStock: material.currentStock },
      user: req.user,
      req,
    });

    return successResponse(
      res,
      { movement, currentStock: material.currentStock },
      `Stock movement recorded. Updated stock: ${material.currentStock} ${material.unit}`,
      201
    );
  } catch (err) {
    next(err);
  }
};

// Delete Material
const deleteMaterial = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return errorResponse(res, 'Material not found', null, 404);
    }

    await Material.findByIdAndDelete(req.params.id);

    await logAudit({
      action: 'DELETE_MATERIAL',
      entityType: 'Material',
      entityId: material._id,
      details: { name: material.name, sku: material.sku },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Material deleted successfully');
  } catch (err) {
    next(err);
  }
};

// List Suppliers
const getSuppliers = async (req, res, next) => {
  try {
    const suppliers = await Supplier.find({ isActive: true }).sort({ name: 1 });
    return successResponse(res, suppliers);
  } catch (err) {
    next(err);
  }
};

// Create Supplier
const createSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.create(req.body);
    return successResponse(res, supplier, 'Supplier created successfully', 201);
  } catch (err) {
    next(err);
  }
};

// Update Supplier
const updateSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!supplier) {
      return errorResponse(res, 'Supplier not found', null, 404);
    }
    return successResponse(res, supplier, 'Supplier updated successfully');
  } catch (err) {
    next(err);
  }
};

// Delete Supplier
const deleteSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) {
      return errorResponse(res, 'Supplier not found', null, 404);
    }
    await Supplier.findByIdAndDelete(req.params.id);
    return successResponse(res, null, 'Supplier deleted successfully');
  } catch (err) {
    next(err);
  }
};

// Get Dealer Khata Summary across all authorized paint dealers
const getDealerKhataSummary = async (req, res, next) => {
  try {
    const suppliers = await Supplier.find({ isActive: true }).sort({ currentOutstanding: -1, name: 1 });

    let totalCreditLimit = 0;
    let totalOutstanding = 0;

    const dealerSummaries = suppliers.map((sup) => {
      const limit = Number(sup.creditLimit) || 200000;
      const outstanding = Number(sup.currentOutstanding) || 0;
      const available = Math.max(0, limit - outstanding);
      const utilizationPercent = limit > 0 ? Math.min(100, Math.round((outstanding / limit) * 100)) : 0;

      totalCreditLimit += limit;
      totalOutstanding += outstanding;

      const recentTransactions = (sup.khataTransactions || [])
        .slice(-5)
        .reverse();

      return {
        _id: sup._id,
        name: sup.name,
        contactPerson: sup.contactPerson,
        phone: sup.phone,
        email: sup.email,
        creditPeriodDays: sup.creditPeriodDays || 30,
        creditLimit: limit,
        currentOutstanding: outstanding,
        availableCredit: available,
        utilizationPercent,
        transactionCount: (sup.khataTransactions || []).length,
        recentTransactions,
      };
    });

    const totalAvailableCredit = Math.max(0, totalCreditLimit - totalOutstanding);
    const overallUtilization = totalCreditLimit > 0 ? Math.round((totalOutstanding / totalCreditLimit) * 100) : 0;

    return successResponse(res, {
      dealers: dealerSummaries,
      metrics: {
        totalCreditLimit,
        totalOutstanding,
        totalAvailableCredit,
        overallUtilization,
        activeDealerCount: suppliers.length,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Get Full Ledger for a Specific Supplier
const getSupplierKhataLedger = async (req, res, next) => {
  try {
    const { supplierId } = req.params;
    const supplier = await Supplier.findById(supplierId);
    if (!supplier) {
      return errorResponse(res, 'Supplier not found', null, 404);
    }

    const transactions = [...(supplier.khataTransactions || [])].sort((a, b) => new Date(b.date) - new Date(a.date));

    return successResponse(res, {
      supplier: {
        _id: supplier._id,
        name: supplier.name,
        contactPerson: supplier.contactPerson,
        phone: supplier.phone,
        creditLimit: supplier.creditLimit || 200000,
        creditPeriodDays: supplier.creditPeriodDays || 30,
        currentOutstanding: supplier.currentOutstanding || 0,
        availableCredit: Math.max(0, (supplier.creditLimit || 200000) - (supplier.currentOutstanding || 0)),
      },
      transactions,
    });
  } catch (err) {
    next(err);
  }
};

// Record a Payment, Bill, or Return Credit Transaction for a Supplier
const recordDealerTransaction = async (req, res, next) => {
  try {
    const { supplierId, type, amount, reference, description, paymentMode } = req.body;
    if (!supplierId || !type || !amount) {
      return errorResponse(res, 'Supplier ID, transaction type, and amount are required', null, 400);
    }

    const numAmount = Math.max(0, Number(amount));
    if (numAmount <= 0) {
      return errorResponse(res, 'Transaction amount must be greater than zero', null, 400);
    }

    const supplier = await Supplier.findById(supplierId);
    if (!supplier) {
      return errorResponse(res, 'Supplier not found', null, 404);
    }

    let prevOutstanding = Number(supplier.currentOutstanding) || 0;
    let newOutstanding = prevOutstanding;

    if (type === 'BILL') {
      newOutstanding += numAmount;
    } else {
      // PAYMENT, RETURN_CREDIT, DISCOUNT_REBATE reduce the outstanding debt
      newOutstanding = Math.max(0, newOutstanding - numAmount);
    }

    const tx = {
      date: new Date(),
      type,
      amount: numAmount,
      reference: reference || (type === 'PAYMENT' ? 'UPI Settlement' : type === 'RETURN_CREDIT' ? 'Empty Buckets Return' : 'Dealer Invoice'),
      description: description || `${type} recorded on ${new Date().toLocaleDateString()}`,
      balanceAfter: newOutstanding,
      paymentMode: paymentMode || 'UPI / GPay',
      recordedBy: req.user?._id,
    };

    supplier.currentOutstanding = newOutstanding;
    supplier.khataTransactions = supplier.khataTransactions || [];
    supplier.khataTransactions.push(tx);
    await supplier.save();

    await logAudit({
      action: 'RECORD_DEALER_TRANSACTION',
      entityType: 'Supplier',
      entityId: supplier._id,
      details: { type, amount: numAmount, reference: tx.reference, newOutstanding },
      user: req.user,
      req,
    });

    return successResponse(res, {
      supplier: {
        _id: supplier._id,
        name: supplier.name,
        currentOutstanding: supplier.currentOutstanding,
      },
      transaction: tx,
    }, 'Dealer Khata transaction recorded successfully', 201);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMaterials,
  getMaterialById,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  recordStockMovement,
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getDealerKhataSummary,
  getSupplierKhataLedger,
  recordDealerTransaction,
};

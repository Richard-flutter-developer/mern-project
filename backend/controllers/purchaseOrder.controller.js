const PurchaseOrder = require('../models/PurchaseOrder');
const Material = require('../models/Material');
const Supplier = require('../models/Supplier');
const StockMovement = require('../models/StockMovement');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// Helper to generate sequential PO number
const generatePONumber = async () => {
  const currentYear = new Date().getFullYear();
  const prefix = `PO-${currentYear}-`;
  const count = await PurchaseOrder.countDocuments({
    poNumber: new RegExp(`^${prefix}`),
  });
  return `${prefix}${String(count + 1).padStart(4, '0')}`;
};

// 1. List Purchase Orders
const getPurchaseOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const { status, supplierId } = req.query;

    const query = {};
    if (status) query.status = status;
    if (supplierId) query.supplierId = supplierId;

    const [purchaseOrders, total] = await Promise.all([
      PurchaseOrder.find(query)
        .populate('supplierId', 'name contactPerson phone email gstNumber address')
        .populate('issuedBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      PurchaseOrder.countDocuments(query),
    ]);

    return paginatedResponse(res, purchaseOrders, { total, page, limit });
  } catch (err) {
    next(err);
  }
};

// 2. Get Single PO by ID
const getPurchaseOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const po = await PurchaseOrder.findById(id)
      .populate('supplierId', 'name contactPerson phone email gstNumber address')
      .populate('issuedBy', 'name')
      .populate('items.materialId', 'name sku brand unit currentStock reorderLevel');

    if (!po) {
      return errorResponse(res, 'Purchase Order not found', null, 404);
    }

    return successResponse(res, po, 'Purchase Order details retrieved');
  } catch (err) {
    next(err);
  }
};

// 3. Create New Purchase Order
const createPurchaseOrder = async (req, res, next) => {
  try {
    const {
      supplierId,
      items,
      expectedDeliveryDate,
      deliveryLocation,
      notes,
    } = req.body;

    if (!supplierId) {
      return errorResponse(res, 'Supplier is required', null, 400);
    }
    if (!items || items.length === 0) {
      return errorResponse(res, 'At least one item is required in purchase order', null, 400);
    }

    const supplier = await Supplier.findById(supplierId);
    if (!supplier) {
      return errorResponse(res, 'Selected supplier does not exist', null, 404);
    }

    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const material = await Material.findById(item.materialId);
      if (!material) {
        return errorResponse(res, `Material ${item.materialId} not found`, null, 404);
      }
      const qty = Number(item.quantityOrdered) || 1;
      const rate = Number(item.unitPrice) > 0 ? Number(item.unitPrice) : (material.purchasePrice || 0);
      const lineTotal = Number((qty * rate).toFixed(2));
      subtotal += lineTotal;

      validatedItems.push({
        materialId: material._id,
        name: material.name,
        sku: material.sku,
        brand: material.brand,
        unit: material.unit,
        quantityOrdered: qty,
        quantityReceived: 0,
        unitPrice: rate,
        lineTotal,
      });
    }

    const taxAmount = 0; // Tax-free (No GST)
    const grandTotal = subtotal;
    const poNumber = await generatePONumber();

    const po = await PurchaseOrder.create({
      poNumber,
      supplierId: supplier._id,
      items: validatedItems,
      subtotal,
      taxAmount,
      grandTotal,
      status: 'Ordered',
      expectedDeliveryDate: expectedDeliveryDate ? new Date(expectedDeliveryDate) : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      deliveryLocation: deliveryLocation || 'Central Godown — Thillai Nagar, Trichy',
      notes,
      issuedBy: req.user?._id,
    });

    await logAudit({
      action: 'CREATE_PURCHASE_ORDER',
      entityType: 'PurchaseOrder',
      entityId: po._id,
      details: { poNumber, supplier: supplier.name, grandTotal },
      user: req.user,
      req,
    });

    const populatedPO = await PurchaseOrder.findById(po._id).populate('supplierId', 'name contactPerson phone email');
    return successResponse(res, populatedPO, 'Purchase Order successfully generated', 201);
  } catch (err) {
    next(err);
  }
};

// 4. Receive Goods from Purchase Order into Godown
const receivePurchaseOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const po = await PurchaseOrder.findById(id);

    if (!po) {
      return errorResponse(res, 'Purchase Order not found', null, 404);
    }
    if (po.status === 'Received') {
      return errorResponse(res, 'This purchase order has already been fully received', null, 400);
    }

    const { receivedItems = [] } = req.body;

    // Process each item delivery
    for (const item of po.items) {
      // Look for specific received quantity from payload, else default to full ordered quantity
      const payloadMatch = receivedItems.find((r) => String(r.materialId) === String(item.materialId));
      const qtyReceived = payloadMatch ? Number(payloadMatch.quantityReceived) : (item.quantityOrdered - item.quantityReceived);

      if (qtyReceived > 0) {
        item.quantityReceived += qtyReceived;

        // Auto-increment Material currentStock
        const material = await Material.findById(item.materialId);
        if (material) {
          const previousStock = material.currentStock;
          material.currentStock += qtyReceived;
          await material.save();

          // Create permanent StockMovement ledger entry
          await StockMovement.create({
            materialId: material._id,
            movementType: 'PURCHASE_RECEIPT',
            quantity: qtyReceived,
            previousStock,
            newStock: material.currentStock,
            unitCost: item.unitPrice,
            totalCost: Number((qtyReceived * item.unitPrice).toFixed(2)),
            supplierId: po.supplierId,
            referenceNumber: po.poNumber,
            notes: `Received from PO ${po.poNumber} at Central Godown`,
            performedBy: req.user?._id,
          });
        }
      }
    }

    po.status = 'Received';
    po.receivedAt = new Date();
    await po.save();

    // Auto-record bill in Supplier Khata Ledger
    if (po.supplierId && po.grandTotal > 0) {
      const supplierDoc = await Supplier.findById(po.supplierId);
      if (supplierDoc) {
        supplierDoc.currentOutstanding = (supplierDoc.currentOutstanding || 0) + po.grandTotal;
        supplierDoc.khataTransactions = supplierDoc.khataTransactions || [];
        supplierDoc.khataTransactions.push({
          date: new Date(),
          type: 'BILL',
          amount: po.grandTotal,
          reference: `PO ${po.poNumber}`,
          description: `Received ${po.items.length} materials into Central Godown (${po.poNumber})`,
          balanceAfter: supplierDoc.currentOutstanding,
          paymentMode: 'Credit Adjustment',
          recordedBy: req.user?._id,
        });
        await supplierDoc.save();
      }
    }

    await logAudit({
      action: 'RECEIVE_PURCHASE_ORDER',
      entityType: 'PurchaseOrder',
      entityId: po._id,
      details: { poNumber: po.poNumber, status: po.status },
      user: req.user,
      req,
    });

    const updatedPO = await PurchaseOrder.findById(po._id).populate('supplierId', 'name contactPerson phone');
    return successResponse(res, updatedPO, `All items from ${po.poNumber} successfully received into Godown stock`);
  } catch (err) {
    next(err);
  }
};

// 5. Auto-Generate PO Proposal from Low-Stock Materials
const autoGenerateFromLowStock = async (req, res, next) => {
  try {
    // Find all materials where currentStock <= reorderLevel
    const lowStockMaterials = await Material.find({
      $expr: { $lte: ['$currentStock', '$reorderLevel'] },
      isActive: true,
    }).sort({ currentStock: 1 });

    if (lowStockMaterials.length === 0) {
      return successResponse(res, { proposedItems: [], totalLowStockCount: 0 }, 'All material inventory stocks are currently healthy');
    }

    // Default supplier (e.g. Cauvery Paints or first active supplier)
    const suppliers = await Supplier.find({ isActive: true });
    const defaultSupplier = suppliers[0] || null;

    const proposedItems = lowStockMaterials.map((mat) => {
      // Reorder quantity = (reorderLevel * 2) - currentStock (standard safety buffer)
      const suggestedQty = Math.max(mat.reorderLevel * 2 - mat.currentStock, 10);
      const rate = mat.purchasePrice || 0;
      return {
        materialId: mat._id,
        name: mat.name,
        sku: mat.sku,
        brand: mat.brand,
        unit: mat.unit,
        currentStock: mat.currentStock,
        reorderLevel: mat.reorderLevel,
        quantityOrdered: suggestedQty,
        unitPrice: rate,
        lineTotal: Number((suggestedQty * rate).toFixed(2)),
      };
    });

    const subtotal = proposedItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const taxAmount = Number((subtotal * 0.18).toFixed(2));
    const grandTotal = Number((subtotal + taxAmount).toFixed(2));

    return successResponse(res, {
      defaultSupplier,
      proposedItems,
      subtotal,
      taxAmount,
      grandTotal,
      totalLowStockCount: lowStockMaterials.length,
    }, 'Auto-generated replenishment order based on current godown stock');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPurchaseOrders,
  getPurchaseOrderById,
  createPurchaseOrder,
  receivePurchaseOrder,
  autoGenerateFromLowStock,
};

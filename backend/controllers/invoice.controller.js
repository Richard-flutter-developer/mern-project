const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const BusinessSettings = require('../models/BusinessSettings');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// Helper to compute invoice totals (Tax-Free default)
const calculateInvoiceTotals = (lineItems = [], taxRate = 0) => {
  const items = lineItems.map((item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.unitPrice) || 0;
    const amount = Number((qty * price).toFixed(2));
    return { ...item, quantity: qty, unitPrice: price, amount };
  });

  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const taxRatePercent = Number(taxRate) || 0;
  const taxAmount = Number(((subtotal * taxRatePercent) / 100).toFixed(2));
  const totalAmount = Number((subtotal + taxAmount).toFixed(2));

  return { lineItems: items, subtotal, taxRatePercent, taxAmount, totalAmount };
};

// List invoices
const getInvoices = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const { status, customerId, projectId, search, overdueOnly } = req.query;

    const query = {};
    if (status) query.status = status;
    if (customerId) query.customerId = customerId;
    if (projectId) query.projectId = projectId;

    if (overdueOnly === 'true') {
      query.dueDate = { $lt: new Date() };
      query.status = { $in: ['Issued', 'Partially Paid'] };
    }

    if (search) {
      query.invoiceNumber = { $regex: search.trim(), $options: 'i' };
    }

    const [invoices, total] = await Promise.all([
      Invoice.find(query)
        .populate('customerId', 'name phone email siteAddress')
        .populate('projectId', 'projectNumber title')
        .sort({ issueDate: -1 })
        .skip(skip)
        .limit(limit),
      Invoice.countDocuments(query),
    ]);

    return paginatedResponse(res, invoices, { total, page, limit });
  } catch (err) {
    next(err);
  }
};

// Get single invoice with payments history & business details for printing
const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('customerId')
      .populate('projectId')
      .populate('quotationId')
      .populate('createdBy', 'name email');

    if (!invoice) {
      return errorResponse(res, 'Invoice not found', null, 404);
    }

    const [payments, settings] = await Promise.all([
      Payment.find({ invoiceId: invoice._id, verificationStatus: 'Verified' }).sort({ date: -1 }),
      BusinessSettings.findOne(),
    ]);

    return successResponse(res, { invoice, payments, settings });
  } catch (err) {
    next(err);
  }
};

// Create Invoice
const createInvoice = async (req, res, next) => {
  try {
    const count = await Invoice.countDocuments();
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const computed = calculateInvoiceTotals(req.body.lineItems, req.body.taxRatePercent);

    const dueDate = req.body.dueDate
      ? new Date(req.body.dueDate)
      : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14 days default

    const invoice = await Invoice.create({
      invoiceNumber,
      customerId: req.body.customerId,
      projectId: req.body.projectId,
      quotationId: req.body.quotationId,
      issueDate: req.body.issueDate || new Date(),
      dueDate,
      ...computed,
      amountPaid: 0,
      balanceDue: computed.totalAmount,
      status: req.body.status || 'Issued',
      notes: req.body.notes,
      terms: req.body.terms,
      createdBy: req.user._id,
    });

    await logAudit({
      action: 'CREATE_INVOICE',
      entityType: 'Invoice',
      entityId: invoice._id,
      details: { invoiceNumber: invoice.invoiceNumber, totalAmount: invoice.totalAmount },
      user: req.user,
      req,
    });

    return successResponse(res, invoice, 'Invoice generated successfully', 201);
  } catch (err) {
    next(err);
  }
};

// Update Invoice
const updateInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return errorResponse(res, 'Invoice not found', null, 404);
    }

    if (req.body.lineItems) {
      const computed = calculateInvoiceTotals(req.body.lineItems, req.body.taxRatePercent || invoice.taxRatePercent);
      Object.assign(invoice, computed);
      invoice.balanceDue = Math.max(0, computed.totalAmount - (invoice.amountPaid || 0));
    }

    if (req.body.dueDate) invoice.dueDate = req.body.dueDate;
    if (req.body.status) invoice.status = req.body.status;
    if (req.body.notes) invoice.notes = req.body.notes;
    if (req.body.terms) invoice.terms = req.body.terms;

    await invoice.save();

    await logAudit({
      action: 'UPDATE_INVOICE',
      entityType: 'Invoice',
      entityId: invoice._id,
      details: req.body,
      user: req.user,
      req,
    });

    return successResponse(res, invoice, 'Invoice updated successfully');
  } catch (err) {
    next(err);
  }
};

// Delete Invoice
const deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) {
      return errorResponse(res, 'Invoice not found', null, 404);
    }

    // Check if verified payments exist
    const linkedPayments = await Payment.countDocuments({
      invoiceId: invoice._id,
      verificationStatus: 'Verified',
    });
    if (linkedPayments > 0) {
      return errorResponse(
        res,
        `Cannot delete invoice with ${linkedPayments} verified payment(s). Please reverse payments first.`,
        null,
        400
      );
    }

    await Invoice.findByIdAndDelete(req.params.id);

    await logAudit({
      action: 'DELETE_INVOICE',
      entityType: 'Invoice',
      entityId: invoice._id,
      details: { invoiceNumber: invoice.invoiceNumber },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Invoice deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice,
};

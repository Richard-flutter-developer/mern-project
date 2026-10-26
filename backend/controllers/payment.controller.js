const Payment = require('../models/Payment');
const Invoice = require('../models/Invoice');
const Project = require('../models/Project');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// Helper to update invoice balance from verified payments
const refreshInvoiceBalance = async (invoiceId) => {
  if (!invoiceId) return;

  const invoice = await Invoice.findById(invoiceId);
  if (!invoice) return;

  const verifiedPayments = await Payment.find({
    invoiceId: invoice._id,
    verificationStatus: 'Verified',
  });

  const totalPaid = verifiedPayments.reduce((sum, p) => sum + p.amount, 0);
  invoice.amountPaid = totalPaid;
  invoice.balanceDue = Math.max(0, Number((invoice.totalAmount - totalPaid).toFixed(2)));

  if (invoice.balanceDue <= 0 && invoice.totalAmount > 0) {
    invoice.status = 'Paid';
  } else if (totalPaid > 0) {
    invoice.status = 'Partially Paid';
  } else if (invoice.status === 'Paid' || invoice.status === 'Partially Paid') {
    invoice.status = 'Issued';
  }

  await invoice.save();
};

// List payments
const getPayments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const skip = (page - 1) * limit;
    const { paymentType, customerId, invoiceId, projectId, verificationStatus, startDate, endDate } = req.query;

    const query = {};
    if (paymentType) query.paymentType = paymentType;
    if (customerId) query.customerId = customerId;
    if (invoiceId) query.invoiceId = invoiceId;
    if (projectId) query.projectId = projectId;
    if (verificationStatus) query.verificationStatus = verificationStatus;

    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
      };
    }

    const [payments, total] = await Promise.all([
      Payment.find(query)
        .populate('customerId', 'name phone')
        .populate('invoiceId', 'invoiceNumber totalAmount balanceDue')
        .populate('projectId', 'projectNumber title')
        .populate('recordedBy', 'name role')
        .populate('verifiedBy', 'name role')
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit),
      Payment.countDocuments(query),
    ]);

    return paginatedResponse(res, payments, { total, page, limit });
  } catch (err) {
    next(err);
  }
};

// Record a Payment
const recordPayment = async (req, res, next) => {
  try {
    const {
      paymentType,
      customerId,
      invoiceId,
      projectId,
      expenseId,
      supplierId,
      workerId,
      amount,
      date,
      paymentMethod,
      transactionReference,
      notes,
    } = req.body;

    const paymentAmount = Number(amount);
    if (!paymentAmount || paymentAmount <= 0) {
      return errorResponse(res, 'Payment amount must be greater than zero.', null, 400);
    }

    // Duplicate check on transaction reference if provided
    if (transactionReference && transactionReference.trim() !== '') {
      const existing = await Payment.findOne({
        transactionReference: transactionReference.trim(),
        verificationStatus: { $ne: 'Reversed' },
      });
      if (existing) {
        return errorResponse(
          res,
          `Payment with transaction reference "${transactionReference}" has already been recorded (Payment #${existing.paymentNumber}).`,
          null,
          400
        );
      }
    }

    const count = await Payment.countDocuments();
    const paymentNumber = `PAY-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const payment = await Payment.create({
      paymentNumber,
      paymentType: paymentType || 'Customer Inflow',
      customerId,
      invoiceId,
      projectId,
      expenseId,
      supplierId,
      workerId,
      amount: paymentAmount,
      date: date || new Date(),
      paymentMethod: paymentMethod || 'UPI / GPay',
      transactionReference: transactionReference ? transactionReference.trim() : null,
      verificationStatus: req.user.role === 'owner' || req.user.role === 'accountant' ? 'Verified' : 'Pending Verification',
      recordedBy: req.user._id,
      verifiedBy: req.user.role === 'owner' || req.user.role === 'accountant' ? req.user._id : null,
      notes,
    });

    // If verified customer payment linked to invoice, refresh invoice balance
    if (payment.verificationStatus === 'Verified' && payment.invoiceId) {
      await refreshInvoiceBalance(payment.invoiceId);
    }

    await logAudit({
      action: 'RECORD_PAYMENT',
      entityType: 'Payment',
      entityId: payment._id,
      details: { paymentNumber: payment.paymentNumber, amount: payment.amount, type: payment.paymentType },
      user: req.user,
      req,
    });

    return successResponse(res, payment, 'Payment recorded successfully', 201);
  } catch (err) {
    next(err);
  }
};

// Verify, Reject, or Reverse Payment
const updatePaymentStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    if (!['Verified', 'Rejected', 'Reversed'].includes(status)) {
      return errorResponse(res, 'Status must be Verified, Rejected, or Reversed', null, 400);
    }

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return errorResponse(res, 'Payment not found', null, 404);
    }

    payment.verificationStatus = status;
    payment.verifiedBy = req.user._id;
    if (notes) payment.notes = `${payment.notes || ''} [${status}: ${notes}]`;
    await payment.save();

    // Recalculate invoice balance
    if (payment.invoiceId) {
      await refreshInvoiceBalance(payment.invoiceId);
    }

    await logAudit({
      action: `PAYMENT_${status.toUpperCase()}`,
      entityType: 'Payment',
      entityId: payment._id,
      details: { status, paymentNumber: payment.paymentNumber },
      user: req.user,
      req,
    });

    return successResponse(res, payment, `Payment marked as ${status}`);
  } catch (err) {
    next(err);
  }
};

// Update Payment Details
const updatePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return errorResponse(res, 'Payment not found', null, 404);
    }

    Object.assign(payment, req.body);
    await payment.save();

    if (payment.invoiceId) {
      await refreshInvoiceBalance(payment.invoiceId);
    }

    await logAudit({
      action: 'UPDATE_PAYMENT',
      entityType: 'Payment',
      entityId: payment._id,
      details: req.body,
      user: req.user,
      req,
    });

    return successResponse(res, payment, 'Payment updated successfully');
  } catch (err) {
    next(err);
  }
};

// Delete Payment
const deletePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return errorResponse(res, 'Payment not found', null, 404);
    }

    const invoiceId = payment.invoiceId;
    await Payment.findByIdAndDelete(req.params.id);

    if (invoiceId) {
      await refreshInvoiceBalance(invoiceId);
    }

    await logAudit({
      action: 'DELETE_PAYMENT',
      entityType: 'Payment',
      entityId: payment._id,
      details: { paymentNumber: payment.paymentNumber, amount: payment.amount },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Payment deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPayments,
  recordPayment,
  updatePaymentStatus,
  updatePayment,
  deletePayment,
};

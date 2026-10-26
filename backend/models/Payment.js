const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  paymentNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  paymentType: {
    type: String,
    enum: ['Customer Inflow', 'Supplier Outflow', 'Worker Wage', 'General Expense'],
    default: 'Customer Inflow',
    required: true,
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
  },
  invoiceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice',
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
  },
  expenseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Expense',
  },
  supplierId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
  },
  workerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Worker',
  },
  amount: {
    type: Number,
    required: [true, 'Payment amount is required'],
    min: [0.01, 'Payment amount must be greater than zero'],
  },
  date: {
    type: Date,
    required: true,
    default: Date.now,
  },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'UPI / GPay', 'Bank Transfer (NEFT/IMPS)', 'Cheque'],
    default: 'UPI / GPay',
  },
  transactionReference: {
    type: String, // e.g. UTR / UPI Ref ID or Cheque No
    trim: true,
  },
  verificationStatus: {
    type: String,
    enum: ['Pending Verification', 'Verified', 'Rejected', 'Reversed'],
    default: 'Verified',
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  notes: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

paymentSchema.index({ invoiceId: 1 });
paymentSchema.index({ projectId: 1 });
paymentSchema.index({ customerId: 1 });
paymentSchema.index({ date: -1 });
paymentSchema.index({ verificationStatus: 1 });

module.exports = mongoose.model('Payment', paymentSchema);

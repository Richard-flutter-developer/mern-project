const mongoose = require('mongoose');

const dealerKhataTransactionSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  type: {
    type: String,
    enum: ['BILL', 'PAYMENT', 'RETURN_CREDIT', 'DISCOUNT_REBATE'],
    required: true,
  },
  amount: { type: Number, required: true, min: 0 },
  reference: { type: String, trim: true },
  description: { type: String, trim: true },
  balanceAfter: { type: Number, default: 0 },
  paymentMode: {
    type: String,
    enum: ['UPI / GPay', 'Bank Transfer / NEFT', 'Cheque', 'Cash', 'Credit Adjustment', 'Empty Bucket Credit'],
    default: 'UPI / GPay',
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
});

const supplierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Supplier name is required'],
    trim: true,
  },
  contactPerson: {
    type: String,
    trim: true,
  },
  phone: {
    type: String,
    required: [true, 'Supplier contact phone is required'],
    trim: true,
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
  gstNumber: {
    type: String,
    trim: true,
  },
  creditPeriodDays: {
    type: Number,
    default: 30,
  },
  creditLimit: {
    type: Number,
    default: 200000,
    min: 0,
  },
  currentOutstanding: {
    type: Number,
    default: 0,
  },
  khataTransactions: [dealerKhataTransactionSchema],
  notes: {
    type: String,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Supplier', supplierSchema);

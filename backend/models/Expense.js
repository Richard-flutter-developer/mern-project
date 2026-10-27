const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  expenseNumber: {
    type: String,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  date: {
    type: Date,
    required: [true, 'Expense date is required'],
    default: Date.now,
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
  },
  category: {
    type: String,
    enum: [
      'Materials',
      'Labor Wages',
      'Equipment & Scaffolding Rental',
      'Transport & Fuel',
      'Food & Refreshments',
      'Site Utilities',
      'Marketing & Sales',
      'Office & Admin',
      'Miscellaneous',
    ],
    required: true,
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Expense amount must be greater than zero'],
  },
  payee: {
    type: String,
    required: [true, 'Payee or supplier is required'],
    trim: true,
  },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'UPI / GPay', 'Bank Transfer (NEFT/IMPS)', 'Cheque', 'Credit / Supplier Account'],
    default: 'UPI / GPay',
  },
  referenceNumber: {
    type: String,
    trim: true,
  },
  receiptUrl: {
    type: String,
  },
  stockMovementId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StockMovement',
  },
  materialId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Material',
  },
  quantity: {
    type: Number,
  },
  unit: {
    type: String,
  },
  unitPrice: {
    type: Number,
  },
  notes: {
    type: String,
    trim: true,
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  approvalStatus: {
    type: String,
    enum: ['Pending Approval', 'Approved', 'Rejected'],
    default: 'Approved',
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

expenseSchema.index({ projectId: 1, date: -1 });
expenseSchema.index({ category: 1 });
expenseSchema.index({ approvalStatus: 1 });

expenseSchema.pre('save', async function (next) {
  if (!this.expenseNumber) {
    const count = await mongoose.model('Expense').countDocuments();
    this.expenseNumber = `EXP-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Expense', expenseSchema);

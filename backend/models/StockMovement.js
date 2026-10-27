const mongoose = require('mongoose');

const stockMovementSchema = new mongoose.Schema({
  materialId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Material',
    required: true,
  },
  movementType: {
    type: String,
    enum: [
      'Purchase',
      'Issue to Project',
      'Return from Project',
      'Wastage',
      'Damaged',
      'Audit Adjustment',
    ],
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 0.01,
  },
  unitPrice: {
    type: Number,
    default: 0,
    min: 0,
  },
  totalCost: {
    type: Number,
    default: 0,
    min: 0,
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
  },
  supplierId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
  },
  notes: {
    type: String,
    trim: true,
  },
  billNumber: {
    type: String,
    trim: true,
  },
  paymentMethod: {
    type: String,
    enum: ['UPI / GPay', 'Cash', 'Bank Transfer (NEFT/IMPS)', 'Cheque', 'Credit / Supplier Account'],
    default: 'UPI / GPay',
  },
  expenseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Expense',
  },
  customItemName: {
    type: String,
    trim: true,
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  movementDate: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

stockMovementSchema.index({ materialId: 1, movementDate: -1 });
stockMovementSchema.index({ projectId: 1 });
stockMovementSchema.index({ movementType: 1 });

module.exports = mongoose.model('StockMovement', stockMovementSchema);

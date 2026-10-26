const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Material name is required'],
    trim: true,
  },
  sku: {
    type: String,
    required: [true, 'SKU is required'],
    unique: true,
    trim: true,
    uppercase: true,
  },
  category: {
    type: String,
    enum: [
      'Paint',
      'Primer',
      'Wall Putty',
      'Enamel & Luster',
      'Distemper',
      'Wood Polish & Varnish',
      'Brushes & Rollers',
      'Sandpaper & Abrasives',
      'Protective Equipment',
      'Consumables & Solvents',
      'Scaffolding & Tools',
    ],
    default: 'Paint',
  },
  brand: {
    type: String,
    enum: [
      'Asian Paints',
      'Berger Paints',
      'Dulux',
      'Nerolac',
      'Birla Opus',
      'Dr. Fixit',
      'MRF Vapocure',
      '3M',
      'Local / Regional Supplier',
      'Other',
    ],
    default: 'Asian Paints',
  },
  unit: {
    type: String,
    enum: ['Liters', 'Kilograms', 'Pieces', 'Rolls', 'Packets', 'Sheets', 'Sets'],
    default: 'Liters',
  },
  currentStock: {
    type: Number,
    required: true,
    default: 0,
    min: [0, 'Current stock cannot be negative'],
  },
  reorderLevel: {
    type: Number,
    required: true,
    default: 10,
    min: 0,
  },
  purchasePrice: {
    type: Number,
    required: true,
    min: 0,
  },
  defaultSupplierId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
  },
  storageLocation: {
    type: String,
    default: 'Trichy Central Godown',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

materialSchema.index({ category: 1 });
materialSchema.index({ brand: 1 });
materialSchema.index({ currentStock: 1 });

module.exports = mongoose.model('Material', materialSchema);

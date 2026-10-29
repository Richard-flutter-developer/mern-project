const mongoose = require('mongoose');

const loyaltyTokenSchema = new mongoose.Schema({
  tokenCode: {
    type: String,
    required: [true, 'Token / Barcode is required'],
    unique: true,
    trim: true,
    uppercase: true,
  },
  brand: {
    type: String,
    enum: ['Asian Paints (Masterstrokes)', 'Berger Paints (Suvidha)', 'Dulux (Paint Expert)', 'Nerolac (Pragati)', 'Birla Opus (Club)', 'Other'],
    default: 'Asian Paints (Masterstrokes)',
  },
  productName: {
    type: String,
    required: true,
    trim: true,
    default: 'Royale Luxury Emulsion 20L',
  },
  packSize: {
    type: String,
    default: '20 Liters',
  },
  pointValueINR: {
    type: Number,
    required: true,
    default: 150,
    min: 0,
  },
  status: {
    type: String,
    enum: ['Unscanned', 'Scanned / Logged', 'Submitted to Scheme', 'Redeemed & Credited'],
    default: 'Scanned / Logged',
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
  },
  scannedBy: {
    type: String,
    default: 'Site Supervisor',
  },
  bankTxnRef: {
    type: String,
    trim: true,
  },
  notes: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

loyaltyTokenSchema.index({ brand: 1 });
loyaltyTokenSchema.index({ status: 1 });

module.exports = mongoose.model('LoyaltyToken', loyaltyTokenSchema);


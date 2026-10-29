const mongoose = require('mongoose');

const quotationLineItemSchema = new mongoose.Schema({
  description: { type: String, required: true },
  category: {
    type: String,
    enum: [
      'Surface Preparation',
      'Interior Painting',
      'Exterior Painting',
      'Wall Putty & Primer',
      'Texture Design Finish',
      'Wood Polishing & Varnish',
      'Waterproofing & Crack Filling',
      'Metal & Enamel Painting',
      'Scaffolding & Equipment Rental',
      'Labor Charges',
      'Other',
    ],
    default: 'Interior Painting',
  },
  brand: {
    type: String,
    enum: ['Asian Paints', 'Berger Paints', 'Dulux', 'Nerolac', 'Birla Opus', 'Dr. Fixit', 'MRF Vapocure', 'Other', 'N/A'],
    default: 'Asian Paints',
  },
  product: { type: String, trim: true },
  quantity: { type: Number, required: true, min: 0 },
  unit: { type: String, default: 'sq ft' },
  materialRate: { type: Number, default: 0, min: 0 },
  laborRate: { type: Number, default: 0, min: 0 },
  unitPrice: { type: Number, required: true, min: 0 }, // Combined or total unit price
  amount: { type: Number, required: true, min: 0 },
});

const pricingTierSchema = new mongoose.Schema({
  tierKey: {
    type: String,
    enum: ['economy', 'standard', 'luxury'],
    required: true,
  },
  name: { type: String, required: true }, // e.g. "Economy Refresh", "Standard Premium", "Royale Luxury Signature"
  paintBrand: { type: String, default: 'Asian Paints' },
  finishSystem: { type: String }, // e.g. "Tractor Acrylic Emulsion", "Apcolite Premium Satin", "Royale Aspira + Feature Wall"
  warrantyYears: { type: Number, default: 1 },
  materialRatePerSqFt: { type: Number, default: 0 },
  laborRatePerSqFt: { type: Number, default: 0 },
  totalRatePerSqFt: { type: Number, default: 0 },
  estimatedGrandTotal: { type: Number, required: true },
  features: [{ type: String }],
  isSelected: { type: Boolean, default: false },
});

const quotationSchema = new mongoose.Schema({
  quotationNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true,
  },
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
  },
  siteAddress: {
    street: String,
    area: String,
    city: { type: String, default: 'Trichy' },
    state: { type: String, default: 'Tamil Nadu' },
    pincode: String,
  },
  propertyType: {
    type: String,
    default: 'Residential Independent House',
  },
  lineItems: [quotationLineItemSchema],
  pricingTiers: [pricingTierSchema],
  selectedTier: {
    type: String,
    enum: ['economy', 'standard', 'luxury'],
    default: 'standard',
  },
  whatsappShareHistory: [{
    sentAt: { type: Date, default: Date.now },
    recipientPhone: { type: String },
    shareType: { type: String, default: 'estimate_presentation' },
  }],
  surfacePrepCost: { type: Number, default: 0 },
  laborCost: { type: Number, default: 0 },
  scaffoldingCost: { type: Number, default: 0 },
  otherCost: { type: Number, default: 0 },
  subtotal: { type: Number, required: true, min: 0 },
  discountPercent: { type: Number, default: 0, min: 0, max: 100 },
  discountAmount: { type: Number, default: 0, min: 0 },
  taxRatePercent: { type: Number, default: 0, min: 0 }, // Tax-free (No GST)
  taxAmount: { type: Number, default: 0, min: 0 },
  grandTotal: { type: Number, required: true, min: 0 },
  validityDays: { type: Number, default: 30 },
  termsAndConditions: {
    type: String,
    default: '1. 40% advance on work order, 40% at primer/putty stage, 20% on completion.\n2. Water and electricity to be provided at site.\n3. Colors and shades to be approved before application.',
  },
  status: {
    type: String,
    enum: ['Draft', 'Pending Approval', 'Sent', 'Accepted', 'Rejected', 'Expired'],
    default: 'Draft',
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  convertedToProjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

quotationSchema.index({ customerId: 1 });
quotationSchema.index({ status: 1 });

module.exports = mongoose.model('Quotation', quotationSchema);

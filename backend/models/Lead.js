const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
  },
  siteAddress: {
    street: { type: String, trim: true },
    area: { type: String, trim: true },
    city: { type: String, default: 'Trichy' },
    state: { type: String, default: 'Tamil Nadu' },
    pincode: { type: String, trim: true },
  },
  propertyType: {
    type: String,
    enum: ['Residential Independent House', 'Apartment / Flat', 'Commercial Office / Showroom', 'Villa', 'Industrial / Warehouse', 'Renovation / Repainting'],
    default: 'Residential Independent House',
  },
  paintingRequirements: [{
    type: String,
    enum: ['Interior Painting', 'Exterior Painting', 'Waterproofing', 'Wood Polish & Varnishing', 'Wall Putty & Primer', 'Texture Design Painting', 'Enamel Metal Painting', 'Floor Coating', 'Deep Cleaning'],
  }],
  estimatedAreaSqFt: {
    type: Number,
    min: 0,
  },
  estimatedBudget: {
    type: Number,
    min: 0,
  },
  leadSource: {
    type: String,
    enum: ['Walk-in', 'Referral', 'Google / Website', 'Social Media (Instagram/FB)', 'Pamphlet / Banner', 'Architect / Builder Referral', 'Existing Customer'],
    default: 'Referral',
  },
  assignedSalesperson: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Qualified', 'Site Visit Scheduled', 'Quotation Sent', 'Negotiation', 'Won', 'Lost'],
    default: 'New',
  },
  nextFollowUpDate: {
    type: Date,
  },
  lostReason: {
    type: String,
    trim: true,
  },
  notes: {
    type: String,
    trim: true,
  },
  convertedCustomerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
  },
  convertedProjectId: {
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

leadSchema.index({ status: 1 });
leadSchema.index({ nextFollowUpDate: 1 });
leadSchema.index({ phone: 1 });
leadSchema.index({ customerName: 'text', 'siteAddress.area': 'text' });

module.exports = mongoose.model('Lead', leadSchema);

const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, 'Customer phone number is required'],
    trim: true,
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
  },
  siteAddress: {
    street: { type: String, trim: true },
    area: { type: String, trim: true }, // e.g. Thillai Nagar, KK Nagar, Cantonment, Srirangam
    city: { type: String, default: 'Trichy' },
    state: { type: String, default: 'Tamil Nadu' },
    pincode: { type: String, trim: true },
  },
  alternatePhone: {
    type: String,
    trim: true,
  },
  notes: {
    type: String,
    trim: true,
  },
  totalProjects: {
    type: Number,
    default: 0,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

customerSchema.index({ phone: 1 });
customerSchema.index({ name: 'text', 'siteAddress.area': 'text' });

module.exports = mongoose.model('Customer', customerSchema);

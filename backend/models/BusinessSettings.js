const mongoose = require('mongoose');

const businessSettingsSchema = new mongoose.Schema({
  businessName: {
    type: String,
    required: true,
    default: 'Trichy Royal Painting Contractors',
  },
  tagline: {
    type: String,
    default: 'Premium Residential, Commercial & Industrial Painting Services in Trichy',
  },
  phone: {
    type: String,
    default: '+91 98424 56789',
  },
  email: {
    type: String,
    default: 'contact@trichypainting.in',
  },
  address: {
    street: { type: String, default: '14, Salai Road' },
    area: { type: String, default: 'Thillai Nagar' },
    city: { type: String, default: 'Tiruchirappalli (Trichy)' },
    state: { type: String, default: 'Tamil Nadu' },
    pincode: { type: String, default: '620018' },
  },
  gstNumber: {
    type: String,
    default: '33AABCT1234F1Z5',
  },
  defaultTaxRate: {
    type: Number,
    default: 18,
  },
  currencySymbol: {
    type: String,
    default: '₹',
  },
  bankDetails: {
    bankName: { type: String, default: 'State Bank of India' },
    accountHolder: { type: String, default: 'Trichy Royal Painting Contractors' },
    accountNumber: { type: String, default: '38920194821' },
    ifscCode: { type: String, default: 'SBIN0001234' },
    upiId: { type: String, default: 'trichypainting@sbi' },
  },
  terms: {
    quotation: {
      type: String,
      default: '1. Quotation valid for 30 days from date of issue.\n2. Payment terms: 40% advance with work order, 40% on primer/putty stage, 20% on completion.\n3. Colors and shade cards must be signed off by the customer before paint procurement.',
    },
    invoice: {
      type: String,
      default: 'Payment due upon invoice receipt. Thank you for partnering with Trichy Royal Painting Contractors!',
    },
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('BusinessSettings', businessSettingsSchema);

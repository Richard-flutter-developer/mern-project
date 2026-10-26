const mongoose = require('mongoose');

const leadActivitySchema = new mongoose.Schema({
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
    required: true,
  },
  activityType: {
    type: String,
    enum: ['Phone Call', 'WhatsApp Message', 'Site Visit', 'Meeting', 'Quotation Discussion', 'Follow-up Call', 'Status Change', 'General Note'],
    required: true,
  },
  notes: {
    type: String,
    required: true,
    trim: true,
  },
  outcome: {
    type: String,
    trim: true,
  },
  scheduledNextDate: {
    type: Date,
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

leadActivitySchema.index({ leadId: 1, createdAt: -1 });

module.exports = mongoose.model('LeadActivity', leadActivitySchema);

const mongoose = require('mongoose');

const dailyWorkReportSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Project is required'],
  },
  workDate: {
    type: Date,
    required: [true, 'Work date is required'],
  },
  supervisorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Supervisor is required'],
  },
  assignedWorkers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Worker',
  }],
  plannedActivities: {
    type: String,
    required: true,
  },
  workCompletedSummary: {
    type: String,
    required: true,
  },
  workRemainingSummary: {
    type: String,
  },
  measurements: [{
    item: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, default: 'sq ft' },
  }],
  materialsConsumed: [{
    materialId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Material',
    },
    materialName: String,
    quantity: { type: Number, required: true, min: 0 },
    unit: String,
  }],
  hoursWorked: {
    type: Number,
    default: 8,
    min: 0,
    max: 24,
  },
  siteConditions: {
    type: String, // e.g. Clear sunny weather, proper ventilation for paint drying
  },
  safetyConcerns: {
    type: String, // e.g. Scaffolding safety harness used, masks worn
  },
  delaysEncountered: {
    type: String,
  },
  issuesRequiringOwnerApproval: {
    type: String,
  },
  status: {
    type: String,
    enum: ['Submitted', 'Approved', 'Rejected'],
    default: 'Submitted',
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  approvalNotes: {
    type: String,
  },
  photoUrls: [{
    type: String,
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

dailyWorkReportSchema.index({ projectId: 1, workDate: -1 });
dailyWorkReportSchema.index({ supervisorId: 1 });
dailyWorkReportSchema.index({ status: 1 });

module.exports = mongoose.model('DailyWorkReport', dailyWorkReportSchema);

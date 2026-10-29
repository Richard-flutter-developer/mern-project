const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema({
  title: { type: String, required: true },
  targetDate: { type: Date },
  isCompleted: { type: Boolean, default: false },
  completedAt: { type: Date },
  weightPercentage: { type: Number, default: 0 },
});

const completionChecklistSchema = new mongoose.Schema({
  task: { type: String, required: true },
  isCompleted: { type: Boolean, default: false },
  completedAt: { type: Date },
  notes: { type: String },
});

const moistureReadingSchema = new mongoose.Schema({
  location: { type: String, required: true }, // e.g. "Living Room - East Wall", "Balcony Ceiling", "Terrace Parapet"
  surfaceType: {
    type: String,
    enum: ['Interior Plaster', 'Exterior Plaster', 'Terrace Slab', 'Bathroom Adjacent Wall', 'Ceiling', 'Basement Wall'],
    default: 'Interior Plaster',
  },
  moisturePercentage: { type: Number, required: true, min: 0, max: 100 },
  riskLevel: {
    type: String,
    enum: ['Safe', 'Caution', 'Critical'],
    default: 'Safe',
  },
  recommendedTreatment: { type: String },
  photoUrl: { type: String },
  inspectedAt: { type: Date, default: Date.now },
  inspectedBy: { type: String, default: 'Supervisor' },
  notes: { type: String },
});

const projectSchema = new mongoose.Schema({
  projectNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  title: {
    type: String,
    required: [true, 'Project title is required'],
    trim: true,
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true,
  },
  quotationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quotation',
  },
  siteAddress: {
    street: String,
    area: { type: String, required: true },
    city: { type: String, default: 'Trichy' },
    state: { type: String, default: 'Tamil Nadu' },
    pincode: String,
  },
  propertyType: {
    type: String,
    default: 'Residential Independent House',
  },
  scopeOfWork: [{
    type: String,
  }],
  startDate: {
    type: Date,
    required: [true, 'Project start date is required'],
  },
  expectedCompletionDate: {
    type: Date,
    required: [true, 'Expected completion date is required'],
  },
  actualCompletionDate: {
    type: Date,
  },
  agreedAmount: {
    type: Number,
    required: true,
    min: 0,
  },
  budgetAmount: {
    type: Number,
    required: true,
    min: 0,
  },
  supervisorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  assignedWorkers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Worker',
  }],
  status: {
    type: String,
    enum: ['Draft', 'Planned', 'Scheduled', 'In Progress', 'On Hold', 'Delayed', 'Completed', 'Cancelled'],
    default: 'Planned',
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium',
  },
  progressPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  milestones: [milestoneSchema],
  completionChecklist: [completionChecklistSchema],
  moistureReadings: [moistureReadingSchema],
  totalAreaSqFt: {
    type: Number,
    default: 0,
    min: 0,
  },
  warranty: {
    isIssued: { type: Boolean, default: false },
    certificateNumber: { type: String, trim: true },
    issuedDate: { type: Date },
    validUntil: { type: Date },
    warrantyYears: { type: Number, default: 3 },
    warrantyType: { type: String, default: 'Royale Luxury Interior & Weatherproof Exterior Warranty' },
    coveredSurfaces: [{ type: String }],
    terms: { type: String },
    issuedBy: { type: String, default: 'Trichy Royal Painting Contractors HQ' },
  },
  delayReason: {
    type: String,
    trim: true,
  },
  correctiveAction: {
    type: String,
    trim: true,
  },
  notes: {
    type: String,
    trim: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  clientPortalToken: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
  },
  shadeSelection: [{
    room: { type: String, default: 'Living Room' },
    surface: { type: String, default: 'Main Wall' },
    brand: { type: String, default: 'Asian Paints' },
    shadeCode: { type: String },
    shadeName: { type: String },
    hexColor: { type: String, default: '#E2E8F0' },
    finish: { type: String, default: 'Royale Luxury Matte' },
    notes: { type: String },
  }],
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Auto-generate client portal token if not present
projectSchema.pre('save', function (next) {
  if (!this.clientPortalToken) {
    const crypto = require('crypto');
    this.clientPortalToken = crypto.randomBytes(8).toString('hex');
  }
  next();
});

// Virtual aliases for backward/cross-layer compatibility
projectSchema.virtual('completionPercent').get(function () {
  return this.progressPercentage !== undefined ? this.progressPercentage : 0;
});

projectSchema.virtual('contractValue').get(function () {
  return this.agreedAmount !== undefined ? this.agreedAmount : 0;
});

projectSchema.virtual('expectedEndDate').get(function () {
  return this.expectedCompletionDate;
});

projectSchema.index({ customerId: 1 });
projectSchema.index({ supervisorId: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ expectedCompletionDate: 1 });

module.exports = mongoose.model('Project', projectSchema);


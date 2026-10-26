const mongoose = require('mongoose');

const workerSchema = new mongoose.Schema({
  workerId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  name: {
    type: String,
    required: [true, 'Worker name is required'],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
  },
  trade: {
    type: String,
    enum: [
      'Master Painter',
      'Senior Painter',
      'Junior Painter',
      'Wall Putty Specialist',
      'Wood Polisher',
      'Waterproofing Technician',
      'Scaffolding Expert',
      'Helper',
      'Supervisor',
      'Other',
    ],
    default: 'Painter',
  },
  employmentStatus: {
    type: String,
    enum: ['Full-Time', 'Contract', 'Daily Wage'],
    default: 'Daily Wage',
  },
  dailyWage: {
    type: Number,
    required: [true, 'Daily wage is required'],
    min: 0,
  },
  emergencyContact: {
    name: String,
    relation: String,
    phone: String,
  },
  assignedSupervisor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  joiningDate: {
    type: Date,
    default: Date.now,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  notes: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

workerSchema.index({ trade: 1 });
workerSchema.index({ isActive: 1 });

module.exports = mongoose.model('Worker', workerSchema);

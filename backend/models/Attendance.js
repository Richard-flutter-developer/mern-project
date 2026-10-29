const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: [true, 'Attendance date is required'],
  },
  workerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Worker',
    required: [true, 'Worker is required'],
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
  },
  status: {
    type: String,
    enum: ['Present', 'Absent', 'Half Day', 'Leave', 'Holiday'],
    default: 'Present',
    required: true,
  },
  checkInTime: {
    type: String, // e.g. "08:30 AM"
  },
  checkOutTime: {
    type: String, // e.g. "05:30 PM"
  },
  hoursWorked: {
    type: Number,
    default: 8,
    min: 0,
    max: 24,
  },
  dailyWage: {
    type: Number,
    min: 0,
  },
  wageType: {
    type: String,
    enum: ['Daily Wage', 'Piece-Rate (Sq Ft)'],
    default: 'Daily Wage',
  },
  workDoneSqFt: {
    type: Number,
    default: 0,
    min: 0,
  },
  pieceRatePerSqFt: {
    type: Number,
    default: 0,
    min: 0,
  },
  calculatedWage: {
    type: Number,
    default: 0,
    min: 0,
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  notes: {
    type: String,
    trim: true,
  },
  approvalStatus: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Approved',
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Ensure a worker only has one attendance record per calendar date
attendanceSchema.index({ date: 1, workerId: 1 }, { unique: true });
attendanceSchema.index({ projectId: 1, date: 1 });
attendanceSchema.index({ date: 1, status: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);

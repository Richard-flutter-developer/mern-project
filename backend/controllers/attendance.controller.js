const Attendance = require('../models/Attendance');
const Worker = require('../models/Worker');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// Helper to normalize date to UTC midnight
const normalizeDate = (d) => {
  const dateObj = new Date(d);
  dateObj.setHours(0, 0, 0, 0);
  return dateObj;
};

// Get attendance records for a specific date or date range
const getAttendance = async (req, res, next) => {
  try {
    const { date, startDate, endDate, projectId, workerId } = req.query;

    const query = {};
    if (date) {
      const targetDate = normalizeDate(date);
      const nextDate = new Date(targetDate);
      nextDate.setDate(nextDate.getDate() + 1);
      query.date = { $gte: targetDate, $lt: nextDate };
    } else if (startDate && endDate) {
      query.date = {
        $gte: normalizeDate(startDate),
        $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
      };
    }

    if (projectId) query.projectId = projectId;
    if (workerId) query.workerId = workerId;

    const attendanceRecords = await Attendance.find(query)
      .populate('workerId', 'workerId name trade dailyWage employmentStatus')
      .populate('projectId', 'projectNumber title siteAddress')
      .populate('recordedBy', 'name')
      .sort({ date: -1 });

    return successResponse(res, attendanceRecords);
  } catch (err) {
    next(err);
  }
};

// Record attendance for a single worker (upsert duplicate safe)
const recordAttendance = async (req, res, next) => {
  try {
    const { date, workerId, projectId, status, checkInTime, checkOutTime, hoursWorked, notes } = req.body;

    const targetDate = normalizeDate(date || new Date());

    const attendance = await Attendance.findOneAndUpdate(
      { date: targetDate, workerId },
      {
        $set: {
          projectId,
          status,
          checkInTime,
          checkOutTime,
          hoursWorked: status === 'Half Day' ? 4 : (status === 'Present' ? (hoursWorked || 8) : 0),
          notes,
          recordedBy: req.user._id,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    return successResponse(res, attendance, 'Attendance recorded successfully');
  } catch (err) {
    next(err);
  }
};

// Bulk record attendance for multiple workers at once (e.g. daily roll call)
const bulkRecordAttendance = async (req, res, next) => {
  try {
    const { date, entries } = req.body; // entries: [{ workerId, projectId, status, checkInTime, checkOutTime, notes }]

    if (!Array.isArray(entries) || entries.length === 0) {
      return errorResponse(res, 'Please provide an array of attendance entries.', null, 400);
    }

    const targetDate = normalizeDate(date || new Date());
    const results = [];

    for (const entry of entries) {
      const hoursWorked = entry.status === 'Half Day' ? 4 : (entry.status === 'Present' ? 8 : 0);
      const record = await Attendance.findOneAndUpdate(
        { date: targetDate, workerId: entry.workerId },
        {
          $set: {
            projectId: entry.projectId || null,
            status: entry.status || 'Present',
            checkInTime: entry.checkInTime || '08:30 AM',
            checkOutTime: entry.checkOutTime || '05:30 PM',
            hoursWorked,
            notes: entry.notes || '',
            recordedBy: req.user._id,
          },
        },
        { upsert: true, new: true, runValidators: true }
      );
      results.push(record);
    }

    await logAudit({
      action: 'BULK_RECORD_ATTENDANCE',
      entityType: 'Attendance',
      details: { count: results.length, date: targetDate },
      user: req.user,
      req,
    });

    return successResponse(res, results, `Attendance saved for ${results.length} workers`);
  } catch (err) {
    next(err);
  }
};

// Monthly attendance & payroll summary
const getMonthlySummary = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();
    const month = parseInt(req.query.month, 10) || (new Date().getMonth() + 1); // 1-12

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const [workers, records] = await Promise.all([
      Worker.find({ isActive: true }).sort({ name: 1 }),
      Attendance.find({
        date: { $gte: startDate, $lte: endDate },
      }),
    ]);

    const workerMap = {};
    workers.forEach((w) => {
      workerMap[w._id.toString()] = {
        workerId: w.workerId,
        id: w._id,
        name: w.name,
        trade: w.trade,
        dailyWage: w.dailyWage,
        presentCount: 0,
        halfDayCount: 0,
        absentCount: 0,
        leaveCount: 0,
        holidayCount: 0,
        effectiveDays: 0,
        totalWage: 0,
      };
    });

    records.forEach((rec) => {
      const wId = rec.workerId.toString();
      if (workerMap[wId]) {
        if (rec.status === 'Present') workerMap[wId].presentCount += 1;
        else if (rec.status === 'Half Day') workerMap[wId].halfDayCount += 1;
        else if (rec.status === 'Absent') workerMap[wId].absentCount += 1;
        else if (rec.status === 'Leave') workerMap[wId].leaveCount += 1;
        else if (rec.status === 'Holiday') workerMap[wId].holidayCount += 1;
      }
    });

    // Compute effective days and payroll
    const summary = Object.values(workerMap).map((w) => {
      const effectiveDays = w.presentCount + w.halfDayCount * 0.5;
      const totalWage = Number((effectiveDays * w.dailyWage).toFixed(2));
      return {
        ...w,
        effectiveDays,
        totalWage,
      };
    });

    return successResponse(res, {
      year,
      month,
      totalWorkers: workers.length,
      summary,
    });
  } catch (err) {
    next(err);
  }
};

// Update Attendance Record
const updateAttendance = async (req, res, next) => {
  try {
    const record = await Attendance.findById(req.params.id);
    if (!record) {
      return errorResponse(res, 'Attendance record not found', null, 404);
    }

    if (req.body.status) {
      record.status = req.body.status;
      record.hoursWorked = req.body.status === 'Half Day' ? 4 : (req.body.status === 'Present' ? (req.body.hoursWorked || 8) : 0);
    }
    if (req.body.projectId !== undefined) record.projectId = req.body.projectId || null;
    if (req.body.checkInTime) record.checkInTime = req.body.checkInTime;
    if (req.body.checkOutTime) record.checkOutTime = req.body.checkOutTime;
    if (req.body.notes !== undefined) record.notes = req.body.notes;

    await record.save();

    await logAudit({
      action: 'UPDATE_ATTENDANCE',
      entityType: 'Attendance',
      entityId: record._id,
      details: req.body,
      user: req.user,
      req,
    });

    return successResponse(res, record, 'Attendance updated successfully');
  } catch (err) {
    next(err);
  }
};

// Delete Attendance Record
const deleteAttendance = async (req, res, next) => {
  try {
    const record = await Attendance.findById(req.params.id);
    if (!record) {
      return errorResponse(res, 'Attendance record not found', null, 404);
    }

    await Attendance.findByIdAndDelete(req.params.id);

    await logAudit({
      action: 'DELETE_ATTENDANCE',
      entityType: 'Attendance',
      entityId: record._id,
      details: { workerId: record.workerId, date: record.date },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Attendance record deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAttendance,
  recordAttendance,
  bulkRecordAttendance,
  updateAttendance,
  deleteAttendance,
  getMonthlySummary,
};

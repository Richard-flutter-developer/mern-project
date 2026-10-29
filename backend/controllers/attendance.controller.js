const Attendance = require('../models/Attendance');
const Worker = require('../models/Worker');
const Expense = require('../models/Expense');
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
    const { date, workerId, projectId, status, checkInTime, checkOutTime, hoursWorked, notes, wageType, workDoneSqFt, pieceRatePerSqFt } = req.body;

    const targetDate = normalizeDate(date || new Date());

    const updateFields = {
      projectId,
      status,
      checkInTime,
      checkOutTime,
      hoursWorked: status === 'Half Day' ? 4 : (status === 'Present' ? (hoursWorked || 8) : 0),
      notes,
      recordedBy: req.user._id,
    };

    if (wageType) updateFields.wageType = wageType;
    if (workDoneSqFt !== undefined) updateFields.workDoneSqFt = Number(workDoneSqFt);
    if (pieceRatePerSqFt !== undefined) updateFields.pieceRatePerSqFt = Number(pieceRatePerSqFt);

    const attendance = await Attendance.findOneAndUpdate(
      { date: targetDate, workerId },
      { $set: updateFields },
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

// 6. Saturday Worker Weekly Payroll Calculation
const getWeeklyPayroll = async (req, res, next) => {
  try {
    const now = new Date();
    // Default to the current week's Monday to Saturday
    let start, end;
    if (req.query.startDate && req.query.endDate) {
      start = normalizeDate(req.query.startDate);
      end = new Date(new Date(req.query.endDate).setHours(23, 59, 59, 999));
    } else {
      const day = now.getDay(); // 0 is Sun, 1 is Mon...
      const diffToMon = day === 0 ? -6 : 1 - day;
      const mon = new Date(now);
      mon.setDate(now.getDate() + diffToMon);
      mon.setHours(0, 0, 0, 0);

      const sat = new Date(mon);
      sat.setDate(mon.getDate() + 5);
      sat.setHours(23, 59, 59, 999);

      start = mon;
      end = sat;
    }

    const [workers, records] = await Promise.all([
      Worker.find({ isActive: true }).sort({ trade: 1, name: 1 }),
      Attendance.find({
        date: { $gte: start, $lte: end },
      }).populate('projectId', 'title projectNumber'),
    ]);

    // Group records by workerId
    const recordsMap = {};
    records.forEach((rec) => {
      const wId = String(rec.workerId);
      if (!recordsMap[wId]) recordsMap[wId] = [];
      recordsMap[wId].push(rec);
    });

    let totalPayrollAmount = 0;
    let totalPresentDays = 0;
    let totalOvertimeHours = 0;

    const payrollRows = workers.map((worker) => {
      const wRecords = recordsMap[String(worker._id)] || [];
      const presentCount = wRecords.filter((r) => r.status === 'Present').length;
      const halfDayCount = wRecords.filter((r) => r.status === 'Half Day').length;
      const absentCount = wRecords.filter((r) => r.status === 'Absent').length;

      let otHours = 0;
      const uniqueSites = new Set();
      wRecords.forEach((r) => {
        if (r.hoursWorked > 8) {
          otHours += (r.hoursWorked - 8);
        }
        if (r.projectId?.title) {
          uniqueSites.add(r.projectId.title);
        }
      });

      const isPieceRate = worker.wageType === 'Piece-Rate (Sq Ft)';
      const dailyRate = worker.dailyWage || 800;
      const pieceRate = worker.pieceRatePerSqFt || 3.5;

      const totalSqFtCompleted = wRecords.reduce((sum, r) => sum + (r.workDoneSqFt || 0), 0);
      const pieceRateWages = Number((totalSqFtCompleted * pieceRate).toFixed(2));

      const regularWages = isPieceRate
        ? pieceRateWages
        : (presentCount * dailyRate) + (halfDayCount * dailyRate * 0.5);

      const hourlyRate = dailyRate / 8;
      const otRate = Number((hourlyRate * 1.5).toFixed(2));
      const overtimePay = isPieceRate ? 0 : Number((otHours * otRate).toFixed(2));
      const grossWages = Number((regularWages + overtimePay).toFixed(2));
      const advancesDeducted = 0; // Default zero, adjustable by cashier
      const netPay = Math.max(0, grossWages - advancesDeducted);

      totalPayrollAmount += netPay;
      totalPresentDays += presentCount + (halfDayCount * 0.5);
      totalOvertimeHours += otHours;

      return {
        workerId: worker._id,
        workerCode: worker.workerId,
        name: worker.name,
        phone: worker.phone,
        trade: worker.trade,
        wageType: worker.wageType || 'Daily Wage',
        pieceRatePerSqFt: pieceRate,
        totalSqFtCompleted,
        dailyWage: dailyRate,
        presentDays: presentCount,
        halfDays: halfDayCount,
        absentDays: absentCount,
        totalHours: wRecords.reduce((sum, r) => sum + (r.hoursWorked || 0), 0),
        overtimeHours: otHours,
        regularWages,
        overtimePay,
        grossWages,
        advancesDeducted,
        netPay,
        assignedSites: Array.from(uniqueSites),
      };
    });

    const weekSpan = `${start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} — ${end.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;

    return successResponse(res, {
      payrollRows,
      summary: {
        totalPayrollAmount: Number(totalPayrollAmount.toFixed(2)),
        totalWorkers: workers.length,
        activeWorkersPaid: payrollRows.filter((r) => r.netPay > 0).length,
        totalPresentDays,
        totalOvertimeHours,
        startDate: start,
        endDate: end,
        weekSpan,
      },
    }, 'Weekly payroll muster roll aggregated successfully');
  } catch (err) {
    next(err);
  }
};

// 7. 1-Click Disburse Weekly Payroll & Auto-Record Labor Expense
const disburseWeeklyPayroll = async (req, res, next) => {
  try {
    const {
      payoutRows = [],
      weekSpan = 'Saturday Payroll',
      paymentMethod = 'Cash',
      notes = '',
    } = req.body;

    if (!payoutRows || payoutRows.length === 0) {
      return errorResponse(res, 'No payroll worker rows provided for disbursal', null, 400);
    }

    const totalDisbursed = payoutRows.reduce((sum, row) => sum + (Number(row.netPay) || 0), 0);

    if (totalDisbursed <= 0) {
      return errorResponse(res, 'Total disbursal amount must be greater than zero', null, 400);
    }

    // Auto-create approved Expense entry for the weekly wage disbursal
    const expense = await Expense.create({
      title: `Saturday Worker Wage Disbursal (${weekSpan})`,
      category: 'Painter Daily Wages',
      amount: totalDisbursed,
      date: new Date(),
      paymentMethod: paymentMethod || 'Cash',
      approvalStatus: 'Approved',
      approvedBy: req.user?._id,
      notes: `Disbursed to ${payoutRows.length} painters & helpers. ${notes || ''}`,
      createdBy: req.user?._id,
    });

    await logAudit({
      action: 'DISBURSE_WEEKLY_PAYROLL',
      entityType: 'Expense',
      entityId: expense._id,
      details: { weekSpan, totalDisbursed, workersCount: payoutRows.length, paymentMethod },
      user: req.user,
      req,
    });

    return successResponse(res, {
      expenseId: expense._id,
      totalDisbursed,
      workersPaid: payoutRows.length,
      disbursalDate: new Date(),
      receiptNumber: `WAGE-${Date.now().toString().slice(-6)}`,
    }, `Successfully disbursed ${totalDisbursed.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })} to ${payoutRows.length} crew workers`);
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
  getWeeklyPayroll,
  disburseWeeklyPayroll,
};

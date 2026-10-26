const Worker = require('../models/Worker');
const Attendance = require('../models/Attendance');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// List workers
const getWorkers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 30;
    const skip = (page - 1) * limit;
    const { trade, employmentStatus, isActive, search } = req.query;

    const query = {};
    if (trade) query.trade = trade;
    if (employmentStatus) query.employmentStatus = employmentStatus;
    if (typeof isActive !== 'undefined') query.isActive = isActive === 'true';

    if (search) {
      query.$or = [
        { name: { $regex: search.trim(), $options: 'i' } },
        { workerId: { $regex: search.trim(), $options: 'i' } },
        { phone: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const [workers, total] = await Promise.all([
      Worker.find(query)
        .populate('assignedSupervisor', 'name phone')
        .sort({ name: 1 })
        .skip(skip)
        .limit(limit),
      Worker.countDocuments(query),
    ]);

    return paginatedResponse(res, workers, { total, page, limit });
  } catch (err) {
    next(err);
  }
};

// Get single worker with recent attendance and calculated earnings
const getWorkerById = async (req, res, next) => {
  try {
    const worker = await Worker.findById(req.params.id).populate('assignedSupervisor', 'name email phone');
    if (!worker) {
      return errorResponse(res, 'Worker not found', null, 404);
    }

    // Fetch last 30 days attendance
    const recentAttendance = await Attendance.find({ workerId: worker._id })
      .populate('projectId', 'projectNumber title')
      .sort({ date: -1 })
      .limit(30);

    // Calculate this month's attendance statistics
    const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const monthRecords = await Attendance.find({
      workerId: worker._id,
      date: { $gte: startOfMonth },
    });

    let presentDays = 0;
    let halfDays = 0;
    let absentDays = 0;

    monthRecords.forEach((att) => {
      if (att.status === 'Present') presentDays += 1;
      else if (att.status === 'Half Day') halfDays += 1;
      else if (att.status === 'Absent') absentDays += 1;
    });

    const effectiveDays = presentDays + halfDays * 0.5;
    const estimatedMonthWages = effectiveDays * (worker.dailyWage || 0);

    return successResponse(res, {
      worker,
      recentAttendance,
      monthlyStats: {
        presentDays,
        halfDays,
        absentDays,
        effectiveDays,
        estimatedMonthWages,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Create Worker
const createWorker = async (req, res, next) => {
  try {
    const count = await Worker.countDocuments();
    const workerId = `WKR-${String(count + 1).padStart(3, '0')}`;

    const worker = await Worker.create({
      workerId,
      ...req.body,
    });

    await logAudit({
      action: 'CREATE_WORKER',
      entityType: 'Worker',
      entityId: worker._id,
      details: { workerId: worker.workerId, name: worker.name },
      user: req.user,
      req,
    });

    return successResponse(res, worker, 'Worker registered successfully', 201);
  } catch (err) {
    next(err);
  }
};

// Update Worker
const updateWorker = async (req, res, next) => {
  try {
    const worker = await Worker.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!worker) {
      return errorResponse(res, 'Worker not found', null, 404);
    }

    await logAudit({
      action: 'UPDATE_WORKER',
      entityType: 'Worker',
      entityId: worker._id,
      details: req.body,
      user: req.user,
      req,
    });

    return successResponse(res, worker, 'Worker updated successfully');
  } catch (err) {
    next(err);
  }
};

// Delete Worker
const deleteWorker = async (req, res, next) => {
  try {
    const worker = await Worker.findById(req.params.id);
    if (!worker) {
      return errorResponse(res, 'Worker not found', null, 404);
    }

    await Worker.findByIdAndDelete(req.params.id);

    await logAudit({
      action: 'DELETE_WORKER',
      entityType: 'Worker',
      entityId: worker._id,
      details: { workerId: worker.workerId, name: worker.name },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Worker removed successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getWorkers,
  getWorkerById,
  createWorker,
  updateWorker,
  deleteWorker,
};

const DailyWorkReport = require('../models/DailyWorkReport');
const Project = require('../models/Project');
const Material = require('../models/Material');
const StockMovement = require('../models/StockMovement');
const Notification = require('../models/Notification');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// List daily work reports
const getDailyReports = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const { projectId, supervisorId, status, date } = req.query;

    const query = {};
    if (projectId) query.projectId = projectId;
    if (supervisorId) query.supervisorId = supervisorId;
    if (status) query.status = status;
    if (date) {
      const d = new Date(date);
      const startOfDay = new Date(d.setHours(0, 0, 0, 0));
      const endOfDay = new Date(d.setHours(23, 59, 59, 999));
      query.workDate = { $gte: startOfDay, $lte: endOfDay };
    }

    const [reports, total] = await Promise.all([
      DailyWorkReport.find(query)
        .populate({
          path: 'projectId',
          select: 'projectNumber title siteAddress customerId',
          populate: { path: 'customerId', select: 'name phone email' },
        })
        .populate('supervisorId', 'name phone')
        .populate('assignedWorkers', 'workerId name trade')
        .populate('approvedBy', 'name')
        .sort({ workDate: -1 })
        .skip(skip)
        .limit(limit),
      DailyWorkReport.countDocuments(query),
    ]);

    return paginatedResponse(res, reports, { total, page, limit });
  } catch (err) {
    next(err);
  }
};

// Get single daily work report
const getDailyReportById = async (req, res, next) => {
  try {
    const report = await DailyWorkReport.findById(req.params.id)
      .populate('projectId')
      .populate('supervisorId', 'name email phone')
      .populate('assignedWorkers')
      .populate('materialsConsumed.materialId')
      .populate('approvedBy', 'name email');

    if (!report) {
      return errorResponse(res, 'Daily work report not found', null, 404);
    }

    return successResponse(res, report);
  } catch (err) {
    next(err);
  }
};

// Create daily work report
const createDailyReport = async (req, res, next) => {
  try {
    const {
      projectId,
      workDate,
      assignedWorkers,
      plannedActivities,
      workCompletedSummary,
      workRemainingSummary,
      measurements,
      materialsConsumed,
      hoursWorked,
      siteConditions,
      safetyNotes,
      delaysEncountered,
      issuesRequiringOwnerApproval,
      photoUrls,
    } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
      return errorResponse(res, 'Project not found', null, 404);
    }

    const report = await DailyWorkReport.create({
      projectId,
      workDate: workDate || new Date(),
      supervisorId: req.user._id,
      assignedWorkers: assignedWorkers || [],
      plannedActivities,
      workCompletedSummary,
      workRemainingSummary,
      measurements: measurements || [],
      materialsConsumed: materialsConsumed || [],
      hoursWorked: hoursWorked || 8,
      siteConditions,
      safetyNotes,
      delaysEncountered,
      issuesRequiringOwnerApproval,
      photoUrls: photoUrls || [],
      status: 'Submitted',
      createdBy: req.user._id,
    });

    // Handle material consumption: automatically record stock movement if materials were consumed
    if (materialsConsumed && materialsConsumed.length > 0) {
      for (const item of materialsConsumed) {
        if (item.materialId && item.quantity > 0) {
          const mat = await Material.findById(item.materialId);
          if (mat) {
            // Deduct stock safely (cannot go negative)
            const deductQty = Math.min(mat.currentStock, Number(item.quantity));
            mat.currentStock = Math.max(0, mat.currentStock - deductQty);
            await mat.save();

            await StockMovement.create({
              materialId: mat._id,
              movementType: 'Issue to Project',
              quantity: deductQty,
              unitPrice: mat.purchasePrice,
              totalCost: Number((deductQty * mat.purchasePrice).toFixed(2)),
              projectId: project._id,
              notes: `Consumed on site per Daily Report #${report._id}`,
              recordedBy: req.user._id,
              movementDate: report.workDate,
            });
          }
        }
      }
    }

    // Trigger Notification for Owner if issues require approval or delays encountered
    if (issuesRequiringOwnerApproval || delaysEncountered) {
      await Notification.create({
        title: `Site Alert: ${project.title}`,
        message: issuesRequiringOwnerApproval
          ? `Owner action required: ${issuesRequiringOwnerApproval}`
          : `Site delay reported: ${delaysEncountered}`,
        type: 'site_issue',
        priority: 'high',
        linkUrl: `/daily-reports/${report._id}`,
        relatedEntity: { entityType: 'DailyWorkReport', entityId: report._id },
        targetRoles: ['owner'],
      });
    }

    await logAudit({
      action: 'CREATE_DAILY_WORK_REPORT',
      entityType: 'DailyWorkReport',
      entityId: report._id,
      details: { projectId: project._id, workDate: report.workDate },
      user: req.user,
      req,
    });

    return successResponse(res, report, 'Daily work report submitted successfully', 201);
  } catch (err) {
    next(err);
  }
};

// Approve or Reject daily report
const reviewDailyReport = async (req, res, next) => {
  try {
    const { status, approvalNotes } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return errorResponse(res, 'Status must be either Approved or Rejected', null, 400);
    }

    const report = await DailyWorkReport.findById(req.params.id);
    if (!report) {
      return errorResponse(res, 'Daily work report not found', null, 404);
    }

    report.status = status;
    report.approvalNotes = approvalNotes;
    report.approvedBy = req.user._id;
    await report.save();

    await logAudit({
      action: `REVIEW_DAILY_REPORT_${status.toUpperCase()}`,
      entityType: 'DailyWorkReport',
      entityId: report._id,
      details: { status, approvalNotes },
      user: req.user,
      req,
    });

    return successResponse(res, report, `Daily work report marked as ${status}`);
  } catch (err) {
    next(err);
  }
};

// Update Daily Work Report
const updateDailyReport = async (req, res, next) => {
  try {
    const report = await DailyWorkReport.findById(req.params.id);
    if (!report) {
      return errorResponse(res, 'Daily work report not found', null, 404);
    }

    // Only owner or assigned supervisor can update
    if (req.user.role !== 'owner' && report.supervisorId.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'You are not authorized to edit this report.', null, 403);
    }

    Object.assign(report, req.body);
    await report.save();

    await logAudit({
      action: 'UPDATE_DAILY_WORK_REPORT',
      entityType: 'DailyWorkReport',
      entityId: report._id,
      details: req.body,
      user: req.user,
      req,
    });

    return successResponse(res, report, 'Daily work report updated successfully');
  } catch (err) {
    next(err);
  }
};

// Delete Daily Work Report
const deleteDailyReport = async (req, res, next) => {
  try {
    const report = await DailyWorkReport.findById(req.params.id);
    if (!report) {
      return errorResponse(res, 'Daily work report not found', null, 404);
    }

    await DailyWorkReport.findByIdAndDelete(req.params.id);

    await logAudit({
      action: 'DELETE_DAILY_WORK_REPORT',
      entityType: 'DailyWorkReport',
      entityId: report._id,
      details: { projectId: report.projectId, workDate: report.workDate },
      user: req.user,
      req,
    });

    return successResponse(res, null, 'Daily work report deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDailyReports,
  getDailyReportById,
  createDailyReport,
  updateDailyReport,
  deleteDailyReport,
  reviewDailyReport,
};

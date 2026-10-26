const BusinessSettings = require('../models/BusinessSettings');
const AuditLog = require('../models/AuditLog');
const { successResponse, paginatedResponse, errorResponse } = require('../utils/apiResponse');
const { logAudit } = require('../utils/auditLogger');

// Get business profile and configuration
const getSettings = async (req, res, next) => {
  try {
    let settings = await BusinessSettings.findOne();
    if (!settings) {
      settings = await BusinessSettings.create({});
    }
    return successResponse(res, settings);
  } catch (err) {
    next(err);
  }
};

// Update business settings (Owner only)
const updateSettings = async (req, res, next) => {
  try {
    let settings = await BusinessSettings.findOne();
    if (!settings) {
      settings = await BusinessSettings.create(req.body);
    } else {
      Object.assign(settings, req.body);
      await settings.save();
    }

    await logAudit({
      action: 'UPDATE_BUSINESS_SETTINGS',
      entityType: 'BusinessSettings',
      entityId: settings._id,
      details: req.body,
      user: req.user,
      req,
    });

    return successResponse(res, settings, 'Business settings updated successfully');
  } catch (err) {
    next(err);
  }
};

// Get audit logs (Owner only)
const getAuditLogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 30;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AuditLog.find()
        .populate('performedBy', 'name email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      AuditLog.countDocuments(),
    ]);

    return paginatedResponse(res, logs, { total, page, limit });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getSettings,
  updateSettings,
  getAuditLogs,
};

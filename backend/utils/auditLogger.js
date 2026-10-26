const AuditLog = require('../models/AuditLog');

const logAudit = async ({ action, entityType, entityId, details, user, req }) => {
  try {
    const performedBy = user ? user._id : (req && req.user ? req.user._id : null);
    const ipAddress = req ? (req.headers['x-forwarded-for'] || req.socket.remoteAddress) : null;
    const userAgent = req ? req.headers['user-agent'] : null;

    await AuditLog.create({
      action,
      entityType,
      entityId,
      details,
      performedBy,
      ipAddress,
      userAgent,
    });
  } catch (err) {
    console.error('[AuditLog] Error recording audit event:', err.message);
  }
};

module.exports = { logAudit };

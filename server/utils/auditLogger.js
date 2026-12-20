const AuditLog = require('../models/AuditLog');

/**
 * Record an admin or security audit event without interrupting request flow.
 */
const recordAuditLog = async ({
  req = null,
  actor = null,
  action,
  targetType,
  targetId = '',
  details = {}
}) => {
  try {
    const userObj = actor || req?.user || null;
    await AuditLog.create({
      actor: userObj?._id || null,
      actorEmail: userObj?.email || 'system',
      action,
      targetType,
      targetId: targetId ? String(targetId) : '',
      details,
      ip: req?.ip || req?.headers?.['x-forwarded-for'] || ''
    });
  } catch (err) {
    console.warn('[AUDIT_LOG_WARN] Failed to persist audit entry:', err.message);
  }
};

module.exports = { recordAuditLog };

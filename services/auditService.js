const AuditLog = require('../models/AuditLog');

async function recordAudit({ actorId, action, entityType, entityId, metadata = {} }) {
  return AuditLog.create({ actorId, action, entityType, entityId, metadata });
}

async function listAuditLogs({ page = 1, limit = 20 }) {
  const safeLimit = Math.min(Number(limit) || 20, 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const [data, total] = await Promise.all([
    AuditLog.find().sort({ createdAt: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit),
    AuditLog.countDocuments(),
  ]);
  return { data, page: safePage, limit: safeLimit, total, totalPages: Math.ceil(total / safeLimit) };
}

module.exports = { recordAudit, listAuditLogs };

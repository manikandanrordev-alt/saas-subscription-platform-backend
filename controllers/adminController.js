const analyticsService = require('../services/analyticsService');
const auditService = require('../services/auditService');

async function dashboard(_req, res, next) {
  try {
    const data = await analyticsService.getAdminDashboard();
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function auditLogs(req, res, next) {
  try {
    const result = await auditService.listAuditLogs(req.query);
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

module.exports = { dashboard, auditLogs };

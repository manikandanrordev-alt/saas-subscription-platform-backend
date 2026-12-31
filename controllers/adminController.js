const analyticsService = require('../services/analyticsService');
const auditService = require('../services/auditService');
const User = require('../models/User');
const AIUsage = require('../models/AIUsage');
const AppError = require('../utils/AppError');

async function dashboard(_req, res, next) {
  try {
    const data = await analyticsService.getAdminDashboard();
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function listUsers(_req, res, next) {
  try {
    const users = await User.find({ role: 'customer' }).sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
}

async function updateUserStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) {
      throw new AppError('Invalid status', 400, 'VALIDATION_ERROR');
    }
    const user = await User.findOneAndUpdate({ _id: req.params.id, role: 'customer' }, { status }, { new: true });
    if (!user) throw new AppError('Customer not found', 404, 'NOT_FOUND');
    await auditService.recordAudit({
      actorId: req.user.id,
      action: `USER_STATUS_${status.toUpperCase()}`,
      entityType: 'User',
      entityId: user.id,
    });
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

async function aiUsage(_req, res, next) {
  try {
    const items = await AIUsage.find().sort({ createdAt: -1 }).limit(50);
    res.status(200).json({ success: true, data: items });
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

module.exports = { dashboard, listUsers, updateUserStatus, aiUsage, auditLogs };

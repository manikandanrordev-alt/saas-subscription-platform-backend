const notificationService = require('../services/notificationService');

async function list(req, res, next) {
  try {
    const items = await notificationService.listNotifications(req.user.id);
    res.status(200).json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

async function markRead(req, res, next) {
  try {
    const item = await notificationService.markRead(req.user.id, req.params.id);
    res.status(200).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, markRead };

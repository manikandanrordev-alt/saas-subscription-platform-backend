const Notification = require('../models/Notification');
const AppError = require('../utils/AppError');

async function listNotifications(userId) {
  return Notification.find({ userId }).sort({ createdAt: -1 }).limit(50);
}

async function markRead(userId, notificationId) {
  const notif = await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { isRead: true },
    { new: true }
  );
  if (!notif) throw new AppError('Notification not found', 404, 'NOT_FOUND');
  return notif;
}

async function createDedupNotification({ userId, type, message, dedupKey }) {
  if (!dedupKey) {
    return Notification.create({ userId, type, message });
  }
  return Notification.findOneAndUpdate(
    { userId, dedupKey },
    { $setOnInsert: { userId, type, message, dedupKey } },
    { upsert: true, new: true }
  );
}

module.exports = { listNotifications, markRead, createDedupNotification };

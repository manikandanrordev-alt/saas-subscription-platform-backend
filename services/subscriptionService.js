const Subscription = require('../models/Subscription');
const Plan = require('../models/Plan');
const AppError = require('../utils/AppError');

function addMonthsUTC(date, months) {
  const d = new Date(date);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d;
}

async function getCurrentSubscription(userId) {
  let sub = await Subscription.findOne({ userId, status: 'active' });
  if (sub && sub.periodEnd <= new Date()) {
    // Request-time expiry enforcement
    sub.status = 'expired';
    await sub.save();
    sub = null;
  }
  if (!sub) {
    const freePlan = await Plan.findOne({ key: 'free', isActive: true });
    if (freePlan) {
      const now = new Date();
      sub = await Subscription.create({
        userId,
        planId: freePlan._id,
        planKey: freePlan.key,
        planName: freePlan.name,
        priceSnapshotPaise: 0,
        status: 'active',
        periodStart: now,
        periodEnd: addMonthsUTC(now, 1),
      });
    }
  }
  return sub;
}

async function getSubscriptionHistory(userId) {
  return Subscription.find({ userId }).sort({ createdAt: -1 });
}

async function cancelAtPeriodEnd(userId) {
  const sub = await Subscription.findOne({ userId, status: 'active' });
  if (!sub) throw new AppError('No active subscription found', 404, 'NOT_FOUND');
  if (sub.planKey === 'free') throw new AppError('Free plan cannot be cancelled', 400, 'INVALID_OPERATION');
  sub.cancelAtPeriodEnd = true;
  await sub.save();
  return sub;
}

async function scheduleDowngrade(userId, targetPlanId) {
  const sub = await Subscription.findOne({ userId, status: 'active' });
  if (!sub) throw new AppError('No active subscription found', 404, 'NOT_FOUND');
  const targetPlan = await Plan.findOne({ _id: targetPlanId, isActive: true });
  if (!targetPlan) throw new AppError('Target plan not found or inactive', 404, 'NOT_FOUND');
  sub.scheduledPlanId = targetPlan._id;
  await sub.save();
  return sub;
}

module.exports = {
  addMonthsUTC,
  getCurrentSubscription,
  getSubscriptionHistory,
  cancelAtPeriodEnd,
  scheduleDowngrade,
};

const Plan = require('../models/Plan');
const Project = require('../models/Project');
const UsageRecord = require('../models/UsageRecord');
const AppError = require('../utils/AppError');
const { getCurrentSubscription } = require('./subscriptionService');

async function getEntitlements(userId) {
  const sub = await getCurrentSubscription(userId);
  const plan = sub ? await Plan.findById(sub.planId) : await Plan.findOne({ key: 'free' });
  if (!plan) throw new AppError('Plan configuration missing', 500, 'INTERNAL_ERROR');
  return { subscription: sub, plan };
}

async function assertProjectLimit(userId) {
  const { plan } = await getEntitlements(userId);
  const limit = plan.limits.projects;
  if (limit === -1) return;
  const count = await Project.countDocuments({ userId, status: 'active' });
  if (count >= limit) {
    throw new AppError('Active project limit reached for your plan', 403, 'PLAN_LIMIT_REACHED');
  }
}

async function reserveMonthlyQuota(userId, featureKey, limit) {
  if (limit === -1) return null;
  const now = new Date();
  const periodStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const periodEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

  const doc = await UsageRecord.findOneAndUpdate(
    { userId, featureKey, periodStart },
    { $setOnInsert: { userId, featureKey, periodStart, periodEnd, usageCount: 0, reservedCount: 0 } },
    { new: true, upsert: true }
  );

  const record = await UsageRecord.findOneAndUpdate(
    {
      _id: doc._id,
      $expr: { $lt: [{ $add: ['$usageCount', '$reservedCount'] }, limit] },
    },
    { $inc: { reservedCount: 1 } },
    { new: true }
  );

  if (!record) {
    throw new AppError(`Monthly ${featureKey} limit reached`, 403, 'PLAN_LIMIT_REACHED');
  }
  return record;
}

async function commitQuota(recordId) {
  if (!recordId) return;
  await UsageRecord.updateOne({ _id: recordId }, { $inc: { usageCount: 1, reservedCount: -1 } });
}

async function releaseQuota(recordId) {
  if (!recordId) return;
  await UsageRecord.updateOne({ _id: recordId, reservedCount: { $gt: 0 } }, { $inc: { reservedCount: -1 } });
}

module.exports = {
  getEntitlements,
  assertProjectLimit,
  reserveMonthlyQuota,
  commitQuota,
  releaseQuota,
};

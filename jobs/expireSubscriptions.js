const Subscription = require('../models/Subscription');
const logger = require('../utils/logger');

async function runExpireSubscriptions() {
  const now = new Date();
  const result = await Subscription.updateMany(
    { status: 'active', periodEnd: { $lte: now }, planKey: { $ne: 'free' } },
    { $set: { status: 'expired' } }
  );
  logger.info('Expired subscriptions job completed', { modifiedCount: result.modifiedCount });
  return result.modifiedCount;
}

module.exports = { runExpireSubscriptions };

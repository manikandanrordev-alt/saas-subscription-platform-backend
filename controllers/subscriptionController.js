const subscriptionService = require('../services/subscriptionService');
const entitlementService = require('../services/entitlementService');

async function getCurrent(req, res, next) {
  try {
    const sub = await subscriptionService.getCurrentSubscription(req.user.id);
    res.status(200).json({ success: true, data: sub });
  } catch (err) {
    next(err);
  }
}

async function getHistory(req, res, next) {
  try {
    const history = await subscriptionService.getSubscriptionHistory(req.user.id);
    res.status(200).json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
}

async function cancel(req, res, next) {
  try {
    const sub = await subscriptionService.cancelAtPeriodEnd(req.user.id);
    res.status(200).json({ success: true, message: 'Subscription will cancel at period end', data: sub });
  } catch (err) {
    next(err);
  }
}

async function downgrade(req, res, next) {
  try {
    const sub = await subscriptionService.scheduleDowngrade(req.user.id, req.body.planId);
    res.status(200).json({ success: true, message: 'Downgrade scheduled for next billing period', data: sub });
  } catch (err) {
    next(err);
  }
}

async function getEntitlements(req, res, next) {
  try {
    const data = await entitlementService.getEntitlements(req.user.id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { getCurrent, getHistory, cancel, downgrade, getEntitlements };

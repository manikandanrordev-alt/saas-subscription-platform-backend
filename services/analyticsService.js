const User = require('../models/User');
const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');

function computeMetrics({ activePayingSubs, startingPayingCustomers, lostPayingCustomers }) {
  const mrrPaise = activePayingSubs.reduce((sum, s) => sum + (s.priceSnapshotPaise || 0), 0);
  const arrPaise = mrrPaise * 12;
  const activePayingCount = activePayingSubs.length;
  const arpuPaise = activePayingCount > 0 ? Math.round(mrrPaise / activePayingCount) : null;
  const churnRatePercent =
    startingPayingCustomers > 0
      ? Number(((lostPayingCustomers / startingPayingCustomers) * 100).toFixed(2))
      : null;

  return { mrrPaise, arrPaise, arpuPaise, churnRatePercent, activePayingCount };
}

async function getAdminDashboard() {
  const [totalCustomers, activePayingSubs, totalRevenueAgg] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Subscription.find({ status: 'active', priceSnapshotPaise: { $gt: 0 } }),
    Payment.aggregate([
      { $match: { status: 'succeeded', isMock: false } },
      { $group: { _id: null, total: { $sum: '$amountPaise' } } },
    ]),
  ]);

  const metrics = computeMetrics({
    activePayingSubs,
    startingPayingCustomers: activePayingSubs.length,
    lostPayingCustomers: 0,
  });

  return {
    totalCustomers,
    ...metrics,
    realRevenuePaise: totalRevenueAgg[0]?.total || 0,
  };
}

module.exports = { computeMetrics, getAdminDashboard };

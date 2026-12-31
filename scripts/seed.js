const bcrypt = require('bcryptjs');
const env = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const Plan = require('../models/Plan');
const User = require('../models/User');

if (env.NODE_ENV === 'production') {
  console.error('Refusing to run dev seed in production mode.');
  process.exit(1);
}

const PLANS = [
  { key: 'free', name: 'Free', pricePaise: 0, limits: { projects: 3, reportsPerMonth: 10, aiAnswersPerMonth: 5 }, features: { advancedAnalytics: false, reportExport: false, aiSummaries: false } },
  { key: 'starter', name: 'Starter', pricePaise: 49900, limits: { projects: 10, reportsPerMonth: 50, aiAnswersPerMonth: 25 }, features: { advancedAnalytics: false, reportExport: false, aiSummaries: false } },
  { key: 'professional', name: 'Professional', pricePaise: 99900, limits: { projects: 50, reportsPerMonth: 500, aiAnswersPerMonth: 100 }, features: { advancedAnalytics: true, reportExport: true, aiSummaries: true } },
  { key: 'enterprise', name: 'Enterprise', pricePaise: 249900, limits: { projects: -1, reportsPerMonth: -1, aiAnswersPerMonth: 500 }, features: { advancedAnalytics: true, reportExport: true, aiSummaries: true } },
];

async function seed() {
  await connectDB();
  for (const plan of PLANS) {
    await Plan.updateOne({ key: plan.key }, { $set: plan }, { upsert: true });
  }
  if (process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
    const hash = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD, 12);
    await User.updateOne(
      { email: process.env.SEED_ADMIN_EMAIL.toLowerCase() },
      { $setOnInsert: { name: 'Platform Admin', email: process.env.SEED_ADMIN_EMAIL.toLowerCase(), passwordHash: hash, role: 'admin', status: 'active', emailVerifiedAt: new Date() } },
      { upsert: true }
    );
  }
  if (process.env.SEED_CUSTOMER_EMAIL && process.env.SEED_CUSTOMER_PASSWORD) {
    const hash = await bcrypt.hash(process.env.SEED_CUSTOMER_PASSWORD, 12);
    await User.updateOne(
      { email: process.env.SEED_CUSTOMER_EMAIL.toLowerCase() },
      { $setOnInsert: { name: 'Demo Customer', email: process.env.SEED_CUSTOMER_EMAIL.toLowerCase(), passwordHash: hash, role: 'customer', status: 'active', emailVerifiedAt: new Date() } },
      { upsert: true }
    );
  }
  console.log('Seed completed idempotently.');
  await disconnectDB();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

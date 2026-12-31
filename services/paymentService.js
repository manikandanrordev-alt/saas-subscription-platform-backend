const crypto = require('crypto');
const Payment = require('../models/Payment');
const Plan = require('../models/Plan');
const Subscription = require('../models/Subscription');
const Invoice = require('../models/Invoice');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { addMonthsUTC } = require('./subscriptionService');
const { createDedupNotification } = require('./notificationService');
const { recordAudit } = require('./auditService');

async function createOrder(userId, { planId, idempotencyKey }) {
  if (!idempotencyKey) throw new AppError('Idempotency key required', 400, 'VALIDATION_ERROR');

  const existing = await Payment.findOne({ userId, idempotencyKey });
  if (existing) {
    if (existing.planId.toString() !== planId) {
      throw new AppError('Idempotency key reused with different plan', 409, 'IDEMPOTENCY_CONFLICT');
    }
    return existing;
  }

  const plan = await Plan.findOne({ _id: planId, isActive: true });
  if (!plan) throw new AppError('Plan not found or inactive', 404, 'NOT_FOUND');

  return Payment.create({
    userId,
    planId: plan._id,
    provider: 'mock',
    orderId: `mock_ord_${crypto.randomBytes(8).toString('hex')}`,
    amountPaise: plan.pricePaise,
    currency: 'INR',
    status: 'pending',
    idempotencyKey,
    isMock: true,
  });
}

async function verifyMockPayment(userId, { orderId, outcome = 'success' }) {
  const payment = await Payment.findOne({ orderId, userId });
  if (!payment) throw new AppError('Payment order not found', 404, 'NOT_FOUND');

  if (payment.status === 'succeeded') {
    return { payment, alreadyProcessed: true };
  }

  if (outcome !== 'success') {
    payment.status = 'failed';
    await payment.save();
    return { payment, alreadyProcessed: false };
  }

  const plan = await Plan.findById(payment.planId);
  const user = await User.findById(userId);
  const now = new Date();
  const periodEnd = addMonthsUTC(now, 1);

  await Subscription.updateMany({ userId, status: 'active' }, { $set: { status: 'expired' } });
  const sub = await Subscription.create({
    userId,
    planId: plan._id,
    planKey: plan.key,
    planName: plan.name,
    priceSnapshotPaise: payment.amountPaise,
    status: 'active',
    periodStart: now,
    periodEnd,
  });

  payment.status = 'succeeded';
  payment.subscriptionId = sub._id;
  payment.providerTransactionId = `mock_txn_${crypto.randomBytes(8).toString('hex')}`;
  await payment.save();

  const invoiceNumber = `INV-${now.getUTCFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  await Invoice.create({
    invoiceNumber,
    paymentId: payment._id,
    userId,
    customerSnapshot: { name: user.name, email: user.email },
    planSnapshot: { name: plan.name, pricePaise: payment.amountPaise },
    billingPeriodStart: now,
    billingPeriodEnd: periodEnd,
    amountPaise: payment.amountPaise,
    currency: 'INR',
  });

  await createDedupNotification({
    userId,
    type: 'payment_success',
    message: `Mock payment succeeded for ${plan.name} plan.`,
    dedupKey: `pay_${payment._id}`,
  });

  await recordAudit({
    actorId: userId,
    action: 'PAYMENT_VERIFIED_MOCK',
    entityType: 'Payment',
    entityId: payment._id.toString(),
    metadata: { planKey: plan.key, amountPaise: payment.amountPaise },
  });

  return { payment, subscription: sub, alreadyProcessed: false };
}

async function listPaymentHistory(userId) {
  return Payment.find({ userId }).sort({ createdAt: -1 });
}

module.exports = { createOrder, verifyMockPayment, listPaymentHistory };

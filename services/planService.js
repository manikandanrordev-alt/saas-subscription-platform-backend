const Plan = require('../models/Plan');
const AppError = require('../utils/AppError');

async function listActivePlans() {
  return Plan.find({ isActive: true }).sort({ pricePaise: 1 });
}

async function getPlanById(id) {
  const plan = await Plan.findById(id);
  if (!plan) throw new AppError('Plan not found', 404, 'NOT_FOUND');
  return plan;
}

async function createPlan(data) {
  const existing = await Plan.findOne({ key: data.key });
  if (existing) throw new AppError('Plan key already exists', 409, 'DUPLICATE_RESOURCE');
  return Plan.create(data);
}

async function updatePlan(id, data) {
  const plan = await Plan.findByIdAndUpdate(id, { ...data, $inc: { version: 1 } }, { new: true, runValidators: true });
  if (!plan) throw new AppError('Plan not found', 404, 'NOT_FOUND');
  return plan;
}

async function setPlanStatus(id, isActive) {
  const plan = await Plan.findByIdAndUpdate(id, { isActive }, { new: true });
  if (!plan) throw new AppError('Plan not found', 404, 'NOT_FOUND');
  return plan;
}

module.exports = { listActivePlans, getPlanById, createPlan, updatePlan, setPlanStatus };

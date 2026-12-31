const planService = require('../services/planService');

async function listPlans(_req, res, next) {
  try {
    const plans = await planService.listActivePlans();
    res.status(200).json({ success: true, data: plans });
  } catch (err) {
    next(err);
  }
}

async function getPlan(req, res, next) {
  try {
    const plan = await planService.getPlanById(req.params.id);
    res.status(200).json({ success: true, data: plan });
  } catch (err) {
    next(err);
  }
}

async function createPlan(req, res, next) {
  try {
    const plan = await planService.createPlan(req.body);
    res.status(201).json({ success: true, data: plan });
  } catch (err) {
    next(err);
  }
}

async function updatePlan(req, res, next) {
  try {
    const plan = await planService.updatePlan(req.params.id, req.body);
    res.status(200).json({ success: true, data: plan });
  } catch (err) {
    next(err);
  }
}

async function togglePlanStatus(req, res, next) {
  try {
    const plan = await planService.setPlanStatus(req.params.id, Boolean(req.body.isActive));
    res.status(200).json({ success: true, data: plan });
  } catch (err) {
    next(err);
  }
}

module.exports = { listPlans, getPlan, createPlan, updatePlan, togglePlanStatus };

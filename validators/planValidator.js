const Joi = require('joi');

const createPlanSchema = Joi.object({
  key: Joi.string().trim().lowercase().min(2).max(40).required(),
  name: Joi.string().trim().min(2).max(80).required(),
  description: Joi.string().trim().max(300).allow(''),
  pricePaise: Joi.number().integer().min(0).required(),
  limits: Joi.object({
    projects: Joi.number().integer().min(-1).required(),
    reportsPerMonth: Joi.number().integer().min(-1).required(),
    aiAnswersPerMonth: Joi.number().integer().min(0).required(),
  }).required(),
  features: Joi.object({
    advancedAnalytics: Joi.boolean().default(false),
    reportExport: Joi.boolean().default(false),
    aiSummaries: Joi.boolean().default(false),
  }).default({}),
});

const updatePlanSchema = createPlanSchema.fork(['key', 'name', 'pricePaise', 'limits'], (s) => s.optional());

const objectIdParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

module.exports = { createPlanSchema, updatePlanSchema, objectIdParamSchema };

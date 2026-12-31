const express = require('express');
const planController = require('../controllers/planController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { createPlanSchema, updatePlanSchema, objectIdParamSchema } = require('../validators/planValidator');

const router = express.Router();

router.get('/plans', planController.listPlans);
router.get('/plans/:id', validate(objectIdParamSchema, 'params'), planController.getPlan);

router.post('/admin/plans', authenticate, requireRole('admin'), validate(createPlanSchema), planController.createPlan);
router.patch(
  '/admin/plans/:id',
  authenticate,
  requireRole('admin'),
  validate(objectIdParamSchema, 'params'),
  validate(updatePlanSchema),
  planController.updatePlan
);
router.patch(
  '/admin/plans/:id/status',
  authenticate,
  requireRole('admin'),
  validate(objectIdParamSchema, 'params'),
  planController.togglePlanStatus
);

module.exports = router;

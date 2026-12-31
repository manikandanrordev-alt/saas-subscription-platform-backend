const express = require('express');
const reportController = require('../controllers/reportController');
const { authenticate } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { objectIdParamSchema } = require('../validators/planValidator');

const router = express.Router();

router.get('/', authenticate, reportController.list);
router.post('/', authenticate, reportController.create);
router.get('/:id/export', authenticate, validate(objectIdParamSchema, 'params'), reportController.exportOne);

module.exports = router;

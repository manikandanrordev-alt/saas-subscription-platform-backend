const express = require('express');
const notificationController = require('../controllers/notificationController');
const { authenticate } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { objectIdParamSchema } = require('../validators/planValidator');

const router = express.Router();

router.get('/', authenticate, notificationController.list);
router.patch('/:id/read', authenticate, validate(objectIdParamSchema, 'params'), notificationController.markRead);

module.exports = router;

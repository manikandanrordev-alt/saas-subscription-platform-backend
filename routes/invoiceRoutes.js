const express = require('express');
const invoiceController = require('../controllers/invoiceController');
const { authenticate } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { objectIdParamSchema } = require('../validators/planValidator');

const router = express.Router();

router.get('/', authenticate, invoiceController.list);
router.get('/:id', authenticate, validate(objectIdParamSchema, 'params'), invoiceController.getOne);
router.get('/:id/download', authenticate, validate(objectIdParamSchema, 'params'), invoiceController.download);

module.exports = router;

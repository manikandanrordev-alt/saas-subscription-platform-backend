const express = require('express');
const projectController = require('../controllers/projectController');
const { authenticate } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { objectIdParamSchema } = require('../validators/planValidator');

const router = express.Router();

router.get('/', authenticate, projectController.list);
router.post('/', authenticate, projectController.create);
router.patch('/:id', authenticate, validate(objectIdParamSchema, 'params'), projectController.update);
router.delete('/:id', authenticate, validate(objectIdParamSchema, 'params'), projectController.remove);

module.exports = router;

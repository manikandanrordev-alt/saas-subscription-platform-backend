const express = require('express');
const subscriptionController = require('../controllers/subscriptionController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/current', authenticate, subscriptionController.getCurrent);
router.get('/history', authenticate, subscriptionController.getHistory);
router.post('/cancel', authenticate, subscriptionController.cancel);
router.post('/downgrade', authenticate, subscriptionController.downgrade);

module.exports = router;

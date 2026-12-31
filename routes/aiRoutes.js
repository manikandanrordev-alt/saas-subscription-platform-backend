const express = require('express');
const aiController = require('../controllers/aiController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/chat', authenticate, aiController.chat);
router.get('/sessions', authenticate, aiController.listSessions);
router.post('/plan-recommendation', authenticate, aiController.recommendPlan);
router.post('/admin/knowledge', authenticate, requireRole('admin'), aiController.ingestKnowledge);

module.exports = router;

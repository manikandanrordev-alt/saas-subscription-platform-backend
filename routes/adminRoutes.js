const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/dashboard', authenticate, requireRole('admin'), adminController.dashboard);
router.get('/audit-logs', authenticate, requireRole('admin'), adminController.auditLogs);

module.exports = router;

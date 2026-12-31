const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/dashboard', authenticate, requireRole('admin'), adminController.dashboard);
router.get('/users', authenticate, requireRole('admin'), adminController.listUsers);
router.patch('/users/:id/status', authenticate, requireRole('admin'), adminController.updateUserStatus);
router.get('/ai/usage', authenticate, requireRole('admin'), adminController.aiUsage);
router.get('/audit-logs', authenticate, requireRole('admin'), adminController.auditLogs);

module.exports = router;

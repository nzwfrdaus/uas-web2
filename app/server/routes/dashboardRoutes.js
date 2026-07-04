const express = require('express');
const router = express.Router();
const { getDashboardStats, getRecentActivities } = require('../controllers/dashboardController');
const { authMiddleware } = require('../middleware/auth');

router.get('/stats', authMiddleware, getDashboardStats);
router.get('/activities', authMiddleware, getRecentActivities);

module.exports = router;

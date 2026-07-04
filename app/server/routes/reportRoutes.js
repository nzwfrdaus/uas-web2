const express = require('express');
const router = express.Router();
const { getMonthlyRevenue, getOccupancyRate, getPaymentSummary, getTenantList } = require('../controllers/reportController');
const { authMiddleware } = require('../middleware/auth');

router.get('/revenue', authMiddleware, getMonthlyRevenue);
router.get('/occupancy', authMiddleware, getOccupancyRate);
router.get('/payments', authMiddleware, getPaymentSummary);
router.get('/tenants', authMiddleware, getTenantList);

module.exports = router;

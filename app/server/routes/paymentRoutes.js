const express = require('express');
const router = express.Router();
const { getAllPayments, getPaymentById, createPayment, updatePayment, deletePayment, getOutstandingPayments, getTenantPaymentHistory } = require('../controllers/paymentController');
const { authMiddleware } = require('../middleware/auth');
const { paymentSchema, validate } = require('../utils/validation');

router.get('/outstanding', authMiddleware, getOutstandingPayments);
router.get('/tenant/:tenantId', authMiddleware, getTenantPaymentHistory);
router.get('/', authMiddleware, getAllPayments);
router.get('/:id', authMiddleware, getPaymentById);
router.post('/', authMiddleware, validate(paymentSchema), createPayment);
router.put('/:id', authMiddleware, validate(paymentSchema), updatePayment);
router.delete('/:id', authMiddleware, deletePayment);

module.exports = router;

const express = require('express');
const router = express.Router();
const { getAllTenants, getTenantById, createTenant, updateTenant, deleteTenant, checkOutTenant } = require('../controllers/tenantController');
const { authMiddleware } = require('../middleware/auth');
const { tenantSchema, validate } = require('../utils/validation');

router.get('/', authMiddleware, getAllTenants);
router.get('/:id', authMiddleware, getTenantById);
router.post('/', authMiddleware, validate(tenantSchema), createTenant);
router.put('/:id', authMiddleware, validate(tenantSchema), updateTenant);
router.delete('/:id', authMiddleware, deleteTenant);
router.patch('/:id/checkout', authMiddleware, checkOutTenant);

module.exports = router;

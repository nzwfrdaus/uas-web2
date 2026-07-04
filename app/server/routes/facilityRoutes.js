const express = require('express');
const router = express.Router();
const { getAllFacilities, getFacilityById, createFacility, updateFacility, deleteFacility, getAllFacilitiesList } = require('../controllers/facilityController');
const { authMiddleware } = require('../middleware/auth');
const { facilitySchema, validate } = require('../utils/validation');

router.get('/list', authMiddleware, getAllFacilitiesList);
router.get('/', authMiddleware, getAllFacilities);
router.get('/:id', authMiddleware, getFacilityById);
router.post('/', authMiddleware, validate(facilitySchema), createFacility);
router.put('/:id', authMiddleware, validate(facilitySchema), updateFacility);
router.delete('/:id', authMiddleware, deleteFacility);

module.exports = router;

const express = require('express');
const router = express.Router();
const { getAllRooms, getRoomById, createRoom, updateRoom, deleteRoom, getAvailableRooms, getRoomTypes } = require('../controllers/roomController');
const { authMiddleware } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { roomSchema, validate } = require('../utils/validation');

router.get('/available', authMiddleware, getAvailableRooms);
router.get('/types', authMiddleware, getRoomTypes);
router.get('/', authMiddleware, getAllRooms);
router.get('/:id', authMiddleware, getRoomById);
router.post('/', authMiddleware, upload.single('image'), validate(roomSchema), createRoom);
router.put('/:id', authMiddleware, upload.single('image'), validate(roomSchema), updateRoom);
router.delete('/:id', authMiddleware, deleteRoom);

module.exports = router;

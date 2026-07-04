const express = require('express');
const router = express.Router();
const { login, register, getProfile, updateProfile, changePassword } = require('../controllers/authController');
const { authMiddleware } = require('../middleware/auth');
const { loginSchema, validate } = require('../utils/validation');

router.post('/login', validate(loginSchema), login);
router.post('/register', register);
router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);
router.put('/change-password', authMiddleware, changePassword);

module.exports = router;

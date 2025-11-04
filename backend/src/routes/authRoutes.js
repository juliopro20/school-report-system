// backend/src/routes/authRoutes.js
const express = require('express');
const { registerClassMaster, login, logout } = require('../controllers/authController');

const router = express.Router();

router.post('/register', registerClassMaster); // Only for class masters
router.post('/login', login);                  // For class masters AND admin
router.post('/logout', logout);

module.exports = router;

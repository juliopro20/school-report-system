// backend/src/routes/dashboardRoutes.js
const express = require('express');
const { getClassMasterDashboard } = require('../controllers/dashboardController');
const { verifyToken } = require('../middleware/verifyToken');

const router = express.Router();

router.get('/class-master', verifyToken, getClassMasterDashboard);

module.exports = router;
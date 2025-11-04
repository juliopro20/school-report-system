const express = require('express');
const {
  getAllClasses,
  getClassMasterDashboard
} = require('../controllers/classController');

const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', getAllClasses);
router.get('/dashboard', auth, getClassMasterDashboard);

module.exports = router;
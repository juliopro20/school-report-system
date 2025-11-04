// src/routes/adminRoutes.js
const express = require('express');
const {
  getClassesStats,
  getStudentsStats,
  getReportsStats,
  createClassMaster,
  createClass,
  getAllUsers,
  getAllClasses
} = require('../controllers/adminController');

const router = express.Router();

// Stats
router.get('/stats/classes', getClassesStats);
router.get('/stats/students', getStudentsStats);
router.get('/stats/reports', getReportsStats);

// User/Class Management
router.post('/users/class-master', createClassMaster);
router.post('/classes', createClass);
router.get('/users', getAllUsers);
router.get('/classes', getAllClasses);

module.exports = router;
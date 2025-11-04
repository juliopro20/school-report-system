// src/routes/studentRoutes.js
const express = require('express');
const { 
  addStudent, 
  updateMarks, 
  getStudentsByClass,
  deleteStudent
} = require('../controllers/studentController'); // ← MUST EXPORT FUNCTIONS

const router = express.Router();

router.post('/', addStudent);
router.post('/:id/marks', updateMarks);
router.get('/class/:classId', getStudentsByClass);
router.delete('/:id', deleteStudent); // ← NOW DEFINED

module.exports = router;
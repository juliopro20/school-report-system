// backend/src/routes/reportCardRoutes.js
const express = require('express');
const { generatePDF, verifyReport, getReportPreview, generateAllReports } = require('../controllers/reportCardController');
const { verifyToken } = require('../middleware/verifyToken');

const router = express.Router();

// Protected: Generate PDF (only for authenticated users)
router.get('/:id/pdf', verifyToken, generatePDF);

// Public: Verify report card (no auth required)
router.get('/verify/:id', verifyReport);

router.get('/:id/preview', verifyToken, getReportPreview);

router.get('/class/:classId/all', verifyToken, generateAllReports);

module.exports = router;

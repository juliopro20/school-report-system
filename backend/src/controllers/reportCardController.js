// src/controllers/reportCardController.js
const Student = require('../models/Student');
const Class = require('../models/Class');
const { generateSignedPayload, verifyPayload } = require('../utils/qrGenerator');
const { generateReportCardPDF } = require('../utils/pdfGenerator'); // ← ONLY ONCE
const path = require('path');
const fs = require('fs');
const fsp = require('fs').promises;
const JSZip = require('jszip'); // ← ADD THIS FOR ZIP SUPPORT


// @desc    Generate and download PDF report card
// @route   GET /api/reportcard/:id/pdf
exports.generatePDF = async (req, res) => {
  try {
    const studentId = req.params.id;

    // Populate class info
    const student = await Student.findById(studentId).populate('class');
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Generate signed QR payload
    const payload = generateSignedPayload(
      student._id.toString(),
      student.marks,
      process.env.QR_SALT
    );

    // Verification URL (public endpoint)
    const verifyUrl = `${req.protocol}://${req.get('host')}/api/verify/${student._id}`;

    // PDF file path
    const fileName = `reportcard_${student._id}.pdf`;
    const filePath = path.join(__dirname, `../temp/${fileName}`);

    // Generate PDF
    await generateReportCardPDF(student, verifyUrl, filePath);

    // Send file
    res.download(filePath, fileName, (err) => {
      if (err) {
        console.error('PDF download error:', err);
      }
      // Clean up PDF file after download
      setTimeout(() => {
        fs.unlink(filePath).catch(() => {});
      }, 5000);
    });
  } catch (err) {
    console.error('PDF generation error:', err);
    res.status(500).json({ error: 'Failed to generate report card' });
  }
};

// @desc    Public verification endpoint
// @route   GET /api/verify/:id
exports.verifyReport = async (req, res) => {
  try {
    const studentId = req.params.id;
    const { hash } = req.query; // QR payload passed as query param

    const student = await Student.findById(studentId).populate('class');
    if (!student) {
      return res.status(404).json({ error: 'Report card not found' });
    }

    // If no hash provided → show verification page
    if (!hash) {
      return res.send(`
        <!DOCTYPE html>
        <html>
        <head><title>Verify Report Card</title></head>
        <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
          <h1>🔍 Report Card Verification</h1>
          <p>Student: <strong>${student.name}</strong></p>
          <p>Class: <strong>${student.class.className}</strong></p>
          <p>Average: <strong>${student.average}%</strong></p>
          <p>Status: <span style="color: #0d9488; font-weight: bold;">✅ VALID</span></p>
          <p><small>Generated on: ${new Date().toLocaleString()}</small></p>
        </body>
        </html>
      `);
    }

    // Verify hash
    const isValid = verifyPayload(studentId, hash, student.marks, process.env.QR_SALT);
    
    if (isValid) {
      res.json({ valid: true, student: { name: student.name, class: student.class.className, average: student.average } });
    } else {
      res.status(400).json({ valid: false, error: 'Invalid or tampered report card' });
    }
  } catch (err) {
    console.error('Verification error:', err);
    res.status(500).json({ error: 'Verification failed' });
  }
};

// src/controllers/reportCardController.js
// @desc    Get report card preview (no PDF)
// @route   GET /api/reportcard/:id/preview
exports.getReportPreview = async (req, res) => {
  try {
    const studentId = req.params.id;

    const student = await Student.findById(studentId).populate('class');
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json({
      student: {
        name: student.name,
        class: student.class.className,
        marks: student.marks,
        average: student.average
      }
    });
  } catch (err) {
    console.error('Preview error:', err);
    res.status(500).json({ error: 'Failed to load report preview' });
  }
};
// src/controllers/reportCardController.js
// backend/src/controllers/reportCardController.js

exports.generateAllReports = async (req, res) => {
  try {
    const { classId } = req.params;

    // Verify class master owns this class
    const classDoc = await Class.findById(classId);
    if (!classDoc || classDoc.classMaster.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const students = await Student.find({ class: classId }).populate('class');
    if (!students.length) {
      return res.status(404).json({ error: 'No students found' });
    }

    const zip = new JSZip();

    for (const student of students) {
      const fileName = `reportcard_${student.name.replace(/\s+/g, '_')}.pdf`;
      const filePath = `temp/${fileName}`;

      const verifyUrl = `${req.protocol}://${req.get('host')}/api/verify/${student._id}`;
      await generateReportCardPDF(student, verifyUrl, filePath);

      const fileContent = await fs.promises.readFile(filePath);
      zip.file(fileName, fileContent);

      await fs.promises.unlink(filePath);
    }

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });

    res.set('Content-Type', 'application/zip');
    res.set('Content-Disposition', `attachment; filename=reportcards_${classId}.zip`);
    res.send(zipBuffer);

  } catch (err) {
    res.status(500).json({ error: 'Failed to generate batch reports' });
  }
};
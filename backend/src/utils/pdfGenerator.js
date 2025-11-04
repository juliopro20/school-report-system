// backend/src/utils/pdfGenerator.js
const PDFDocument = require('pdfkit');
const fs = require('fs');
const fsp = require('fs').promises;
const path = require('path');
const { generateQRCodeFile } = require('./qrGenerator');

exports.generateReportCardPDF = async (student, qrCodeUrl, outputPath) => {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 60, bottom: 60, left: 60, right: 60 }
      });

      const writeStream = fs.createWriteStream(outputPath);
      doc.pipe(writeStream);

      // === HEADER ===
      doc
        .fillColor('#1e3a8a')
        .fontSize(28)
        .text('OFFICIAL REPORT CARD', { align: 'center' });
      doc.moveDown(0.5);

      // === STUDENT & CLASS INFO ===
      doc
        .fillColor('#000')
        .fontSize(14)
        .text(`Student: ${student.name}`, 60, doc.y)
        .text(`Class: ${student.class.className}`, 0, doc.y, { align: 'right' });
      doc.moveDown(0.5);

      // === REPORT ID ===
      doc
        .fontSize(10)
        .fillColor('#666')
        .text(`Report ID: RC-${student._id}`, 60, doc.y);
      doc.moveDown(1);

      // === TABLE HEADER ===
      const tableTop = doc.y;
      const leftCol = 60;
      const markCol = 300;
      const gradeCol = 400;

      doc
        .fillColor('#1e3a8a')
        .fontSize(12)
        .font('Helvetica-Bold')
        .text('Subject', leftCol, tableTop)
        .text('Mark', markCol, tableTop, { align: 'center' })
        .text('Grade', gradeCol, tableTop, { align: 'center' });

      // Divider line
      doc
        .strokeColor('#1e3a8a')
        .lineWidth(1)
        .moveTo(leftCol, tableTop + 20)
        .lineTo(500, tableTop + 20)
        .stroke();

      doc.moveDown(1.5);

      // === TABLE ROWS ===
      doc.fontSize(12).font('Helvetica').fillColor('#000');
      student.marks.forEach((m, index) => {
        const y = doc.y;
        doc
          .text(m.subject, leftCol, y)
          .text(m.mark, markCol, y, { align: 'center' })
          .text(m.grade, gradeCol, y, { align: 'center' });
        if (index < student.marks.length - 1) {
          doc.moveDown(0.6);
        }
      });

      doc.moveDown(1);

      // === OVERALL AVERAGE ===
      doc
        .fontSize(16)
        .fillColor('#0d9488')
        .font('Helvetica-Bold')
        .text(`Overall Average: ${student.average}%`, { align: 'center' });
      doc.moveDown(1);

      // === QR CODE SECTION ===
      doc
        .fontSize(12)
        .fillColor('#000')
        .font('Helvetica')
        .text('Scan QR Code to Verify Authenticity', { align: 'center' });
      doc.moveDown(0.5);

      // Generate and embed QR code
      const qrPath = path.join(__dirname, `../temp/qr_${student._id}.png`);
      await generateQRCodeFile({ url: qrCodeUrl, studentId: student._id.toString() }, qrPath);

      // Embed QR code — centered
      const qrSize = 120;
      const pageWidth = doc.page.width;
      const qrX = (pageWidth - qrSize) / 2;
      doc.image(qrPath, qrX, doc.y, { width: qrSize });

      // Finalize PDF
      doc.end();

      writeStream.on('finish', () => {
        fsp.unlink(qrPath).catch(() => {});
        resolve();
      });

      writeStream.on('error', (err) => {
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
};
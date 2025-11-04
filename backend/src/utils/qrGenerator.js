// backend/src/utils/qrGenerator.js
const crypto = require('crypto');
const QRCode = require('qrcode');

// Generate signed QR payload
exports.generateSignedPayload = (studentId, marks, salt) => {
  const data = `${studentId}|${JSON.stringify(marks)}|${salt}`;
  const hash = crypto.createHash('sha256').update(data).digest('hex');
  return { studentId, hash, timestamp: Date.now() };
};

// Verify QR payload
exports.verifyPayload = (studentId, receivedHash, marks, salt) => {
  const expectedData = `${studentId}|${JSON.stringify(marks)}|${salt}`;
  const expectedHash = crypto.createHash('sha256').update(expectedData).digest('hex');
  return receivedHash === expectedHash;
};

// Generate QR code as Data URL
exports.generateQRCodeDataUrl = async (payload) => {
  const payloadString = JSON.stringify(payload);
  return await QRCode.toDataURL(payloadString);
};

// Generate QR code as file (for PDF embedding)
exports.generateQRCodeFile = async (payload, filePath) => {
  const payloadString = JSON.stringify(payload);
  await QRCode.toFile(filePath, payloadString);
};
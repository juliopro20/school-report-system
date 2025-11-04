// backend/src/models/Student.js
const mongoose = require('mongoose');

const markSchema = new mongoose.Schema({
  subject: { type: String, required: true, trim: true },
  mark: { type: Number, required: true, min: 0, max: 100 },
  grade: { type: String, required: true }
});

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  class: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Class', 
    required: true 
  },
  marks: [markSchema],
  average: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
// backend/src/controllers/studentController.js
const Student = require('../models/Student');
const Class = require('../models/Class');
const { calculateGrade, calculateAverage } = require('../utils/gradeCalculator');

// @desc    Add new student
// @route   POST /api/students
exports.addStudent = async (req, res) => {
    try {
    const { name, classId } = req.body;

    // Find the class to get its subjects
    const classDoc = await Class.findById(classId);
    if (!classDoc) {
      return res.status(404).json({ error: 'Class not found' });
    }

    // Initialize marks array with all class subjects
    const marks = classDoc.subjects.map(subject => ({
      subject,
      mark: 0,
      grade: 'D'
    }));

    const newStudent = new Student({
      name,
      class: classId,
      marks,
      average: 0 // will be calculated later
    });

    await newStudent.save();

    res.status(201).json(newStudent);
  } catch (err) {
    console.error('Create student error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Update marks for student
// @route   POST /api/students/:id/marks
exports.updateMarks = async (req, res) => {
  try {
    const { id } = req.params;
    const { marks } = req.body;

    // Verify student belongs to class master's class
    const student = await Student.findById(id).populate('class');
    if (!student || student.class.classMaster.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Update marks
    for (let m of marks) {
      const index = student.marks.findIndex(item => item.subject === m.subject);
      if (index !== -1) {
        student.marks[index].mark = m.mark;
        student.marks[index].grade = calculateGrade(m.mark);
      }
    }

    // Recalculate average
    student.average = calculateAverage(student.marks);

    await student.save();
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get students by class
// @route   GET /api/students/class/:classId
exports.getStudentsByClass = async (req, res) => {
  try {
    const { classId } = req.params;
    const students = await Student.find({ class: classId })
      .sort({ average: -1 }) // High to low
      .populate('class');
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
exports.deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    // Verify student belongs to class master's class
    const student = await Student.findById(id).populate('class');
    if (!student || student.class.classMaster.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await Student.findByIdAndDelete(id);
    res.json({ success: true, message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};


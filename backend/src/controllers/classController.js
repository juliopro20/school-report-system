const Class = require('../models/Class');
const Student = require('../models/Student');
const User = require('../models/User');

// Define getAllClasses
function getAllClasses(req, res) {
  Class.find().select('className _id subjects')
    .then(classes => {
      res.json(classes);
    })
    .catch(err => {
      console.error('Get all classes error:', err.message);
      res.status(500).json({ error: 'Server error' });
    });
}

// Define getClassMasterDashboard
function getClassMasterDashboard(req, res) {
  const userId = req.user.id;

  User.findById(userId).select('assignedClass')
    .then(user => {
      if (!user || !user.assignedClass) {
        return res.status(404).json({ error: 'No assigned class found for user' });
      }

      return Class.findOne({ className: user.assignedClass }).select('className _id subjects');
    })
    .then(classDoc => {
      if (!classDoc) {
        return res.status(404).json({ error: 'Class not found in system' });
      }

      return Student.find({ class: classDoc._id }).select('name average marks')
        .then(students => {
          const totalAverage = students.reduce((sum, student) => sum + (student.average || 0), 0);
          const classAverage = students.length > 0 ? parseFloat((totalAverage / students.length).toFixed(2)) : 0;

          const sortedStudents = students.map(student => ({
            ...student.toObject(),
            editing: false
          })).sort((a, b) => b.average - a.average);

          res.json({
            class: classDoc,
            students: sortedStudents,
            classAverage,
            stats: {
              students: students.length,
              reports: 0
            }
          });
        });
    })
    .catch(err => {
      console.error('Get class master dashboard error:', err);
      res.status(500).json({ error: 'Server error loading dashboard' });
    });
}

// Export functions
module.exports = {
  getAllClasses,
  getClassMasterDashboard
};
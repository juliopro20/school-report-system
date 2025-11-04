// @desc    Get class master dashboard data (class + students + stats)
// @route   GET /api/class-master/dashboard
exports.getClassMasterDashboard = async (req, res) => {
  try {
    // Get user ID from JWT (via auth middleware)
    const userId = req.user.id;

    // Find user to get assigned class name
    const user = await User.findById(userId).select('assignedClass');
    if (!user || !user.assignedClass) {
      return res.status(404).json({ error: 'No assigned class found for user' });
    }

    // Find class by name
    const classDoc = await Class.findOne({ className: user.assignedClass }).select('className _id subjects');
    if (!classDoc) {
      return res.status(404).json({ error: 'Class not found in system' });
    }

    // Find all students in this class
    const students = await Student.find({ class: classDoc._id }).select('name average marks');

    // Calculate class average
    const totalAverage = students.reduce((sum, student) => sum + (student.average || 0), 0);
    const classAverage = students.length > 0 ? parseFloat((totalAverage / students.length).toFixed(2)) : 0;

    // Sort students by average (high to low)
    const sortedStudents = students.map(student => ({
      ...student.toObject(),
      editing: false
    })).sort((a, b) => b.average - a.average);

    // Send response
    res.json({
      class: classDoc,
      students: sortedStudents,
      classAverage,
      stats: {
        students: students.length,
        reports: 0 // You can calculate real reports later if needed
      }
    });

  } catch (err) {
    console.error('Get class master dashboard error:', err);
    res.status(500).json({ error: 'Server error loading dashboard' });
  }
};
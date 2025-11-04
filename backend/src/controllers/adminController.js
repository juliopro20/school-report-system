// src/controllers/adminController.js
const bcrypt = require('bcryptjs');
const User = require('../models/User'); // ← ADD THIS
const Class = require('../models/Class'); // ← ADD THIS
const Student = require('../models/Student'); // ← ADD THIS

// @desc    Get admin stats - classes
// @route   GET /api/admin/stats/classes
exports.getClassesStats = async (req, res) => {
  try {
    const count = await Class.countDocuments();
    res.json({ count });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get admin stats - students
// @route   GET /api/admin/stats/students
exports.getStudentsStats = async (req, res) => {
  try {
    const count = await Student.countDocuments();
    res.json({ count });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get admin stats - reports (students with marks entered)
// @route   GET /api/admin/stats/reports
exports.getReportsStats = async (req, res) => {
  try {
    const count = await Student.countDocuments({
      "marks.mark": { $gt: 0 }
    });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Create class master
// @route   POST /api/admin/users/class-master
exports.createClassMaster = async (req, res) => {
  try {
    const { name, username, password, assignedClass } = req.body;

    const existingUser = await User.findOne({ username: username.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = new User({
      name,
      username: username.toLowerCase(),
      password: hashedPassword,
      role: 'class_master',
      assignedClass
    });

    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create class master' });
  }
};

// @desc    Create class
// @route   POST /api/admin/classes
exports.createClass = async (req, res) => {
  try {
    const { className, subjects } = req.body;

    const existingClass = await Class.findOne({ className });
    if (existingClass) {
      return res.status(400).json({ error: 'Class already exists' });
    }

    const newClass = new Class({
      className,
      subjects,
      classMaster: req.user.id
    });

    await newClass.save();
    res.status(201).json(newClass);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create class' });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load users' });
  }
};

// @desc    Get all classes
// @route   GET /api/admin/classes
exports.getAllClasses = async (req, res) => {
  try {
    const classes = await Class.find().populate('classMaster');
    res.json(classes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load classes' });
  }
};
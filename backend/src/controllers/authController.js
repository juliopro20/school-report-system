// backend/src/controllers/authController.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const Class = require('../models/Class'); 

// @desc    Register Class Master
// @route   POST /api/auth/register
exports.registerClassMaster = async (req, res) => {
  try {
    const { name, username, password, assignedClass } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ username: username.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    // Check if class is already assigned to another class master
    const existingClassMaster = await User.findOne({
      role: 'class_master',
      assignedClass: assignedClass
    });

    if (existingClassMaster) {
      return res.status(400).json({ 
        error: `Class "${assignedClass}" is already assigned to another class master` 
      });
    }

    // 👉 CHECK IF CLASS DOCUMENT EXISTS
    let classDoc = await Class.findOne({ className: assignedClass });

    // 👉 IF NOT, CREATE IT
    if (!classDoc) {
      classDoc = new Class({
        className: assignedClass,
        subjects: [] // Start with no subjects — class master will add them later
      });
      await classDoc.save();
      console.log(`✅ Created new class: ${assignedClass}`);
    }

    // Create new class master user
    const user = new User({
      name,
      username: username.toLowerCase(),
      password,
      role: 'class_master',
      assignedClass
    });

    await user.save();

    // Create JWT
    const token = jwt.sign(
      { 
        id: user._id, 
        username: user.username, 
        role: user.role, 
        assignedClass: user.assignedClass 
      },
      process.env.JWT_SECRET,
      { expiresIn: '4h' }
    );

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 4 * 60 * 60 * 1000
    });

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        role: user.role,
        assignedClass: user.assignedClass
      }
    });

  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
};

// @desc    Login (Class Master or Admin)
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find user
    const user = await User.findOne({ username: username.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Create JWT
    const token = jwt.sign(
      { 
        id: user._id, 
        username: user.username, 
        role: user.role, 
        assignedClass: user.assignedClass,     // ← Keep this for UI
        assignedClass: user.role === 'class_master' ? user.assignedClass : undefined 
      },
      process.env.JWT_SECRET,
      { expiresIn: '4h' }
    );

    // ✅ SET COOKIE — THIS MUST HAPPEN FOR ALL USERS
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 4 * 60 * 60 * 1000
    });

    // ✅ SEND USER DATA — ANGULAR WILL STORE IT IN localStorage
    res.json({
      success: true,
      token:token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        role: user.role,
        assignedClass: user.role === 'class_master' ? user.assignedClass : null
      }
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
};
// @desc    Logout
// @route   POST /api/auth/logout
exports.logout = (req, res) => {
  res.clearCookie('token');
  res.json({ success: true });
};
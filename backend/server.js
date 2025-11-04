// backend/server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? 'https://your-angular-app.com' 
    : 'http://localhost:4200',
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err));

// Import routes — DECLARE EACH ONLY ONCE
const authRoutes = require('./src/routes/authRoutes');
const classRoutes = require('./src/routes/classRoutes');
const studentRoutes = require('./src/routes/studentRoutes');
const reportCardRoutes = require('./src/routes/reportCardRoutes');
const adminRoutes = require('./src/routes/adminRoutes'); // ← MAKE SURE THIS IS CORRECT
const dashboardRoutes = require('./src/routes/dashboardRoutes');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/class-master', classRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/reportcard', reportCardRoutes);
app.use('/api/admin', adminRoutes); // ← MAKE SURE adminRoutes IS DEFINED
app.use('/api/dashboard', dashboardRoutes);

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
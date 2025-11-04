// backend/seedAdmin.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const seedAdmin = async () => {
  try {
    // Connect silently
    await mongoose.connect(process.env.MONGO_URI);

    const db = mongoose.connection.db;
    const users = db.collection('users');

    // Delete existing admin
    await users.deleteOne({ username: 'admin' });

    // Define and hash password
    const plainPassword = 'Admin@123';
    const hashedPassword = await bcrypt.hash(plainPassword, 12);

    // Insert new admin
    const result = await users.insertOne({
      name: 'System Administrator',
      username: 'admin',
      password: hashedPassword,
      role: 'admin',
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Verify by fetching and comparing
    const savedAdmin = await users.findOne({ _id: result.insertedId });
    const isMatch = await bcrypt.compare(plainPassword, savedAdmin.password);

    if (!isMatch) {
      throw new Error('Password verification failed after save');
    }

    // Exit silently on success
    process.exit(0);
  } catch (err) {
    // Only log on error
    console.error('❌ Admin seeding failed:', err.message);
    process.exit(1);
  }
};

seedAdmin();
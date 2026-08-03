/**
 * Create admin user without touching other data.
 * Run via Railway env:  railway run node src/utils/createAdmin.js
 */
const sequelize = require('../config/db');
const { User } = require('../models');
const bcrypt = require('bcryptjs');

const run = async () => {
  try {
    await sequelize.authenticate();
    const email = 'admin@hostel.com';

    let user = await User.scope('withPassword').findOne({ where: { email } });
    if (user) {
      user.password = await bcrypt.hash('admin123', 12);
      user.role = 'admin';
      user.isActive = true;
      await user.save();
      console.log('Admin already existed — password reset to admin123');
    } else {
      await User.create({
        name: 'Admin User',
        email,
        password: 'admin123',
        role: 'admin',
        phone: '0300-1234567',
        isActive: true,
      });
      console.log('Admin created: admin@hostel.com / admin123');
    }
    process.exit(0);
  } catch (e) {
    console.error('Failed:', e);
    process.exit(1);
  }
};

run();
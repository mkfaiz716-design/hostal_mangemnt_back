const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const MessSchedule = sequelize.define('MessSchedule', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  day: {
    type: DataTypes.ENUM('Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'),
    allowNull: false,
    unique: true,
  },
  breakfast: {
    type: DataTypes.STRING(500),
    allowNull: false,
  },
  lunch: {
    type: DataTypes.STRING(500),
    allowNull: false,
  },
  dinner: {
    type: DataTypes.STRING(500),
    allowNull: false,
  },
  breakfastTime: {
    type: DataTypes.STRING(20),
    defaultValue: '7:00 AM - 9:00 AM',
  },
  lunchTime: {
    type: DataTypes.STRING(20),
    defaultValue: '1:00 PM - 3:00 PM',
  },
  dinnerTime: {
    type: DataTypes.STRING(20),
    defaultValue: '7:00 PM - 9:00 PM',
  },
  note: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
}, {
  tableName: 'mess_schedules',
});

module.exports = MessSchedule;

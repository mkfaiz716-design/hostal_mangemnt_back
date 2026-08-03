const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Student = sequelize.define('Student', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
  },
  cnic: {
    type: DataTypes.STRING(20),
    allowNull: true,
    unique: true,
  },
  guardianName: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  guardianPhone: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  roomId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  admissionDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'graduated'),
    defaultValue: 'active',
  },
  photoUrl: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
}, {
  tableName: 'students',
});

module.exports = Student;

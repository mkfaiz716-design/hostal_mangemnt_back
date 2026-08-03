const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const RoomAllocation = sequelize.define('RoomAllocation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  studentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  roomId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  allocatedDate: {
    type: DataTypes.DATEONLY,
    defaultValue: DataTypes.NOW,
  },
  vacatedDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  isCurrent: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  tableName: 'room_allocations',
});

module.exports = RoomAllocation;

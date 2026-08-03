const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Invoice = sequelize.define('Invoice', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  feeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
  },
  invoiceNumber: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
  },
  issuedDate: {
    type: DataTypes.DATEONLY,
    defaultValue: DataTypes.NOW,
  },
  breakdown: {
    type: DataTypes.JSON,
    defaultValue: {},
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
}, {
  tableName: 'invoices',
});

module.exports = Invoice;

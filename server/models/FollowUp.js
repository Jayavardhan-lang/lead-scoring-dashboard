const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FollowUp = sequelize.define('FollowUp', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  leadId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'leads',
      key: 'id',
    },
  },
  note: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Follow-up note is required' },
    },
  },
  followUpDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    validate: {
      isDate: { msg: 'Please provide a valid date' },
    },
  },
  status: {
    type: DataTypes.ENUM('Pending', 'Completed', 'Missed'),
    defaultValue: 'Pending',
    allowNull: false,
  },
}, {
  tableName: 'follow_ups',
  timestamps: true,
  underscored: true,
});

module.exports = FollowUp;

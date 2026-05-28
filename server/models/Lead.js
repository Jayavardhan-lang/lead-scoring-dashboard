const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { calculateScore } = require('../utils/scoreCalculator');

const Lead = sequelize.define('Lead', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  fullName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Full name is required' },
    },
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Phone number is required' },
    },
  },
  email: {
    type: DataTypes.STRING(150),
    allowNull: true,
    validate: {
      isEmail: { msg: 'Please provide a valid email address' },
    },
  },
  budget: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: true,
    defaultValue: 0,
    validate: {
      min: { args: [0], msg: 'Budget cannot be negative' },
    },
  },
  interestedProperty: {
    type: DataTypes.STRING(200),
    allowNull: true,
  },
  urgency: {
    type: DataTypes.ENUM('Low', 'Medium', 'High'),
    defaultValue: 'Low',
    allowNull: false,
  },
  questionsAsked: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false,
    validate: {
      min: { args: [0], msg: 'Questions asked cannot be negative' },
    },
  },
  siteVisitInterest: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false,
  },
  returningCustomer: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false,
  },
  score: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false,
  },
  category: {
    type: DataTypes.ENUM('Hot', 'Warm', 'Cold'),
    defaultValue: 'Cold',
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('New', 'Contacted', 'Follow Up', 'Converted', 'Closed'),
    defaultValue: 'New',
    allowNull: false,
  },
  assignedAgentId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'agents',
      key: 'id',
    },
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'leads',
  timestamps: true,
  underscored: true,
  hooks: {
    beforeCreate: (lead) => {
      const { score, category } = calculateScore(lead);
      lead.score = score;
      lead.category = category;
    },
    beforeUpdate: (lead) => {
      const { score, category } = calculateScore(lead);
      lead.score = score;
      lead.category = category;
    },
  },
});

module.exports = Lead;

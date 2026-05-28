const sequelize = require('../config/database');
const User = require('./User');
const Agent = require('./Agent');
const Lead = require('./Lead');
const FollowUp = require('./FollowUp');

// ─── Associations ─────────────────────────────────────────────────────────────

// Agent → Lead (One agent has many leads)
Agent.hasMany(Lead, {
  foreignKey: 'assignedAgentId',
  as: 'leads',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE',
});
Lead.belongsTo(Agent, {
  foreignKey: 'assignedAgentId',
  as: 'agent',
});

// Lead → FollowUp (One lead has many follow-ups)
Lead.hasMany(FollowUp, {
  foreignKey: 'leadId',
  as: 'followUps',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
FollowUp.belongsTo(Lead, {
  foreignKey: 'leadId',
  as: 'lead',
});

module.exports = {
  sequelize,
  User,
  Agent,
  Lead,
  FollowUp,
};

const { Agent, Lead, sequelize } = require('../models');
const { Op } = require('sequelize');

// GET /api/agents
const getAgents = async (req, res, next) => {
  try {
    const agents = await Agent.findAll({
      include: [{
        model: Lead,
        as: 'leads',
        attributes: ['id', 'status', 'category', 'score'],
      }],
      order: [['createdAt', 'DESC']],
    });

    // Compute stats for each agent
    const agentsWithStats = agents.map(agent => {
      const agentData = agent.toJSON();
      const leads = agentData.leads || [];
      agentData.totalAssignedLeads = leads.length;
      agentData.convertedLeads = leads.filter(l => l.status === 'Converted').length;
      agentData.hotLeads = leads.filter(l => l.category === 'Hot').length;
      delete agentData.leads;
      return agentData;
    });

    // Sort by converted leads (leaderboard)
    agentsWithStats.sort((a, b) => b.convertedLeads - a.convertedLeads);

    res.status(200).json({
      success: true,
      data: { agents: agentsWithStats },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/agents/:id
const getAgent = async (req, res, next) => {
  try {
    const agent = await Agent.findByPk(req.params.id, {
      include: [{
        model: Lead,
        as: 'leads',
        attributes: ['id', 'fullName', 'phone', 'category', 'status', 'score', 'createdAt'],
        order: [['createdAt', 'DESC']],
      }],
    });

    if (!agent) {
      return res.status(404).json({ success: false, message: 'Agent not found.' });
    }

    const agentData = agent.toJSON();
    agentData.totalAssignedLeads = agentData.leads.length;
    agentData.convertedLeads = agentData.leads.filter(l => l.status === 'Converted').length;

    res.status(200).json({ success: true, data: { agent: agentData } });
  } catch (error) {
    next(error);
  }
};

// POST /api/agents
const createAgent = async (req, res, next) => {
  try {
    const { name, email, phone } = req.body;

    const existing = await Agent.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Agent with this email already exists.' });
    }

    const agent = await Agent.create({ name, email, phone });
    res.status(201).json({
      success: true,
      message: 'Agent created successfully',
      data: { agent },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/agents/:id
const updateAgent = async (req, res, next) => {
  try {
    const agent = await Agent.findByPk(req.params.id);
    if (!agent) {
      return res.status(404).json({ success: false, message: 'Agent not found.' });
    }
    await agent.update(req.body);
    res.status(200).json({ success: true, message: 'Agent updated successfully', data: { agent } });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/agents/:id
const deleteAgent = async (req, res, next) => {
  try {
    const agent = await Agent.findByPk(req.params.id);
    if (!agent) {
      return res.status(404).json({ success: false, message: 'Agent not found.' });
    }
    await agent.destroy();
    res.status(200).json({ success: true, message: 'Agent deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAgents, getAgent, createAgent, updateAgent, deleteAgent };

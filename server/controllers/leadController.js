const { Op } = require('sequelize');
const { Lead, Agent, FollowUp } = require('../models');
const { getScoreBreakdown } = require('../utils/scoreCalculator');

// GET /api/leads
const getLeads = async (req, res, next) => {
  try {
    const {
      page = 1, limit = 10, search, category, status,
      urgency, agentId, minBudget, maxBudget,
      startDate, endDate, sortBy = 'createdAt', sortOrder = 'DESC',
    } = req.query;

    const where = {};
    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Search
    if (search) {
      where[Op.or] = [
        { fullName: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    // Filters
    if (category) where.category = category;
    if (status) where.status = status;
    if (urgency) where.urgency = urgency;
    if (agentId) where.assignedAgentId = agentId;
    if (minBudget || maxBudget) {
      where.budget = {};
      if (minBudget) where.budget[Op.gte] = parseFloat(minBudget);
      if (maxBudget) where.budget[Op.lte] = parseFloat(maxBudget);
    }
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = new Date(startDate);
      if (endDate) where.createdAt[Op.lte] = new Date(endDate + 'T23:59:59');
    }

    const validSortColumns = ['createdAt', 'updatedAt', 'score', 'budget', 'fullName', 'status'];
    const sortColumn = validSortColumns.includes(sortBy) ? sortBy : 'createdAt';
    const order = [[ sortColumn, sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC']];

    const { count, rows } = await Lead.findAndCountAll({
      where,
      include: [{ model: Agent, as: 'agent', attributes: ['id', 'name', 'email', 'phone'] }],
      limit: parseInt(limit),
      offset,
      order,
      distinct: true,
    });

    res.status(200).json({
      success: true,
      data: {
        leads: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/leads/:id
const getLead = async (req, res, next) => {
  try {
    const lead = await Lead.findByPk(req.params.id, {
      include: [
        { model: Agent, as: 'agent', attributes: ['id', 'name', 'email', 'phone'] },
        { model: FollowUp, as: 'followUps', order: [['createdAt', 'DESC']] },
      ],
    });
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }
    res.status(200).json({ success: true, data: { lead } });
  } catch (error) {
    next(error);
  }
};

// POST /api/leads
const createLead = async (req, res, next) => {
  try {
    const lead = await Lead.create(req.body);

    const fullLead = await Lead.findByPk(lead.id, {
      include: [{ model: Agent, as: 'agent', attributes: ['id', 'name', 'email'] }],
    });

    res.status(201).json({
      success: true,
      message: `Lead created successfully! Category: ${lead.category} (Score: ${lead.score})`,
      data: { lead: fullLead },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/leads/:id
const updateLead = async (req, res, next) => {
  try {
    const lead = await Lead.findByPk(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }

    await lead.update(req.body);

    const updatedLead = await Lead.findByPk(lead.id, {
      include: [{ model: Agent, as: 'agent', attributes: ['id', 'name', 'email'] }],
    });

    res.status(200).json({
      success: true,
      message: 'Lead updated successfully',
      data: { lead: updatedLead },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/leads/:id
const deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findByPk(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }

    await lead.destroy();
    res.status(200).json({ success: true, message: 'Lead deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// GET /api/leads/:id/score-breakdown
const getScoreBreakdownController = async (req, res, next) => {
  try {
    const lead = await Lead.findByPk(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }
    const breakdown = getScoreBreakdown(lead);
    res.status(200).json({ success: true, data: breakdown });
  } catch (error) {
    next(error);
  }
};

module.exports = { getLeads, getLead, createLead, updateLead, deleteLead, getScoreBreakdownController };

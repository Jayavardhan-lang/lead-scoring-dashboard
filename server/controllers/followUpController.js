const { FollowUp, Lead } = require('../models');

// POST /api/followups
const createFollowUp = async (req, res, next) => {
  try {
    const { leadId, note, followUpDate, status } = req.body;

    const lead = await Lead.findByPk(leadId);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }

    const followUp = await FollowUp.create({ leadId, note, followUpDate, status: status || 'Pending' });

    res.status(201).json({
      success: true,
      message: 'Follow-up added successfully',
      data: { followUp },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/followups/:leadId
const getFollowUps = async (req, res, next) => {
  try {
    const { leadId } = req.params;

    const lead = await Lead.findByPk(leadId);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found.' });
    }

    const followUps = await FollowUp.findAll({
      where: { leadId },
      order: [['createdAt', 'DESC']],
    });

    res.status(200).json({ success: true, data: { followUps } });
  } catch (error) {
    next(error);
  }
};

// PUT /api/followups/:id
const updateFollowUp = async (req, res, next) => {
  try {
    const followUp = await FollowUp.findByPk(req.params.id);
    if (!followUp) {
      return res.status(404).json({ success: false, message: 'Follow-up not found.' });
    }
    await followUp.update(req.body);
    res.status(200).json({ success: true, message: 'Follow-up updated', data: { followUp } });
  } catch (error) {
    next(error);
  }
};

// GET /api/followups/missed
const getMissedFollowUps = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const { Op } = require('sequelize');

    const missed = await FollowUp.findAll({
      where: {
        status: 'Pending',
        followUpDate: { [Op.lt]: today },
      },
      include: [{ model: Lead, as: 'lead', attributes: ['id', 'fullName', 'phone', 'category'] }],
      order: [['followUpDate', 'ASC']],
    });

    res.status(200).json({ success: true, data: { followUps: missed } });
  } catch (error) {
    next(error);
  }
};

module.exports = { createFollowUp, getFollowUps, updateFollowUp, getMissedFollowUps };

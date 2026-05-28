const { Lead, Agent, FollowUp, sequelize } = require('../models');
const { Op, fn, col, literal } = require('sequelize');

// GET /api/dashboard/stats
const getDashboardStats = async (req, res, next) => {
  try {
    const totalLeads = await Lead.count();
    const hotLeads = await Lead.count({ where: { category: 'Hot' } });
    const warmLeads = await Lead.count({ where: { category: 'Warm' } });
    const coldLeads = await Lead.count({ where: { category: 'Cold' } });
    const convertedLeads = await Lead.count({ where: { status: 'Converted' } });
    const totalAgents = await Agent.count();

    // Monthly lead data for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const monthlyLeads = await Lead.findAll({
      attributes: [
        [fn('YEAR', col('created_at')), 'year'],
        [fn('MONTH', col('created_at')), 'month'],
        [fn('COUNT', col('id')), 'count'],
        [fn('SUM', literal("CASE WHEN status = 'Converted' THEN 1 ELSE 0 END")), 'conversions'],
      ],
      where: { createdAt: { [Op.gte]: sixMonthsAgo } },
      group: [fn('YEAR', col('created_at')), fn('MONTH', col('created_at'))],
      order: [[fn('YEAR', col('created_at')), 'ASC'], [fn('MONTH', col('created_at')), 'ASC']],
      raw: true,
    });

    // Format monthly data
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedMonthly = monthlyLeads.map(m => ({
      month: monthNames[parseInt(m.month) - 1],
      year: m.year,
      leads: parseInt(m.count),
      conversions: parseInt(m.conversions),
    }));

    // Recent leads
    const recentLeads = await Lead.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      include: [{ model: Agent, as: 'agent', attributes: ['id', 'name'] }],
    });

    res.status(200).json({
      success: true,
      data: {
        stats: { totalLeads, hotLeads, warmLeads, coldLeads, convertedLeads, totalAgents },
        monthlyLeads: formattedMonthly,
        recentLeads,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };

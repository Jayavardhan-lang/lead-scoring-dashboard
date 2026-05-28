/**
 * Lead Scoring Engine
 * Calculates lead score and category based on behavior signals
 */

/**
 * Calculate lead score based on input fields
 * @param {Object} data - Lead data fields
 * @returns {{ score: number, category: string }}
 */
const calculateScore = (data) => {
  let score = 0;

  const budget = parseFloat(data.budget) || 0;
  const urgency = data.urgency || 'Low';
  const siteVisitInterest = data.siteVisitInterest === true || data.siteVisitInterest === 'true' || data.siteVisitInterest === 1;
  const questionsAsked = parseInt(data.questionsAsked) || 0;
  const returningCustomer = data.returningCustomer === true || data.returningCustomer === 'true' || data.returningCustomer === 1;

  // ─── Budget Scoring ──────────────────────────────────────────────────
  const ONE_CRORE = 10000000;   // 1 Crore in rupees
  const FIFTY_LAKHS = 5000000; // 50 Lakhs in rupees

  if (budget >= ONE_CRORE) {
    score += 50;
  } else if (budget >= FIFTY_LAKHS) {
    score += 30;
  }

  // ─── Urgency Scoring ─────────────────────────────────────────────────
  if (urgency === 'High') {
    score += 25;
  } else if (urgency === 'Medium') {
    score += 15;
  }
  // Low urgency adds 0 points

  // ─── Site Visit Interest ─────────────────────────────────────────────
  if (siteVisitInterest) {
    score += 25;
  }

  // ─── Questions Asked ─────────────────────────────────────────────────
  if (questionsAsked > 5) {
    score += 20;
  }

  // ─── Returning Customer ───────────────────────────────────────────────
  if (returningCustomer) {
    score += 15;
  }

  // ─── Category Assignment ─────────────────────────────────────────────
  let category;
  if (score >= 80) {
    category = 'Hot';
  } else if (score >= 50) {
    category = 'Warm';
  } else {
    category = 'Cold';
  }

  return { score, category };
};

/**
 * Get score breakdown for display purposes
 * @param {Object} data - Lead data fields
 * @returns {Object} Detailed breakdown of score contributions
 */
const getScoreBreakdown = (data) => {
  const breakdown = [];
  let total = 0;

  const budget = parseFloat(data.budget) || 0;
  const ONE_CRORE = 10000000;
  const FIFTY_LAKHS = 5000000;

  if (budget >= ONE_CRORE) {
    breakdown.push({ label: 'Budget > 1 Crore', points: 50 });
    total += 50;
  } else if (budget >= FIFTY_LAKHS) {
    breakdown.push({ label: 'Budget > 50 Lakhs', points: 30 });
    total += 30;
  }

  if (data.urgency === 'High') {
    breakdown.push({ label: 'High Urgency', points: 25 });
    total += 25;
  } else if (data.urgency === 'Medium') {
    breakdown.push({ label: 'Medium Urgency', points: 15 });
    total += 15;
  }

  const siteVisit = data.siteVisitInterest === true || data.siteVisitInterest === 'true' || data.siteVisitInterest === 1;
  if (siteVisit) {
    breakdown.push({ label: 'Site Visit Interest', points: 25 });
    total += 25;
  }

  const questions = parseInt(data.questionsAsked) || 0;
  if (questions > 5) {
    breakdown.push({ label: 'More than 5 Questions Asked', points: 20 });
    total += 20;
  }

  const returning = data.returningCustomer === true || data.returningCustomer === 'true' || data.returningCustomer === 1;
  if (returning) {
    breakdown.push({ label: 'Returning Customer', points: 15 });
    total += 15;
  }

  return { breakdown, total };
};

module.exports = { calculateScore, getScoreBreakdown };

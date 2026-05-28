/**
 * Client-side score preview calculator (mirrors server logic)
 * Used for real-time score display in forms
 */

const ONE_CRORE = 10000000;
const FIFTY_LAKHS = 5000000;

export const calculatePreviewScore = (data) => {
  let score = 0;
  const breakdown = [];

  const budget = parseFloat(data.budget) || 0;
  if (budget >= ONE_CRORE) {
    score += 50; breakdown.push({ label: 'Budget > 1 Crore', pts: 50, color: 'text-emerald-400' });
  } else if (budget >= FIFTY_LAKHS) {
    score += 30; breakdown.push({ label: 'Budget > 50 Lakhs', pts: 30, color: 'text-emerald-400' });
  }

  if (data.urgency === 'High') {
    score += 25; breakdown.push({ label: 'High Urgency', pts: 25, color: 'text-orange-400' });
  } else if (data.urgency === 'Medium') {
    score += 15; breakdown.push({ label: 'Medium Urgency', pts: 15, color: 'text-yellow-400' });
  }

  if (data.siteVisitInterest === true || data.siteVisitInterest === 'true') {
    score += 25; breakdown.push({ label: 'Site Visit Interest', pts: 25, color: 'text-blue-400' });
  }

  const questions = parseInt(data.questionsAsked) || 0;
  if (questions > 5) {
    score += 20; breakdown.push({ label: `${questions} Questions Asked`, pts: 20, color: 'text-purple-400' });
  }

  if (data.returningCustomer === true || data.returningCustomer === 'true') {
    score += 15; breakdown.push({ label: 'Returning Customer', pts: 15, color: 'text-pink-400' });
  }

  const category = score >= 80 ? 'Hot' : score >= 50 ? 'Warm' : 'Cold';
  return { score, category, breakdown };
};

export const formatBudget = (amount) => {
  if (!amount) return '—';
  const num = parseFloat(amount);
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)} L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`;
  return `₹${num}`;
};

export const getCategoryColor = (category) => {
  switch (category) {
    case 'Hot': return { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30', dot: 'bg-red-400' };
    case 'Warm': return { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/30', dot: 'bg-amber-400' };
    case 'Cold': return { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30', dot: 'bg-blue-400' };
    default: return { bg: 'bg-dark-700', text: 'text-dark-400', border: 'border-dark-600', dot: 'bg-dark-400' };
  }
};

export const getStatusColor = (status) => {
  const map = {
    'New': 'bg-blue-500/20 text-blue-400',
    'Contacted': 'bg-purple-500/20 text-purple-400',
    'Follow Up': 'bg-yellow-500/20 text-yellow-400',
    'Converted': 'bg-green-500/20 text-green-400',
    'Closed': 'bg-dark-700 text-dark-400',
  };
  return map[status] || 'bg-dark-700 text-dark-400';
};

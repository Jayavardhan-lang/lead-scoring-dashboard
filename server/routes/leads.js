const express = require('express');
const { body } = require('express-validator');
const {
  getLeads, getLead, createLead, updateLead, deleteLead, getScoreBreakdownController,
} = require('../controllers/leadController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

const leadValidation = [
  body('fullName').notEmpty().trim().withMessage('Full name is required'),
  body('phone').notEmpty().trim().withMessage('Phone number is required'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('budget').optional().isNumeric().withMessage('Budget must be a number'),
  body('urgency').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid urgency'),
  body('questionsAsked').optional().isInt({ min: 0 }).withMessage('Questions asked must be a non-negative integer'),
  body('siteVisitInterest').optional().isBoolean().withMessage('Site visit interest must be boolean'),
  body('returningCustomer').optional().isBoolean().withMessage('Returning customer must be boolean'),
  body('status').optional().isIn(['New', 'Contacted', 'Follow Up', 'Converted', 'Closed']).withMessage('Invalid status'),
  validate,
];

router.get('/', getLeads);
router.get('/:id', getLead);
router.get('/:id/score-breakdown', getScoreBreakdownController);
router.post('/', leadValidation, createLead);
router.put('/:id', [
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('budget').optional().isNumeric().withMessage('Budget must be a number'),
  body('urgency').optional().isIn(['Low', 'Medium', 'High']).withMessage('Invalid urgency'),
  body('status').optional().isIn(['New', 'Contacted', 'Follow Up', 'Converted', 'Closed']).withMessage('Invalid status'),
  validate,
], updateLead);
router.delete('/:id', deleteLead);

module.exports = router;

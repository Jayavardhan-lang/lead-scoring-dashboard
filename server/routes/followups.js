const express = require('express');
const { body } = require('express-validator');
const { createFollowUp, getFollowUps, updateFollowUp, getMissedFollowUps } = require('../controllers/followUpController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.get('/missed', getMissedFollowUps);
router.get('/:leadId', getFollowUps);

router.post('/', [
  body('leadId').isInt().withMessage('Valid lead ID is required'),
  body('note').notEmpty().trim().withMessage('Note is required'),
  body('followUpDate').optional().isDate().withMessage('Valid date is required'),
  body('status').optional().isIn(['Pending', 'Completed', 'Missed']).withMessage('Invalid status'),
  validate,
], createFollowUp);

router.put('/:id', [
  body('status').optional().isIn(['Pending', 'Completed', 'Missed']).withMessage('Invalid status'),
  validate,
], updateFollowUp);

module.exports = router;

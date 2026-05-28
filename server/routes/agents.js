const express = require('express');
const { body } = require('express-validator');
const { getAgents, getAgent, createAgent, updateAgent, deleteAgent } = require('../controllers/agentController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.use(protect);

router.get('/', getAgents);
router.get('/:id', getAgent);

router.post('/', [
  body('name').notEmpty().trim().withMessage('Agent name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').optional().trim(),
  validate,
], createAgent);

router.put('/:id', [
  body('email').optional().isEmail().withMessage('Valid email is required'),
  validate,
], updateAgent);

router.delete('/:id', deleteAgent);

module.exports = router;

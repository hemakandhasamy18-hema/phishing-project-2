const express = require('express');
const {
  getExamples,
  checkEmailPattern,
  createExample,
  updateExample,
  deleteExample,
} = require('../controllers/emailController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', getExamples);
router.post('/analyze', protect, checkEmailPattern);

router.post('/', protect, adminOnly, createExample);
router.put('/:id', protect, adminOnly, updateExample);
router.delete('/:id', protect, adminOnly, deleteExample);

module.exports = router;

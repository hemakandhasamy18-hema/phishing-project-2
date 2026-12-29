const express = require('express');
const { body } = require('express-validator');
const { checkUrl, getHistory, deleteHistoryItem } = require('../controllers/urlController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/analyze',
  protect,
  [body('url').trim().notEmpty().withMessage('URL is required').isLength({ max: 2048 })],
  checkUrl
);

router.get('/history', protect, getHistory);
router.delete('/history/:id', protect, deleteHistoryItem);

module.exports = router;

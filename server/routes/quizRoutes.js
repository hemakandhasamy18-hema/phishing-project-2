const express = require('express');
const {
  getQuestions,
  submitQuiz,
  getResults,
  getLeaderboard,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} = require('../controllers/quizController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/questions', protect, getQuestions);
router.post('/submit', protect, submitQuiz);
router.get('/results', protect, getResults);
router.get('/leaderboard', protect, getLeaderboard);

router.post('/questions', protect, adminOnly, createQuestion);
router.put('/questions/:id', protect, adminOnly, updateQuestion);
router.delete('/questions/:id', protect, adminOnly, deleteQuestion);

module.exports = router;

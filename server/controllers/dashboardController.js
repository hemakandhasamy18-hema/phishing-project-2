const QuizResult = require('../models/QuizResult');
const URLDetection = require('../models/URLDetection');
const Quiz = require('../models/Quiz');
const EmailExample = require('../models/EmailExample');
const User = require('../models/User');

const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [quizResults, urlDetections] = await Promise.all([
      QuizResult.find({ user: userId }).sort({ createdAt: -1 }).limit(10),
      URLDetection.find({ user: userId }).sort({ createdAt: -1 }).limit(10),
    ]);

    const totalQuizzes = await QuizResult.countDocuments({ user: userId });
    const totalScans = await URLDetection.countDocuments({ user: userId });

    const allQuizStats = await QuizResult.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          avgScore: { $avg: '$percentage' },
          bestScore: { $max: '$percentage' },
        },
      },
    ]);

    const riskBreakdownAgg = await URLDetection.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$riskLevel', count: { $sum: 1 } } },
    ]);

    const riskBreakdown = { Low: 0, Medium: 0, High: 0 };
    for (const item of riskBreakdownAgg) {
      if (riskBreakdown[item._id] !== undefined) {
        riskBreakdown[item._id] = item.count;
      }
    }

    const stats = allQuizStats[0] || { avgScore: 0, bestScore: 0 };

    res.json({
      stats: {
        totalQuizzes,
        averageScore: Math.round(stats.avgScore || 0),
        bestScore: Math.round(stats.bestScore || 0),
        totalScans,
        highRiskFound: riskBreakdown.High,
        riskBreakdown,
      },
      recentQuizzes: quizResults,
      recentScans: urlDetections,
    });
  } catch (error) {
    next(error);
  }
};

const getAdminStats = async (req, res, next) => {
  try {
    const [users, questions, examples, scans, quizAttempts] = await Promise.all([
      User.countDocuments(),
      Quiz.countDocuments(),
      EmailExample.countDocuments(),
      URLDetection.countDocuments(),
      QuizResult.countDocuments(),
    ]);

    res.json({
      adminStats: { users, questions, examples, scans, quizAttempts },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats, getAdminStats };

const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');

const getQuestions = async (req, res, next) => {
  try {
    const includeAnswers = req.user && req.user.role === 'admin' && req.query.admin === 'true';
    const questions = await Quiz.find()
      .select(includeAnswers ? '' : '-correctAnswer -explanation')
      .sort({ createdAt: -1 });

    res.json({ questions });
  } catch (error) {
    next(error);
  }
};

const submitQuiz = async (req, res, next) => {
  try {
    const { answers = [], timeTaken = 0 } = req.body;
    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ message: 'Quiz answers are required' });
    }

    const questionIds = answers.map((a) => a.questionId);
    const questions = await Quiz.find({ _id: { $in: questionIds } });
    const questionMap = new Map(questions.map((q) => [String(q._id), q]));

    let score = 0;
    const review = [];
    const storedAnswers = [];

    for (const ans of answers) {
      const q = questionMap.get(String(ans.questionId));
      if (!q) continue;
      const isCorrect = Number(ans.selectedOption) === q.correctAnswer;
      if (isCorrect) score += 1;

      storedAnswers.push({
        questionId: q._id,
        questionText: q.question,
        selectedOption: Number(ans.selectedOption),
        correctAnswer: q.correctAnswer,
        isCorrect,
      });

      review.push({
        questionId: q._id,
        question: q.question,
        options: q.options,
        selectedOption: Number(ans.selectedOption),
        correctAnswer: q.correctAnswer,
        isCorrect,
        explanation: q.explanation,
        category: q.category,
      });
    }

    const totalQuestions = storedAnswers.length;
    if (totalQuestions === 0) {
      return res.status(400).json({ message: 'No valid questions matched your submission' });
    }

    const percentage = Math.round((score / totalQuestions) * 100);

    const savedResult = await QuizResult.create({
      user: req.user._id,
      score,
      totalQuestions,
      percentage,
      timeTaken: Math.max(0, Number(timeTaken) || 0),
      answers: storedAnswers,
    });

    res.status(201).json({
      result: {
        id: savedResult._id,
        score,
        totalQuestions,
        percentage,
        timeTaken: savedResult.timeTaken,
        createdAt: savedResult.createdAt,
      },
      review,
    });
  } catch (error) {
    next(error);
  }
};

const getResults = async (req, res, next) => {
  try {
    const results = await QuizResult.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);

    res.json({ results });
  } catch (error) {
    next(error);
  }
};

const getLeaderboard = async (req, res, next) => {
  try {
    const leaderboard = await QuizResult.aggregate([
      {
        $group: {
          _id: '$user',
          bestScore: { $max: '$percentage' },
          averageScore: { $avg: '$percentage' },
          attempts: { $sum: 1 },
          totalCorrect: { $sum: '$score' },
          bestTime: { $min: '$timeTaken' },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userInfo',
        },
      },
      { $unwind: '$userInfo' },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          name: '$userInfo.name',
          bestScore: { $round: ['$bestScore', 0] },
          averageScore: { $round: ['$averageScore', 0] },
          attempts: 1,
          totalCorrect: 1,
          bestTime: 1,
        },
      },
      { $sort: { bestScore: -1, averageScore: -1, bestTime: 1 } },
      { $limit: 20 },
    ]);

    res.json({ leaderboard });
  } catch (error) {
    next(error);
  }
};

const createQuestion = async (req, res, next) => {
  try {
    const question = await Quiz.create(req.body);
    res.status(201).json({ question });
  } catch (error) {
    next(error);
  }
};

const updateQuestion = async (req, res, next) => {
  try {
    const question = await Quiz.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!question) {
      return res.status(404).json({ message: 'Quiz question not found' });
    }
    res.json({ question });
  } catch (error) {
    next(error);
  }
};

const deleteQuestion = async (req, res, next) => {
  try {
    const question = await Quiz.findByIdAndDelete(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Quiz question not found' });
    }
    res.json({ message: 'Quiz question deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getQuestions,
  submitQuiz,
  getResults,
  getLeaderboard,
  createQuestion,
  updateQuestion,
  deleteQuestion,
};

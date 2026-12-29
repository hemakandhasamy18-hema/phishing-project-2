const { validationResult } = require('express-validator');
const URLDetection = require('../models/URLDetection');
const { analyzeUrl } = require('../utils/urlAnalyzer');

const checkUrl = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { url } = req.body;
    const analysis = analyzeUrl(url);

    if (analysis.error) {
      return res.status(400).json({ message: analysis.error });
    }

    let savedRecord = null;
    if (req.user) {
      savedRecord = await URLDetection.create({
        user: req.user._id,
        url: analysis.url,
        riskScore: analysis.riskScore,
        riskLevel: analysis.riskLevel,
        indicators: analysis.indicators,
        summary: analysis.summary,
      });
    }

    res.status(200).json({
      result: savedRecord || {
        ...analysis,
        createdAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getHistory = async (req, res, next) => {
  try {
    const history = await URLDetection.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ history });
  } catch (error) {
    next(error);
  }
};

const deleteHistoryItem = async (req, res, next) => {
  try {
    const record = await URLDetection.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!record) {
      return res.status(404).json({ message: 'Detection record not found' });
    }

    res.json({ message: 'Detection record removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { checkUrl, getHistory, deleteHistoryItem };

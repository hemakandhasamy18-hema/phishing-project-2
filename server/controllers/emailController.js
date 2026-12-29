const EmailExample = require('../models/EmailExample');
const { analyzeEmailPattern } = require('../utils/emailAnalyzer');

const getExamples = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.type === 'phishing') filter.isPhishing = true;
    if (req.query.type === 'legitimate') filter.isPhishing = false;
    if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;

    const examples = await EmailExample.find(filter).sort({ createdAt: -1 });
    res.json({ examples });
  } catch (error) {
    next(error);
  }
};

const checkEmailPattern = async (req, res, next) => {
  try {
    const { sender = '', subject = '', body = '' } = req.body;
    if (!sender.trim() && !subject.trim() && !body.trim()) {
      return res.status(400).json({ message: 'Please provide sender, subject, or email body to analyze.' });
    }

    const analysis = analyzeEmailPattern({ sender, subject, body });
    res.json({ analysis });
  } catch (error) {
    next(error);
  }
};

const createExample = async (req, res, next) => {
  try {
    const example = await EmailExample.create(req.body);
    res.status(201).json({ example });
  } catch (error) {
    next(error);
  }
};

const updateExample = async (req, res, next) => {
  try {
    const example = await EmailExample.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!example) {
      return res.status(404).json({ message: 'Email example not found' });
    }
    res.json({ example });
  } catch (error) {
    next(error);
  }
};

const deleteExample = async (req, res, next) => {
  try {
    const example = await EmailExample.findByIdAndDelete(req.params.id);
    if (!example) {
      return res.status(404).json({ message: 'Email example not found' });
    }
    res.json({ message: 'Email example deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getExamples,
  checkEmailPattern,
  createExample,
  updateExample,
  deleteExample,
};

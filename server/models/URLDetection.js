const mongoose = require('mongoose');

const indicatorSchema = new mongoose.Schema(
  {
    type: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high'],
    },
    title: String,
    description: String,
  },
  { _id: false }
);

const urlDetectionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true,
      maxlength: 2048,
    },
    riskScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    riskLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      required: true,
    },
    indicators: [indicatorSchema],
    summary: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('URLDetection', urlDetectionSchema);

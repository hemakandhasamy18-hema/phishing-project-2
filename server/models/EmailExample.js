const mongoose = require('mongoose');

const emailIndicatorSchema = new mongoose.Schema(
  {
    label: String,
    text: String,
    reason: String,
  },
  { _id: false }
);

const emailExampleSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    senderName: {
      type: String,
      required: [true, 'Sender name is required'],
      trim: true,
    },
    senderEmail: {
      type: String,
      required: [true, 'Sender email is required'],
      trim: true,
    },
    body: {
      type: String,
      required: [true, 'Email body is required'],
    },
    isPhishing: {
      type: Boolean,
      required: true,
    },
    category: {
      type: String,
      enum: ['Banking', 'Account Security', 'IT Support', 'Shipping', 'HR / Payroll', 'Invoice', 'General'],
      default: 'General',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    indicators: [emailIndicatorSchema],
    explanation: {
      type: String,
      required: [true, 'Explanation is required'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EmailExample', emailExampleSchema);

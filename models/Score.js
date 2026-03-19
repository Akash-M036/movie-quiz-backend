const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    trim: true,
    uppercase: true
  },
  score: {
    type: Number,
    required: true,
    default: 0
  },
  totalQuestions: {
    type: Number,
    default: 20
  },
  correctAnswers: {
    type: Number,
    default: 0
  },
  timeTaken: {
    type: Number, // in seconds
    required: true
  },
  lifelinesUsed: {
    fiftyFifty: { type: Boolean, default: false },
    doubleTry: { type: Boolean, default: false }
  },
  lifelinesCount: {
    type: Number,
    default: 0
  },
  completedAt: {
    type: Date,
    default: Date.now
  },
  rank: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

// Compound index for ranking
scoreSchema.index({ score: -1, timeTaken: 1, lifelinesCount: 1 });

module.exports = mongoose.model('Score', scoreSchema);

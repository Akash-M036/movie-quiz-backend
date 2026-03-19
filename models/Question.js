const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  question: { type: String, required: true },
  options: {
    A: { type: String, required: true },
    B: { type: String, required: true },
    C: { type: String, required: true },
    D: { type: String, required: true }
  },
  correctAnswer: { type: String, required: true, enum: ['A', 'B', 'C', 'D'] },
  points: { type: Number, default: 100 }
});

module.exports = mongoose.model('Question', questionSchema);

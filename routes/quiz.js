const express = require('express');
const router = express.Router();
const Score = require('../models/Score');
const Question = require('../models/Question');

// GET all questions
router.get('/questions', async (req, res) => {
  try {
    const questions = await Question.find().sort({ id: 1 });
    // Strip correct answers before sending to client
    const safeQuestions = questions.map(q => ({
      id: q.id,
      question: q.question,
      options: q.options,
      points: q.points
    }));
    res.json({ success: true, questions: safeQuestions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST submit quiz answers
router.post('/submit', async (req, res) => {
  try {
    const { userId, answers, timeTaken, lifelinesUsed } = req.body;

    if (!userId || !answers || timeTaken === undefined) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const questions = await Question.find().sort({ id: 1 });
    let correctAnswers = 0;
    let score = 0;
    const results = [];

    questions.forEach(q => {
      const userAnswer = answers[q.id];
      const isCorrect = userAnswer === q.correctAnswer;
      if (isCorrect) {
        correctAnswers++;
        score += q.points;
      }
      results.push({
        id: q.id,
        question: q.question,
        userAnswer,
        correctAnswer: q.correctAnswer,
        isCorrect,
        points: isCorrect ? q.points : 0
      });
    });

    const lifelinesCount = (lifelinesUsed?.fiftyFifty ? 1 : 0) + (lifelinesUsed?.doubleTry ? 1 : 0);

    const newScore = new Score({
      userId: userId.toUpperCase(),
      score,
      totalQuestions: questions.length,
      correctAnswers,
      timeTaken,
      lifelinesUsed: lifelinesUsed || {},
      lifelinesCount
    });

    await newScore.save();

    // Recalculate ranks
    const allScores = await Score.find().sort({ score: -1, timeTaken: 1, lifelinesCount: 1 });
    for (let i = 0; i < allScores.length; i++) {
      await Score.findByIdAndUpdate(allScores[i]._id, { rank: i + 1 });
    }

    const savedScore = await Score.findById(newScore._id);

    res.json({
      success: true,
      result: {
        userId: savedScore.userId,
        score,
        correctAnswers,
        totalQuestions: questions.length,
        timeTaken,
        lifelinesUsed: lifelinesUsed || {},
        rank: savedScore.rank,
        details: results
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST seed questions (for admin use)
router.post('/seed', async (req, res) => {
  try {
    const { questions } = req.body;
    await Question.deleteMany({});
    await Question.insertMany(questions);
    res.json({ success: true, message: `${questions.length} questions seeded!` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

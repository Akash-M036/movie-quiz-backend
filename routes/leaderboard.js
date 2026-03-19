const express = require('express');
const router = express.Router();
const Score = require('../models/Score');

// GET leaderboard - ranked by score desc, time asc, lifelines asc
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const scores = await Score.find()
      .sort({ score: -1, timeTaken: 1, lifelinesCount: 1 })
      .limit(limit)
      .select('-__v');

    const leaderboard = scores.map((s, idx) => ({
      rank: idx + 1,
      userId: s.userId,
      score: s.score,
      correctAnswers: s.correctAnswers,
      totalQuestions: s.totalQuestions,
      timeTaken: s.timeTaken,
      lifelinesUsed: s.lifelinesUsed,
      lifelinesCount: s.lifelinesCount,
      completedAt: s.completedAt
    }));

    res.json({ success: true, leaderboard });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET user stats
router.get('/user/:userId', async (req, res) => {
  try {
    const userId = req.params.userId.toUpperCase();
    const scores = await Score.find({ userId }).sort({ completedAt: -1 });
    const bestScore = await Score.findOne({ userId }).sort({ score: -1, timeTaken: 1 });

    res.json({
      success: true,
      userId,
      attempts: scores.length,
      bestScore: bestScore ? {
        score: bestScore.score,
        timeTaken: bestScore.timeTaken,
        rank: bestScore.rank,
        completedAt: bestScore.completedAt
      } : null,
      history: scores
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

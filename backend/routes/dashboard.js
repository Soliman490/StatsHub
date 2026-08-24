const express = require('express');
const router = express.Router();
const Match = require('../models/Match');
const Competition = require('../models/Competition');
const MatchSquad = require('../models/MatchSquad');

router.get('/stats', async (req, res) => {
  try {
    const [totalMatches, activeTournaments, analyzedPlayerIds, recentMatches] = await Promise.all([
      Match.countDocuments(),
      Competition.countDocuments({ isActive: { $ne: false } }),
      MatchSquad.distinct('playerId'),
      Match.find({ status: 'completed' })
        .sort({ date: -1 })
        .limit(5)
        .populate('homeTeamId')
        .populate('awayTeamId'),
    ]);

    res.json({
      totalMatches,
      activeTournaments,
      analyzedPlayers: analyzedPlayerIds.length,
      recentMatches,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
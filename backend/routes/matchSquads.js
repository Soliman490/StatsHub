const express = require('express');
const router = express.Router();
const MatchSquad = require('../models/MatchSquad');

// Helper: deep-populate player with nationality
const deepPopulatePlayer = {
  path: 'playerId',
  populate: { path: 'nationalityId', model: 'Country' }
};

// POST /api/matchsquads - إضافة لاعب لتشكيلة ماتش
router.post('/', async (req, res) => {
  try {
    const squadEntry = new MatchSquad(req.body);
    await squadEntry.save();
    res.status(201).json(squadEntry);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET /api/matchsquads/match/:matchId - عرض كل تشكيلة ماتش معين
router.get('/match/:matchId', async (req, res) => {
  try {
    const squad = await MatchSquad.find({ matchId: req.params.matchId })
      .populate(deepPopulatePlayer)
      .populate('teamId');
    res.json(squad);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/matchsquads?matchId=X
router.get('/', async (req, res) => {
  try {
    const { matchId } = req.query;
    if (!matchId) {
      return res.status(400).json({ message: 'matchId is required' });
    }
    const squads = await MatchSquad.find({ matchId })
      .populate(deepPopulatePlayer)
      .populate('teamId');
    res.json(squads);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/matchsquads/bulk
router.post('/bulk', async (req, res) => {
  try {
    const { matchId, teamIds, entries } = req.body;
    if (!matchId || !Array.isArray(teamIds) || !Array.isArray(entries)) {
      return res.status(400).json({ message: 'matchId, teamIds[], and entries[] are required' });
    }

    // --- كود الحماية لمنع اختيار اللاعب في الفريقين ---
    const playerIdCounts = {};
    entries.forEach((e) => {
      playerIdCounts[e.playerId] = (playerIdCounts[e.playerId] || 0) + 1;
    });
    const duplicates = Object.entries(playerIdCounts).filter(([, count]) => count > 1);

    if (duplicates.length > 0) {
      return res.status(400).json({ message: 'لا يمكن اختيار اللاعب في الفريقين معاً!' });
    }
    // ------------------------------------------------

    const keptPlayerIds = entries.map((e) => e.playerId);

    // شيل أي لاعب اتشال (uncheck) من القايمة الحالية، لكن بس جوه الفريقين بتوع الماتش ده
    await MatchSquad.deleteMany({
      matchId,
      teamId: { $in: teamIds },
      playerId: { $nin: keptPlayerIds },
    });

    if (entries.length > 0) {
      const operations = entries.map((entry) => ({
        updateOne: {
          filter: { matchId, playerId: entry.playerId },
          update: {
            $set: {
              matchId,
              teamId: entry.teamId,
              playerId: entry.playerId,
              shirtNumber: entry.shirtNumber,
              position: entry.position,
              isStarting: entry.isStarting,
            },
          },
          upsert: true,
        },
      }));
      await MatchSquad.bulkWrite(operations);
    }

    const squads = await MatchSquad.find({ matchId })
      .populate(deepPopulatePlayer)
      .populate('teamId');

    res.json(squads);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
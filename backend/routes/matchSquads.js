const express = require('express');
const router = express.Router();
const MatchSquad = require('../models/MatchSquad');
const Match = require('../models/Match');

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

    // --- تحقق من وجود الماتش وصحة الفرق المرسلة ---
    const match = await Match.findById(matchId).select('homeTeamId awayTeamId').lean();
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const validTeamIds = [match.homeTeamId.toString(), match.awayTeamId.toString()];

    const teamIdsValid = teamIds.length > 0 && teamIds.every((id) => validTeamIds.includes(id.toString()));
    if (!teamIdsValid) {
      return res.status(400).json({ message: 'teamIds must match the home/away teams of this match' });
    }

    const entryTeamIdsValid = entries.every((e) => validTeamIds.includes(e.teamId?.toString()));
    if (!entryTeamIdsValid) {
      return res.status(400).json({ message: 'One or more entries reference a team not in this match' });
    }

    const entriesWithinTeamScope = entries.every((e) => teamIds.some((id) => id.toString() === e.teamId?.toString()));
    if (!entriesWithinTeamScope) {
      return res.status(400).json({ message: 'One or more entries reference a team not included in teamIds' });
    }
    // ------------------------------------------------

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
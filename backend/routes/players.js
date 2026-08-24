const express = require('express');
const router = express.Router();
const redis = require('redis');
const Player = require('../models/Player');
const Match = require('../models/Match');

// Cache-redis client (separate from broker-redis)
const cacheRedis = redis.createClient({
  url: process.env.REDIS_CACHE_URL || 'redis://cache-redis:6379/0'
});
cacheRedis.connect().catch(console.error);

// GET /api/players — List all players
router.get('/', async (req, res) => {
  try {
    const { teamId } = req.query;
    const filter = teamId ? { primaryTeamId: teamId } : {};
    const players = await Player.find(filter)
      .populate('primaryTeamId')
      .populate('nationalityId')
      .populate('nationalTeamId');
    res.json(players);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/players/:id — Get single player
router.get('/:id', async (req, res) => {
  try {
    const player = await Player.findById(req.params.id)
      .populate('primaryTeamId')
      .populate('nationalityId')
      .populate('nationalTeamId');
    if (!player) {
      return res.status(404).json({ message: 'Player not found' });
    }
    res.json(player);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/players/team/:teamId — Get players by team
// ?teamType=national filters on nationalTeamId; anything else (or omitted) defaults to primaryTeamId
router.get('/team/:teamId', async (req, res) => {
  try {
    const { teamType } = req.query;
    const filterField = teamType === 'national' ? 'nationalTeamId' : 'primaryTeamId';
    const players = await Player.find({ [filterField]: req.params.teamId });
    res.json(players);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/players — Create player
router.post('/', async (req, res) => {
  try {
    const player = new Player(req.body);
    await player.save();
    res.status(201).json(player);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/players/:id — Update player
router.put('/:id', async (req, res) => {
  try {
    const updated = await Player.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Player not found' });
    }
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/players/:id — Delete player
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Player.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Player not found' });
    }
    res.json({ message: 'Player deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── NEW: GET /api/players/:id/advanced-stats — Frontend-facing endpoint ───
router.get('/:id/advanced-stats', async (req, res) => {
  try {
    const playerId = req.params.id;
    const cacheKey = `player:stats:${playerId}`;

    // 1. Try cache first
    const cached = await cacheRedis.get(cacheKey);

    if (cached) {
      const parsed = JSON.parse(cached);

      // Validate dataVersion freshness
      const match = await Match.findOne({
        _id: parsed.matchId || { $exists: true }
      }).select('processedDataVersion processingStatus').lean();

      if (!match || parsed.dataVersion === match.processedDataVersion) {
        return res.json({
          status: 'ready',
          data: parsed
        });
      }

      // Cache stale → delete and fall through
      await cacheRedis.del(cacheKey);
    }

    // 2. Cache miss or stale → check if processing is in flight
    const player = await Player.findById(playerId).lean();
    if (!player) {
      return res.status(404).json({ status: 'error', message: 'Player not found' });
    }

    // Find any match this player participated in that's currently processing
    const processingMatch = await Match.findOne({
      $or: [
        { processingStatus: { $in: ['pending', 'queued', 'processing'] } }
      ]
    })
      .select('_id processingStatus')
      .sort({ createdAt: -1 })
      .lean();

    if (processingMatch) {
      return res.json({
        status: 'processing',
        message: 'Stats are being calculated for recent matches',
        matchId: processingMatch._id,
        processingStatus: processingMatch.processingStatus
      });
    }

    // 3. No cache, no processing in flight → return basic placeholder
    res.json({
      status: 'processing',
      message: 'Advanced stats not yet available. Trigger match processing first.',
      data: {
        totalMatches: 0,
        totalGoals: 0,
        totalAssists: 0,
        avgRating: 0,
        totalMinutes: 0,
        totalShots: 0,
        avgPassAccuracy: 0,
        totalXG: 0,
        totalXA: 0
      }
    });

  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

module.exports = router;
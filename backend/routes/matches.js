const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
const router = express.Router();
const Match = require('../models/Match');
const Manager = require('../models/Manager');

const INTERNAL_SECRET = process.env.INTERNAL_API_SECRET;

// ─── FIX #7: Timestamped HMAC signature ───
function signRequest(path) {
  const timestamp = Date.now().toString();
  const signature = crypto
    .createHmac('sha256', INTERNAL_SECRET)
    .update(`${path}:${timestamp}`)
    .digest('hex');
  return { timestamp, signature };
}

// Shared validation helpers
function validateTeamsDiffer(homeTeamId, awayTeamId) {
  if (homeTeamId && awayTeamId && homeTeamId.toString() === awayTeamId.toString()) {
    return 'Home team and away team cannot be the same.';
  }
  return null;
}

function validateManagersDiffer(homeManagerId, awayManagerId) {
  if (homeManagerId && awayManagerId && homeManagerId.toString() === awayManagerId.toString()) {
    return 'The same manager cannot manage both teams in a match.';
  }
  return null;
}

function validateCompletedDate(status, date) {
  if (status === 'completed' && new Date(date) > new Date()) {
    return 'A completed match cannot have a future date.';
  }
  return null;
}

function normalizeScore(status, score) {
  if (status !== 'completed') {
    return { home: 0, away: 0 };
  }
  return {
    home: score?.home ?? 0,
    away: score?.away ?? 0,
  };
}

async function validateTeamsInSeason(seasonId, homeTeamId, awayTeamId) {
  if (!seasonId) return null;
  const Season = require('../models/Season');
  const season = await Season.findById(seasonId).lean();
  if (!season) {
    return 'Selected season does not exist.';
  }

  const enrolled = (season.teams || []).map((t) => t.toString());
  const missing = [];

  if (homeTeamId && !enrolled.includes(homeTeamId.toString())) {
    missing.push('home team');
  }
  if (awayTeamId && !enrolled.includes(awayTeamId.toString())) {
    missing.push('away team');
  }

  if (missing.length > 0) {
    return `The selected ${missing.join(' and ')} ${missing.length === 1 ? 'is' : 'are'} not enrolled in this season.`;
  }

  return null;
}

// POST /api/matches — Create new match
router.post('/', async (req, res) => {
  try {
    const matchData = { ...req.body };

    const teamError = validateTeamsDiffer(matchData.homeTeamId, matchData.awayTeamId);
    if (teamError) {
      return res.status(400).json({ message: teamError });
    }

    if (!matchData.homeLineup?.managerId && matchData.homeTeamId) {
      const homeManager = await Manager.findOne({ currentTeamId: matchData.homeTeamId }).lean();
      if (homeManager) {
        matchData.homeLineup = { ...matchData.homeLineup, managerId: homeManager._id };
      }
    }
    if (!matchData.awayLineup?.managerId && matchData.awayTeamId) {
      const awayManager = await Manager.findOne({ currentTeamId: matchData.awayTeamId }).lean();
      if (awayManager) {
        matchData.awayLineup = { ...matchData.awayLineup, managerId: awayManager._id };
      }
    }

    const homeManagerId = matchData.homeLineup?.managerId;
    const awayManagerId = matchData.awayLineup?.managerId;
    const managerError = validateManagersDiffer(homeManagerId, awayManagerId);
    if (managerError) {
      return res.status(400).json({ message: managerError });
    }

    const dateError = validateCompletedDate(matchData.status, matchData.date);
    if (dateError) {
      return res.status(400).json({ message: dateError });
    }

    const enrollmentError = await validateTeamsInSeason(
      matchData.seasonId,
      matchData.homeTeamId,
      matchData.awayTeamId
    );
    if (enrollmentError) {
      return res.status(400).json({ message: enrollmentError });
    }

    const [teamClash, refereeClash, matchdayClash] = await Promise.all([
      Match.findOne({
        date: matchData.date,
        $or: [
          { homeTeamId: matchData.homeTeamId },
          { awayTeamId: matchData.homeTeamId },
          { homeTeamId: matchData.awayTeamId },
          { awayTeamId: matchData.awayTeamId },
        ],
      }).lean(),

      matchData.refereeId
        ? Match.findOne({ date: matchData.date, refereeId: matchData.refereeId }).lean()
        : null,

      matchData.matchday
        ? Match.findOne({
            competitionId: matchData.competitionId,
            seasonId: matchData.seasonId,
            matchday: matchData.matchday,
            $or: [
              { homeTeamId: matchData.homeTeamId },
              { awayTeamId: matchData.homeTeamId },
              { homeTeamId: matchData.awayTeamId },
              { awayTeamId: matchData.awayTeamId },
            ],
          }).lean()
        : null,
    ]);

    if (teamClash) {
      return res.status(400).json({ message: 'One of the selected teams already has a match scheduled at this exact date and time.' });
    }
    if (refereeClash) {
      return res.status(400).json({ message: 'This referee is already assigned to another match at this exact date and time.' });
    }
    if (matchdayClash) {
      return res.status(400).json({ message: 'One of the selected teams already has a match for this matchday in this competition and season.' });
    }

    matchData.score = normalizeScore(matchData.status, matchData.score);

    const match = new Match(matchData);
    await match.save();
    res.status(201).json(match);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET /api/matches — List all matches
router.get('/', async (req, res) => {
  try {
    const { competitionId, seasonId, matchday, teamId } = req.query;
    const filter = {};
    if (competitionId) filter.competitionId = competitionId;
    if (seasonId) filter.seasonId = seasonId;
    if (matchday) filter.matchday = Number(matchday);

    if (teamId) {
      filter.$or = [
        { homeTeamId: teamId },
        { awayTeamId: teamId }
      ];
    }

    const matches = await Match.find(filter)
      .populate('homeTeamId')
      .populate('awayTeamId')
      .populate('stadiumId')
      .populate('refereeId')
      .populate('seasonId');

    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/matches/:id — Get single match
router.get('/:id', async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('homeTeamId')
      .populate('awayTeamId')
      .populate('stadiumId')
      .populate('refereeId')
      .populate('seasonId');

    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    res.json(match);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});



// PATCH /api/matches/:id — Update match
router.patch('/:id', async (req, res) => {
  try {
    const existing = await Match.findById(req.params.id).lean();
    if (!existing) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const { homeLineup, awayLineup, ...rest } = req.body;

    const effectiveHomeTeamId = rest.homeTeamId ?? existing.homeTeamId;
    const effectiveAwayTeamId = rest.awayTeamId ?? existing.awayTeamId;
    const effectiveRefereeId = rest.refereeId !== undefined ? rest.refereeId : existing.refereeId;
    const effectiveDate = rest.date ?? existing.date;
    const effectiveMatchday = rest.matchday !== undefined ? rest.matchday : existing.matchday;
    const effectiveCompetitionId = rest.competitionId ?? existing.competitionId;
    const effectiveSeasonId = rest.seasonId ?? existing.seasonId;
    const effectiveStatus = rest.status ?? existing.status;

    const teamError = validateTeamsDiffer(effectiveHomeTeamId, effectiveAwayTeamId);
    if (teamError) {
      return res.status(400).json({ message: teamError });
    }

    const effectiveHomeManagerId =
      homeLineup && 'managerId' in homeLineup ? homeLineup.managerId : existing.homeLineup?.managerId;
    const effectiveAwayManagerId =
      awayLineup && 'managerId' in awayLineup ? awayLineup.managerId : existing.awayLineup?.managerId;
    const managerError = validateManagersDiffer(effectiveHomeManagerId, effectiveAwayManagerId);
    if (managerError) {
      return res.status(400).json({ message: managerError });
    }

    const dateError = validateCompletedDate(effectiveStatus, effectiveDate);
    if (dateError) {
      return res.status(400).json({ message: dateError });
    }

    const seasonChanged = rest.seasonId && rest.seasonId.toString() !== existing.seasonId?.toString();
    const homeTeamChanged = rest.homeTeamId && rest.homeTeamId.toString() !== existing.homeTeamId?.toString();
    const awayTeamChanged = rest.awayTeamId && rest.awayTeamId.toString() !== existing.awayTeamId?.toString();

    if (seasonChanged || homeTeamChanged || awayTeamChanged) {
      const enrollmentError = await validateTeamsInSeason(
        effectiveSeasonId,
        effectiveHomeTeamId,
        effectiveAwayTeamId
      );
      if (enrollmentError) {
        return res.status(400).json({ message: enrollmentError });
      }
    }

    const [teamClash, refereeClash, matchdayClash] = await Promise.all([
      Match.findOne({
        _id: { $ne: req.params.id },
        date: effectiveDate,
        $or: [
          { homeTeamId: effectiveHomeTeamId },
          { awayTeamId: effectiveHomeTeamId },
          { homeTeamId: effectiveAwayTeamId },
          { awayTeamId: effectiveAwayTeamId },
        ],
      }).lean(),

      effectiveRefereeId
        ? Match.findOne({
            _id: { $ne: req.params.id },
            date: effectiveDate,
            refereeId: effectiveRefereeId,
          }).lean()
        : null,

      effectiveMatchday
        ? Match.findOne({
            _id: { $ne: req.params.id },
            competitionId: effectiveCompetitionId,
            seasonId: effectiveSeasonId,
            matchday: effectiveMatchday,
            $or: [
              { homeTeamId: effectiveHomeTeamId },
              { awayTeamId: effectiveHomeTeamId },
              { homeTeamId: effectiveAwayTeamId },
              { awayTeamId: effectiveAwayTeamId },
            ],
          }).lean()
        : null,
    ]);

    if (teamClash) {
      return res.status(400).json({ message: 'One of the selected teams already has a match scheduled at this exact date and time.' });
    }
    if (refereeClash) {
      return res.status(400).json({ message: 'This referee is already assigned to another match at this exact date and time.' });
    }
    if (matchdayClash) {
      return res.status(400).json({ message: 'One of the selected teams already has a match for this matchday in this competition and season.' });
    }

    const updateOps = { ...rest };

    if (rest.status || rest.score) {
      updateOps.score = normalizeScore(effectiveStatus, rest.score ?? existing.score);
    }

    if (homeLineup && 'managerId' in homeLineup) {
      updateOps['homeLineup.managerId'] = homeLineup.managerId || null;
    }
    if (awayLineup && 'managerId' in awayLineup) {
      updateOps['awayLineup.managerId'] = awayLineup.managerId || null;
    }

    const updated = await Match.findByIdAndUpdate(
      req.params.id,
      { $set: updateOps },
      { new: true, runValidators: true }
    )
      .populate('homeTeamId')
      .populate('awayTeamId')
      .populate('stadiumId')
      .populate('refereeId')
      .populate('seasonId');

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/matches/:matchId/processed-stats — Python layer pushes advanced stats
router.put('/:matchId/processed-stats', async (req, res) => {
  try {
    const { matchId } = req.params;
    const { processedStats } = req.body;

    const match = await Match.findByIdAndUpdate(
      matchId,
      { processedStats },
      { new: true, runValidators: true }
    );

    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    res.json(match);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// ─── NEW: POST /api/matches/:matchId/process — Trigger processing (FIX #2 + #7) ───
router.post('/:matchId/process', async (req, res) => {
  const { matchId } = req.params;
  const triggerSource = req.body.trigger || 'manual';

  try {
    // FIX #2: Atomic guard + lastHeartbeat at enqueue time
    const result = await Match.findOneAndUpdate(
      { _id: matchId, processingStatus: 'pending' },
      {
        $set: {
          processingStatus: 'queued',
          queuedAt: new Date(),
          queuedBy: triggerSource,
          lastHeartbeat: new Date()
        }
      },
      {
        returnDocument: 'after',
        writeConcern: { w: 'majority', j: true, wtimeout: 5000 }
      }
    );

    if (!result) {
      return res.status(409).json({ status: 'already_queued_or_processing' });
    }

    const path = '/api/internal/process-match';
    const { timestamp, signature } = signRequest(path);

    const { data } = await axios.post(
      `${process.env.PYTHON_API_URL}${path}`,
      { match_id: matchId, trigger_source: triggerSource },
      {
        headers: {
          'X-Internal-Signature': signature,
          'X-Timestamp': timestamp
        },
        timeout: 5000
      }
    );

    res.status(202).json(data);
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Failed to enqueue processing' });
  }
});

module.exports = router;
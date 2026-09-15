const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
const router = express.Router();
const Match = require('../models/Match');
const Manager = require('../models/Manager');
const Event = require('../models/Event');
const MatchSquad = require('../models/MatchSquad');
const { signRequest } = require('../utils/internalAuth');


// ─── FIX #7: Timestamped HMAC signature ───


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

    // Auto-trigger processing when a match transitions into 'completed'.
    // Fire-and-forget: failures are logged only and must never fail this PATCH.
    if (existing.status !== 'completed' && effectiveStatus === 'completed') {
      const path = '/api/internal/process-match';
      const { timestamp, signature } = signRequest(path);

      axios.post(
        `${process.env.PYTHON_API_URL}${path}`,
        { match_id: req.params.id, trigger_source: 'end_match' },
        {
          headers: {
            'X-Internal-Signature': signature,
            'X-Timestamp': timestamp
          },
          timeout: 5000
        }
      ).catch((err) => {
        console.error(`Failed to trigger processing for match ${req.params.id} after completion:`, err.message);
      });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/matches/:id — Delete match, only if it has no recorded Events.
// Master/shared data (Team, Player, Competition, Season, Stadium, Referee,
// Manager) is never touched. Only match-dependent data (MatchSquad) is
// cascade-deleted alongside the match itself.
router.delete('/:id', async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const eventCount = await Event.countDocuments({ matchId: req.params.id });
    if (eventCount > 0) {
      return res.status(409).json({
        message: `Cannot delete this match because it has ${eventCount} recorded event(s). Remove the events first if you still want to delete the match.`,
      });
    }

    await MatchSquad.deleteMany({ matchId: req.params.id });
    await Match.findByIdAndDelete(req.params.id);

    res.json({ message: 'Match deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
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
// FIX #8 (BUG-1): Node no longer mutates processingStatus here. Previously this
// route flipped pending -> queued *before* calling Python, but python-api's own
// atomic guard only accepts pending/stale -> queued. That meant Python's guard
// never matched a request that originated from this route, send_task() was never
// called, and the match was left stuck at 'queued' with no Celery task.
// Python's find_one_and_update is now the single authority for this transition;
// Node only does a cheap, non-authoritative pre-check for a fast 404/409.
router.post('/:matchId/process', async (req, res) => {
  const { matchId } = req.params;
  const triggerSource = req.body.trigger || 'manual';

  try {
    const existing = await Match.findById(matchId, { processingStatus: 1 }).lean();
    if (!existing) {
      return res.status(404).json({ message: 'Match not found' });
    }
    if (!['pending', 'stale'].includes(existing.processingStatus)) {
      // Non-authoritative fast path — Python's atomic guard is still the real
      // gate, so this can't cause a duplicate enqueue even if it's stale by
      // the time the Python call lands.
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

    if (data.status === 'already_queued_or_processing') {
      return res.status(409).json(data);
    }

    res.status(202).json(data);
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Failed to enqueue processing' });
  }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const Manager = require('../models/Manager');
const Match = require('../models/Match');

async function calculateWinRate(managerId) {
  const matches = await Match.find({
    status: 'completed',
    $or: [
      { 'homeLineup.managerId': managerId },
      { 'awayLineup.managerId': managerId },
    ],
  }).lean();

  if (matches.length === 0) return 0;

  let wins = 0;
  matches.forEach((match) => {
    const isHome = match.homeLineup?.managerId?.toString() === managerId.toString();
    const isAway = match.awayLineup?.managerId?.toString() === managerId.toString();

    if (isHome && match.score.home > match.score.away) wins++;
    if (isAway && match.score.away > match.score.home) wins++;
  });

  return Math.round((wins / matches.length) * 100);
}

async function getManagerStats(managerId) {
  const matches = await Match.find({
    status: 'completed',
    $or: [
      { 'homeLineup.managerId': managerId },
      { 'awayLineup.managerId': managerId },
    ],
  }).lean();

  const total = matches.length;
  if (total === 0) {
    return { totalMatches: 0, wins: 0, draws: 0, losses: 0, winRate: 0 };
  }

  let wins = 0;
  let draws = 0;
  let losses = 0;

  matches.forEach((match) => {
    const isHome = match.homeLineup?.managerId?.toString() === managerId.toString();
    const isAway = match.awayLineup?.managerId?.toString() === managerId.toString();
    const homeScore = match.score?.home ?? 0;
    const awayScore = match.score?.away ?? 0;

    if (isHome) {
      if (homeScore > awayScore) wins++;
      else if (homeScore === awayScore) draws++;
      else losses++;
    } else if (isAway) {
      if (awayScore > homeScore) wins++;
      else if (awayScore === homeScore) draws++;
      else losses++;
    }
  });

  const winRate = Math.round((wins / total) * 100);
  return { totalMatches: total, wins, draws, losses, winRate };
}

router.post('/', async (req, res) => {
  try {
    const manager = new Manager(req.body);
    await manager.save();
    const populated = await Manager.findById(manager._id)
      .populate('currentTeamId')
      .populate('nationalityId');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { teamId } = req.query;
    const filter = teamId ? { currentTeamId: teamId } : {};

    const managers = await Manager.find(filter)
      .populate('currentTeamId')
      .populate('nationalityId');

    const managersWithWinRate = await Promise.all(
      managers.map(async (manager) => {
        const winRate = await calculateWinRate(manager._id);
        return { ...manager.toObject(), winRate };
      })
    );

    res.json(managersWithWinRate);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/managers/:id - عرض مدير واحد بالتفصيل مع الإحصائيات
router.get('/:id', async (req, res) => {
  try {
    const manager = await Manager.findById(req.params.id)
      .populate('currentTeamId')
      .populate('nationalityId');

    if (!manager) {
      return res.status(404).json({ message: 'Manager not found' });
    }

    const stats = await getManagerStats(manager._id);
    res.json({ ...manager.toObject(), ...stats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/managers/:id/matches - عرض كل الماتشات اللي دربها المدير
router.get('/:id/matches', async (req, res) => {
  try {
    const manager = await Manager.findById(req.params.id);
    if (!manager) {
      return res.status(404).json({ message: 'Manager not found' });
    }

    const matches = await Match.find({
      $or: [
        { 'homeLineup.managerId': req.params.id },
        { 'awayLineup.managerId': req.params.id },
      ],
    })
      .populate('homeTeamId')
      .populate('awayTeamId')
      .populate('stadiumId')
      .populate('refereeId')
      .populate('seasonId')
      .sort({ date: -1 });

    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updated = await Manager.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
      .populate('currentTeamId')
      .populate('nationalityId');

    if (!updated) {
      return res.status(404).json({ message: 'Manager not found' });
    }

    const winRate = await calculateWinRate(updated._id);
    res.json({ ...updated.toObject(), winRate });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Manager.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Manager not found' });
    }
    res.json({ message: 'Manager deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
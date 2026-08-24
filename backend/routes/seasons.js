const express = require('express');
const router = express.Router();
const Season = require('../models/Season');

// POST /api/seasons - Create a new season
router.post('/', async (req, res) => {
  try {
    const season = new Season(req.body);
    await season.save();
    res.status(201).json(season);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET /api/seasons - List seasons (optionally filtered by competitionId)
router.get('/', async (req, res) => {
  try {
    const { competitionId } = req.query;
    const filter = competitionId ? { competitionId } : {};
    const seasons = await Season.find(filter).populate('competitionId');
    res.json(seasons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/seasons/:id - Get single season with teams populated
router.get('/:id', async (req, res) => {
  try {
    const season = await Season.findById(req.params.id)
      .populate('competitionId')
      .populate('teams');

    if (!season) {
      return res.status(404).json({ message: 'Season not found' });
    }

    res.json(season);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/seasons/:id/teams - Assign a team to a season
router.post('/:id/teams', async (req, res) => {
  try {
    const { teamId } = req.body;

    if (!teamId) {
      return res.status(400).json({ message: 'teamId is required' });
    }

    const season = await Season.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { teams: teamId } },
      { new: true, runValidators: true }
    ).populate('teams');

    if (!season) {
      return res.status(404).json({ message: 'Season not found' });
    }

    res.json(season);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/seasons/:id/teams/:teamId - Remove a team from a season
router.delete('/:id/teams/:teamId', async (req, res) => {
  try {
    const season = await Season.findByIdAndUpdate(
      req.params.id,
      { $pull: { teams: req.params.teamId } },
      { new: true, runValidators: true }
    ).populate('teams');

    if (!season) {
      return res.status(404).json({ message: 'Season not found' });
    }

    res.json(season);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
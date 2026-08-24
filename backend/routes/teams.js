const express = require('express');
const router = express.Router();
const Team = require('../models/Team');

// POST /api/teams - إنشاء فريق جديد
router.post('/', async (req, res) => {
  try {
    const team = new Team(req.body);
    await team.save();
    res.status(201).json(team);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET /api/teams - عرض كل الفرق
router.get('/', async (req, res) => {
  try {
    const teams = await Team.find().populate('countryId');
    res.json(teams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/teams/:id - عرض فريق واحد بالتفصيل
router.get('/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).populate('countryId');

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    res.json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/teams/:id - تعديل فريق
router.put('/:id', async (req, res) => {
  try {
    const updated = await Team.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('countryId');

    if (!updated) {
      return res.status(404).json({ message: 'Team not found' });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/teams/:id - حذف فريق
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Team.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: 'Team not found' });
    }

    res.json({ message: 'Team deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
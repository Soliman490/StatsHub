const express = require('express');
const router = express.Router();
const Competition = require('../models/Competition');

router.post('/', async (req, res) => {
  try {
    const competition = new Competition(req.body);
    await competition.save();
    const populated = await Competition.findById(competition._id).populate('countryId');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const competitions = await Competition.find().populate('countryId');
    res.json(competitions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// NEW: GET /api/competitions/:id
router.get('/:id', async (req, res) => {
  try {
    const competition = await Competition.findById(req.params.id).populate('countryId');

    if (!competition) {
      return res.status(404).json({ message: 'Competition not found' });
    }

    res.json(competition);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updated = await Competition.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('countryId');

    if (!updated) {
      return res.status(404).json({ message: 'Competition not found' });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Competition.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: 'Competition not found' });
    }

    res.json({ message: 'Competition deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
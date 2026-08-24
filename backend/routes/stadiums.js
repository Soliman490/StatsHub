const express = require('express');
const router = express.Router();
const Stadium = require('../models/Stadium');

router.post('/', async (req, res) => {
  try {
    const stadium = new Stadium(req.body);
    await stadium.save();
    const populated = await Stadium.findById(stadium._id).populate('countryId');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const stadiums = await Stadium.find().populate('countryId');
    res.json(stadiums);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updated = await Stadium.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('countryId');

    if (!updated) {
      return res.status(404).json({ message: 'Stadium not found' });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Stadium.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: 'Stadium not found' });
    }

    res.json({ message: 'Stadium deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
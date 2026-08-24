const express = require('express');
const router = express.Router();
const Referee = require('../models/Referee');

router.post('/', async (req, res) => {
  try {
    const referee = new Referee(req.body);
    await referee.save();
    const populated = await Referee.findById(referee._id).populate('nationalityId');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const referees = await Referee.find().populate('nationalityId');
    res.json(referees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updated = await Referee.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('nationalityId');

    if (!updated) {
      return res.status(404).json({ message: 'Referee not found' });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Referee.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: 'Referee not found' });
    }

    res.json({ message: 'Referee deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
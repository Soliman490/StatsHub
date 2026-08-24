const mongoose = require('mongoose');

const seasonSchema = new mongoose.Schema(
  {
    competitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Competition',
      required: true,
    },
    label: {
      type: String,
      required: true,
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    teams: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Team' }],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Season', seasonSchema);
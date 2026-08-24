const mongoose = require('mongoose');

const managerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    nationalityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Country',
    },
    birthDate: {
      type: Date,
      default: null,
    },
    currentTeamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
    },
    winRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Manager', managerSchema);
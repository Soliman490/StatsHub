const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    birthDate: {
      type: Date,
    },
    nationalityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Country',
      required: true,
    },
    preferredFoot: {
      type: String,
      enum: ['Left', 'Right', 'Both'],
    },
    primaryPosition: {
      type: String,
      required: true,
    },
    secondaryPositions: {
      type: [String],
      default: [],
    },
    height: {
      type: Number,
    },
    weight: {
      type: Number,
    },
    primaryTeamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
    },
    nationalTeamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
    },
    imageUrl: {
      type: String,
      default: '',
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

module.exports = mongoose.model('Player', playerSchema);
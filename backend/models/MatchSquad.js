const mongoose = require('mongoose');

const matchSquadSchema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Match',
      required: true,
    },
    teamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: true,
    },
    playerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
    },
    shirtNumber: {
      type: Number,
      required: true,
    },
    position: {
      type: String,
      required: true,
    },
    isStarting: {
      type: Boolean,
      default: true,
    },
    minuteIn: {
      type: Number,
      default: 0,
    },
    minuteOut: {
      type: Number,
      default: 90,
    },
  },
  {
    timestamps: true,
  }
);

// منع تكرار نفس اللاعب مرتين في نفس الماتش بالغلط
matchSquadSchema.index({ matchId: 1, playerId: 1 }, { unique: true });

module.exports = mongoose.model('MatchSquad', matchSquadSchema);
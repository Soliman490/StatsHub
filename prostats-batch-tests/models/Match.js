const mongoose = require('mongoose');

const halfBatchSchema = new mongoose.Schema({
  half: { type: Number, enum: [1, 2] },
  status: { type: String, enum: ['pending', 'received', 'verified'], default: 'pending' },
  eventsCount: { type: Number, default: 0 },
  receivedAt: Date,
  verifiedAt: Date
}, { _id: false });

const matchSchema = new mongoose.Schema({
  competitionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Competition',
    required: true,
  },
  seasonId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Season',
    required: true,
  },
  stadiumId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Stadium',
    required: true,
  },
  homeTeamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true,
  },
  awayTeamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  matchday: {
    type: Number,
    default: 1,
  },
  refereeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Referee',
    default: null,
  },
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed'],
    default: 'scheduled',
  },
  score: {
    home: { type: Number, default: 0 },
    away: { type: Number, default: 0 },
  },
  homeLineup: {
    managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Manager', default: null },
  },
  awayLineup: {
    managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Manager', default: null },
  },
  processedStats: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },

  // ─── NEW: Processing pipeline fields ───
  processingStatus: {
    type: String,
    enum: ['pending', 'queued', 'processing', 'completed', 'error', 'partial', 'stale'],
    default: 'pending'
  },
  halfBatches: {
    type: [halfBatchSchema],
    default: () => ([
      { half: 1, status: 'pending', eventsCount: 0 },
      { half: 2, status: 'pending', eventsCount: 0 }
    ])
  },
  queuedAt: Date,
  queuedBy: String,
  processingStartedAt: Date,
  lastHeartbeat: { type: Date, default: null },
  completedAt: Date,
  errorAt: Date,
  attemptCount: { type: Number, default: 0 },
  dataVersion: { type: Number, default: 0 },
  processedDataVersion: { type: Number, default: 0 },
  lastEventUpdate: Date,

}, { timestamps: true });

// Indexes for atomic guard and stale sweep
matchSchema.index({ processingStatus: 1, lastHeartbeat: 1 });

module.exports = mongoose.model('Match', matchSchema);

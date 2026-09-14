const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Match',
      required: true,
    },
    teamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      default: null,
    },
    playerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
      default: null,
    },
    eventType: {
      type: String,
      required: true,
    },
        success: {
      type: Boolean,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'voided'],
      default: 'active',
    },
    half: {
      type: Number,
      required: true,
      enum: [1, 2],
    },
    minute: {
      type: Number,
      required: true,
    },
    second: {
      type: Number,
      required: true,
    },
    videoTime: {
      type: Number,
      required: true,
    },
    sequence: {
      // CHANGED: this is now expected to be the WinForms client's LocalSeq —
      // monotonically increasing for the lifetime of the match, assigned once
      // by EventLogStore.Append and never reset per-batch or per-half. This is
      // what the new unique index below actually enforces uniqueness on.
      // Previously this was a per-batch counter that reset to 1 on every send,
      // which the old (non-unique) index silently allowed to collide.
      type: Number,
      required: true,
    },
    location: {
      x: { type: Number, default: -1 },
      y: { type: Number, default: -1 },
    },
    normalizedLocation: {
      x: { type: Number, default: -1 },
      y: { type: Number, default: -1 },
    },
    chainId: {
      type: Number,
      default: null,
    },
    chainIndex: {
      type: Number,
      default: null,
    },
    relatedEventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      default: null,
    },
    attributes: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// CHANGED: unique: true added. This is the actual idempotency guarantee that
// makes SyncManager's batch retries safe — a resend of an already-inserted
// event now fails with a MongoDB duplicate-key error (code 11000) instead of
// silently inserting a second row. The events.js /batch route below treats
// that specific error code as "already synced" (accepted), not a failure.
//
// Safe to add today only because the collection is currently empty — if any
// (matchId, sequence) duplicates existed already, this index creation would
// fail outright and they'd need de-duplicating first.
eventSchema.index({ matchId: 1, sequence: 1 }, { unique: true });
eventSchema.index({ playerId: 1, eventType: 1 });
eventSchema.index({ matchId: 1, teamId: 1 });

module.exports = mongoose.model('Event', eventSchema);
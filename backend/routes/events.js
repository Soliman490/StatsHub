const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Match = require('../models/Match');
const { getGoalContribution } = require('../utils/goalScoring');

// POST /api/events — تسجيل حدث واحد
router.post('/', async (req, res) => {
  try {
    const event = new Event(req.body);
    await event.save();
    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// POST /api/events/batch — تسجيل مجموعة أحداث دفعة واحدة
//
// CHANGED: request body is now { matchId, batchId, events: [...] } instead of
// a bare array. This is a breaking wire-format change for any caller still
// sending a raw array — the only known caller is the WinForms app, which is
// being updated to match (see SyncManager.PostBatchAsync). No other consumer
// of this route was found in the backend or website.
//
// Response is now an ACK object: { batchId, matchId, acceptedSequences,
// acceptedCount, requestedCount } instead of the raw array of inserted docs.
// acceptedSequences includes both newly-inserted events AND events that hit
// the (matchId, sequence) unique-index duplicate-key error — a duplicate
// means "already synced from a previous attempt," which is the safe-no-op
// idempotency the client's retry logic depends on, not a failure.
router.post('/batch', async (req, res) => {
  try {
    const { matchId, batchId, events } = req.body;

    if (!matchId || !Array.isArray(events)) {
      return res.status(400).json({
        message: 'matchId (string) and events (array) are required',
        batchId: batchId || null,
      });
    }

    if (events.length === 0) {
      return res.status(200).json({
        batchId: batchId || null,
        matchId,
        acceptedSequences: [],
        acceptedCount: 0,
        requestedCount: 0,
      });
    }

    // Defense against a stale cursor or client bug sending events for the
    // wrong match under this batch's declared matchId.
    const mismatched = events.filter((e) => String(e.matchId) !== String(matchId));
    if (mismatched.length > 0) {
      return res.status(400).json({
        message: `${mismatched.length} event(s) in this batch have a matchId that does not match the batch's declared matchId`,
        batchId: batchId || null,
      });
    }

    let insertedDocs = [];
    const duplicateSequences = [];
    const genuineFailures = [];

    try {
      insertedDocs = await Event.insertMany(events, { ordered: false });
    } catch (bulkError) {
      // insertMany with ordered:false still performs every insert that didn't
      // violate a constraint, then throws once at the end. Mongoose attaches
      // the successfully-inserted docs to bulkError.insertedDocs and the
      // per-operation failures to bulkError.writeErrors.
      //
      // FIX (diagnostic-shape.js confirmed):
      // In Mongoose 7.8.12 / mongodb driver 5.9.2 / Node v24.15.0:
      //   - writeError.code is UNDEFINED
      //   - writeError.errmsg is UNDEFINED
      //   - The real code is at writeError.err.code (=== 11000 for duplicates)
      //   - The real message is at writeError.err.errmsg
      if (bulkError.writeErrors) {
        insertedDocs = bulkError.insertedDocs || [];

        for (const writeError of bulkError.writeErrors) {
          const failedEvent = events[writeError.index];
          // Use writeError.err?.code because writeError.code is undefined
          // in the installed MongoDB driver (5.9.2).
          if (writeError.err?.code === 11000) {
            // Duplicate (matchId, sequence): this exact event was already
            // synced in a prior attempt. Treat as accepted so the client's
            // cursor advances past it instead of retrying forever.
            if (failedEvent && typeof failedEvent.sequence === 'number') {
              duplicateSequences.push(failedEvent.sequence);
            }
          } else {
            // A real failure (schema validation, etc.) — not accepted.
            genuineFailures.push({
              sequence: failedEvent ? failedEvent.sequence : null,
              // Use writeError.err?.errmsg because writeError.errmsg is undefined.
              error: writeError.err?.errmsg,
            });
            console.error('events/batch: insert failed for one event:', writeError.err?.errmsg);
          }
        }
      } else {
        // Not a bulk-write error at all (e.g. malformed payload) — nothing
        // was inserted; surface it as a full failure.
        throw bulkError;
      }
    }

        const acceptedSequences = [
      ...insertedDocs.map((d) => d.sequence),
      ...duplicateSequences,
    ].sort((a, b) => a - b);

    // Score update: only newly-inserted docs are considered, never
    // duplicateSequences — a retried/duplicate batch must never double-count.
    if (insertedDocs.length > 0) {
      const matchForScore = await Match.findById(matchId, { homeTeamId: 1, awayTeamId: 1 }).lean();
      if (matchForScore) {
        const scoreDelta = insertedDocs.reduce(
          (acc, doc) => {
            const contribution = getGoalContribution(doc, matchForScore.homeTeamId, matchForScore.awayTeamId);
            acc.home += contribution.home;
            acc.away += contribution.away;
            return acc;
          },
          { home: 0, away: 0 }
        );
        if (scoreDelta.home !== 0 || scoreDelta.away !== 0) {
          await Match.updateOne(
            { _id: matchId },
            { $inc: { 'score.home': scoreDelta.home, 'score.away': scoreDelta.away } }
          );
        }
      }
    }

    res.status(200).json({
      batchId: batchId || null,
      matchId,
      acceptedSequences,
      acceptedCount: acceptedSequences.length,
      requestedCount: events.length,
      ...(genuineFailures.length > 0 ? { failures: genuineFailures } : {}),
    });
  } catch (error) {
    res.status(400).json({ message: error.message, batchId: req.body?.batchId || null });
  }
});

// POST /api/events/batch-verify — التحقق من اكتمال الباتش (FIX #5: per-half)
// UNCHANGED. No caller found anywhere in the backend; left as-is since the
// website doesn't depend on processingStatus/halfBatches either.
router.post('/batch-verify', async (req, res) => {
  try {
    const { matchId, half, expectedCount, expectedSequences } = req.body;

    if (!matchId || !half || expectedCount === undefined) {
      return res.status(400).json({ message: 'matchId, half, and expectedCount are required' });
    }

    const actualCount = await Event.countDocuments({ matchId, half });

    if (actualCount !== expectedCount) {
      await Match.updateOne(
        { _id: matchId },
        { $set: { processingStatus: 'partial', 'halfBatches.$[elem].status': 'pending' } },
        { arrayFilters: [{ 'elem.half': half }] }
      );
      return res.status(409).json({
        status: 'count_mismatch',
        half,
        expected: expectedCount,
        actual: actualCount
      });
    }

    const actualSequences = await Event.distinct('sequence', { matchId, half });
    const expectedSet = new Set(expectedSequences);
    const actualSet = new Set(actualSequences);

    const missing = [...expectedSet].filter((s) => !actualSet.has(s));
    const unexpected = [...actualSet].filter((s) => !expectedSet.has(s));

    if (missing.length > 0 || unexpected.length > 0) {
      await Match.updateOne(
        { _id: matchId },
        { $set: { processingStatus: 'partial', 'halfBatches.$[elem].status': 'pending' } },
        { arrayFilters: [{ 'elem.half': half }] }
      );
      return res.status(409).json({
        status: 'sequence_mismatch',
        half,
        missingSequences: missing,
        unexpectedSequences: unexpected
      });
    }

    // This half verified — update only its entry
    await Match.updateOne(
      { _id: matchId },
      {
        $set: {
          'halfBatches.$[elem].status': 'verified',
          'halfBatches.$[elem].eventsCount': actualCount,
          'halfBatches.$[elem].verifiedAt': new Date()
        }
      },
      { arrayFilters: [{ 'elem.half': half }] }
    );

    // Only flip match to 'pending' once BOTH halves are verified
    const match = await Match.findById(matchId).lean();
    const allVerified = match.halfBatches.every((hb) => hb.status === 'verified');

    if (allVerified) {
      await Match.updateOne({ _id: matchId }, { $set: { processingStatus: 'pending' } });
    }

    res.json({ status: 'verified', half, count: actualCount, matchReady: allVerified });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET /api/events/match/:matchId — عرض كل أحداث ماتش معين مرتبة بالتسلسل
// UNCHANGED.
router.get('/match/:matchId', async (req, res) => {
  try {
    // Chronological order: sequence (LocalSeq) is a sync/idempotency concern
    // only — historical (Focus-based) insertion from the tagging app can
    // produce an event with a higher sequence than an earlier-in-time one.
    const events = await Event.find({ matchId: req.params.matchId, status: { $ne: 'voided' } })
      .sort({ half: 1, minute: 1, second: 1, videoTime: 1, sequence: 1 })
      .populate('playerId')
      .populate('teamId');
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/events/match/:matchId/stats — Direct stats aggregation from raw events
// UNCHANGED.
router.get('/match/:matchId/stats', async (req, res) => {
  try {
    const { matchId } = req.params;

    const match = await Match.findById(matchId).lean();
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

       const events = await Event.find({ matchId, status: { $ne: 'voided' } })
      .populate('teamId', '_id name')
      .lean();

    const homeTeamId = match.homeTeamId?.toString();
    const awayTeamId = match.awayTeamId?.toString();

    const createEmptyStats = () => ({
      fouls: 0,
      corners: 0,
      offsides: 0,
      yellowCards: 0,
      redCards: 0,
    });

    const stats = {
      [homeTeamId]: createEmptyStats(),
      [awayTeamId]: createEmptyStats(),
    };

    events.forEach((event) => {
      const teamId =
        typeof event.teamId === 'object'
          ? event.teamId?._id?.toString()
          : event.teamId?.toString();
      if (!teamId || !stats[teamId]) return;

      switch (event.eventType.toLowerCase()) {
        case 'foul':
          stats[teamId].fouls += 1;
          break;
        case 'corner':
          stats[teamId].corners += 1;
          break;
        case 'offside':
          stats[teamId].offsides += 1;
          break;
                case 'card': {
          const cardType = event.attributes?.cardType?.toLowerCase();
          if (cardType === 'yellow') stats[teamId].yellowCards += 1;
          else if (cardType === 'red') stats[teamId].redCards += 1;
          break;
        }
        default:
          break;
      }
    });

    res.json({
      homeTeam: stats[homeTeamId] || createEmptyStats(),
      awayTeam: stats[awayTeamId] || createEmptyStats(),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /:eventId — تعديل حدث + تفعيل reprocessing (FIX #6: cache invalidation)
// UNCHANGED.
router.patch('/:eventId', async (req, res) => {
  try {
    const oldEvent = await Event.findById(req.params.eventId).lean();
    if (!oldEvent) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const event = await Event.findByIdAndUpdate(req.params.eventId, req.body, { new: true });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Score correction: diff goal contribution before vs. after this update.
    // Covers goal->non-goal, non-goal->goal, goal-type change, and voiding —
    // all as the same before/after delta, no special-casing needed.
    const matchForScore = await Match.findById(event.matchId, { homeTeamId: 1, awayTeamId: 1 }).lean();
    let scoreDelta = { home: 0, away: 0 };
    if (matchForScore) {
      const oldContribution = getGoalContribution(oldEvent, matchForScore.homeTeamId, matchForScore.awayTeamId);
      const newContribution = getGoalContribution(event, matchForScore.homeTeamId, matchForScore.awayTeamId);
      scoreDelta = {
        home: newContribution.home - oldContribution.home,
        away: newContribution.away - oldContribution.away,
      };
    }

    // Trigger reprocessing
    const match = await Match.findOneAndUpdate(
      { _id: event.matchId },
      {
        $set: {
          processingStatus: 'pending',
          lastEventUpdate: new Date()
        },
        $inc: { dataVersion: 1, 'score.home': scoreDelta.home, 'score.away': scoreDelta.away }
      },
      { returnDocument: 'after' }
    );

    // Invalidate cache immediately
    if (match) {
      const cacheRedis = req.app.locals.cacheRedis;
      if (cacheRedis) {
        const multi = cacheRedis.multi();
        multi.del(`match:stats:${event.matchId}`);

        const playerIds = await Event.distinct('playerId', { matchId: event.matchId });
        for (const pid of playerIds) {
          if (pid) multi.del(`player:stats:${pid}`);
        }
        await multi.exec();
      }
    }

        res.json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PATCH /api/events/match/:matchId/sequence/:sequence — update an already-synced
// event by (matchId, sequence) instead of _id. The C# tagging app never receives
// Mongo _ids back from POST /batch (see comment above), so this is the only key
// it can durably reference for an event it synced earlier — needed to push a
// late Assist/Key Pass amendment to an event the client already sent. Mirrors
// PATCH /:eventId's reprocessing + cache invalidation behavior exactly.
router.patch('/match/:matchId/sequence/:sequence', async (req, res) => {
  try {
    const { matchId, sequence } = req.params;

    const oldEvent = await Event.findOne({ matchId, sequence: Number(sequence) }).lean();
    if (!oldEvent) {
      return res.status(404).json({ message: 'Event not found for this matchId/sequence' });
    }

    const event = await Event.findOneAndUpdate(
      { matchId, sequence: Number(sequence) },
      req.body,
      { new: true }
    );
    if (!event) {
      return res.status(404).json({ message: 'Event not found for this matchId/sequence' });
    }

    // Score correction: diff goal contribution before vs. after this update.
    const matchForScore = await Match.findById(matchId, { homeTeamId: 1, awayTeamId: 1 }).lean();
    let scoreDelta = { home: 0, away: 0 };
    if (matchForScore) {
      const oldContribution = getGoalContribution(oldEvent, matchForScore.homeTeamId, matchForScore.awayTeamId);
      const newContribution = getGoalContribution(event, matchForScore.homeTeamId, matchForScore.awayTeamId);
      scoreDelta = {
        home: newContribution.home - oldContribution.home,
        away: newContribution.away - oldContribution.away,
      };
    }

    // Trigger reprocessing
    const match = await Match.findOneAndUpdate(
      { _id: event.matchId },
      {
        $set: {
          processingStatus: 'pending',
          lastEventUpdate: new Date()
        },
        $inc: { dataVersion: 1, 'score.home': scoreDelta.home, 'score.away': scoreDelta.away }
      },
      { returnDocument: 'after' }
    );

    // Invalidate cache immediately
    if (match) {
      const cacheRedis = req.app.locals.cacheRedis;
      if (cacheRedis) {
        const multi = cacheRedis.multi();
        multi.del(`match:stats:${event.matchId}`);

        const playerIds = await Event.distinct('playerId', { matchId: event.matchId });
        for (const pid of playerIds) {
          if (pid) multi.del(`player:stats:${pid}`);
        }
        await multi.exec();
      }
    }

    res.json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
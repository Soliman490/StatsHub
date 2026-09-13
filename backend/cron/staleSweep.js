const axios = require('axios');
const Match = require('../models/Match');
const { signRequest } = require('../utils/internalAuth');

async function staleSweep() {
  const cutoff = new Date(Date.now() - 10 * 60 * 1000); // 10 min no heartbeat

  // FIX #3: Atomic findOneAndUpdate per match — never find-then-update
  const stuckMatches = await Match.find({
    processingStatus: { $in: ['queued', 'processing'] },
    lastHeartbeat: { $lt: cutoff }
  }).lean();

  for (const match of stuckMatches) {
    const updated = await Match.findOneAndUpdate(
      {
        _id: match._id,
        processingStatus: { $in: ['queued', 'processing'] },
        lastHeartbeat: { $lt: cutoff }
      },
      { $set: { processingStatus: 'stale' } },
      { returnDocument: 'after' }
    );

    if (!updated) continue; // Someone else already handled it

    const path = '/api/internal/process-match';
    const { timestamp, signature } = signRequest(path);

       try {
      await axios.post(
        `${process.env.PYTHON_API_URL}${path}`,
        { match_id: match._id, trigger_source: 'stale_sweep' },
        {
          headers: {
            'X-Internal-Signature': signature,
            'X-Timestamp': timestamp
          },
          timeout: 5000
        }
      );
    } catch (err) {
      console.error(`Stale sweep requeue failed for match ${match._id}:`, err.message);
    }
  }

  // Self-healing: matches marked 'completed' whose primary processing trigger
  // (PATCH /api/matches/:id) never successfully enqueued, so processingStatus
  // is still stuck at its default 'pending'. Buffered so this never races a
  // primary trigger that's still in flight.
  const stuckCompletedCutoff = new Date(Date.now() - 3 * 60 * 1000); // 3 min buffer

  const abandonedMatches = await Match.find({
    status: 'completed',
    processingStatus: 'pending',
    updatedAt: { $lt: stuckCompletedCutoff }
  }).lean();

  for (const match of abandonedMatches) {
    const path = '/api/internal/process-match';
    const { timestamp, signature } = signRequest(path);

    try {
      await axios.post(
        `${process.env.PYTHON_API_URL}${path}`,
        { match_id: match._id, trigger_source: 'stale_sweep_completed_pending' },
        {
          headers: {
            'X-Internal-Signature': signature,
            'X-Timestamp': timestamp
          },
          timeout: 5000
        }
      );
    } catch (err) {
      console.error(`Stale sweep (completed/pending) requeue failed for match ${match._id}:`, err.message);
    }
  }
}

// Export for manual run or cron scheduling
module.exports = { staleSweep };

// If run directly: node cron/staleSweep.js
if (require.main === module) {
  staleSweep()
    .then(() => {
      console.log('Stale sweep completed');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Stale sweep failed:', err);
      process.exit(1);
    });
}
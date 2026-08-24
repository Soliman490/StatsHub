/**
 * Diagnostic only — does not touch routes/events.js or models/Event.js.
 * Run from inside prostats-batch-tests/ (reuses the node_modules already
 * installed there):
 *
 *   node diagnostic-shape.js
 *
 * Purpose: Scenario 2 and Scenario 3&4 both failed because every write
 * error — including plain duplicate-key resends — landed in the "genuine
 * failure" branch of events.js, and writeError.errmsg printed as undefined.
 * That means the assumption baked into the route (writeError.code === 11000,
 * writeError.errmsg is a string) doesn't match what your installed
 * mongoose/mongodb-driver versions actually produce. This script triggers
 * the identical error condition in isolation and prints its real shape from
 * every angle, so the fix can target reality instead of another guess.
 */
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const util = require('util');

(async () => {
  const mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());

  const Event = require('./models/Event');
  await Event.syncIndexes();

  const matchId = new mongoose.Types.ObjectId().toString();
  const base = { matchId, eventType: 'Pass', half: 1, minute: 10, second: 5, videoTime: 605 };

  // Pre-insert sequence 1, exactly like an already-synced event from a prior cycle.
  await Event.create({ ...base, sequence: 1 });

  console.log('\n=========== TRIGGERING insertMany WITH ONE DUPLICATE + ONE NEW ===========\n');

  try {
    await Event.insertMany(
      [{ ...base, sequence: 1 }, { ...base, sequence: 2 }],
      { ordered: false }
    );
    console.log('!! insertMany did NOT throw — unexpected given the unique index. !!');
  } catch (err) {
    console.log('=== err.constructor?.name ===', err.constructor && err.constructor.name);
    console.log('=== err.name ===', err.name);
    console.log('=== err.message ===', err.message);
    console.log('=== err.code (top-level) ===', err.code);
    console.log('=== Object.keys(err) ===', Object.keys(err));
    console.log('=== Object.getOwnPropertyNames(err) ===', Object.getOwnPropertyNames(err));

    console.log('\n=== err.insertedDocs present? ===', 'insertedDocs' in err, Array.isArray(err.insertedDocs) ? `(length ${err.insertedDocs.length})` : err.insertedDocs);
    if (err.insertedDocs) {
      console.log('    insertedDocs sequences:', err.insertedDocs.map((d) => d.sequence));
    }

    console.log('\n=== err.writeErrors present? ===', 'writeErrors' in err, Array.isArray(err.writeErrors) ? `(length ${err.writeErrors.length})` : err.writeErrors);
    if (err.writeErrors) {
      err.writeErrors.forEach((we, i) => {
        console.log(`\n--- writeErrors[${i}] ---`);
        console.log('constructor?.name:', we.constructor && we.constructor.name);
        console.log('Object.keys(we):', Object.keys(we));
        console.log('Object.getOwnPropertyNames(we):', Object.getOwnPropertyNames(we));
        console.log('we.code:', we.code);
        console.log('we.errmsg:', we.errmsg);
        console.log('we.index:', we.index);
        console.log('we.err (nested raw, if any):', we.err ? util.inspect(we.err, { depth: 6, showHidden: true }) : we.err);
        console.log('we.errInfo:', we.errInfo);
        console.log('full util.inspect of writeErrors[i]:', util.inspect(we, { depth: 8, showHidden: true }));
      });
    }

    console.log('\n=== err.result present? ===', 'result' in err);
    if (err.result) {
      console.log('util.inspect of err.result:', util.inspect(err.result, { depth: 6, showHidden: true }));
    }

    console.log('\n=== FULL util.inspect(err, depth:8, showHidden:true) ===');
    console.log(util.inspect(err, { depth: 8, showHidden: true }));

    console.log('\n=== JSON.stringify(err) (often empty for Error objects — included for completeness) ===');
    console.log(JSON.stringify(err, Object.getOwnPropertyNames(err)));
  }

  console.log('\n=========== VERSIONS ===========');
  console.log('mongoose:', require('mongoose/package.json').version);
  try {
    console.log('mongodb driver:', require('mongodb/package.json').version);
  } catch (e) {
    console.log('mongodb driver: (not resolvable directly — bundled inside mongoose)');
  }
  console.log('node:', process.version);

  await mongoose.disconnect();
  await mongod.stop();
  process.exit(0);
})().catch((e) => {
  console.error('Diagnostic script itself crashed:', e);
  process.exit(1);
});
/**
 * Integration tests for POST /api/events/batch.
 *
 * Runs your ACTUAL models/Event.js and routes/events.js (copied unmodified
 * into this test project) against a real MongoDB instance — not a mock.
 * mongodb-memory-server downloads a real `mongod` binary on first run and
 * runs it in-process for the duration of the test suite, then tears it down.
 *
 * This does NOT touch your production database or your running Express
 * server on :5000 — it boots a completely separate, throwaway instance.
 */
const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod;
let app;
let Event;

const MATCH_ID = new mongoose.Types.ObjectId().toString();

function makeEvent(matchId, sequence, overrides = {}) {
  return {
    matchId,
    eventType: 'Pass',
    half: 1,
    minute: 10,
    second: 5,
    videoTime: 605,
    sequence,
    ...overrides,
  };
}

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());

  // Require your actual model/route files AFTER connecting, so their
  // mongoose.model(...) calls bind against this test connection.
  Event = require('../models/Event');
  require('../models/Match'); // required transitively by routes/events.js

  // Force index creation to finish before any test runs — in a fresh
  // in-memory DB, index builds are fast but not synchronous with
  // mongoose.model() registration.
  await Event.syncIndexes();

  const eventsRouter = require('../routes/events');
  app = express();
  app.use(express.json());
  app.use('/api/events', eventsRouter);
}, 60000); // first run downloads mongod — give it real time

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

afterEach(async () => {
  await Event.deleteMany({});
});

describe('POST /api/events/batch', () => {
  test('SCENARIO 1 — full batch success: all new events accepted', async () => {
    const events = [1, 2, 3, 4, 5].map((seq) => makeEvent(MATCH_ID, seq));

    const res = await request(app)
      .post('/api/events/batch')
      .send({ matchId: MATCH_ID, batchId: 'batch-1', events });

    console.log('[Scenario 1] response:', JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    expect(res.body.batchId).toBe('batch-1');
    expect(res.body.requestedCount).toBe(5);
    expect(res.body.acceptedCount).toBe(5);
    expect([...res.body.acceptedSequences].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);

    await expect(Event.countDocuments({ matchId: MATCH_ID })).resolves.toBe(5);
  });

  test('SCENARIO 2 — retrying the identical batch produces no duplicate rows', async () => {
    const events = [10, 11, 12].map((seq) => makeEvent(MATCH_ID, seq));
    const body = { matchId: MATCH_ID, batchId: 'batch-2', events };

    const first = await request(app).post('/api/events/batch').send(body);
    expect(first.status).toBe(200);
    expect(first.body.acceptedCount).toBe(3);

    // Exact same batch, resent — simulates the client retrying after a
    // dropped/timed-out ACK even though the server actually saved it.
    const second = await request(app).post('/api/events/batch').send(body);

    console.log('[Scenario 2] second send response:', JSON.stringify(second.body, null, 2));

    expect(second.status).toBe(200);
    expect([...second.body.acceptedSequences].sort((a, b) => a - b)).toEqual([10, 11, 12]);

    // The proof that matters: still 3 rows, not 6.
    await expect(Event.countDocuments({ matchId: MATCH_ID })).resolves.toBe(3);
  });

  test('SCENARIO 3 & 4 — partial failure: mix of new + already-synced events; duplicate treated as accepted, not a failure', async () => {
    // Pre-insert sequence 20 directly, simulating "already synced in an
    // earlier cycle" without going through the route.
    await Event.create(makeEvent(MATCH_ID, 20));

    const events = [19, 20, 21].map((seq) => makeEvent(MATCH_ID, seq));

    const res = await request(app)
      .post('/api/events/batch')
      .send({ matchId: MATCH_ID, batchId: 'batch-3-4', events });

    console.log('[Scenario 3&4] response:', JSON.stringify(res.body, null, 2));

    expect(res.status).toBe(200);
    // 19 and 21 are newly inserted; 20 hits the unique-index duplicate-key
    // error and must still come back as accepted, not as a failure.
    expect([...res.body.acceptedSequences].sort((a, b) => a - b)).toEqual([19, 20, 21]);
    expect(res.body.acceptedCount).toBe(3);
    expect(res.body.failures).toBeUndefined();

    await expect(Event.countDocuments({ matchId: MATCH_ID, sequence: 20 })).resolves.toBe(1);
    await expect(Event.countDocuments({ matchId: MATCH_ID })).resolves.toBe(3);
  });

  test('SCENARIO 5 — a genuine validation failure is reported and NOT silently accepted', async () => {
    const goodEvent = makeEvent(MATCH_ID, 30);
    // half: 3 is outside the schema's enum [1, 2] — a real validation
    // failure, distinct from a duplicate-key error, and must not end up in
    // acceptedSequences.
    const badEvent = makeEvent(MATCH_ID, 31, { half: 3 });

    const res = await request(app)
      .post('/api/events/batch')
      .send({ matchId: MATCH_ID, batchId: 'batch-5', events: [goodEvent, badEvent] });

    console.log('[Scenario 5] response:', JSON.stringify(res.body, null, 2));

    // This is the assertion most likely to expose a wrong assumption in the
    // route: whether Mongoose's insertMany({ordered:false}) surfaces schema
    // validation failures through the same writeErrors path as DB-level
    // duplicate-key errors, or through a different error shape entirely. If
    // this test fails, the console.log above shows exactly what shape came
    // back instead — that's the thing to report.
    expect(res.status).toBe(200);
    expect(res.body.acceptedSequences).toContain(30);
    expect(res.body.acceptedSequences).not.toContain(31);

    await expect(Event.countDocuments({ matchId: MATCH_ID })).resolves.toBe(1);
  });

  test('SCENARIO 6 — the (matchId, sequence) unique index exists and is enforced at the DB level', async () => {
    const indexes = await Event.collection.indexes();
    console.log('[Scenario 6] indexes on events collection:', JSON.stringify(indexes, null, 2));

    const compoundIndex = indexes.find(
      (idx) => idx.key && idx.key.matchId === 1 && idx.key.sequence === 1
    );

    expect(compoundIndex).toBeDefined();
    expect(compoundIndex.unique).toBe(true);

    // Bypass the route entirely — this proves the constraint lives in the
    // schema/DB, not just in the route's own logic.
    await Event.create(makeEvent(MATCH_ID, 99));
    await expect(Event.create(makeEvent(MATCH_ID, 99))).rejects.toThrow(/duplicate key/i);
  });

  test('SCENARIO 7 — the wrapped {matchId, batchId, events} payload is required; the old bare-array format is rejected', async () => {
    const oldFormatBareArray = [makeEvent(MATCH_ID, 40)];

    const res = await request(app)
      .post('/api/events/batch')
      .send(oldFormatBareArray); // sends a raw array — the OLD contract

    console.log('[Scenario 7] old bare-array format response:', res.status, JSON.stringify(res.body));

    expect(res.status).toBe(400);
    await expect(Event.countDocuments({ matchId: MATCH_ID })).resolves.toBe(0);
  });

  test('BONUS — an event whose matchId disagrees with the batch matchId is rejected outright', async () => {
    const wrongMatchEvent = makeEvent(new mongoose.Types.ObjectId().toString(), 50);

    const res = await request(app)
      .post('/api/events/batch')
      .send({ matchId: MATCH_ID, batchId: 'batch-bonus-mismatch', events: [wrongMatchEvent] });

    expect(res.status).toBe(400);
    await expect(Event.countDocuments()).resolves.toBe(0);
  });

  test('BONUS — an empty events array is accepted as a 200 no-op', async () => {
    const res = await request(app)
      .post('/api/events/batch')
      .send({ matchId: MATCH_ID, batchId: 'batch-bonus-empty', events: [] });

    expect(res.status).toBe(200);
    expect(res.body.acceptedCount).toBe(0);
    expect(res.body.requestedCount).toBe(0);
  });
});

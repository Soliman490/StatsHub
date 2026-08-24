// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const redis = require('redis');

// ─── Redis clients (NEW) ───
const cacheRedis = redis.createClient({
  url: process.env.REDIS_CACHE_URL || 'redis://cache-redis:6379/0'
});
cacheRedis.connect().catch(console.error);

// ─── Route imports ───
const teamsRouter = require('./routes/teams');
const playersRouter = require('./routes/players');
const competitionsRouter = require('./routes/competitions');
const seasonsRouter = require('./routes/seasons');
const stadiumsRouter = require('./routes/stadiums');
const refereesRouter = require('./routes/referees');
const managersRouter = require('./routes/managers');
const matchesRouter = require('./routes/matches');
const matchSquadsRouter = require('./routes/matchSquads');
const eventsRouter = require('./routes/events');
const usersRouter = require('./routes/users');

const app = express();

// ─── Attach cacheRedis to app.locals (NEW) ───
// This MUST come AFTER `const app = express()` but BEFORE route handlers
app.locals.cacheRedis = cacheRedis;

// ─── Middleware ───
app.use(cors());
app.use(express.json());

// ─── MongoDB connection ───
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch((err) => console.error('MongoDB connection error:', err));

// ─── Health check ───
app.get('/', (req, res) => {
  res.send('ProStats API is running!');
});

// ─── API Routes ───
app.use('/api/teams', teamsRouter);
app.use('/api/players', playersRouter);
app.use('/api/competitions', competitionsRouter);
app.use('/api/seasons', seasonsRouter);
app.use('/api/stadiums', stadiumsRouter);
app.use('/api/referees', refereesRouter);
app.use('/api/managers', managersRouter);
app.use('/api/matches', matchesRouter);
app.use('/api/matchsquads', matchSquadsRouter);
app.use('/api/events', eventsRouter);
app.use('/api/users', usersRouter);
app.use('/api/countries', require('./routes/countries'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/players', require('./routes/players'));

// ─── Cron job setup (NEW — optional, place here or in separate file) ───
const cron = require('node-cron');
const { staleSweep } = require('./cron/staleSweep');

cron.schedule('*/15 * * * *', () => {
  console.log('Running stale sweep...', new Date().toISOString());
  staleSweep().catch(console.error);
});

// ─── Server start ───
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
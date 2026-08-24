const { MongoClient, ObjectId } = require('mongodb');

const MONGO_URI = 'mongodb://localhost:27017/prostats';

async function createElClasico() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  const db = client.db('prostats');

  console.log('Connected to MongoDB. Setting up El Clásico...\n');

  // ─── 1. Ensure Spain exists as a country ───
  let spain = await db.collection('countries').findOne({ name: 'Spain' });
  if (!spain) {
    spain = { _id: new ObjectId(), name: 'Spain', code: 'ESP' };
    await db.collection('countries').insertOne(spain);
    console.log('✓ Created country: Spain');
  } else {
    console.log('✓ Found country: Spain');
  }

  // ─── 2. Ensure La Liga competition exists ───
  let competition = await db.collection('competitions').findOne({ name: 'La Liga' });
  if (!competition) {
    competition = {
      _id: new ObjectId(),
      name: 'La Liga',
      type: 'league',
      countryId: spain._id,
      isActive: true,
      logo: ''
    };
    await db.collection('competitions').insertOne(competition);
    console.log('✓ Created competition: La Liga');
  } else {
    console.log('✓ Found competition: La Liga');
  }

  // ─── 3. Ensure 2024/25 season exists ───
  let season = await db.collection('seasons').findOne({ name: '2024/25' });
  if (!season) {
    season = {
      _id: new ObjectId(),
      name: '2024/25',
      competitionId: competition._id,
      startDate: new Date('2024-08-01'),
      endDate: new Date('2025-05-31'),
      isActive: true
    };
    await db.collection('seasons').insertOne(season);
    console.log('✓ Created season: 2024/25');
  } else {
    console.log('✓ Found season: 2024/25');
  }

  // ─── 4. Ensure Santiago Bernabéu stadium exists ───
  let stadium = await db.collection('stadiums').findOne({ name: 'Santiago Bernabéu' });
  if (!stadium) {
    stadium = {
      _id: new ObjectId(),
      name: 'Santiago Bernabéu',
      city: 'Madrid',
      countryId: spain._id,
      capacity: 81044,
      surface: 'Grass'
    };
    await db.collection('stadiums').insertOne(stadium);
    console.log('✓ Created stadium: Santiago Bernabéu');
  } else {
    console.log('✓ Found stadium: Santiago Bernabéu');
  }

  // ─── 5. Create / Update Teams ───
  const realMadridId = new ObjectId('66778899aabbccdd11223344');
  const barcelonaId  = new ObjectId('66778899aabbccdd11223345');

  await db.collection('teams').updateOne(
    { _id: realMadridId },
    { $setOnInsert: { _id: realMadridId, name: 'Real Madrid', shortName: 'Real Madrid', code: 'RMA', logo: '', countryId: spain._id } },
    { upsert: true }
  );
  console.log('✓ Team: Real Madrid');

  await db.collection('teams').updateOne(
    { _id: barcelonaId },
    { $setOnInsert: { _id: barcelonaId, name: 'Barcelona', shortName: 'Barcelona', code: 'BAR', logo: '', countryId: spain._id } },
    { upsert: true }
  );
  console.log('✓ Team: Barcelona');

  // ─── 6. Create Real Madrid Players ───
  const rmaSquad = [
    { name: 'Thibaut Courtois',  pos: 'Goalkeeper', num: 1,  start: true },
    { name: 'Dani Carvajal',     pos: 'Right Back', num: 2,  start: true },
    { name: 'Éder Militão',      pos: 'Centre Back', num: 3,  start: true },
    { name: 'Antonio Rüdiger',   pos: 'Centre Back', num: 22, start: true },
    { name: 'Ferland Mendy',     pos: 'Left Back', num: 23, start: true },
    { name: 'Federico Valverde', pos: 'Central Midfielder', num: 8,  start: true },
    { name: 'Aurélien Tchouaméni', pos: 'Defensive Midfielder', num: 14, start: true },
    { name: 'Jude Bellingham',   pos: 'Attacking Midfielder', num: 5,  start: true },
    { name: 'Vinícius Júnior',   pos: 'Left Winger', num: 7,  start: true },
    { name: 'Rodrygo',           pos: 'Right Winger', num: 11, start: true },
    { name: 'Kylian Mbappé',     pos: 'Centre Forward', num: 9,  start: true },
    // Bench
    { name: 'Andriy Lunin',      pos: 'Goalkeeper', num: 13, start: false },
    { name: 'Fran García',       pos: 'Left Back', num: 20, start: false },
    { name: 'Lucas Vázquez',     pos: 'Right Back', num: 17, start: false },
    { name: 'Luka Modrić',       pos: 'Central Midfielder', num: 10, start: false },
    { name: 'Arda Güler',        pos: 'Attacking Midfielder', num: 15, start: false },
    { name: 'Brahim Díaz',       pos: 'Attacking Midfielder', num: 21, start: false },
    { name: 'Endrick',           pos: 'Centre Forward', num: 16, start: false },
  ];

  const rmaPlayerIds = {};
  for (const p of rmaSquad) {
    const existing = await db.collection('players').findOne({ name: p.name });
    let pid;
    if (existing) {
      pid = existing._id;
      await db.collection('players').updateOne(
        { _id: pid },
        { $set: { primaryTeamId: realMadridId, primaryPosition: p.pos, isActive: true } }
      );
    } else {
      pid = new ObjectId();
      await db.collection('players').insertOne({
        _id: pid,
        name: p.name,
        birthDate: new Date('1990-01-01'),
        nationalityId: spain._id,
        preferredFoot: 'Right',
        primaryPosition: p.pos,
        secondaryPositions: [],
        height: 180,
        weight: 75,
        primaryTeamId: realMadridId,
        nationalTeamId: null,
        imageUrl: '',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    rmaPlayerIds[p.name] = pid;
  }
  console.log(`✓ Created ${rmaSquad.length} Real Madrid players`);

  // ─── 7. Create Barcelona Players ───
  const barSquad = [
    { name: 'Marc-André ter Stegen', pos: 'Goalkeeper', num: 1,  start: true },
    { name: 'Jules Koundé',         pos: 'Right Back', num: 23, start: true },
    { name: 'Ronald Araújo',        pos: 'Centre Back', num: 4,  start: true },
    { name: 'Iñigo Martínez',       pos: 'Centre Back', num: 5,  start: true },
    { name: 'Alejandro Balde',      pos: 'Left Back', num: 3,  start: true },
    { name: 'Pedri',                pos: 'Central Midfielder', num: 8,  start: true },
    { name: 'Frenkie de Jong',      pos: 'Central Midfielder', num: 21, start: true },
    { name: 'Ilkay Gündoğan',       pos: 'Attacking Midfielder', num: 22, start: true },
    { name: 'Lamine Yamal',         pos: 'Right Winger', num: 19, start: true },
    { name: 'Raphinha',             pos: 'Left Winger', num: 11, start: true },
    { name: 'Robert Lewandowski',   pos: 'Centre Forward', num: 9,  start: true },
    // Bench
    { name: 'Iñaki Peña',           pos: 'Goalkeeper', num: 13, start: false },
    { name: 'Pau Cubarsí',          pos: 'Centre Back', num: 33, start: false },
    { name: 'Gavi',                 pos: 'Central Midfielder', num: 6,  start: false },
    { name: 'Fermín López',         pos: 'Attacking Midfielder', num: 16, start: false },
    { name: 'Dani Olmo',            pos: 'Attacking Midfielder', num: 20, start: false },
    { name: 'Ferran Torres',        pos: 'Left Winger', num: 7,  start: false },
    { name: 'Pau Víctor',           pos: 'Centre Forward', num: 18, start: false },
  ];

  const barPlayerIds = {};
  for (const p of barSquad) {
    const existing = await db.collection('players').findOne({ name: p.name });
    let pid;
    if (existing) {
      pid = existing._id;
      await db.collection('players').updateOne(
        { _id: pid },
        { $set: { primaryTeamId: barcelonaId, primaryPosition: p.pos, isActive: true } }
      );
    } else {
      pid = new ObjectId();
      await db.collection('players').insertOne({
        _id: pid,
        name: p.name,
        birthDate: new Date('1990-01-01'),
        nationalityId: spain._id,
        preferredFoot: 'Right',
        primaryPosition: p.pos,
        secondaryPositions: [],
        height: 180,
        weight: 75,
        primaryTeamId: barcelonaId,
        nationalTeamId: null,
        imageUrl: '',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    barPlayerIds[p.name] = pid;
  }
  console.log(`✓ Created ${barSquad.length} Barcelona players`);

  // ─── 8. Create the Match ───
  const matchId = new ObjectId('66778899aabbccdd11223346');
  const matchDate = new Date();
  matchDate.setDate(matchDate.getDate() + 1); // Tomorrow

  await db.collection('matches').updateOne(
    { _id: matchId },
    { $setOnInsert: {
      _id: matchId,
      competitionId: competition._id,
      seasonId: season._id,
      stadiumId: stadium._id,
      homeTeamId: realMadridId,
      awayTeamId: barcelonaId,
      date: matchDate,
      matchday: 1,
      refereeId: null,
      status: 'scheduled',
      score: { home: 0, away: 0 },
      homeLineup: { managerId: null },
      awayLineup: { managerId: null },
      processedStats: null,
      processingStatus: 'pending',
      halfBatches: [
        { half: 1, status: 'pending', eventsCount: 0 },
        { half: 2, status: 'pending', eventsCount: 0 }
      ],
      queuedAt: null,
      queuedBy: null,
      processingStartedAt: null,
      lastHeartbeat: null,
      completedAt: null,
      errorAt: null,
      attemptCount: 0,
      dataVersion: 0,
      processedDataVersion: 0,
      lastEventUpdate: null,
      createdAt: new Date(),
      updatedAt: new Date()
    }},
    { upsert: true }
  );
  console.log('✓ Created match: Real Madrid vs Barcelona');

  // ─── 9. Create Match Squads ───
  await db.collection('matchsquads').deleteMany({ matchId: matchId });

  const squadEntries = [];

  for (const p of rmaSquad) {
    squadEntries.push({
      matchId: matchId,
      teamId: realMadridId,
      playerId: rmaPlayerIds[p.name],
      shirtNumber: p.num,
      position: p.pos,
      isStarting: p.start
    });
  }

  for (const p of barSquad) {
    squadEntries.push({
      matchId: matchId,
      teamId: barcelonaId,
      playerId: barPlayerIds[p.name],
      shirtNumber: p.num,
      position: p.pos,
      isStarting: p.start
    });
  }

  await db.collection('matchsquads').insertMany(squadEntries);
  console.log(`✓ Created ${squadEntries.length} squad entries (22 players)`);

  // ─── Summary ───
  console.log('\n═══════════════════════════════════════════════════');
  console.log('  🏟️  EL CLÁSICO CREATED SUCCESSFULLY');
  console.log('═══════════════════════════════════════════════════');
  console.log(`  Match ID:  ${matchId}`);
  console.log(`  Date:      ${matchDate.toLocaleString()}`);
  console.log(`  Venue:     ${stadium.name}`);
  console.log(`  Home:      Real Madrid (${rmaSquad.filter(x=>x.start).length} starters, ${rmaSquad.filter(x=>!x.start).length} bench)`);
  console.log(`  Away:      Barcelona (${barSquad.filter(x=>x.start).length} starters, ${barSquad.filter(x=>!x.start).length} bench)`);
  console.log('═══════════════════════════════════════════════════');
  console.log('\nYou can now open the Tagging Program and click "Load Match"!');

  await client.close();
}

createElClasico().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
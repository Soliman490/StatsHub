// backend/scripts/seedDatabase.js
const mongoose = require('mongoose');
const path = require('path');

// Load env from backend root
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/prostats';

// ─── Models ───
const Country = require('../models/Country');
const Team = require('../models/Team');
const Player = require('../models/Player');
const Competition = require('../models/Competition');
const Season = require('../models/Season');
const Stadium = require('../models/Stadium');
const Referee = require('../models/Referee');
const Manager = require('../models/Manager');
const Match = require('../models/Match');
const Event = require('../models/Event');

// ─── Seed Data ───

const COUNTRIES = [
  { name: 'Egypt', code: 'EGY', flag: '🇪🇬' },
  { name: 'Saudi Arabia', code: 'KSA', flag: '🇸🇦' },
  { name: 'Morocco', code: 'MAR', flag: '🇲🇦' },
  { name: 'Tunisia', code: 'TUN', flag: '🇹🇳' },
  { name: 'Algeria', code: 'ALG', flag: '🇩🇿' },
  { name: 'United Arab Emirates', code: 'UAE', flag: '🇦🇪' },
  { name: 'Qatar', code: 'QAT', flag: '🇶🇦' },
  { name: 'Iraq', code: 'IRQ', flag: '🇮🇶' },
  { name: 'Jordan', code: 'JOR', flag: '🇯🇴' },
  { name: 'Lebanon', code: 'LIB', flag: '🇱🇧' },
  { name: 'Oman', code: 'OMA', flag: '🇴🇲' },
  { name: 'Bahrain', code: 'BHR', flag: '🇧🇭' },
  { name: 'Kuwait', code: 'KUW', flag: '🇰🇼' },
  { name: 'Syria', code: 'SYR', flag: '🇸🇾' },
  { name: 'Palestine', code: 'PLE', flag: '🇵🇸' },
  { name: 'Yemen', code: 'YEM', flag: '🇾🇪' },
  { name: 'Sudan', code: 'SDN', flag: '🇸🇩' },
  { name: 'Libya', code: 'LBY', flag: '🇱🇾' },
  { name: 'Mauritania', code: 'MTN', flag: '🇲🇷' },
  { name: 'Somalia', code: 'SOM', flag: '🇸🇴' },
  // European
  { name: 'England', code: 'ENG', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  { name: 'Spain', code: 'ESP', flag: '🇪🇸' },
  { name: 'Germany', code: 'GER', flag: '🇩🇪' },
  { name: 'France', code: 'FRA', flag: '🇫🇷' },
  { name: 'Italy', code: 'ITA', flag: '🇮🇹' },
  { name: 'Portugal', code: 'POR', flag: '🇵🇹' },
  { name: 'Netherlands', code: 'NED', flag: '🇳🇱' },
  { name: 'Belgium', code: 'BEL', flag: '🇧🇪' },
  { name: 'Brazil', code: 'BRA', flag: '🇧🇷' },
  { name: 'Argentina', code: 'ARG', flag: '🇦🇷' },
  { name: 'Senegal', code: 'SEN', flag: '🇸🇳' },
  { name: 'Switzerland', code: 'SUI', flag: '🇨🇭' },
];

const CLUBS = [
  { name: 'Al Ahly', code: 'AHL', country: 'Egypt', founded: 1907, colors: ['Red', 'White'] },
  { name: 'Zamalek', code: 'ZAM', country: 'Egypt', founded: 1911, colors: ['White', 'Red'] },
  { name: 'Pyramids FC', code: 'PYR', country: 'Egypt', founded: 2014, colors: ['Blue', 'White'] },
  { name: 'Al Masry', code: 'MAS', country: 'Egypt', founded: 1920, colors: ['Green', 'White'] },
  { name: 'Al Ittihad Alexandria', code: 'ITT', country: 'Egypt', founded: 1914, colors: ['Green', 'White'] },
  { name: 'Al Hilal', code: 'HIL', country: 'Saudi Arabia', founded: 1957, colors: ['Blue', 'White'] },
  { name: 'Al Nassr', code: 'NSR', country: 'Saudi Arabia', founded: 1955, colors: ['Yellow', 'Blue'] },
  { name: 'Al Ahli Jeddah', code: 'AHJ', country: 'Saudi Arabia', founded: 1937, colors: ['Green', 'White'] },
  { name: 'Al Shabab', code: 'SHB', country: 'Saudi Arabia', founded: 1947, colors: ['White', 'Black'] },
  { name: 'Wydad AC', code: 'WAC', country: 'Morocco', founded: 1937, colors: ['Red', 'White'] },
  { name: 'Raja CA', code: 'RAJ', country: 'Morocco', founded: 1949, colors: ['Green', 'White'] },
  { name: 'Espérance de Tunis', code: 'EST', country: 'Tunisia', founded: 1919, colors: ['Red', 'Yellow'] },
  { name: 'Club Africain', code: 'CAF', country: 'Tunisia', founded: 1920, colors: ['Red', 'White'] },
  { name: 'JS Kabylie', code: 'JSK', country: 'Algeria', founded: 1946, colors: ['Yellow', 'Green'] },
  { name: 'CR Belouizdad', code: 'CRB', country: 'Algeria', founded: 1962, colors: ['White', 'Red'] },
  { name: 'Al Ain', code: 'AIN', country: 'United Arab Emirates', founded: 1968, colors: ['Purple', 'White'] },
  { name: 'Al Wasl', code: 'WAS', country: 'United Arab Emirates', founded: 1960, colors: ['Yellow', 'Red'] },
  { name: 'Al Sadd', code: 'SAD', country: 'Qatar', founded: 1969, colors: ['Black', 'White'] },
  { name: 'Al Duhail', code: 'DUH', country: 'Qatar', founded: 2009, colors: ['Red', 'White'] },
  { name: 'Al Shorta', code: 'SHO', country: 'Iraq', founded: 1932, colors: ['Purple', 'Green'] },
];

const PLAYERS = [
  { name: 'Mohamed Salah', position: 'Right Winger', foot: 'Left', country: 'Egypt', height: 175, club: 'Al Ahly' },
  { name: 'Mahmoud Trezeguet', position: 'Left Winger', foot: 'Right', country: 'Egypt', height: 179, club: 'Pyramids FC' },
  { name: 'Omar Marmoush', position: 'Striker', foot: 'Right', country: 'Egypt', height: 183, club: 'Al Ahly' },
  { name: 'Mohamed El Shenawy', position: 'Goalkeeper', foot: 'Right', country: 'Egypt', height: 191, club: 'Al Ahly' },
  { name: 'Ali Maaloul', position: 'Left Back', foot: 'Left', country: 'Tunisia', height: 175, club: 'Al Ahly' },
  { name: 'Yassine Bounou', position: 'Goalkeeper', foot: 'Right', country: 'Morocco', height: 192, club: 'Al Hilal' },
  { name: 'Achraf Hakimi', position: 'Right Back', foot: 'Right', country: 'Morocco', height: 181, club: 'Al Hilal' },
  { name: 'Youssef En-Nesyri', position: 'Striker', foot: 'Right', country: 'Morocco', height: 189, club: 'Al Nassr' },
  { name: 'Salem Al-Dawsari', position: 'Left Winger', foot: 'Right', country: 'Saudi Arabia', height: 173, club: 'Al Hilal' },
  { name: 'Saud Abdulhamid', position: 'Right Back', foot: 'Right', country: 'Saudi Arabia', height: 175, club: 'Al Hilal' },
  { name: 'Riyad Mahrez', position: 'Right Winger', foot: 'Left', country: 'Algeria', height: 179, club: 'Al Ahli Jeddah' },
  { name: 'Saïd Benrahma', position: 'Left Winger', foot: 'Right', country: 'Algeria', height: 172, club: 'Al Nassr' },
  { name: 'Firas Al-Buraikan', position: 'Striker', foot: 'Right', country: 'Saudi Arabia', height: 181, club: 'Al Ahli Jeddah' },
  { name: 'Karim Benzema', position: 'Striker', foot: 'Right', country: 'France', height: 185, club: 'Al Ittihad Alexandria' },
  { name: "N'Golo Kanté", position: 'Defensive Midfielder', foot: 'Right', country: 'France', height: 168, club: 'Al Ittihad Alexandria' },  { name: 'Fabinho', position: 'Defensive Midfielder', foot: 'Right', country: 'Brazil', height: 188, club: 'Al Ittihad Alexandria' },
  { name: 'Roberto Firmino', position: 'Striker', foot: 'Right', country: 'Brazil', height: 181, club: 'Al Ahli Jeddah' },
  { name: 'Sadio Mané', position: 'Left Winger', foot: 'Right', country: 'Senegal', height: 174, club: 'Al Nassr' },
  { name: 'Kalidou Koulibaly', position: 'Center Back', foot: 'Right', country: 'Senegal', height: 187, club: 'Al Hilal' },
  { name: 'Edouard Mendy', position: 'Goalkeeper', foot: 'Right', country: 'Senegal', height: 197, club: 'Al Ahli Jeddah' },
];

const STADIUMS = [
  { name: 'Cairo International Stadium', capacity: 75000, city: 'Cairo', country: 'Egypt' },
  { name: 'Borg El Arab Stadium', capacity: 86300, city: 'Alexandria', country: 'Egypt' },
  { name: 'King Fahd Stadium', capacity: 68000, city: 'Riyadh', country: 'Saudi Arabia' },
  { name: 'King Abdullah Sports City', capacity: 62345, city: 'Jeddah', country: 'Saudi Arabia' },
  { name: 'Stade Mohammed V', capacity: 67000, city: 'Casablanca', country: 'Morocco' },
  { name: 'Stade Olympique de Radès', capacity: 60000, city: 'Radès', country: 'Tunisia' },
  { name: '5 July 1962 Stadium', capacity: 64000, city: 'Algiers', country: 'Algeria' },
  { name: 'Hazza bin Zayed Stadium', capacity: 25653, city: 'Al Ain', country: 'United Arab Emirates' },
  { name: 'Jassim bin Hamad Stadium', capacity: 15000, city: 'Doha', country: 'Qatar' },
];

// ─── Seed Function ───

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected!');

    // Clear existing data
    console.log('Clearing existing data...');
    await Promise.all([
      Country.deleteMany({}),
      Team.deleteMany({}),
      Player.deleteMany({}),
      Competition.deleteMany({}),
      Season.deleteMany({}),
      Stadium.deleteMany({}),
      Referee.deleteMany({}),
      Manager.deleteMany({}),
      Match.deleteMany({}),
      Event.deleteMany({}),
    ]);
    console.log('Cleared!');

    // 1. Seed Countries
    console.log('Seeding countries...');
    const countryDocs = await Country.insertMany(COUNTRIES);
    const countryMap = {};
    countryDocs.forEach(c => countryMap[c.name] = c._id);
    console.log(`✓ ${countryDocs.length} countries seeded`);

    // 2. Seed Stadiums
    console.log('Seeding stadiums...');
    const stadiumDocs = await Stadium.insertMany(
      STADIUMS.map(s => ({
        ...s,
        countryId: countryMap[s.country]
      }))
    );
    const stadiumMap = {};
    stadiumDocs.forEach(s => stadiumMap[s.name] = s._id);
    console.log(`✓ ${stadiumDocs.length} stadiums seeded`);

    // 3. Seed Clubs/Teams
    console.log('Seeding clubs...');
    const clubDocs = await Team.insertMany(
      CLUBS.map(c => ({
        name: c.name,
        shortName: c.code,
        code: c.code,
        countryId: countryMap[c.country],
        foundedYear: c.founded,
        colors: c.colors,
        stadiumId: stadiumMap[STADIUMS.find(s => s.country === c.country)?.name] || null,
      }))
    );
    const clubMap = {};
    clubDocs.forEach(c => clubMap[c.name] = c._id);
    console.log(`✓ ${clubDocs.length} clubs seeded`);

    // 4. Seed Players
    console.log('Seeding players...');
    const playerDocs = await Player.insertMany(
      PLAYERS.map(p => ({
        name: p.name,
        birthDate: new Date(1990 + Math.floor(Math.random() * 15), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        nationalityId: countryMap[p.country],
        preferredFoot: p.foot,
        primaryPosition: p.position,
        secondaryPositions: [],
        height: p.height,
        weight: Math.floor(p.height * 0.9 + Math.random() * 10),
        primaryTeamId: clubMap[p.club],
        nationalTeamId: countryMap[p.country] ? clubDocs.find(c => c.countryId?.toString() === countryMap[p.country]?.toString())?._id : null,
        imageUrl: '',
        isActive: true,
      }))
    );
    console.log(`✓ ${playerDocs.length} players seeded`);

    // 5. Seed Competition
    console.log('Seeding competitions...');
    const competition = await Competition.create({
  name: 'Arab Club Champions Cup',
  type: 'cup',
  countryId: countryMap['Egypt'],  // ← Use Egypt as host country
  isActive: true,
  logo: '',
});
    console.log('✓ Competition seeded');

    // 6. Seed Season
    console.log('Seeding seasons...');
    const season = await Season.create({
      name: '2024/25',
      competitionId: competition._id,
      startDate: new Date('2024-08-01'),
      endDate: new Date('2025-06-30'),
      teams: clubDocs.slice(0, 8).map(c => c._id),
      isActive: true,
    });
    console.log('✓ Season seeded');

    // 7. Seed Referees
    console.log('Seeding referees...');
    const referees = await Referee.insertMany([
      { name: 'Mustapha Ghorbal', nationalityId: countryMap['Algeria'], birthDate: new Date('1985-06-19') },
      { name: 'Bakary Gassama', nationalityId: countryMap['Morocco'], birthDate: new Date('1979-02-10') },
      { name: 'Victor Gomes', nationalityId: countryMap['Egypt'], birthDate: new Date('1982-12-19') },
    ]);
    console.log(`✓ ${referees.length} referees seeded`);

    // 8. Seed Managers
    console.log('Seeding managers...');
    const managers = await Manager.insertMany([
      { name: 'Marcel Koller', nationalityId: countryMap['Switzerland'] || countryMap['Germany'], birthDate: new Date('1960-11-11'), currentTeamId: clubMap['Al Ahly'] },
      { name: 'Jorge Jesus', nationalityId: countryMap['Portugal'], birthDate: new Date('1954-07-24'), currentTeamId: clubMap['Al Hilal'] },
      { name: 'Stefano Pioli', nationalityId: countryMap['Italy'], birthDate: new Date('1965-10-20'), currentTeamId: clubMap['Al Nassr'] },
    ]);
    console.log(`✓ ${managers.length} managers seeded`);

    // 9. Seed a Sample Match
    console.log('Seeding sample match...');
    const match = await Match.create({
      competitionId: competition._id,
      seasonId: season._id,
      stadiumId: stadiumMap['Cairo International Stadium'],
      homeTeamId: clubMap['Al Ahly'],
      awayTeamId: clubMap['Al Hilal'],
      date: new Date('2024-09-15T19:00:00Z'),
      matchday: 1,
      refereeId: referees[0]._id,
      status: 'completed',
      score: { home: 2, away: 1 },
      homeLineup: { managerId: managers[0]._id },
      awayLineup: { managerId: managers[1]._id },
      processingStatus: 'pending',
      dataVersion: 1,
    });
    console.log('✓ Sample match seeded');

    // 10. Seed Sample Events for the match
    console.log('Seeding sample events...');
    const homePlayers = playerDocs.filter(p => p.primaryTeamId?.toString() === clubMap['Al Ahly']?.toString());
    const awayPlayers = playerDocs.filter(p => p.primaryTeamId?.toString() === clubMap['Al Hilal']?.toString());

    const events = [
      // Minute 12: Goal by Al Ahly
      {
        matchId: match._id,
        teamId: clubMap['Al Ahly'],
        playerId: homePlayers[0]?._id,
        eventType: 'goal',
        success: true,
        half: 1,
        minute: 12,
        second: 34,
        videoTime: 754,
        sequence: 1,
        location: { x: 85, y: 45 },
        normalizedLocation: { x: 85, y: 45 },
        attributes: { bodyPart: 'foot', bigChance: true, defensivePressure: 3 },
      },
      // Minute 12: Assist
      {
        matchId: match._id,
        teamId: clubMap['Al Ahly'],
        playerId: homePlayers[1]?._id,
        eventType: 'assist',
        success: true,
        half: 1,
        minute: 12,
        second: 32,
        videoTime: 752,
        sequence: 2,
        location: { x: 75, y: 30 },
        normalizedLocation: { x: 75, y: 30 },
        attributes: { passType: 'through_ball', keyPass: true },
      },
      // Minute 23: Shot by Al Hilal (saved)
      {
        matchId: match._id,
        teamId: clubMap['Al Hilal'],
        playerId: awayPlayers[0]?._id,
        eventType: 'shot',
        success: false,
        half: 1,
        minute: 23,
        second: 15,
        videoTime: 1395,
        sequence: 3,
        location: { x: 80, y: 50 },
        normalizedLocation: { x: 80, y: 50 },
        attributes: { bodyPart: 'foot', defensivePressure: 7 },
      },
      // Minute 34: Yellow card
      {
        matchId: match._id,
        teamId: clubMap['Al Hilal'],
        playerId: awayPlayers[1]?._id,
        eventType: 'yellow_card',
        success: null,
        half: 1,
        minute: 34,
        second: 0,
        videoTime: 2040,
        sequence: 4,
        location: { x: 60, y: 40 },
        normalizedLocation: { x: 60, y: 40 },
        attributes: {},
      },
      // Minute 45: Pass sequence
      {
        matchId: match._id,
        teamId: clubMap['Al Ahly'],
        playerId: homePlayers[2]?._id,
        eventType: 'pass',
        success: true,
        half: 1,
        minute: 45,
        second: 12,
        videoTime: 2712,
        sequence: 5,
        location: { x: 50, y: 50 },
        normalizedLocation: { x: 50, y: 50 },
        attributes: { passType: 'short', keyPass: false },
      },
      // Minute 56: Goal by Al Hilal
      {
        matchId: match._id,
        teamId: clubMap['Al Hilal'],
        playerId: awayPlayers[2]?._id,
        eventType: 'goal',
        success: true,
        half: 2,
        minute: 56,
        second: 22,
        videoTime: 3382,
        sequence: 6,
        location: { x: 88, y: 55 },
        normalizedLocation: { x: 88, y: 55 },
        attributes: { bodyPart: 'foot', bigChance: true, defensivePressure: 4 },
      },
      // Minute 78: Winning goal by Al Ahly
      {
        matchId: match._id,
        teamId: clubMap['Al Ahly'],
        playerId: homePlayers[0]?._id,
        eventType: 'goal',
        success: true,
        half: 2,
        minute: 78,
        second: 45,
        videoTime: 4725,
        sequence: 7,
        location: { x: 92, y: 48 },
        normalizedLocation: { x: 92, y: 48 },
        attributes: { bodyPart: 'foot', bigChance: true, defensivePressure: 2, oneOnOne: true },
      },
      // Minute 85: Tackle
      {
        matchId: match._id,
        teamId: clubMap['Al Ahly'],
        playerId: homePlayers[3]?._id,
        eventType: 'tackle',
        success: true,
        half: 2,
        minute: 85,
        second: 10,
        videoTime: 5110,
        sequence: 8,
        location: { x: 30, y: 40 },
        normalizedLocation: { x: 30, y: 40 },
        attributes: {},
      },
      // Minute 90: Shot off target
      {
        matchId: match._id,
        teamId: clubMap['Al Hilal'],
        playerId: awayPlayers[0]?._id,
        eventType: 'shot',
        success: false,
        half: 2,
        minute: 90,
        second: 0,
        videoTime: 5400,
        sequence: 9,
        location: { x: 75, y: 60 },
        normalizedLocation: { x: 75, y: 60 },
        attributes: { bodyPart: 'foot', defensivePressure: 8 },
      },
    ];

    await Event.insertMany(events);
    console.log(`✓ ${events.length} events seeded`);

    console.log('');
    console.log('═══════════════════════════════════════');
    console.log('  🎉 DATABASE SEEDED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════');
    console.log('');
    console.log('Summary:');
    console.log(`  • ${countryDocs.length} countries`);
    console.log(`  • ${clubDocs.length} clubs`);
    console.log(`  • ${playerDocs.length} players`);
    console.log(`  • ${stadiumDocs.length} stadiums`);
    console.log(`  • 1 competition (Arab Club Champions Cup)`);
    console.log(`  • 1 season (2024/25)`);
    console.log(`  • ${referees.length} referees`);
    console.log(`  • ${managers.length} managers`);
    console.log(`  • 1 match (Al Ahly 2-1 Al Hilal)`);
    console.log(`  • ${events.length} events`);
    console.log('');
    console.log('Test the processing flow:');
    console.log(`  curl -X POST http://localhost:5000/api/matches/${match._id}/process`);
    console.log('');

  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

seed();
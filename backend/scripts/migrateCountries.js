const mongoose = require('mongoose');
const Country = require('../models/Country');
const Competition = require('../models/Competition');
const Team = require('../models/Team');
const Player = require('../models/Player');
const Manager = require('../models/Manager');
const Referee = require('../models/Referee');
const Stadium = require('../models/Stadium');

const MONGO_URI = 'mongodb://localhost:27017/prostats'; // اتأكد إن ده المسار بتاعك

async function migrate() {
  await mongoose.connect(MONGO_URI);
  const collections = [
    { model: Competition, field: 'countryCode' },
    { model: Team, field: 'countryCode' },
    { model: Player, field: 'nationality' },
    { model: Manager, field: 'nationality' },
    { model: Referee, field: 'nationality' },
    { model: Stadium, field: 'countryCode' },
  ];

  // Step 1: collect every distinct raw string value across all collections
  const rawValues = new Set();
  for (const { model, field } of collections) {
    // استخدمنا lean() عشان نجيب الداتا الخام
    const docs = await model.find({ [field]: { $exists: true, $ne: null } }).select(field).lean();
    docs.forEach((doc) => {
      const val = doc[field];
      if (val) rawValues.add(val.trim());
    });
  }

  // Step 2: seed Countries collection
  const countryMap = {}; 
  for (const value of rawValues) {
    let country = await Country.findOne({ $or: [{ name: value }, { code: value }] });
    if (!country) {
      country = await Country.create({ name: value, code: value.slice(0, 3).toUpperCase() });
      console.log(`Created country: ${value}`);
    }
    countryMap[value] = country._id;
  }

  // Step 3: update each document directly in the database
  for (const { model, field } of collections) {
    const newField = field === 'nationality' ? 'nationalityId' : 'countryId';
    const docs = await model.find({ [field]: { $exists: true, $ne: null } }).lean();
    
    for (const doc of docs) {
      const val = doc[field];
      if (!val) continue;

      const rawValue = val.trim();
      const countryId = countryMap[rawValue];
      
      if (countryId) {
        // تحديث مباشر في قاعدة البيانات عشان نتفادى قيود الـ Schema
        await model.updateOne(
          { _id: doc._id },
          {
            $set: { [newField]: countryId },
            $unset: { [field]: 1 } // مسح الحقل القديم
          }
        );
      }
    }
    console.log(`Migrated documents in ${model.modelName}`);
  }

  console.log('Migration complete.');
  await mongoose.disconnect();
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
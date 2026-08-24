const mongoose = require('mongoose');
const Country = require('../models/Country');
const axios = require('axios'); 

const MONGO_URI = 'mongodb://localhost:27017/prostats'; 

async function seedCountries() {
  try {
    await mongoose.connect(MONGO_URI);
    
    console.log('جاري جلب البيانات من المصدر البديل...');
    // رابط بديل ومستقر بيحتوي على نفس هيكل البيانات بالظبط
    const response = await axios.get('https://raw.githubusercontent.com/mledoze/countries/master/countries.json');
    const countriesData = response.data;

    if (!Array.isArray(countriesData)) {
        console.log('حصلت مشكلة في جلب البيانات.');
        process.exit(1);
    }

    let addedCount = 0;

    for (const item of countriesData) {
      if (!item.name || !item.cca3) continue; 

      const name = item.name.common;
      const code = item.cca3; 

      const result = await Country.updateOne(
        { $or: [{ name }, { code }] },
        { $setOnInsert: { name, code } },
        { upsert: true }
      );

      if (result.upsertedCount > 0) {
        addedCount++;
      }
    }

    console.log(`تم إضافة ${addedCount} دولة جديدة بنجاح.`);
  } catch (error) {
    console.error('حصل خطأ:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seedCountries();
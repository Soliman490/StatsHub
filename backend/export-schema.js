const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// هذا هو مسار الموديلز الذي أرسلته لي
const modelsPath = path.join(__dirname, 'models'); 

const generateFullSchema = () => {
  const schemaMap = {};

  fs.readdirSync(modelsPath).forEach(file => {
    // نتأكد أننا نقرأ ملفات الجافا سكريبت فقط
    if (file.endsWith('.js')) {
      const modelName = file.replace('.js', '');
      try {
        const model = require(path.join(modelsPath, file));
        if (model.schema) {
          const paths = model.schema.paths;
          schemaMap[modelName] = {};
          
          for (const [key, value] of Object.entries(paths)) {
            if (key !== '__v') {
              schemaMap[modelName][key] = {
                type: value.instance,
                ref: value.options?.ref || null
              };
            }
          }
        }
      } catch (err) {
        console.error(`Error loading model ${file}:`, err);
      }
    }
  });

  fs.writeFileSync('full_db_schema.json', JSON.stringify(schemaMap, null, 2));
  console.log('✅ تم تصدير السكيمات بنجاح في ملف: full_db_schema.json');
};

generateFullSchema();
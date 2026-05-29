import mongoose from 'mongoose';
import config from '../config/index.js';
import Admin from '../models/Admin.js';
import SiteSetting from '../models/SiteSetting.js';

async function seed() {
  await mongoose.connect(config.mongoUri);
  console.log('Connected to MongoDB');

  const existing = await Admin.findOne({ username: 'admin' });
  if (!existing) {
    await Admin.create({ username: 'admin', password: 'admin123', role: 'super' });
    console.log('Super admin created: admin / admin123');
  } else {
    console.log('Super admin already exists');
  }

  const settings = await SiteSetting.findOne();
  if (!settings) {
    await SiteSetting.create({ siteName: '人物传记' });
    console.log('Default site settings created');
  }

  await mongoose.disconnect();
  console.log('Seed complete');
}

seed().catch(err => { console.error(err); process.exit(1); });

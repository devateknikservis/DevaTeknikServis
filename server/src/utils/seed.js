const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const connectDB = require('./db');
const User = require('../models/User');

dotenv.config();

async function run() {
  await connectDB();
  const users = [
    { fullName: 'İsmail Kekeç', username: 'ismail', password: 'Cyka5561'},
    { fullName: 'Aykut Zayim', username: 'aykut', password: 'Devateknik' }
  ];

  for (const u of users) {
    const exists = await User.findOne({ username: u.username });
    if (!exists) {
      await User.create({
        fullName: u.fullName,
        username: u.username,
        passwordHash: await bcrypt.hash(u.password, 10),
        role: 'partner'
      });
      console.log(`${u.username} oluşturuldu`);
    } else {
      exists.fullName = u.fullName;
      exists.passwordHash = await bcrypt.hash(u.password, 10);
      await exists.save();
      console.log(`${u.username} güncellendi`);
    }
  }
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });

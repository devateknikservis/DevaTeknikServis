const mongoose = require('mongoose');

module.exports = async function connectDB() {
  try {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI .env içinde yok');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Atlas bağlantısı başarılı');
  } catch (error) {
    console.error('MongoDB bağlantı hatası:', error.message);
    process.exit(1);
  }
};

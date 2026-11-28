const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('[Database Error]: MONGO_URI environment variable is missing.');
    console.error('Please configure MONGO_URI in your backend/.env file.');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });

    const host = conn.connection.host;
    const dbName = conn.connection.name;
    console.log(`Connected to MongoDB Atlas: ${host}/${dbName}`);
  } catch (error) {
    console.error(`[Database Connection Error]: ${error.message}`);
    process.exit(1);
  }
};

mongoose.connection.on('error', (err) => {
  console.error(`[MongoDB Runtime Error]: ${err.message}`);
});

mongoose.connection.on('disconnected', () => {
  console.log('[MongoDB Disconnected]');
});

process.on('SIGINT', async () => {
  try {
    await mongoose.connection.close();
    console.log('[MongoDB connection closed through app termination (SIGINT)]');
  } catch (err) {
    console.error('[Error closing MongoDB connection]:', err.message);
  } finally {
    process.exit(0);
  }
});

module.exports = connectDB;

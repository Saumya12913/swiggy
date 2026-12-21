import mongoose from 'mongoose';

let dbMode = 'demo-memory';
let lastError = null;

export const getDbStatus = () => ({
  connected: mongoose.connection.readyState === 1,
  mode: mongoose.connection.readyState === 1 ? 'mongodb' : dbMode,
  error: lastError,
});

export const isMongoConnected = () => mongoose.connection.readyState === 1;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campusbite';
  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    dbMode = 'mongodb';
    lastError = null;
    console.log(`[DB] Connected to MongoDB at ${uri}`);
    return true;
  } catch (err) {
    dbMode = 'demo-memory';
    lastError = err.message;
    console.warn(
      `[DB] MongoDB unavailable (${err.message}). Running in in-memory DEMO MODE so the app remains fully interactive.`
    );
    return false;
  }
};

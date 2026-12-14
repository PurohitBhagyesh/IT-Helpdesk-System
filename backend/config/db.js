const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServer = null;

/**
 * Connects to MongoDB using MONGO_URI / local mongod first,
 * and falls back to a persistent local embedded MongoDB instance in backend/localdb.
 */
async function connectDB() {
  const targetUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mern_helpdesk';

  try {
    await mongoose.connect(targetUri, { serverSelectionTimeoutMS: process.env.MONGO_URI ? 15000 : 1500 });
    console.log('MongoDB connected.');
    return;
  } catch {
    // Never silently replace a configured database with temporary storage.
    if (process.env.MONGO_URI || process.env.NODE_ENV === 'production' || process.env.RENDER) {
      throw new Error('MongoDB connection failed.');
    }
    console.log('Local MongoDB not reachable on 27017, starting persistent localdb...');
  }

  const localDbPath = path.join(__dirname, '..', 'localdb');
  fs.mkdirSync(localDbPath, { recursive: true });

  try {
    memoryServer = await MongoMemoryServer.create({
      instance: { dbPath: localDbPath, storageEngine: 'wiredTiger' }
    });
  } catch {
    memoryServer = await MongoMemoryServer.create();
  }

  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  console.log('MongoDB (localdb) connected.');
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };

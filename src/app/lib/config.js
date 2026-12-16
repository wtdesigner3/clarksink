import dns from 'node:dns';
import mongoose from 'mongoose';

function applyDnsServers() {
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    if (typeof dns.promises?.setServers === 'function') {
      dns.promises.setServers(['8.8.8.8', '1.1.1.1']);
    }
  } catch {
    // ignore if unsupported
  }
}

applyDnsServers();

const globalForMongoose = globalThis;

if (!globalForMongoose._mongooseCache) {
  globalForMongoose._mongooseCache = {
    conn: null,
    promise: null,
    lastFailure: 0,
  };
}

const cache = globalForMongoose._mongooseCache;
const FAILURE_COOLDOWN_MS = 15000;

export async function connectDB() {
  applyDnsServers();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not configured.');
  }

  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (cache.lastFailure && Date.now() - cache.lastFailure < FAILURE_COOLDOWN_MS) {
    throw new Error('Database connection is in cooldown after a recent failure.');
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
      })
      .then((m) => {
        cache.lastFailure = 0;
        return m;
      })
      .catch((err) => {
        cache.promise = null;
        cache.lastFailure = Date.now();
        throw err;
      });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}

export async function connectDBSafe() {
  try {
    return await connectDB();
  } catch (err) {
    console.error('[DB] Connection unavailable:', err.message);
    return null;
  }
}

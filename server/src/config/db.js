import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServerInstance = null;

export async function connectDatabase(overrideUri = '') {
  const uri = overrideUri || env.mongodbUri;

  if (uri) {
    await mongoose.connect(uri);
    return { mode: 'mongodb', uri };
  }

  if (env.useMemoryDb && !env.isProd) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServerInstance = await MongoMemoryServer.create();
    const memUri = memoryServerInstance.getUri();
    await mongoose.connect(memUri);
    return { mode: 'memory', uri: memUri };
  }

  throw new Error(
    'No MONGODB_URI configured. Set MONGODB_URI in server/.env (or USE_MEMORY_DB=true for local development).'
  );
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServerInstance) {
    await memoryServerInstance.stop();
    memoryServerInstance = null;
  }
}

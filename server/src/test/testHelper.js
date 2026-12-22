import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import bcrypt from 'bcryptjs';
import { createApp } from '../app.js';
import { Admin } from '../models/Admin.js';

let mongod = null;

export async function startTestDb() {
  process.env.NODE_ENV = 'test';
  process.env.FOUNDER_EMAIL_SUPER_ADMIN = 'f1@example.com';
  process.env.FOUNDER_EMAIL_TRAINING = 'f2@example.com';
  process.env.FOUNDER_EMAIL_PLACEMENT = 'f3@example.com';
  process.env.FOUNDER_EMAIL_OPERATIONS = 'f4@example.com';

  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  return createApp();
}

export async function clearTestDb() {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
}

export async function stopTestDb() {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
    mongod = null;
  }
}

export async function seedFourFounders() {
  const hash = await bcrypt.hash('FounderPass@123', 10);
  const docs = await Admin.insertMany([
    {
      fullName: 'Founder 1',
      email: 'super@mmcg.test',
      passwordHash: hash,
      role: 'SUPER_ADMIN',
      title: 'Co-Founder & Super Admin',
    },
    {
      fullName: 'Founder 2',
      email: 'training@mmcg.test',
      passwordHash: hash,
      role: 'SUPER_ADMIN',
      title: 'Co-Founder & Super Admin',
    },
    {
      fullName: 'Founder 3',
      email: 'placement@mmcg.test',
      passwordHash: hash,
      role: 'SUPER_ADMIN',
      title: 'Co-Founder & Super Admin',
    },
    {
      fullName: 'Founder 4',
      email: 'operations@mmcg.test',
      passwordHash: hash,
      role: 'SUPER_ADMIN',
      title: 'Co-Founder & Super Admin',
    },
  ]);
  return {
    founder1: docs[0],
    founder2: docs[1],
    founder3: docs[2],
    founder4: docs[3],
    // Backwards-compatible aliases
    superAdmin: docs[0],
    training: docs[1],
    placement: docs[2],
    operations: docs[3],
  };
}

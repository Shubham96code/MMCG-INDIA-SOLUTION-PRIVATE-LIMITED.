import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { TeamMember } from '../models/TeamMember.js';

// All four founders hold identical SUPER_ADMIN permissions — zero hierarchy.
const FOUNDER_SPECS = [
  {
    role: 'SUPER_ADMIN',
    title: 'Co-Founder & Super Admin',
    defaultName: 'Founder 1',
    nameEnv: 'SEED_FOUNDER_1_NAME',
    legacyNameEnv: 'SEED_SUPER_ADMIN_NAME',
    emailEnv: 'SEED_FOUNDER_1_EMAIL',
    legacyEmailEnv: 'SEED_SUPER_ADMIN_EMAIL',
    passEnv: 'SEED_FOUNDER_1_PASSWORD',
    legacyPassEnv: 'SEED_SUPER_ADMIN_PASSWORD',
    fallbackEmail: 'founder@mmcg.local',
  },
  {
    role: 'SUPER_ADMIN',
    title: 'Co-Founder & Super Admin',
    defaultName: 'Founder 2',
    nameEnv: 'SEED_FOUNDER_2_NAME',
    legacyNameEnv: 'SEED_TRAINING_NAME',
    emailEnv: 'SEED_FOUNDER_2_EMAIL',
    legacyEmailEnv: 'SEED_TRAINING_EMAIL',
    passEnv: 'SEED_FOUNDER_2_PASSWORD',
    legacyPassEnv: 'SEED_TRAINING_PASSWORD',
    fallbackEmail: 'founder2@mmcg.local',
  },
  {
    role: 'SUPER_ADMIN',
    title: 'Co-Founder & Super Admin',
    defaultName: 'Founder 3',
    nameEnv: 'SEED_FOUNDER_3_NAME',
    legacyNameEnv: 'SEED_PLACEMENT_NAME',
    emailEnv: 'SEED_FOUNDER_3_EMAIL',
    legacyEmailEnv: 'SEED_PLACEMENT_EMAIL',
    passEnv: 'SEED_FOUNDER_3_PASSWORD',
    legacyPassEnv: 'SEED_PLACEMENT_PASSWORD',
    fallbackEmail: 'placement@mmcg.local',
  },
  {
    role: 'SUPER_ADMIN',
    title: 'Co-Founder & Super Admin',
    defaultName: 'Founder 4',
    nameEnv: 'SEED_FOUNDER_4_NAME',
    legacyNameEnv: 'SEED_OPERATIONS_NAME',
    emailEnv: 'SEED_FOUNDER_4_EMAIL',
    legacyEmailEnv: 'SEED_OPERATIONS_EMAIL',
    passEnv: 'SEED_FOUNDER_4_PASSWORD',
    legacyPassEnv: 'SEED_OPERATIONS_PASSWORD',
    fallbackEmail: 'operations@mmcg.local',
  },
];

const INITIAL_TEAM = [
  {
    name: 'Founder 1',
    roleTitle: 'Co-Founder & Super Admin',
    initials: 'F1',
    focus: 'Equal Recruitment Governance',
    summary:
      'Full Super Admin access across job mandates, candidate pipelines, employer agreements, verified placements, invoicing, and platform settings.',
    responsibilities: [
      'Equal executive & Super Admin authority',
      'Employer acquisition & recruitment agreements',
      'Financial reports & strategic oversight',
    ],
    tone: 'forest',
    displayOrder: 1,
  },
  {
    name: 'Founder 2',
    roleTitle: 'Co-Founder & Super Admin',
    initials: 'F2',
    focus: 'Equal Recruitment Governance',
    summary:
      'Full Super Admin access across job mandates, candidate pipelines, employer agreements, verified placements, invoicing, and platform settings.',
    responsibilities: [
      'Equal executive & Super Admin authority',
      'Candidate sourcing & screening coordination',
      'Enquiries, pipeline metrics & analytics',
    ],
    tone: 'gold',
    displayOrder: 2,
  },
  {
    name: 'Founder 3',
    roleTitle: 'Co-Founder & Super Admin',
    initials: 'F3',
    focus: 'Equal Recruitment Governance',
    summary:
      'Full Super Admin access across job mandates, candidate pipelines, employer agreements, verified placements, invoicing, and platform settings.',
    responsibilities: [
      'Equal executive & Super Admin authority',
      'Interview scheduling & placement verification',
      'Company invoices, Razorpay & bank transfers',
    ],
    tone: 'forest',
    displayOrder: 3,
  },
  {
    name: 'Founder 4',
    roleTitle: 'Co-Founder & Super Admin',
    initials: 'F4',
    focus: 'Equal Recruitment Governance',
    summary:
      'Full Super Admin access across job mandates, candidate pipelines, employer agreements, verified placements, invoicing, and platform settings.',
    responsibilities: [
      'Equal executive & Super Admin authority',
      'Employer account management & hiring history',
      'Platform configuration & activity audits',
    ],
    tone: 'gold',
    displayOrder: 4,
  },
];

async function runSeed() {
  if (env.isProd) {
    for (const spec of FOUNDER_SPECS) {
      const emailVal = process.env[spec.emailEnv] || process.env[spec.legacyEmailEnv];
      const passVal =
        process.env[spec.passEnv] ||
        process.env[spec.legacyPassEnv] ||
        process.env.SEED_DEFAULT_PASSWORD;
      if (!emailVal || !passVal) {
        throw new Error(`Production seeding requires ${spec.emailEnv} and ${spec.passEnv}.`);
      }
    }
  }

  await connectDatabase();

  for (let i = 0; i < FOUNDER_SPECS.length; i += 1) {
    const spec = FOUNDER_SPECS[i];
    const email = (
      process.env[spec.emailEnv] ||
      process.env[spec.legacyEmailEnv] ||
      spec.fallbackEmail
    )
      .trim()
      .toLowerCase();
    const rawPassword =
      process.env[spec.passEnv] ||
      process.env[spec.legacyPassEnv] ||
      process.env.SEED_DEFAULT_PASSWORD ||
      `ChangeMe@F${i + 1}2026!`;
    const fullName =
      process.env[spec.nameEnv] || process.env[spec.legacyNameEnv] || spec.defaultName;

    const existing = await Admin.findOne({ email });
    if (!existing) {
      const passwordHash = await bcrypt.hash(rawPassword, 12);
      await Admin.create({
        fullName,
        email,
        passwordHash,
        role: 'SUPER_ADMIN',
        title: spec.title,
      });
      // eslint-disable-next-line no-console
      console.log(`Seeded SUPER_ADMIN (${fullName}): ${email}`);
    } else if (existing.role !== 'SUPER_ADMIN') {
      existing.role = 'SUPER_ADMIN';
      existing.title = spec.title;
      await existing.save();
      // eslint-disable-next-line no-console
      console.log(`Upgraded ${email} to equal SUPER_ADMIN`);
    } else {
      // eslint-disable-next-line no-console
      console.log(`Exists SUPER_ADMIN: ${email} (skipped)`);
    }
  }

  const teamCount = await TeamMember.countDocuments();
  if (teamCount === 0) {
    await TeamMember.insertMany(INITIAL_TEAM);
  }

  // eslint-disable-next-line no-console
  console.log('Seed completed. All 4 founder accounts hold equal SUPER_ADMIN access.');
  await disconnectDatabase();
}

runSeed().catch(async (err) => {
  // eslint-disable-next-line no-console
  console.error('Seed error:', err.message);
  await disconnectDatabase();
  process.exit(1);
});

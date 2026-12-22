import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';
import { TeamMember } from '../models/TeamMember.js';

// Equal 4-Founder Governance: all four independent accounts share role SUPER_ADMIN
const DEV_FOUNDERS = [
  { role: 'SUPER_ADMIN', fullName: 'Founder 1', title: 'Co-Founder & Super Admin', email: 'founder@mmcg.local' },
  { role: 'SUPER_ADMIN', fullName: 'Founder 2', title: 'Co-Founder & Super Admin', email: 'founder2@mmcg.local' },
  { role: 'SUPER_ADMIN', fullName: 'Founder 3', title: 'Co-Founder & Super Admin', email: 'placement@mmcg.local' },
  { role: 'SUPER_ADMIN', fullName: 'Founder 4', title: 'Co-Founder & Super Admin', email: 'operations@mmcg.local' },
];

const DEV_TEAM = [
  { name: 'Founder 1', roleTitle: 'Co-Founder & Super Admin', initials: 'F1', focus: 'Equal Recruitment Governance', tone: 'forest', displayOrder: 1 },
  { name: 'Founder 2', roleTitle: 'Co-Founder & Super Admin', initials: 'F2', focus: 'Equal Recruitment Governance', tone: 'gold', displayOrder: 2 },
  { name: 'Founder 3', roleTitle: 'Co-Founder & Super Admin', initials: 'F3', focus: 'Equal Recruitment Governance', tone: 'forest', displayOrder: 3 },
  { name: 'Founder 4', roleTitle: 'Co-Founder & Super Admin', initials: 'F4', focus: 'Equal Recruitment Governance', tone: 'gold', displayOrder: 4 },
];

export async function seedDevMemoryIfEmpty() {
  const adminCount = await Admin.countDocuments();
  if (adminCount === 0) {
    const devPass = process.env.DEV_SEED_PASSWORD || 'FounderPass@123';
    const hash = await bcrypt.hash(devPass, 10);
    await Admin.insertMany(
      DEV_FOUNDERS.map((f) => ({
        ...f,
        passwordHash: hash,
      }))
    );
    // eslint-disable-next-line no-console
    console.log('[dev-memory] Seeded 4 equal SUPER_ADMIN founder accounts (@mmcg.local).');
  }

  const teamCount = await TeamMember.countDocuments();
  if (teamCount === 0) {
    await TeamMember.insertMany(DEV_TEAM);
  }
}

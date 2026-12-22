import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { Course } from '../models/Course.js';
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
    fallbackEmail: 'training@mmcg.local',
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

const INITIAL_COURSES = [
  {
    slug: 'fullstack-web-development-readiness',
    title: 'Full-Stack Web Development Readiness',
    category: 'Technical',
    programType: 'TRAINING_PROGRAM',
    feeAmount: 4999,
    currency: 'INR',
    format: 'Campus / Cohort-Based',
    eligibility: 'Pre-final & final-year engineering, CS, IT, or BCA/MCA students',
    summary:
      'Structured foundation covering modern frontend engineering, backend REST APIs, database fundamentals, and deployment discipline.',
    skills: ['HTML, CSS & JavaScript', 'React', 'Node.js & Express', 'MongoDB', 'Git Workflow'],
    modules: [
      'Core Web & JavaScript Foundations',
      'Frontend Engineering with React & Responsive Design',
      'Server-Side APIs, Authentication & Databases',
      'Capstone Review & Technical Interview Prep',
    ],
  },
  {
    slug: 'data-analytics-sql-foundations',
    title: 'Data Analytics & SQL Foundations',
    category: 'Technical',
    programType: 'CERTIFICATION',
    feeAmount: 3999,
    currency: 'INR',
    format: 'Campus / Cohort-Based',
    eligibility: 'Graduates & students from engineering, commerce, science, or management',
    summary:
      'Practical analytical thinking covering structured data querying, spreadsheet modeling, and business interpretation.',
    skills: ['SQL Querying', 'Spreadsheet Analysis', 'Data Cleaning', 'Reporting Dashboards'],
    modules: [
      'Structured Data & Relational Concepts',
      'SQL Aggregations, Joins & Business Queries',
      'Insight Presentation & Case Practice',
      'Technical Screening Prep',
    ],
  },
  {
    slug: 'quantitative-aptitude-logical-reasoning',
    title: 'Quantitative Aptitude & Logical Reasoning',
    category: 'Aptitude',
    programType: 'COURSE_ENROLLMENT',
    feeAmount: 1999,
    currency: 'INR',
    format: 'Campus / Assessment-Led',
    eligibility: 'Open to all undergraduate & postgraduate placement-bound cohorts',
    summary:
      'Timed practice and structured shortcuts designed to build accuracy and speed for corporate aptitude assessments.',
    skills: ['Quantitative Aptitude', 'Logical Reasoning', 'Data Interpretation', 'Verbal Ability'],
    modules: [
      'Diagnostic Baseline Assessment',
      'Quantitative Core Concepts & Speed Drills',
      'Logical Puzzles & Data Interpretation',
      'Full-Length Timed Mock Assessments',
    ],
  },
  {
    slug: 'workplace-communication-interview-readiness',
    title: 'Workplace Communication & Interview Readiness',
    category: 'Communication',
    programType: 'WORKSHOP',
    feeAmount: 1499,
    currency: 'INR',
    format: 'Interactive Workshop',
    eligibility: 'All students preparing for internships, campus drives, or lateral entry',
    summary:
      'Structured practice covering professional communication, resume clarity, group discussions, and mock interviews.',
    skills: ['Resume Structuring', 'Verbal Clarity', 'Group Discussions', 'HR Interviews'],
    modules: [
      'Resume & Profile Alignment',
      'Structured Group Discussion Practice',
      'One-to-One Mock Interview Panels',
      'Individual Feedback & Action Plan',
    ],
  },
];

const INITIAL_TEAM = [
  {
    name: 'Founder 1',
    roleTitle: 'Co-Founder & Super Admin',
    initials: 'F1',
    focus: 'Equal Governance & Platform Oversight',
    summary:
      'Full Super Admin access across business analytics, partnerships, training, placements, revenue, and platform operations.',
    responsibilities: [
      'Equal executive & Super Admin authority',
      'Institutional & corporate partnership oversight',
      'Financial ledger, reports & business strategy',
    ],
    tone: 'forest',
    displayOrder: 1,
  },
  {
    name: 'Founder 2',
    roleTitle: 'Co-Founder & Super Admin',
    initials: 'F2',
    focus: 'Equal Governance & Platform Oversight',
    summary:
      'Full Super Admin access across business analytics, partnerships, training, placements, revenue, and platform operations.',
    responsibilities: [
      'Equal executive & Super Admin authority',
      'Training curriculum & cohort delivery oversight',
      'Enquiries, workflow pipeline & analytics',
    ],
    tone: 'gold',
    displayOrder: 2,
  },
  {
    name: 'Founder 3',
    roleTitle: 'Co-Founder & Super Admin',
    initials: 'F3',
    focus: 'Equal Governance & Platform Oversight',
    summary:
      'Full Super Admin access across business analytics, partnerships, training, placements, revenue, and platform operations.',
    responsibilities: [
      'Equal executive & Super Admin authority',
      'Placement drives, jobs & candidate shortlisting',
      'Invoices, payments & operational reporting',
    ],
    tone: 'forest',
    displayOrder: 3,
  },
  {
    name: 'Founder 4',
    roleTitle: 'Co-Founder & Super Admin',
    initials: 'F4',
    focus: 'Equal Governance & Platform Oversight',
    summary:
      'Full Super Admin access across business analytics, partnerships, training, placements, revenue, and platform operations.',
    responsibilities: [
      'Equal executive & Super Admin authority',
      'Day-to-day operations & partner onboarding',
      'Team records, user management & audit logs',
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

  for (const course of INITIAL_COURSES) {
    await Course.updateOne({ slug: course.slug }, { $setOnInsert: course }, { upsert: true });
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

import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';
import { Course } from '../models/Course.js';
import { TeamMember } from '../models/TeamMember.js';

const FOUNDER_SPECS = [
  {
    role: 'SUPER_ADMIN',
    title: 'Founder & Super Admin',
    nameEnv: 'SEED_SUPER_ADMIN_NAME',
    emailEnv: 'SEED_SUPER_ADMIN_EMAIL',
    passEnv: 'SEED_SUPER_ADMIN_PASSWORD',
    fallbackEmail: 'founder@mmcg.local',
  },
  {
    role: 'TRAINING_MANAGER',
    title: 'Training Manager',
    nameEnv: 'SEED_TRAINING_NAME',
    emailEnv: 'SEED_TRAINING_EMAIL',
    passEnv: 'SEED_TRAINING_PASSWORD',
    fallbackEmail: 'training@mmcg.local',
  },
  {
    role: 'PLACEMENT_MANAGER',
    title: 'Placement Manager',
    nameEnv: 'SEED_PLACEMENT_NAME',
    emailEnv: 'SEED_PLACEMENT_EMAIL',
    passEnv: 'SEED_PLACEMENT_PASSWORD',
    fallbackEmail: 'placement@mmcg.local',
  },
  {
    role: 'OPERATIONS_MANAGER',
    title: 'Operations Manager',
    nameEnv: 'SEED_OPERATIONS_NAME',
    emailEnv: 'SEED_OPERATIONS_EMAIL',
    passEnv: 'SEED_OPERATIONS_PASSWORD',
    fallbackEmail: 'operations@mmcg.local',
  },
];

const INITIAL_COURSES = [
  {
    slug: 'fullstack-web-development-readiness',
    title: 'Full-Stack Web Development Readiness',
    category: 'Technical',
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
    name: 'Founder & Super Admin',
    roleTitle: 'Founder & Super Admin',
    initials: 'FA',
    focus: 'Strategic Direction',
    summary:
      'Oversees institutional vision, corporate governance, strategic partnerships, and overall organizational accountability.',
    responsibilities: [
      'Company governance & long-term vision',
      'Strategic institutional & enterprise alliances',
      'Quality assurance across all tracks',
    ],
    tone: 'blue',
    displayOrder: 1,
  },
  {
    name: 'Training Manager',
    roleTitle: 'Training Manager',
    initials: 'TM',
    focus: 'Curriculum & Readiness',
    summary:
      'Leads technical and soft-skills curriculum architecture, trainer quality standards, and student assessment readiness.',
    responsibilities: [
      'Course design & industry alignment',
      'Batch planning & trainer coordination',
      'Student enquiry evaluation & guidance',
    ],
    tone: 'emerald',
    displayOrder: 2,
  },
  {
    name: 'Placement Manager',
    roleTitle: 'Placement Manager',
    initials: 'PM',
    focus: 'Employer & Campus Drives',
    summary:
      'Directs corporate hiring mandates, internship pipelines, candidate screening, and structured campus placement drives.',
    responsibilities: [
      'Corporate HR mandate coordination',
      'Internship & placement job listings',
      'Application review & interview scheduling',
    ],
    tone: 'pink',
    displayOrder: 3,
  },
  {
    name: 'Operations Manager',
    roleTitle: 'Operations Manager',
    initials: 'OM',
    focus: 'Execution & Coordination',
    summary:
      'Manages day-to-day scheduling, partner onboarding workflows, enquiry routing, and service delivery continuity.',
    responsibilities: [
      'Enquiry triage & internal routing',
      'College & corporate onboarding records',
      'Operational scheduling & follow-ups',
    ],
    tone: 'neutral',
    displayOrder: 4,
  },
];

async function runSeed() {
  if (env.isProd) {
    for (const spec of FOUNDER_SPECS) {
      if (!process.env[spec.emailEnv] || !process.env[spec.passEnv]) {
        throw new Error(`Production seeding requires ${spec.emailEnv} and ${spec.passEnv}.`);
      }
    }
  }

  await connectDatabase();

  for (const spec of FOUNDER_SPECS) {
    const email = (process.env[spec.emailEnv] || spec.fallbackEmail).trim().toLowerCase();
    const rawPassword = process.env[spec.passEnv] || `ChangeMe@${spec.role.slice(0, 4)}2026!`;
    const fullName = process.env[spec.nameEnv] || spec.title;

    const existing = await Admin.findOne({ email });
    if (!existing) {
      const passwordHash = await bcrypt.hash(rawPassword, 12);
      await Admin.create({
        fullName,
        email,
        passwordHash,
        role: spec.role,
        title: spec.title,
      });
      // eslint-disable-next-line no-console
      console.log(`Seeded ${spec.role}: ${email}`);
    } else {
      // eslint-disable-next-line no-console
      console.log(`Exists ${spec.role}: ${email} (skipped)`);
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
  console.log('Seed completed. Remember to rotate default passwords in non-local environments.');
  await disconnectDatabase();
}

runSeed().catch(async (err) => {
  // eslint-disable-next-line no-console
  console.error('Seed error:', err.message);
  await disconnectDatabase();
  process.exit(1);
});

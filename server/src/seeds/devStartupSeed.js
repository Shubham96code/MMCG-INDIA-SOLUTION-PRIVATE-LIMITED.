import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';
import { Course } from '../models/Course.js';
import { TeamMember } from '../models/TeamMember.js';

// Equal 4-Founder Governance: all four independent accounts share role SUPER_ADMIN
const DEV_FOUNDERS = [
  { role: 'SUPER_ADMIN', fullName: 'Founder 1', title: 'Co-Founder & Super Admin', email: 'founder@mmcg.local' },
  { role: 'SUPER_ADMIN', fullName: 'Founder 2', title: 'Co-Founder & Super Admin', email: 'training@mmcg.local' },
  { role: 'SUPER_ADMIN', fullName: 'Founder 3', title: 'Co-Founder & Super Admin', email: 'placement@mmcg.local' },
  { role: 'SUPER_ADMIN', fullName: 'Founder 4', title: 'Co-Founder & Super Admin', email: 'operations@mmcg.local' },
];

const DEV_COURSES = [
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

const DEV_TEAM = [
  { name: 'Founder 1', roleTitle: 'Co-Founder & Super Admin', initials: 'F1', focus: 'Equal Governance', tone: 'forest', displayOrder: 1 },
  { name: 'Founder 2', roleTitle: 'Co-Founder & Super Admin', initials: 'F2', focus: 'Equal Governance', tone: 'gold', displayOrder: 2 },
  { name: 'Founder 3', roleTitle: 'Co-Founder & Super Admin', initials: 'F3', focus: 'Equal Governance', tone: 'forest', displayOrder: 3 },
  { name: 'Founder 4', roleTitle: 'Co-Founder & Super Admin', initials: 'F4', focus: 'Equal Governance', tone: 'gold', displayOrder: 4 },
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

  const courseCount = await Course.countDocuments();
  if (courseCount === 0) {
    await Course.insertMany(DEV_COURSES);
  }

  const teamCount = await TeamMember.countDocuments();
  if (teamCount === 0) {
    await TeamMember.insertMany(DEV_TEAM);
  }
}

import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';
import { Course } from '../models/Course.js';
import { TeamMember } from '../models/TeamMember.js';

const DEV_FOUNDERS = [
  { role: 'SUPER_ADMIN', fullName: 'Founder & Super Admin', title: 'Founder & Super Admin', email: 'founder@mmcg.local' },
  { role: 'TRAINING_MANAGER', fullName: 'Training Manager', title: 'Training Manager', email: 'training@mmcg.local' },
  { role: 'PLACEMENT_MANAGER', fullName: 'Placement Manager', title: 'Placement Manager', email: 'placement@mmcg.local' },
  { role: 'OPERATIONS_MANAGER', fullName: 'Operations Manager', title: 'Operations Manager', email: 'operations@mmcg.local' },
];

const DEV_COURSES = [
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

const DEV_TEAM = [
  { name: 'Founder & Super Admin', roleTitle: 'Founder & Super Admin', initials: 'FA', focus: 'Strategic Direction', tone: 'blue', displayOrder: 1 },
  { name: 'Training Manager', roleTitle: 'Training Manager', initials: 'TM', focus: 'Curriculum & Readiness', tone: 'emerald', displayOrder: 2 },
  { name: 'Placement Manager', roleTitle: 'Placement Manager', initials: 'PM', focus: 'Employer & Campus Drives', tone: 'pink', displayOrder: 3 },
  { name: 'Operations Manager', roleTitle: 'Operations Manager', initials: 'OM', focus: 'Execution & Coordination', tone: 'neutral', displayOrder: 4 },
];

/**
 * Seeds fresh local in-memory dev database ONLY when USE_MEMORY_DB=true and not production.
 */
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
    console.log('[dev-memory] Seeded 4 founder accounts (@mmcg.local). Rotate passwords in production.');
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

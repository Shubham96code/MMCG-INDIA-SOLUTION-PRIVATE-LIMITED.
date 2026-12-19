export const BRAND = {
  name: 'MMCG INDIA SOLUTION PRIVATE LIMITED',
  shortName: 'MMCG India Solution',
  tagline: 'PLACEMENT • TRAINING • INDUSTRY CONNECT',
  logoHorizontal: '/brand/mmcg-logo-horizontal.png',
  logoMonogram: '/brand/mmcg-monogram.png',
  // Strictly environment-configured so zero contact details are ever fabricated.
  contactEmail: import.meta.env.VITE_CONTACT_EMAIL || '',
  contactPhone: import.meta.env.VITE_CONTACT_PHONE || '',
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '',
  officeLocation: import.meta.env.VITE_OFFICE_LOCATION || '',
};

export const NAV_LINKS = [
  { label: 'About', to: '/about' },
  { label: 'Training', to: '/training' },
  { label: 'Placement', to: '/placement' },
  { label: 'Industry Connect', to: '/industry-connect' },
  { label: 'Team', to: '/team' },
  { label: 'Careers', to: '/careers' },
  { label: 'Contact', to: '/contact' },
];

export const ECOSYSTEM_TRACKS = [
  {
    id: 'training',
    title: 'Training Track',
    audience: 'Students',
    tone: 'blue',
    summary:
      'Technical curriculum, aptitude readiness, and workplace communication aligned with real hiring benchmarks.',
    deliverables: ['Domain Foundations', 'Analytical Reasoning', 'Mock Interviews'],
    to: '/training',
  },
  {
    id: 'placement',
    title: 'Placement Track',
    audience: 'Colleges',
    tone: 'emerald',
    summary:
      'Structured campus drives, internship pipelines, and disciplined interview preparation across partner cohorts.',
    deliverables: ['Campus & Pool Drives', 'Internship Matching', 'Candidate Profiling'],
    to: '/placement',
  },
  {
    id: 'industry',
    title: 'Industry Connect',
    audience: 'Corporates',
    tone: 'pink',
    summary:
      'Direct corporate partnerships aligning enterprise hiring standards with prepared campus talent.',
    deliverables: ['Role Calibration', 'HR Coordination', 'Hiring Pipelines'],
    to: '/industry-connect',
  },
];

export const AUDIENCE_GATEWAYS = [
  {
    id: 'student',
    title: 'For Students',
    badge: 'Student Track',
    tone: 'blue',
    accentBorder: 'border-t-[#3b82f6]',
    panelTint: 'bg-[#EAF3FF]/55',
    description:
      'Build job-ready technical and communication capabilities, access guided internship opportunities, and prepare for structured placement drives.',
    tags: ['Student Training', 'Internships'],
    ctaLabel: 'Student Enquiry',
    to: '/enquire/student',
  },
  {
    id: 'college',
    title: 'For Colleges',
    badge: 'Institutional Track',
    tone: 'emerald',
    accentBorder: 'border-t-[#19A987]',
    panelTint: 'bg-[#E6F7F2]/60',
    description:
      'Strengthen institutional placement readiness with semester-aligned training delivery, employer outreach, and dedicated campus coordination.',
    tags: ['College Partnerships', 'Campus Drives'],
    ctaLabel: 'College Partnership',
    to: '/enquire/college',
  },
  {
    id: 'corporate',
    title: 'For Corporates',
    badge: 'Enterprise Track',
    tone: 'pink',
    accentBorder: 'border-t-[#db2777]',
    panelTint: 'bg-[#FCE7F3]/55',
    description:
      'Hire pre-trained, role-assessed early-career talent and build structured internship-to-hire pipelines with single-point campus coordination.',
    tags: ['Corporate Partnerships', 'Industry Connect'],
    ctaLabel: 'Corporate Hiring',
    to: '/enquire/corporate',
  },
];

export const CORE_SERVICES = [
  {
    num: '01',
    title: 'Student Training',
    tag: 'Students',
    tone: 'blue',
    description:
      'Role-specific technical modules, quantitative aptitude, and professional communication readiness.',
    to: '/training',
  },
  {
    num: '02',
    title: 'Placement Services',
    tag: 'Career',
    tone: 'emerald',
    description:
      'End-to-end recruitment coordination, assessment facilitation, and structured interview scheduling.',
    to: '/placement',
  },
  {
    num: '03',
    title: 'Internship Opportunities',
    tag: 'Students',
    tone: 'blue',
    description:
      'Guided workplace exposure and project-based internships bridging academic learning with live workflows.',
    to: '/placement',
  },
  {
    num: '04',
    title: 'College Partnerships',
    tag: 'Colleges',
    tone: 'emerald',
    description:
      'Institutional collaboration for campus-wide readiness programs, placement cell support, and employer access.',
    to: '/industry-connect',
  },
  {
    num: '05',
    title: 'Corporate Partnerships',
    tag: 'Corporates',
    tone: 'pink',
    description:
      'Dedicated hiring pipelines and pre-screened candidate cohorts tailored to enterprise role specifications.',
    to: '/industry-connect',
  },
  {
    num: '06',
    title: 'Industry Connect',
    tag: 'Ecosystem',
    tone: 'neutral',
    description:
      'Continuous dialogue between industry practitioners and academic leadership to align curriculum standards.',
    to: '/industry-connect',
  },
];

export const INDUSTRY_WORKFLOW = [
  {
    stage: 'STAGE 01',
    title: 'Campus Readiness',
    description: 'Baseline cohort alignment and academic schedule mapping with partner institutions.',
  },
  {
    stage: 'STAGE 02',
    title: 'Skill Training',
    description: 'Role-aligned technical, aptitude, and workplace communication module delivery.',
  },
  {
    stage: 'STAGE 03',
    title: 'Placement Support',
    description: 'Guided internships, structured mock interviews, and drive coordination.',
  },
  {
    stage: 'STAGE 04',
    title: 'Corporate Hiring',
    description: 'Direct employer connections connecting prepared candidates with verified roles.',
  },
];

export const WHY_CHOOSE_PILLARS = [
  {
    num: 'PILLAR 01',
    title: 'Curriculum-to-Role Alignment',
    description:
      'Training tracks are designed around real corporate hiring expectations rather than generic theoretical lectures.',
    accent: 'border-t-[#123B45]',
  },
  {
    num: 'PILLAR 02',
    title: 'Three-Way Accountability',
    description:
      'Structured coordination across students, college placement cells, and corporate HR teams.',
    accent: 'border-t-[#19A987]',
  },
  {
    num: 'PILLAR 03',
    title: 'Transparent Process',
    description:
      'Clear communication, unique enquiry tracking references, and honest expectations for every stakeholder.',
    accent: 'border-t-[#3b82f6]',
  },
  {
    num: 'PILLAR 04',
    title: 'Dedicated Leadership',
    description:
      'Specialized functional leads overseeing training delivery, placement execution, partnerships, and operations.',
    accent: 'border-t-[#db2777]',
  },
];

export const LEADERSHIP_ROLES = [
  {
    initials: 'FA',
    role: 'Founder & Super Admin',
    focus: 'Strategic Direction',
    tone: 'blue',
    summary:
      'Oversees institutional vision, corporate governance, strategic partnerships, and overall organizational accountability.',
    responsibilities: [
      'Company governance & long-term vision',
      'Strategic institutional & enterprise alliances',
      'Quality assurance across all four tracks',
      'Platform & team oversight',
    ],
  },
  {
    initials: 'TM',
    role: 'Training Manager',
    focus: 'Curriculum & Readiness',
    tone: 'emerald',
    summary:
      'Leads technical and soft-skills curriculum architecture, trainer quality standards, and student assessment readiness.',
    responsibilities: [
      'Course design & industry alignment',
      'Batch planning & trainer coordination',
      'Student enquiry evaluation & guidance',
      'Readiness assessment benchmarks',
    ],
  },
  {
    initials: 'PM',
    role: 'Placement Manager',
    focus: 'Employer & Campus Drives',
    tone: 'pink',
    summary:
      'Directs corporate hiring mandates, internship pipelines, candidate screening, and structured campus placement drives.',
    responsibilities: [
      'Corporate HR mandate coordination',
      'Internship & placement job listings',
      'Application review & interview scheduling',
      'Campus drive execution',
    ],
  },
  {
    initials: 'OM',
    role: 'Operations Manager',
    focus: 'Execution & Coordination',
    tone: 'neutral',
    summary:
      'Manages day-to-day scheduling, partner onboarding workflows, enquiry routing, and service delivery continuity.',
    responsibilities: [
      'Enquiry triage & internal routing',
      'College & corporate onboarding records',
      'Operational scheduling & follow-ups',
      'Stakeholder communication tracking',
    ],
  },
];

export const TRAINING_PROGRAMS = [
  {
    id: 'fullstack-foundations',
    title: 'Full-Stack Web Development Readiness',
    category: 'Technical',
    tone: 'blue',
    eligibility: 'Pre-final & final-year engineering, CS, IT, or BCA/MCA students',
    format: 'Campus / Cohort-Based',
    summary:
      'Structured foundation covering modern frontend engineering, backend REST APIs, database fundamentals, and deployment discipline.',
    skills: ['HTML, CSS & JavaScript', 'React & Component Architecture', 'Node.js & Express APIs', 'MongoDB Fundamentals', 'Git & Project Workflow'],
    modules: [
      'Core Web & JavaScript Foundations',
      'Frontend Engineering with React & Responsive Design',
      'Server-Side APIs, Authentication & Databases',
      'Capstone Review & Technical Interview Prep',
    ],
  },
  {
    id: 'data-analytics-track',
    title: 'Data Analytics & SQL Foundations',
    category: 'Technical',
    tone: 'blue',
    eligibility: 'Graduates & students from engineering, commerce, science, or management',
    format: 'Campus / Cohort-Based',
    summary:
      'Practical analytical thinking covering structured data querying, spreadsheet modeling, reporting clarity, and business interpretation.',
    skills: ['SQL Querying', 'Spreadsheet Analysis', 'Data Cleaning & Structuring', 'Reporting Dashboards', 'Analytical Problem Solving'],
    modules: [
      'Structured Data & Relational Concepts',
      'SQL Aggregations, Joins & Business Queries',
      'Insight Presentation & Case Practice',
      'Role-Aligned Technical Screening Prep',
    ],
  },
  {
    id: 'aptitude-reasoning',
    title: 'Quantitative Aptitude & Logical Reasoning',
    category: 'Aptitude',
    tone: 'emerald',
    eligibility: 'Open to all undergraduate & postgraduate placement-bound cohorts',
    format: 'Campus / Assessment-Led',
    summary:
      'Timed practice and structured shortcuts designed to build accuracy and speed for corporate aptitude assessments.',
    skills: ['Quantitative Problem Solving', 'Logical & Analytical Reasoning', 'Data Interpretation', 'Verbal Ability', 'Time Management'],
    modules: [
      'Diagnostic Baseline Assessment',
      'Quantitative Core Concepts & Speed Drills',
      'Logical Puzzles, Series & Data Interpretation',
      'Full-Length Timed Mock Assessments',
    ],
  },
  {
    id: 'interview-communication',
    title: 'Workplace Communication & Interview Readiness',
    category: 'Communication',
    tone: 'pink',
    eligibility: 'All students preparing for internships, campus drives, or lateral entry',
    format: 'Interactive Workshop',
    summary:
      'Structured practice covering professional communication, resume clarity, group discussions, and realistic HR/technical mock interviews.',
    skills: ['Resume Structuring', 'Verbal & Email Clarity', 'Group Discussion Etiquette', 'HR Interview Framing', 'Workplace Professionalism'],
    modules: [
      'Resume & Profile Alignment',
      'Structured Group Discussion Practice',
      'One-to-One Mock Interview Panels',
      'Individual Feedback & Action Plan',
    ],
  },
];

export const COURSE_OPTIONS = [
  'Full-Stack Web Development Readiness',
  'Data Analytics & SQL Foundations',
  'Quantitative Aptitude & Logical Reasoning',
  'Workplace Communication & Interview Readiness',
  'Custom Campus Training Program',
  'Not Sure — Need Guidance',
];

export const STUDENT_SERVICE_OPTIONS = [
  'Student Training',
  'Placement Services',
  'Internship Opportunities',
  'Career Readiness Guidance',
];

export const COLLEGE_PARTNERSHIP_OPTIONS = [
  'Campus Training Program',
  'Placement Drive Coordination',
  'Internship Tie-Up',
  'Industry Connect & Guest Sessions',
  'Comprehensive Institutional Partnership',
];

export const CORPORATE_SERVICE_OPTIONS = [
  'Campus Hiring Pipeline',
  'Internship-to-Hire Program',
  'Pre-Trained Cohort Sourcing',
  'Role Calibration & Industry Connect',
  'Custom Talent Partnership',
];

export const ABOUT_VALUES = [
  {
    title: 'Clarity Over Hype',
    description:
      'We communicate honestly with students, colleges, and employers — setting transparent expectations instead of making inflated promises.',
  },
  {
    title: 'Accountable Execution',
    description:
      'Every enquiry, training batch, and placement interaction is routed through dedicated functional owners with clear follow-through.',
  },
  {
    title: 'Practical Relevance',
    description:
      'Programs focus on applied capability, communication polish, and workplace readiness rather than passive theory.',
  },
  {
    title: 'Long-Term Partnerships',
    description:
      'We build dependable multi-semester relationships with educational institutions and corporate hiring teams.',
  },
];

export const ABOUT_OBJECTIVES = [
  'Bridge the gap between academic curricula and real-world corporate role expectations.',
  'Deliver structured, assessment-led training programs tailored to student readiness levels.',
  'Coordinate transparent campus placement and internship opportunities across partner institutions.',
  'Provide corporate HR teams with a reliable, single-point campus hiring partner.',
  'Maintain disciplined internal operations powered by dedicated lead tracking and accountability.',
];

export const PLACEMENT_PROCESS = [
  {
    step: '01',
    title: 'Mandate Intake',
    description: 'Role requirements, eligibility criteria, skills, and hiring timelines are captured from employer partners.',
  },
  {
    step: '02',
    title: 'Candidate Readiness',
    description: 'Students undergo structured screening, profile alignment, and targeted preparation matching the role.',
  },
  {
    step: '03',
    title: 'Interview Coordination',
    description: 'Assessments, schedules, and candidate communications are managed smoothly between campus and HR teams.',
  },
  {
    step: '04',
    title: 'Feedback & Onboarding',
    description: 'Clear status updates and transparent closing loops ensure a respectful experience for all stakeholders.',
  },
];

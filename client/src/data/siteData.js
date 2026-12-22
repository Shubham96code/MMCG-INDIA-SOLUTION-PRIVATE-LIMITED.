export const BRAND = {
  name: 'MMCG INDIA SOLUTION PRIVATE LIMITED',
  shortName: 'MMCG India Solution',
  tagline: 'PLACEMENT • TRAINING • INDUSTRY CONNECT',
  logoHorizontal: '/brand/mmcg-logo-horizontal.png',
  logoMonogram: '/brand/mmcg-monogram.png',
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
    tone: 'gold',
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
    tone: 'ivory',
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
    tone: 'ivory',
    accentBorder: 'border-t-[#C6A96B]',
    panelTint: 'bg-[#F7F5EF]',
    description:
      'Build job-ready technical and communication capabilities, access guided internship opportunities, earn verified certificates, and prepare for structured placement drives.',
    tags: ['Student Training', 'Internships', 'Certificates'],
    ctaLabel: 'Student Enquiry',
    to: '/enquire/student',
  },
  {
    id: 'college',
    title: 'For Colleges',
    badge: 'Institutional Track',
    tone: 'emerald',
    accentBorder: 'border-t-[#183B35]',
    panelTint: 'bg-[#E6F4F0]/55',
    description:
      'Strengthen institutional placement readiness with semester-aligned training batches, MoU documentation, student cohort tracking, and placement reporting.',
    tags: ['College Partnerships', 'Campus Drives'],
    ctaLabel: 'College Partnerships',
    to: '/college-partnerships',
  },
  {
    id: 'corporate',
    title: 'For Corporates',
    badge: 'Enterprise Track',
    tone: 'gold',
    accentBorder: 'border-t-[#C6A96B]',
    panelTint: 'bg-[#F6F0E2]/60',
    description:
      'Hire pre-trained, role-assessed early-career talent, manage job mandates, coordinate interviews, and commission custom corporate training.',
    tags: ['Corporate Partnerships', 'Hiring Pipelines'],
    ctaLabel: 'Corporate Partnerships',
    to: '/corporate-partnerships',
  },
];

export const CORE_SERVICES = [
  {
    num: '01',
    title: 'Student Training',
    tag: 'Students',
    tone: 'gold',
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
    tone: 'ivory',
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
    to: '/college-partnerships',
  },
  {
    num: '05',
    title: 'Corporate Partnerships',
    tag: 'Corporates',
    tone: 'gold',
    description:
      'Dedicated hiring pipelines, shortlisting workflows, and pre-screened candidate cohorts for enterprise roles.',
    to: '/corporate-partnerships',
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

export const BUSINESS_WORKFLOW_STAGES = [
  { key: 'ENQUIRY', label: 'Enquiry' },
  { key: 'LEAD', label: 'Lead' },
  { key: 'DISCUSSION', label: 'Discussion' },
  { key: 'PROPOSAL', label: 'Proposal' },
  { key: 'AGREEMENT', label: 'Agreement' },
  { key: 'SERVICE_DELIVERY', label: 'Service Delivery' },
  { key: 'INVOICE', label: 'Invoice' },
  { key: 'PAYMENT', label: 'Payment' },
  { key: 'COMPLETION', label: 'Completion' },
];

export const WHY_CHOOSE_PILLARS = [
  {
    num: 'PILLAR 01',
    title: 'Curriculum-to-Role Alignment',
    description:
      'Training tracks are designed around real corporate hiring expectations rather than generic theoretical lectures.',
    accent: 'border-t-[#183B35]',
  },
  {
    num: 'PILLAR 02',
    title: 'Three-Way Accountability',
    description:
      'Structured coordination across students, college placement cells, and corporate HR teams.',
    accent: 'border-t-[#C6A96B]',
  },
  {
    num: 'PILLAR 03',
    title: 'Transparent Process',
    description:
      'Clear 9-stage workflow tracking, unique enquiry references, and honest financial reporting without inflated claims.',
    accent: 'border-t-[#183B35]',
  },
  {
    num: 'PILLAR 04',
    title: 'Equal Founder Governance',
    description:
      'Four independent co-founders with equal Super Admin oversight ensuring accountable execution across every vertical.',
    accent: 'border-t-[#C6A96B]',
  },
];

export const LEADERSHIP_ROLES = [
  {
    initials: 'F1',
    name: 'Founder 1',
    role: 'Co-Founder & Super Admin',
    focus: 'Equal Governance & Strategy',
    tone: 'emerald',
    summary:
      'Full equal Super Admin access across business analytics, candidate operations, college and corporate partnerships, training, placements, and financial governance.',
    responsibilities: [
      'Equal executive & Super Admin authority',
      'Full CRM, workflow & revenue access',
      'Partnership, training & placement oversight',
      'Platform governance & audit accountability',
    ],
  },
  {
    initials: 'F2',
    name: 'Founder 2',
    role: 'Co-Founder & Super Admin',
    focus: 'Equal Governance & Training',
    tone: 'gold',
    summary:
      'Full equal Super Admin access across business analytics, candidate operations, college and corporate partnerships, training, placements, and financial governance.',
    responsibilities: [
      'Equal executive & Super Admin authority',
      'Full CRM, workflow & revenue access',
      'Curriculum, batches & certificate governance',
      'Platform governance & audit accountability',
    ],
  },
  {
    initials: 'F3',
    name: 'Founder 3',
    role: 'Co-Founder & Super Admin',
    focus: 'Equal Governance & Placements',
    tone: 'emerald',
    summary:
      'Full equal Super Admin access across business analytics, candidate operations, college and corporate partnerships, training, placements, and financial governance.',
    responsibilities: [
      'Equal executive & Super Admin authority',
      'Full CRM, workflow & revenue access',
      'Job mandates, shortlisting & employer coordination',
      'Platform governance & audit accountability',
    ],
  },
  {
    initials: 'F4',
    name: 'Founder 4',
    role: 'Co-Founder & Super Admin',
    focus: 'Equal Governance & Operations',
    tone: 'gold',
    summary:
      'Full equal Super Admin access across business analytics, candidate operations, college and corporate partnerships, training, placements, and financial governance.',
    responsibilities: [
      'Equal executive & Super Admin authority',
      'Full CRM, workflow & revenue access',
      'Enquiries, partner records & reporting',
      'Platform governance & audit accountability',
    ],
  },
];

export const TRAINING_PROGRAMS = [
  {
    id: 'fullstack-foundations',
    title: 'Full-Stack Web Development Readiness',
    category: 'Technical',
    programType: 'Training Program',
    feeAmount: 4999,
    tone: 'gold',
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
    programType: 'Certification',
    feeAmount: 3999,
    tone: 'ivory',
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
    programType: 'Course Enrollment',
    feeAmount: 1999,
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
    programType: 'Workshop',
    feeAmount: 1499,
    tone: 'gold',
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
  'Corporate Team Upskilling',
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
  'Corporate Training & Upskilling',
  'Role Calibration & Industry Connect',
  'Custom Talent Partnership',
];

export const TRAINING_AUDIENCE_OPTIONS = [
  'Individual Learner',
  'College Batch',
  'Corporate Team',
  'Faculty / Institutional Group',
];

export const TRAINING_MODE_OPTIONS = [
  'Hybrid',
  'On-Campus / On-Site',
  'Live Online',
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
      'Every enquiry, deal stage, training batch, and placement interaction is tracked inside one unified operational platform.',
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
  'Deliver structured, assessment-led training programs tailored to student and team readiness levels.',
  'Coordinate transparent campus placement and internship opportunities across partner institutions.',
  'Provide corporate HR teams with a reliable, single-point campus hiring and upskilling partner.',
  'Maintain disciplined internal operations powered by equal founder governance and verified financial accounting.',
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

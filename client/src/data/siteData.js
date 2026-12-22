export const BRAND = {
  name: 'MMCG INDIA SOLUTION PRIVATE LIMITED',
  shortName: 'MMCG India Solution',
  tagline: 'PLACEMENT • RECRUITMENT • TALENT SOLUTIONS',
  logoHorizontal: '/brand/mmcg-logo-horizontal.png',
  logoMonogram: '/brand/mmcg-monogram.png',
  contactEmail: import.meta.env.VITE_CONTACT_EMAIL || '',
  contactPhone: import.meta.env.VITE_CONTACT_PHONE || '',
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '',
  officeLocation: import.meta.env.VITE_OFFICE_LOCATION || '',
};

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About MMCG', to: '/about' },
  { label: 'Find Jobs', to: '/find-jobs' },
  { label: 'For Employers', to: '/for-employers' },
  { label: 'Recruitment Process', to: '/recruitment-process' },
  { label: 'Contact Us', to: '/contact' },
];

export const TWO_JOURNEYS = [
  {
    id: 'candidate',
    title: 'For Candidates',
    badge: '100% Free Forever',
    description:
      'Explore verified employer openings, register your profile, upload your resume (PDF/DOCX), track every application stage, and attend scheduled interviews at zero cost.',
    highlights: [
      'Zero registration or application fees',
      'Resume upload & structured experience profile',
      'Live application tracking & interview schedules',
    ],
    primaryCta: { label: 'Find Jobs', to: '/find-jobs' },
    secondaryCta: { label: 'Candidate Portal', to: '/portal/register?role=CANDIDATE' },
  },
  {
    id: 'employer',
    title: 'For Employers',
    badge: 'Agreement-Based Hiring',
    description:
      'Partner with MMCG under transparent fixed-fee or percentage-based recruitment agreements. Submit job mandates, review shortlisted talent, and track verified placements and invoices.',
    highlights: [
      'Explicit fixed-fee or % CTC client agreements',
      'Pre-screened shortlists & interview coordination',
      'Invoicing via Razorpay or verified bank transfer',
    ],
    primaryCta: { label: 'Submit Requirement', to: '/for-employers' },
    secondaryCta: { label: 'Employer Portal', to: '/portal/login?role=EMPLOYER' },
  },
];

export const RECRUITMENT_SERVICES = [
  {
    num: '01',
    title: 'Permanent Placement',
    tag: 'Full-Time',
    description:
      'End-to-end sourcing, screening, and offer coordination for full-time technical, business, and corporate roles.',
  },
  {
    num: '02',
    title: 'Contract & Project Hiring',
    tag: 'Flexible',
    description:
      'Targeted recruitment for fixed-term, contract, and project-critical positions aligned with employer timelines.',
  },
  {
    num: '03',
    title: 'Executive & Lateral Search',
    tag: 'Specialist',
    description:
      'Focused talent mapping for experienced specialists, team leads, and managerial hiring mandates.',
  },
  {
    num: '04',
    title: 'Employer Mandate Management',
    tag: 'Dedicated',
    description:
      'Structured requirement intake, role calibration, shortlist tracking, and transparent agreement-based billing.',
  },
];

export const RECRUITMENT_PROCESS_STEPS = [
  {
    step: '01',
    title: 'Requirement Intake & Agreement',
    employer: 'Employer submits job specs, department, salary range, vacancies, and signs a fixed-fee or percentage-based agreement.',
    candidate: 'Published roles go live immediately on Find Jobs with full role details and zero hidden charges.',
  },
  {
    step: '02',
    title: 'Targeted Sourcing & Applications',
    employer: 'MMCG activates direct search and curated candidate outreach tailored to your role criteria.',
    candidate: 'Candidates browse published jobs, upload PDF/DOCX resumes, and submit free applications with a unique reference ID.',
  },
  {
    step: '03',
    title: 'Screening & Shortlisting',
    employer: 'Founders review qualifications, experience, skills, and compensation alignment before sharing a clean shortlist.',
    candidate: 'Track every stage live — from Applied to Reviewing and Shortlisted — inside your Candidate Portal.',
  },
  {
    step: '04',
    title: 'Interview Coordination',
    employer: 'Coordinate online, phone, or in-person rounds and record structured interview feedback and results.',
    candidate: 'Receive instant notifications with round name, date/time, mode, meeting link, and outcome updates.',
  },
  {
    step: '05',
    title: 'Selection & Verified Joining',
    employer: 'Only confirmed, verified joinings are recorded as completed placements under your active agreement.',
    candidate: 'View offer selection and joining date status directly in your portal with zero placement charges.',
  },
  {
    step: '06',
    title: 'Employer Invoicing & Settlement',
    employer: 'Invoices reflect the exact agreed fee (fixed or % of actual offered CTC), payable via Razorpay or verified bank transfer.',
    candidate: 'Candidates never receive invoices or fee requests at any stage of the placement lifecycle.',
  },
];

export const WHY_MMCG_PILLARS = [
  {
    num: 'PILLAR 01',
    title: '100% Free for Candidates',
    description:
      'Candidates never pay to register, upload resumes, apply for openings, or join placed employers. Our business is funded strictly by hiring companies.',
  },
  {
    num: 'PILLAR 02',
    title: 'Transparent Employer Agreements',
    description:
      'No assumed rates or hidden fees. Every placement invoice follows the exact fixed-fee or percentage-based agreement signed with each employer.',
  },
  {
    num: 'PILLAR 03',
    title: 'Verified Placement Integrity',
    description:
      'Offers, pending joinings, and dropouts are tracked separately. Only verified successful joinings count as completed placements.',
  },
  {
    num: 'PILLAR 04',
    title: 'Equal 4-Founder Accountability',
    description:
      'All four founders hold identical Super Admin access with individual activity logs covering mandates, shortlists, placements, and finances.',
  },
];

export const LEADERSHIP_ROLES = [
  {
    name: 'Founder 1',
    initials: 'F1',
    role: 'Co-Founder & Super Admin',
    description:
      'Equal executive authority across employer partnerships, job mandates, applications, placements, agreements, invoices, and settings.',
    tone: 'forest',
  },
  {
    name: 'Founder 2',
    initials: 'F2',
    role: 'Co-Founder & Super Admin',
    description:
      'Equal executive authority across employer partnerships, job mandates, applications, placements, agreements, invoices, and settings.',
    tone: 'gold',
  },
  {
    name: 'Founder 3',
    initials: 'F3',
    role: 'Co-Founder & Super Admin',
    description:
      'Equal executive authority across employer partnerships, job mandates, applications, placements, agreements, invoices, and settings.',
    tone: 'forest',
  },
  {
    name: 'Founder 4',
    initials: 'F4',
    role: 'Co-Founder & Super Admin',
    description:
      'Equal executive authority across employer partnerships, job mandates, applications, placements, agreements, invoices, and settings.',
    tone: 'gold',
  },
];

export const CORE_VALUES = [
  {
    title: 'Candidate Dignity',
    description: 'Zero fees for job seekers, honest communication at every stage, and strict protection of personal and resume data.',
  },
  {
    title: 'Commercial Clarity',
    description: 'Every employer engagement operates on written fixed-fee or percentage-based terms with clear replacement guarantees.',
  },
  {
    title: 'Operational Rigour',
    description: 'Every application, interview round, joining verification, and invoice settlement is tracked inside one audited system.',
  },
  {
    title: 'Equal Leadership',
    description: 'Four independent founder accounts share identical Super Admin authority and transparent accountability logs.',
  },
];

/**
 * Interactive localStorage-backed Demo Store.
 *
 * Activates ONLY when the live Express + MongoDB API is unreachable
 * (e.g., on static Vercel demo deployments prior to hosting server/).
 * Never overrides real backend 400/401/403/409 validation or auth errors.
 */

const STORE_KEY = 'mmcg_interactive_demo_store_v3';
const DEMO_TOKEN_ADMIN_PREFIX = 'demo-admin:';
const DEMO_TOKEN_PORTAL_PREFIX = 'demo-portal:';

export const DEAL_STAGES = [
  'ENQUIRY',
  'LEAD',
  'DISCUSSION',
  'PROPOSAL',
  'AGREEMENT',
  'SERVICE_DELIVERY',
  'INVOICE',
  'PAYMENT',
  'COMPLETION',
];

const REVENUE_CATEGORIES = [
  'TRAINING_REVENUE',
  'CORPORATE_CONTRACT',
  'COLLEGE_CONTRACT',
  'RECRUITMENT_REVENUE',
  'INTERNSHIP_REVENUE',
];

export function isBackendUnavailableError(err) {
  if (!err) return true;
  const status = err?.response?.status;
  if (!status) return true; // ERR_NETWORK, timeout, ECONNREFUSED
  if ([404, 405, 502, 503, 504].includes(status)) return true;
  // Static hosts may serve HTML 200/404 instead of JSON
  const ct = String(err?.response?.headers?.['content-type'] || '');
  if (ct.includes('text/html')) return true;
  return false;
}

export function isInvalidHtmlResponse(res) {
  const ct = String(res?.headers?.['content-type'] || '');
  return ct.includes('text/html') || typeof res?.data === 'string' && res.data.trim().startsWith('<');
}

export function genId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function genRef(prefix = 'ENQ') {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `MMCG-${prefix}-${yyyy}${mm}${dd}-${rand}`;
}

function escapeCsvCell(value) {
  let str = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`;
  return `"${str.replace(/"/g, '""')}"`;
}

function createSeedStore() {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  // All 4 independent founder accounts share EQUAL SUPER_ADMIN permissions — zero hierarchy.
  const admins = [
    {
      _id: 'adm-founder-1',
      fullName: 'Founder 1',
      email: 'founder@mmcg.local',
      role: 'SUPER_ADMIN',
      title: 'Co-Founder & Super Admin',
      isActive: true,
      createdAt: new Date(now - 30 * day).toISOString(),
    },
    {
      _id: 'adm-founder-2',
      fullName: 'Founder 2',
      email: 'training@mmcg.local',
      role: 'SUPER_ADMIN',
      title: 'Co-Founder & Super Admin',
      isActive: true,
      createdAt: new Date(now - 30 * day).toISOString(),
    },
    {
      _id: 'adm-founder-3',
      fullName: 'Founder 3',
      email: 'placement@mmcg.local',
      role: 'SUPER_ADMIN',
      title: 'Co-Founder & Super Admin',
      isActive: true,
      createdAt: new Date(now - 30 * day).toISOString(),
    },
    {
      _id: 'adm-founder-4',
      fullName: 'Founder 4',
      email: 'operations@mmcg.local',
      role: 'SUPER_ADMIN',
      title: 'Co-Founder & Super Admin',
      isActive: true,
      createdAt: new Date(now - 30 * day).toISOString(),
    },
  ];

  const portalUsers = [
    {
      _id: 'pu-student-demo',
      fullName: 'Demo Student',
      email: 'student@demo.mmcg',
      role: 'STUDENT',
      phone: '+919800000001',
      organizationName: 'Sample Engineering College (Demo)',
      qualification: 'B.Tech Computer Science',
      location: 'India',
      industry: '',
      skills: ['JavaScript', 'React', 'SQL'],
      resumeUrl: '',
      academicInfo: {
        degree: 'B.Tech',
        branch: 'Computer Science & Engineering',
        graduationYear: '2026',
        cgpaOrPercentage: '',
      },
      certificates: [],
      accountStatus: 'ACTIVE',
      createdAt: new Date(now - 10 * day).toISOString(),
    },
    {
      _id: 'pu-college-demo',
      fullName: 'Demo TPO Coordinator',
      email: 'college@demo.mmcg',
      role: 'COLLEGE',
      phone: '+919800000002',
      organizationName: 'Sample Institute of Technology (Demo)',
      qualification: '',
      location: 'Pune, Maharashtra',
      industry: '',
      skills: [],
      resumeUrl: '',
      collegeMetadata: {
        accreditation: 'Demo Preview',
        studentStrength: '',
        tpoName: 'Demo TPO Coordinator',
        website: '',
      },
      accountStatus: 'ACTIVE',
      createdAt: new Date(now - 12 * day).toISOString(),
    },
    {
      _id: 'pu-industry-demo',
      fullName: 'Demo HR Lead',
      email: 'industry@demo.mmcg',
      role: 'INDUSTRY',
      phone: '+919800000003',
      organizationName: 'Sample Corp Technologies (Demo)',
      qualification: '',
      location: 'Hybrid / India',
      industry: 'Information Technology',
      skills: [],
      resumeUrl: '',
      companyMetadata: {
        companySize: '',
        website: '',
        hiringFocus: 'Graduate Trainees & Interns',
      },
      accountStatus: 'ACTIVE',
      createdAt: new Date(now - 14 * day).toISOString(),
    },
  ];

  const courses = [
    {
      _id: 'crs-fullstack',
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
      isActive: true,
      createdAt: new Date(now - 25 * day).toISOString(),
    },
    {
      _id: 'crs-analytics',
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
      isActive: true,
      createdAt: new Date(now - 22 * day).toISOString(),
    },
    {
      _id: 'crs-aptitude',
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
      isActive: true,
      createdAt: new Date(now - 20 * day).toISOString(),
    },
    {
      _id: 'crs-comm',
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
      isActive: true,
      createdAt: new Date(now - 18 * day).toISOString(),
    },
  ];

  const jobs = [
    {
      _id: 'job-demo-1',
      title: 'Graduate Software Engineer (Demo)',
      companyName: 'Sample Corp Technologies (Demo)',
      type: 'FULL_TIME',
      location: 'Pune',
      mode: 'Hybrid',
      stipendOrCtc: 'Demo Preview Mandate',
      description:
        'Sample preview mandate so visitors can test the Student Portal apply flow and Industry Portal applicant tracking stage updates.',
      status: 'OPEN',
      postedByPortalUser: 'pu-industry-demo',
      createdAt: new Date(now - 5 * day).toISOString(),
    },
    {
      _id: 'job-demo-2',
      title: 'Data Analytics Intern (Demo)',
      companyName: 'Sample Corp Technologies (Demo)',
      type: 'INTERNSHIP',
      location: 'Remote',
      mode: 'Remote',
      stipendOrCtc: 'Demo Preview Internship',
      description:
        'Sample internship listing demonstrating live portal synchronization between Industry HR, Admin CRM, and Student Portal.',
      status: 'OPEN',
      postedByPortalUser: 'pu-industry-demo',
      createdAt: new Date(now - 3 * day).toISOString(),
    },
  ];

  const enquiries = [
    {
      _id: 'enq-demo-1',
      referenceId: 'MMCG-ENQ-DEMO-0001',
      category: 'STUDENT',
      status: 'NEW',
      contactName: 'Demo Student',
      email: 'student@demo.mmcg',
      phone: '+919800000001',
      organizationName: 'Sample Engineering College (Demo)',
      collegeName: 'Sample Engineering College (Demo)',
      qualification: 'B.Tech CSE',
      interestedService: 'Student Training',
      interestedCourse: 'Full-Stack Web Development Readiness',
      message: 'Sample preview student enquiry for testing Admin CRM triage and notes.',
      privacyConsent: true,
      source: 'DEMO_PREVIEW',
      assignedTo: null,
      submittedByPortalUser: 'pu-student-demo',
      notes: [],
      statusHistory: [
        {
          _id: 'sh-1',
          status: 'NEW',
          note: 'Demo preview record initialized',
          changedByName: 'Demo System',
          changedByRole: 'SYSTEM',
          changedAt: new Date(now - 2 * day).toISOString(),
        },
      ],
      emailDelivery: {
        foundersNotified: false,
        confirmationSent: false,
        foundersError: 'Interactive Vercel Demo Mode (connect backend SMTP for live email alerts)',
      },
      createdAt: new Date(now - 2 * day).toISOString(),
    },
    {
      _id: 'enq-demo-2',
      referenceId: 'MMCG-ENQ-DEMO-0002',
      category: 'COLLEGE',
      status: 'ASSIGNED',
      contactName: 'Demo TPO Coordinator',
      email: 'college@demo.mmcg',
      phone: '+919800000002',
      organizationName: 'Sample Institute of Technology (Demo)',
      institutionLocation: 'Pune, Maharashtra',
      partnershipInterest: 'Campus Training Program',
      message: 'Sample preview college partnership enquiry assigned to Training Manager.',
      source: 'DEMO_PREVIEW',
      assignedTo: 'adm-founder-2',
      submittedByPortalUser: 'pu-college-demo',
      notes: [
        {
          _id: 'nt-1',
          content: 'Demo note: coordinate semester schedule outline.',
          addedBy: 'adm-founder-1',
          addedByName: 'Founder 1',
          addedByRole: 'SUPER_ADMIN',
          createdAt: new Date(now - 1 * day).toISOString(),
        },
      ],
      statusHistory: [
        {
          _id: 'sh-2',
          status: 'NEW',
          note: 'Demo preview record initialized',
          changedByName: 'Demo System',
          changedByRole: 'SYSTEM',
          changedAt: new Date(now - 6 * day).toISOString(),
        },
        {
          _id: 'sh-3',
          status: 'ASSIGNED',
          note: 'Assigned to Founder 2',
          changedByName: 'Founder 1',
          changedByRole: 'SUPER_ADMIN',
          changedAt: new Date(now - 1 * day).toISOString(),
        },
      ],
      emailDelivery: { foundersNotified: false, confirmationSent: false },
      createdAt: new Date(now - 6 * day).toISOString(),
    },
    {
      _id: 'enq-demo-3',
      referenceId: 'MMCG-ENQ-DEMO-0003',
      category: 'CORPORATE',
      status: 'INTERESTED',
      contactName: 'Demo HR Lead',
      email: 'industry@demo.mmcg',
      phone: '+919800000003',
      organizationName: 'Sample Corp Technologies (Demo)',
      industry: 'Information Technology',
      serviceRequired: 'Campus Hiring Pipeline',
      message: 'Sample preview corporate hiring enquiry for testing workflow promotion.',
      source: 'DEMO_PREVIEW',
      assignedTo: 'adm-founder-3',
      submittedByPortalUser: 'pu-industry-demo',
      notes: [],
      statusHistory: [
        {
          _id: 'sh-4',
          status: 'INTERESTED',
          note: 'Demo mandate under discussion',
          changedByName: 'Founder 3',
          changedByRole: 'SUPER_ADMIN',
          changedAt: new Date(now - 10 * day).toISOString(),
        },
      ],
      emailDelivery: { foundersNotified: false, confirmationSent: false },
      createdAt: new Date(now - 14 * day).toISOString(),
    },
  ];

  const partnerships = [
    {
      _id: 'part-demo-1',
      type: 'COLLEGE',
      organizationName: 'Sample Institute of Technology (Demo)',
      contactPerson: 'Demo TPO Coordinator',
      officialEmail: 'college@demo.mmcg',
      phone: '+919800000002',
      location: 'Pune, Maharashtra',
      partnershipScope: 'Sample semester-aligned training & placement cell partnership.',
      status: 'ACTIVE',
      portalUser: 'pu-college-demo',
      studentRecords: [],
      trainingBatches: [],
      placementReports: [],
      agreements: [],
      createdAt: new Date(now - 12 * day).toISOString(),
    },
    {
      _id: 'part-demo-2',
      type: 'CORPORATE',
      organizationName: 'Sample Corp Technologies (Demo)',
      contactPerson: 'Demo HR Lead',
      officialEmail: 'industry@demo.mmcg',
      phone: '+919800000003',
      location: 'Hybrid / India',
      industry: 'Information Technology',
      partnershipScope: 'Sample corporate hiring mandate & internship pipeline.',
      status: 'PROSPECT',
      portalUser: 'pu-industry-demo',
      studentRecords: [],
      trainingBatches: [],
      placementReports: [],
      agreements: [],
      createdAt: new Date(now - 8 * day).toISOString(),
    },
  ];

  // 9-stage Business Workflow deals (proposedValue is NEVER counted as verified revenue)
  const deals = [
    {
      _id: 'deal-demo-1',
      referenceId: 'MMCG-DEAL-DEMO-0001',
      title: 'Sample Institute — Campus Readiness Cohort (Demo)',
      vertical: 'TRAINING',
      clientType: 'COLLEGE',
      organizationName: 'Sample Institute of Technology (Demo)',
      contactName: 'Demo TPO Coordinator',
      email: 'college@demo.mmcg',
      phone: '+919800000002',
      stage: 'DISCUSSION',
      proposedValue: 0,
      linkedEnquiry: 'enq-demo-2',
      assignedFounder: 'adm-founder-2',
      nextTask: 'Confirm semester batch schedule',
      nextTaskDue: new Date(now + 4 * day).toISOString(),
      stageHistory: [
        { _id: 'dh-1', stage: 'ENQUIRY', note: 'Sample enquiry received', changedByName: 'Demo System', changedAt: new Date(now - 6 * day).toISOString() },
        { _id: 'dh-2', stage: 'DISCUSSION', note: 'Initial scope discussion', changedByName: 'Founder 2', changedAt: new Date(now - 2 * day).toISOString() },
      ],
      createdAt: new Date(now - 6 * day).toISOString(),
      updatedAt: new Date(now - 2 * day).toISOString(),
    },
  ];

  // Honest zero-state ledger — founders explicitly record verified transactions only!
  const transactions = [];

  // Sample PENDING institutional invoices (paidAmount = 0 — ZERO fake revenue!)
  const invoices = [
    {
      _id: 'inv-demo-col-1',
      invoiceNumber: 'MMCG-INV-COL-0001',
      payerType: 'COLLEGE',
      category: 'COLLEGE_TRAINING_CONTRACT',
      payerUser: 'pu-college-demo',
      payerName: 'Demo TPO Coordinator',
      payerEmail: 'college@demo.mmcg',
      organizationName: 'Sample Institute of Technology (Demo)',
      title: 'Semester-7 Placement Readiness Training Contract (Demo)',
      description: 'Sample pending institutional invoice supporting partial and full Razorpay Test Mode payments.',
      totalAmount: 100000,
      paidAmount: 0,
      currency: 'INR',
      allowPartialPayment: true,
      status: 'PENDING',
      dueDate: new Date(now + 15 * day).toISOString(),
      createdByName: 'Founder 1',
      createdAt: new Date(now - 2 * day).toISOString(),
    },
    {
      _id: 'inv-demo-corp-1',
      invoiceNumber: 'MMCG-INV-CORP-0001',
      payerType: 'CORPORATE',
      category: 'CORPORATE_RECRUITMENT',
      payerUser: 'pu-industry-demo',
      payerName: 'Demo HR Lead',
      payerEmail: 'industry@demo.mmcg',
      organizationName: 'Sample Corp Technologies (Demo)',
      title: 'Graduate Hiring Coordination Retainer (Demo)',
      description: 'Sample pending corporate invoice supporting partial and full Razorpay Test Mode payments.',
      totalAmount: 75000,
      paidAmount: 0,
      currency: 'INR',
      allowPartialPayment: true,
      status: 'PENDING',
      dueDate: new Date(now + 20 * day).toISOString(),
      createdByName: 'Founder 3',
      createdAt: new Date(now - 1 * day).toISOString(),
    },
  ];

  // Zero fake transactions — starts honestly empty until verified checkout occurs
  const paymentOrders = [];

  const registrations = [
    {
      _id: 'reg-demo-1',
      referenceId: 'MMCG-TRN-DEMO-0001',
      course: 'crs-fullstack',
      portalUser: 'pu-student-demo',
      fullName: 'Demo Student',
      email: 'student@demo.mmcg',
      collegeName: 'Sample Engineering College (Demo)',
      status: 'ENROLLED',
      completedModules: [0, 1],
      createdAt: new Date(now - 4 * day).toISOString(),
    },
  ];

  const applications = [
    {
      _id: 'app-demo-1',
      referenceId: 'MMCG-APP-DEMO-0001',
      job: 'job-demo-1',
      portalUser: 'pu-student-demo',
      type: 'PLACEMENT',
      fullName: 'Demo Student',
      email: 'student@demo.mmcg',
      mobile: '+919800000001',
      qualification: 'B.Tech Computer Science',
      status: 'SHORTLISTED',
      interviewSchedule: {
        round: 'Technical & Aptitude Screening (Demo)',
        scheduledAt: new Date(now + 3 * day).toISOString(),
        mode: 'Online Video Interview',
        locationOrLink: 'Scheduled via MMCG Placement Desk',
        notes: 'Review core JavaScript, React fundamentals, and project walkthrough.',
      },
      createdAt: new Date(now - 2 * day).toISOString(),
    },
  ];

  const activities = [
    {
      _id: 'act-1',
      action: 'DEMO_PREVIEW_READY',
      actorName: 'System',
      actorRole: 'SYSTEM',
      summary: 'Interactive Vercel demo store initialized (sample preview records)',
      createdAt: new Date(now - 1 * day).toISOString(),
    },
    {
      _id: 'act-2',
      action: 'ENQUIRY_ASSIGNED',
      actorName: 'Founder & Super Admin',
      actorRole: 'SUPER_ADMIN',
      summary: 'Assigned MMCG-ENQ-DEMO-0002 to Training Manager',
      createdAt: new Date(now - 1 * day).toISOString(),
    },
  ];

  return {
    admins,
    portalUsers,
    courses,
    jobs,
    enquiries,
    partnerships,
    deals,
    transactions,
    invoices,
    paymentOrders,
    registrations,
    applications,
    activities,
  };
}

function readStore() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      let mutated = false;

      if (Array.isArray(parsed.registrations)) {
        parsed.registrations.forEach((r) => {
          if (!Array.isArray(r.completedModules)) {
            r.completedModules = r._id === 'reg-demo-1' ? [0, 1] : [];
            mutated = true;
          }
        });
      }

      if (Array.isArray(parsed.applications)) {
        parsed.applications.forEach((a) => {
          if (a._id === 'app-demo-1' && !a.interviewSchedule) {
            a.interviewSchedule = {
              round: 'Technical & Aptitude Screening (Demo)',
              scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
              mode: 'Online Video Interview',
              locationOrLink: 'Scheduled via MMCG Placement Desk',
              notes: 'Review core JavaScript, React fundamentals, and project walkthrough.',
            };
            mutated = true;
          }
        });
      }

      if (Array.isArray(parsed.portalUsers)) {
        const stu = parsed.portalUsers.find((u) => u._id === 'pu-student-demo');
        if (stu && (!Array.isArray(stu.skills) || stu.skills.length === 0)) {
          stu.skills = ['JavaScript', 'React', 'SQL'];
          mutated = true;
        }
      }

      if (!Array.isArray(parsed.deals)) { parsed.deals = []; mutated = true; }
      if (!Array.isArray(parsed.transactions)) { parsed.transactions = []; mutated = true; }
      if (!Array.isArray(parsed.invoices)) { parsed.invoices = []; mutated = true; }
      if (!Array.isArray(parsed.paymentOrders)) { parsed.paymentOrders = []; mutated = true; }
      if (mutated) writeStore(parsed);
      return parsed;
    }
  } catch {
    // ignore corrupt storage
  }
  const seeded = createSeedStore();
  writeStore(seeded);
  return seeded;
}

function writeStore(store) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
}

function logDemoActivity(store, action, actorName, actorRole, summary) {
  store.activities.unshift({
    _id: genId('act'),
    action,
    actorName,
    actorRole,
    summary,
    createdAt: new Date().toISOString(),
  });
}

function hydrateEnquiry(store, e) {
  const assignee = e.assignedTo
    ? store.admins.find((a) => a._id === e.assignedTo) || null
    : null;
  return { ...e, assignedTo: assignee };
}

function getDemoAdminFromToken(store) {
  const token = window.localStorage.getItem('mmcg_admin_token') || '';
  if (!token.startsWith(DEMO_TOKEN_ADMIN_PREFIX)) return null;
  const id = token.slice(DEMO_TOKEN_ADMIN_PREFIX.length);
  return store.admins.find((a) => a._id === id) || store.admins[0];
}

function getDemoPortalUserFromToken(store) {
  const token = window.localStorage.getItem('mmcg_portal_token') || '';
  if (!token.startsWith(DEMO_TOKEN_PORTAL_PREFIX)) return null;
  const id = token.slice(DEMO_TOKEN_PORTAL_PREFIX.length);
  return store.portalUsers.find((u) => u._id === id) || null;
}

/* ========================
   PUBLIC / ENQUIRY DEMO
   ======================== */
export const demoPublic = {
  getCourses() {
    return readStore().courses.filter((c) => c.isActive);
  },
  getJobs() {
    return readStore().jobs.filter((j) => j.status === 'OPEN');
  },
  createEnquiry(category, payload, source = 'PUBLIC_WEBSITE', portalUser = null) {
    const store = readStore();
    const referenceId = genRef('ENQ');
    const enq = {
      _id: genId('enq'),
      referenceId,
      category,
      status: 'NEW',
      contactName: payload.fullName || payload.contactPerson || 'Visitor',
      email: (payload.email || payload.officialEmail || '').trim().toLowerCase(),
      phone: payload.mobile || payload.phone || '',
      organizationName:
        payload.collegeName ||
        payload.institutionName ||
        payload.companyName ||
        payload.organizationOrIndividual ||
        payload.organizationName ||
        '',
      collegeName: payload.collegeName || '',
      qualification: payload.qualification || '',
      interestedService: payload.interestedService || payload.topicOrSkill || '',
      interestedCourse: payload.interestedCourse || payload.topicOrSkill || '',
      institutionLocation: payload.institutionLocation || '',
      partnershipInterest: payload.partnershipInterest || '',
      industry: payload.industry || '',
      serviceRequired: payload.serviceRequired || '',
      audienceType: payload.audienceType || '',
      topicOrSkill: payload.topicOrSkill || '',
      expectedBatchSize: payload.expectedBatchSize || '',
      preferredMode: payload.preferredMode || '',
      message: payload.message || '',
      source,
      assignedTo: null,
      submittedByPortalUser: portalUser?._id || null,
      notes: [],
      statusHistory: [
        {
          _id: genId('sh'),
          status: 'NEW',
          note: `Submitted via ${source} (Demo Preview)`,
          changedByName: portalUser?.fullName || payload.fullName || payload.contactPerson || 'Visitor',
          changedByRole: portalUser?.role || 'PUBLIC',
          changedAt: new Date().toISOString(),
        },
      ],
      emailDelivery: {
        foundersNotified: false,
        confirmationSent: false,
        foundersError: 'Interactive Vercel Demo Mode (live SMTP activates with backend)',
      },
      createdAt: new Date().toISOString(),
    };
    store.enquiries.unshift(enq);
    logDemoActivity(
      store,
      'ENQUIRY_CREATED',
      enq.contactName,
      portalUser?.role || 'PUBLIC',
      `New ${category} enquiry ${referenceId} from ${enq.contactName}`
    );
    writeStore(store);
    return {
      ok: true,
      referenceId,
      enquiry: enq,
      isPreviewMode: true,
      emailStatus: { foundersNotified: false, confirmationSent: false },
      message:
        'Saved to interactive browser demo! Sign into the Founder Admin CRM (/admin/login) to view, assign, and add notes on this enquiry.',
    };
  },
  createApplication(type, payload) {
    const store = readStore();
    const referenceId = genRef('APP');
    const app = {
      _id: genId('app'),
      referenceId,
      job: payload.jobId || null,
      portalUser: null,
      type,
      fullName: payload.fullName,
      email: payload.email,
      mobile: payload.mobile,
      qualification: payload.qualification || '',
      status: 'APPLIED',
      createdAt: new Date().toISOString(),
    };
    store.applications.unshift(app);
    logDemoActivity(store, 'APPLICATION_SUBMITTED', payload.fullName, 'PUBLIC', `Application ${referenceId} received`);
    writeStore(store);
    return { ok: true, referenceId, isPreviewMode: true };
  },
  trackApplication(refId) {
    const clean = refId.trim().toUpperCase();
    const app = readStore().applications.find((a) => a.referenceId === clean);
    if (!app) {
      return {
        found: false,
        isPreviewMode: true,
        message: `No demo application found for "${clean}". Try MMCG-APP-DEMO-0001 or submit a new application first.`,
      };
    }
    return { found: true, data: { status: app.status, referenceId: app.referenceId }, isPreviewMode: true };
  },
};

/* ========================
   ADMIN CRM DEMO
   ======================== */
function computeDemoFinancialSummary(transactions = []) {
  let receivedRevenue = 0;
  let pendingReceivables = 0;
  let totalExpenses = 0;
  let pendingExpenses = 0;
  const revenueByCategory = {};
  REVENUE_CATEGORIES.forEach((c) => { revenueByCategory[c] = 0; });
  const monthlyMap = new Map();
  transactions.forEach((tx) => {
    const d = tx.transactionDate ? new Date(tx.transactionDate) : new Date(tx.createdAt);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' });
    if (!monthlyMap.has(key)) monthlyMap.set(key, { monthKey: key, label, revenue: 0, expenses: 0, profit: 0 });
    const b = monthlyMap.get(key);
    const amount = Number(tx.amount) || 0;
    const paid = tx.paymentStatus === 'RECEIVED' || tx.paymentStatus === 'PAID'
      ? amount
      : tx.paymentStatus === 'PARTIAL'
      ? Math.min(amount, Math.max(0, Number(tx.paidAmount) || 0))
      : 0;
    const rem = Math.max(0, amount - paid);
    if (tx.type === 'REVENUE') {
      receivedRevenue += paid;
      pendingReceivables += rem;
      revenueByCategory[tx.category] = (revenueByCategory[tx.category] || 0) + paid;
      b.revenue += paid;
    } else {
      totalExpenses += paid;
      pendingExpenses += rem;
      b.expenses += paid;
    }
    b.profit = b.revenue - b.expenses;
  });
  return {
    transactionCount: transactions.length,
    receivedRevenue,
    pendingReceivables,
    totalExpenses,
    pendingExpenses,
    netProfit: receivedRevenue - totalExpenses,
    revenueByCategory,
    monthlySeries: Array.from(monthlyMap.values()).sort((a, b) => a.monthKey.localeCompare(b.monthKey)),
  };
}

function downloadCsvFile(filename, headers, rows) {
  const csv = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ].join('\r\n');
  const url = window.URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

function applyOperationalRecord(p, body) {
  if (!Array.isArray(p.studentRecords)) p.studentRecords = [];
  if (!Array.isArray(p.trainingBatches)) p.trainingBatches = [];
  if (!Array.isArray(p.placementReports)) p.placementReports = [];
  if (!Array.isArray(p.agreements)) p.agreements = [];
  const item = { _id: genId('rec'), ...body, addedAt: new Date().toISOString(), recordedAt: new Date().toISOString() };
  delete item.recordType;
  if (body.recordType === 'STUDENT_RECORD') p.studentRecords.unshift(item);
  else if (body.recordType === 'TRAINING_BATCH') p.trainingBatches.unshift(item);
  else if (body.recordType === 'PLACEMENT_REPORT') p.placementReports.unshift(item);
  else if (body.recordType === 'AGREEMENT') p.agreements.unshift(item);
}

export const demoAdmin = {
  login(email, password) {
    const store = readStore();
    const cleanEmail = email.trim().toLowerCase();
    const admin = store.admins.find((a) => a.email === cleanEmail);
    if (!admin || !password) {
      const err = new Error('Use a demo founder email (e.g. founder@mmcg.local) with password FounderPass@123.');
      err.response = { status: 401, data: { message: err.message } };
      throw err;
    }
    return { token: `${DEMO_TOKEN_ADMIN_PREFIX}${admin._id}`, admin, isDemo: true };
  },
  getMe() {
    const store = readStore();
    const admin = getDemoAdminFromToken(store);
    if (!admin) throw new Error('No active demo admin session');
    return admin;
  },
  getAnalytics() {
    const store = readStore();
    const statusMap = {};
    const categoryMap = { STUDENT: 0, COLLEGE: 0, CORPORATE: 0, TRAINING: 0, GENERAL: 0 };
    store.enquiries.forEach((e) => {
      statusMap[e.status] = (statusMap[e.status] || 0) + 1;
      categoryMap[e.category] = (categoryMap[e.category] || 0) + 1;
    });
    const portalUsers = { STUDENT: 0, COLLEGE: 0, INDUSTRY: 0 };
    store.portalUsers.forEach((u) => {
      portalUsers[u.role] = (portalUsers[u.role] || 0) + 1;
    });
    const workloadMap = {};
    store.enquiries.forEach((e) => {
      if (e.assignedTo) workloadMap[e.assignedTo] = (workloadMap[e.assignedTo] || 0) + 1;
    });
    const dealStageCounts = Object.fromEntries(DEAL_STAGES.map((s) => [s, 0]));
    (store.deals || []).forEach((d) => { dealStageCounts[d.stage] = (dealStageCounts[d.stage] || 0) + 1; });
    const activeDealsCount = (store.deals || []).filter((d) => d.stage !== 'COMPLETION').length;
    const financialSummary = computeDemoFinancialSummary(store.transactions || []);
    const pendingTasks = [
      ...store.enquiries.filter((e) => ['NEW', 'FOLLOW_UP'].includes(e.status)).slice(0, 4).map((e) => ({
        id: `enq-${e._id}`,
        kind: 'ENQUIRY',
        title: `${e.referenceId} · ${e.contactName}`,
        subtitle: `${e.category} · ${e.status}`,
        dueDate: e.followUpDate || null,
        link: '/admin/enquiries',
      })),
      ...(store.deals || []).filter((d) => d.stage !== 'COMPLETION' && d.nextTask).slice(0, 4).map((d) => ({
        id: `deal-${d._id}`,
        kind: 'DEAL',
        title: `${d.referenceId} · ${d.nextTask}`,
        subtitle: `${d.title} (${d.stage})`,
        dueDate: d.nextTaskDue || null,
        link: '/admin/workflow',
      })),
      ...(store.transactions || []).filter((t) => ['PENDING', 'PARTIAL', 'OVERDUE'].includes(t.paymentStatus)).slice(0, 4).map((t) => ({
        id: `fin-${t._id}`,
        kind: 'FINANCE',
        title: `${t.invoiceNumber || t.transactionCode} · ${t.clientOrVendorName}`,
        subtitle: `${t.type} · ${t.paymentStatus}`,
        dueDate: t.dueDate || null,
        link: '/admin/finance',
      })),
    ];
    const total = store.enquiries.length;
    return {
      kpis: {
        totalEnquiries: total,
        newEnquiries: statusMap.NEW || 0,
        pendingEnquiries: (statusMap.ASSIGNED || 0) + (statusMap.FOLLOW_UP || 0),
        contactedLeads: statusMap.CONTACTED || 0,
        interestedLeads: statusMap.INTERESTED || 0,
        convertedLeads: statusMap.CONVERTED || 0,
        closedEnquiries: statusMap.CLOSED || 0,
        activeCoursesCount: store.courses.filter((c) => c.isActive).length,
        openJobsCount: store.jobs.filter((j) => j.status === 'OPEN').length,
        partnershipsCount: store.partnerships.length,
        activeDealsCount,
      },
      statusBreakdown: statusMap,
      categoryBreakdown: categoryMap,
      portalUsers,
      dealStageCounts,
      financialSummary,
      pendingTasks,
      founderWorkload: store.admins.map((a) => ({
        id: a._id,
        fullName: a.fullName,
        role: a.role,
        title: a.title,
        assignedCount: workloadMap[a._id] || 0,
      })),
      trend: [
        { label: 'W49', total: 1, converted: 0 },
        { label: 'W50', total: 2, converted: 0 },
        { label: 'Current', total, converted: statusMap.CONVERTED || 0 },
      ],
      recentEnquiries: store.enquiries.slice(0, 6).map((e) => hydrateEnquiry(store, e)),
      recentActivities: store.activities.slice(0, 10),
      isDemo: true,
    };
  },
  listFounders() {
    return readStore().admins;
  },
  listEnquiries(params = {}) {
    const store = readStore();
    let list = [...store.enquiries];
    if (params.category && params.category !== 'ALL') {
      list = list.filter((e) => e.category === params.category);
    }
    if (params.status && params.status !== 'ALL') {
      list = list.filter((e) => e.status === params.status);
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (e) =>
          e.referenceId.toLowerCase().includes(q) ||
          e.contactName.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          (e.organizationName || '').toLowerCase().includes(q)
      );
    }
    return {
      enquiries: list.map((e) => hydrateEnquiry(store, e)),
      pagination: { page: 1, limit: 50, total: list.length, pages: 1 },
    };
  },
  getEnquiry(id) {
    const store = readStore();
    const enq = store.enquiries.find((e) => e._id === id);
    return enq ? hydrateEnquiry(store, enq) : null;
  },
  updateEnquiryStatus(id, { status, note }) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const enq = store.enquiries.find((e) => e._id === id);
    if (!enq) throw new Error('Enquiry not found');
    enq.status = status;
    enq.statusHistory.push({
      _id: genId('sh'),
      status,
      note: note || '',
      changedByName: admin.fullName,
      changedByRole: admin.role,
      changedAt: new Date().toISOString(),
    });
    logDemoActivity(store, 'ENQUIRY_STATUS_UPDATED', admin.fullName, admin.role, `${admin.fullName} changed ${enq.referenceId} to ${status}`);
    writeStore(store);
    return hydrateEnquiry(store, enq);
  },
  assignEnquiry(id, { adminId }) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const assignee = store.admins.find((a) => a._id === adminId);
    const enq = store.enquiries.find((e) => e._id === id);
    if (!enq || !assignee) throw new Error('Enquiry or founder not found');
    enq.assignedTo = assignee._id;
    if (enq.status === 'NEW') enq.status = 'ASSIGNED';
    enq.statusHistory.push({
      _id: genId('sh'),
      status: enq.status,
      note: `Assigned to ${assignee.fullName}`,
      changedByName: admin.fullName,
      changedByRole: admin.role,
      changedAt: new Date().toISOString(),
    });
    logDemoActivity(store, 'ENQUIRY_ASSIGNED', admin.fullName, admin.role, `Assigned ${enq.referenceId} to ${assignee.fullName}`);
    writeStore(store);
    return hydrateEnquiry(store, enq);
  },
  addNote(id, content) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const enq = store.enquiries.find((e) => e._id === id);
    if (!enq) throw new Error('Enquiry not found');
    enq.notes.push({
      _id: genId('nt'),
      content,
      addedBy: admin._id,
      addedByName: admin.fullName,
      addedByRole: admin.role,
      createdAt: new Date().toISOString(),
    });
    logDemoActivity(store, 'ENQUIRY_NOTE_ADDED', admin.fullName, admin.role, `Added note on ${enq.referenceId}`);
    writeStore(store);
    return hydrateEnquiry(store, enq);
  },
  exportCsv(params = {}) {
    const { enquiries } = demoAdmin.listEnquiries(params);
    const headers = ['Reference ID', 'Category', 'Status', 'Contact Name', 'Email', 'Phone', 'Organization', 'Assigned To', 'Message'];
    const rows = enquiries.map((e) =>
      [e.referenceId, e.category, e.status, e.contactName, e.email, e.phone, e.organizationName, e.assignedTo?.fullName || 'Unassigned', e.message]
        .map(escapeCsvCell)
        .join(',')
    );
    const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
    const url = window.URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `mmcg-demo-enquiries-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
  listCourses() {
    return readStore().courses;
  },
  createCourse(payload) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const course = { _id: genId('crs'), slug: genId('slug'), isActive: true, ...payload, createdAt: new Date().toISOString() };
    store.courses.unshift(course);
    logDemoActivity(store, 'COURSE_CREATED', admin.fullName, admin.role, `${admin.fullName} created course "${course.title}"`);
    writeStore(store);
    return course;
  },
  updateCourse(id, payload) {
    const store = readStore();
    const c = store.courses.find((x) => x._id === id);
    if (c) { Object.assign(c, payload); writeStore(store); }
    return c;
  },
  deleteCourse(id) {
    const store = readStore();
    store.courses = store.courses.filter((x) => x._id !== id);
    writeStore(store);
    return { ok: true };
  },
  listRegistrations() {
    const store = readStore();
    return store.registrations.map((r) => ({ ...r, course: store.courses.find((c) => c._id === r.course) || null }));
  },
  listJobs() {
    return readStore().jobs;
  },
  createJob(payload) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const job = { _id: genId('job'), status: 'OPEN', companyName: payload.companyName || 'MMCG India Solution Private Limited', ...payload, createdAt: new Date().toISOString() };
    store.jobs.unshift(job);
    logDemoActivity(store, 'JOB_CREATED', admin.fullName, admin.role, `${admin.fullName} posted job "${job.title}"`);
    writeStore(store);
    return job;
  },
  updateJob(id, payload) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const j = store.jobs.find((x) => x._id === id);
    if (j) {
      Object.assign(j, payload);
      logDemoActivity(store, 'JOB_UPDATED', admin.fullName, admin.role, `${admin.fullName} updated job "${j.title}"`);
      writeStore(store);
    }
    return j;
  },
  deleteJob(id) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const j = store.jobs.find((x) => x._id === id);
    store.jobs = store.jobs.filter((x) => x._id !== id);
    if (j) logDemoActivity(store, 'JOB_DELETED', admin.fullName, admin.role, `${admin.fullName} deleted job "${j.title}"`);
    writeStore(store);
    return { ok: true };
  },
  listApplications() {
    const store = readStore();
    return store.applications.map((a) => ({ ...a, job: store.jobs.find((j) => j._id === a.job) || null }));
  },
  updateApplicationStatus(id, { status }) {
    const store = readStore();
    const app = store.applications.find((a) => a._id === id);
    if (app) {
      app.status = status;
      writeStore(store);
    }
    return app;
  },
  listPartnerships(params = {}) {
    const list = readStore().partnerships;
    return params.type ? list.filter((p) => p.type === params.type) : list;
  },
  createPartnership(payload) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const p = { _id: genId('part'), status: 'PROSPECT', studentRecords: [], trainingBatches: [], placementReports: [], agreements: [], ...payload, createdAt: new Date().toISOString() };
    store.partnerships.unshift(p);
    logDemoActivity(store, 'PARTNERSHIP_CREATED', admin.fullName, admin.role, `${admin.fullName} added ${p.type} partnership: ${p.organizationName}`);
    writeStore(store);
    return p;
  },
  updatePartnership(id, payload) {
    const store = readStore();
    const p = store.partnerships.find((x) => x._id === id);
    if (p) {
      Object.assign(p, payload);
      writeStore(store);
    }
    return p;
  },
  addPartnershipRecord(id, body) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const p = store.partnerships.find((x) => x._id === id);
    if (!p) throw new Error('Partnership not found');
    applyOperationalRecord(p, body);
    logDemoActivity(store, `PARTNERSHIP_${body.recordType}_ADDED`, admin.fullName, admin.role, `${admin.fullName} added ${body.recordType} on ${p.organizationName}`);
    writeStore(store);
    return p;
  },
  listDeals(params = {}) {
    const store = readStore();
    let list = [...(store.deals || [])];
    if (params.stage && params.stage !== 'ALL') list = list.filter((d) => d.stage === params.stage);
    if (params.vertical && params.vertical !== 'ALL') list = list.filter((d) => d.vertical === params.vertical);
    return list.map((d) => ({
      ...d,
      assignedFounder: d.assignedFounder ? store.admins.find((a) => a._id === d.assignedFounder) || null : null,
    }));
  },
  createDeal(payload) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const deal = {
      _id: genId('deal'),
      referenceId: genRef('DEAL'),
      stage: payload.stage || 'ENQUIRY',
      proposedValue: Number(payload.proposedValue) || 0,
      assignedFounder: payload.assignedFounder || admin._id,
      ...payload,
      stageHistory: [{ _id: genId('dh'), stage: payload.stage || 'ENQUIRY', note: payload.note || `Created by ${admin.fullName}`, changedByName: admin.fullName, changedAt: new Date().toISOString() }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    if (!Array.isArray(store.deals)) store.deals = [];
    store.deals.unshift(deal);
    logDemoActivity(store, 'DEAL_CREATED', admin.fullName, admin.role, `${admin.fullName} created deal "${deal.title}"`);
    writeStore(store);
    return { ...deal, assignedFounder: store.admins.find((a) => a._id === deal.assignedFounder) || null };
  },
  promoteEnquiryToDeal(enquiryId) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const enq = store.enquiries.find((e) => e._id === enquiryId);
    if (!enq) throw new Error('Enquiry not found');
    const existing = (store.deals || []).find((d) => d.linkedEnquiry === enq._id);
    if (existing) return existing;
    const vertical = enq.category === 'TRAINING' ? 'TRAINING' : enq.category === 'CORPORATE' ? 'PLACEMENT' : enq.category === 'COLLEGE' ? 'INDUSTRY_CONNECT' : 'TRAINING';
    const clientType = enq.category === 'COLLEGE' ? 'COLLEGE' : enq.category === 'CORPORATE' ? 'CORPORATE' : 'STUDENT_COHORT';
    const deal = {
      _id: genId('deal'),
      referenceId: genRef('DEAL'),
      title: `${enq.organizationName || enq.contactName} — ${enq.category} Engagement`,
      vertical,
      clientType,
      organizationName: enq.organizationName || '',
      contactName: enq.contactName,
      email: enq.email,
      phone: enq.phone,
      stage: 'LEAD',
      proposedValue: 0,
      linkedEnquiry: enq._id,
      assignedFounder: enq.assignedTo || admin._id,
      nextTask: 'Initial discovery discussion',
      stageHistory: [
        { _id: genId('dh'), stage: 'ENQUIRY', note: `Originated from ${enq.referenceId}`, changedByName: admin.fullName, changedAt: new Date().toISOString() },
        { _id: genId('dh'), stage: 'LEAD', note: `Promoted by ${admin.fullName}`, changedByName: admin.fullName, changedAt: new Date().toISOString() },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    if (!Array.isArray(store.deals)) store.deals = [];
    store.deals.unshift(deal);
    logDemoActivity(store, 'DEAL_PROMOTED_FROM_ENQUIRY', admin.fullName, admin.role, `${admin.fullName} promoted ${enq.referenceId} to ${deal.referenceId}`);
    writeStore(store);
    return deal;
  },
  updateDeal(id, payload) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const deal = (store.deals || []).find((d) => d._id === id);
    if (!deal) throw new Error('Deal not found');
    const changed = payload.stage && payload.stage !== deal.stage;
    Object.assign(deal, payload, { updatedAt: new Date().toISOString() });
    if (changed || payload.note) {
      if (!Array.isArray(deal.stageHistory)) deal.stageHistory = [];
      deal.stageHistory.push({ _id: genId('dh'), stage: deal.stage, note: payload.note || `Moved to ${deal.stage}`, changedByName: admin.fullName, changedAt: new Date().toISOString() });
    }
    logDemoActivity(store, 'DEAL_STAGE_UPDATED', admin.fullName, admin.role, `${admin.fullName} updated deal ${deal.referenceId} (${deal.stage})`);
    writeStore(store);
    return { ...deal, assignedFounder: store.admins.find((a) => a._id === deal.assignedFounder) || null };
  },
  getFinanceSummary() {
    return computeDemoFinancialSummary(readStore().transactions || []);
  },
  listTransactions(params = {}) {
    let list = [...(readStore().transactions || [])];
    if (params.type && params.type !== 'ALL') list = list.filter((t) => t.type === params.type);
    if (params.category && params.category !== 'ALL') list = list.filter((t) => t.category === params.category);
    if (params.paymentStatus && params.paymentStatus !== 'ALL') list = list.filter((t) => t.paymentStatus === params.paymentStatus);
    return list;
  },
  createTransaction(payload) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const amount = Number(payload.amount) || 0;
    const isSettled = payload.paymentStatus === 'RECEIVED' || payload.paymentStatus === 'PAID';
    const tx = {
      _id: genId('fin'),
      transactionCode: genRef('FIN'),
      currency: 'INR',
      ...payload,
      amount,
      paidAmount: isSettled ? amount : Math.min(amount, Math.max(0, Number(payload.paidAmount) || 0)),
      transactionDate: payload.transactionDate || new Date().toISOString(),
      recordedBy: admin._id,
      recordedByName: admin.fullName,
      createdAt: new Date().toISOString(),
    };
    if (!Array.isArray(store.transactions)) store.transactions = [];
    store.transactions.unshift(tx);
    logDemoActivity(store, 'TRANSACTION_RECORDED', admin.fullName, admin.role, `${admin.fullName} recorded ${tx.type} (${tx.category}) INR ${tx.amount}`);
    writeStore(store);
    return tx;
  },
  updateTransaction(id, payload) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const tx = (store.transactions || []).find((t) => t._id === id);
    if (!tx) throw new Error('Transaction not found');
    Object.assign(tx, payload);
    if (tx.paymentStatus === 'RECEIVED' || tx.paymentStatus === 'PAID') tx.paidAmount = tx.amount;
    else if ((tx.paymentStatus === 'PENDING' || tx.paymentStatus === 'OVERDUE') && payload.paidAmount === undefined) tx.paidAmount = 0;
    logDemoActivity(store, 'TRANSACTION_UPDATED', admin.fullName, admin.role, `${admin.fullName} updated ${tx.transactionCode} to ${tx.paymentStatus}`);
    writeStore(store);
    return tx;
  },
  deleteTransaction(id) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const tx = (store.transactions || []).find((t) => t._id === id);
    store.transactions = (store.transactions || []).filter((t) => t._id !== id);
    if (tx) logDemoActivity(store, 'TRANSACTION_DELETED', admin.fullName, admin.role, `${admin.fullName} deleted ${tx.transactionCode}`);
    writeStore(store);
    return { ok: true };
  },
  listCandidates() {
    const store = readStore();
    return store.portalUsers.filter((u) => u.role === 'STUDENT').map((s) => ({
      ...s,
      registrations: store.registrations.filter((r) => r.portalUser === s._id).map((r) => ({ ...r, course: store.courses.find((c) => c._id === r.course) || null })),
      applications: store.applications.filter((a) => a.portalUser === s._id).map((a) => ({ ...a, job: store.jobs.find((j) => j._id === a.job) || null })),
    }));
  },
  issueCertificate(candidateId, { title, courseId }) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const student = store.portalUsers.find((u) => u._id === candidateId);
    if (!student) throw new Error('Candidate not found');
    if (!Array.isArray(student.certificates)) student.certificates = [];
    student.certificates.push({
      _id: genId('cert'),
      title,
      courseId: courseId || null,
      certificateCode: genRef('CERT'),
      issuedAt: new Date().toISOString(),
      issuedByName: admin.fullName,
    });
    logDemoActivity(store, 'CERTIFICATE_ISSUED', admin.fullName, admin.role, `${admin.fullName} issued certificate "${title}" to ${student.fullName}`);
    writeStore(store);
    return student;
  },
  exportReport(type) {
    const store = readStore();
    const date = new Date().toISOString().slice(0, 10);
    if (type === 'deals') {
      downloadCsvFile(
        `mmcg-deals-pipeline-${date}.csv`,
        ['Reference ID', 'Title', 'Vertical', 'Client Type', 'Organization', 'Contact', 'Stage', 'Proposed Value (INR - Not Revenue)', 'Next Task'],
        (store.deals || []).map((d) => [d.referenceId, d.title, d.vertical, d.clientType, d.organizationName, d.contactName, d.stage, d.proposedValue || 0, d.nextTask || ''])
      );
    } else if (type === 'finance') {
      downloadCsvFile(
        `mmcg-financial-ledger-${date}.csv`,
        ['Code', 'Invoice No', 'Type', 'Category', 'Client / Vendor', 'Amount (INR)', 'Paid Amount (INR)', 'Status', 'Method', 'Date', 'Recorded By', 'Notes'],
        (store.transactions || []).map((t) => [t.transactionCode, t.invoiceNumber || '', t.type, t.category, t.clientOrVendorName, t.amount, t.paidAmount, t.paymentStatus, t.paymentMethod || '', String(t.transactionDate).slice(0, 10), t.recordedByName || '', t.notes || ''])
      );
    } else if (type === 'candidates') {
      downloadCsvFile(
        `mmcg-candidates-${date}.csv`,
        ['Full Name', 'Email', 'Phone', 'College', 'Degree', 'Branch', 'Grad Year', 'CGPA/%', 'Skills', 'Certificates', 'Status'],
        store.portalUsers.filter((u) => u.role === 'STUDENT').map((s) => [s.fullName, s.email, s.phone, s.organizationName, s.academicInfo?.degree || '', s.academicInfo?.branch || '', s.academicInfo?.graduationYear || '', s.academicInfo?.cgpaOrPercentage || '', (s.skills || []).join('; '), (s.certificates || []).length, s.accountStatus])
      );
    }
  },
  listUsers() {
    const store = readStore();
    return { admins: store.admins, portalUsers: store.portalUsers };
  },
  createAdminUser(payload) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const nextAdmin = {
      _id: genId('adm'),
      fullName: payload.fullName,
      email: payload.email.trim().toLowerCase(),
      role: 'SUPER_ADMIN',
      title: payload.title || 'Co-Founder & Super Admin',
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    store.admins.push(nextAdmin);
    logDemoActivity(store, 'ADMIN_CREATED', admin.fullName, admin.role, `${admin.fullName} added Super Admin ${nextAdmin.fullName}`);
    writeStore(store);
    return nextAdmin;
  },
  updatePortalUserStatus(id, accountStatus) {
    const store = readStore();
    const u = store.portalUsers.find((x) => x._id === id);
    if (u) {
      u.accountStatus = accountStatus;
      writeStore(store);
    }
    return u;
  },
  listActivityLogs() {
    const logs = readStore().activities;
    return { logs, pagination: { page: 1, limit: 50, total: logs.length, pages: 1 } };
  },
};

/* ========================
   STAKEHOLDER PORTAL DEMO
   ======================== */
export const demoPortal = {
  register(payload) {
    const store = readStore();
    const email = payload.email.trim().toLowerCase();
    const existing = store.portalUsers.find((u) => u.email === email);
    if (existing) {
      const err = new Error('An account with this email already exists. Please sign in instead.');
      err.response = { status: 409, data: { message: err.message } };
      throw err;
    }
    const user = {
      _id: genId('pu'),
      fullName: payload.fullName,
      email,
      role: payload.role,
      phone: payload.phone || '',
      organizationName: payload.organizationName || '',
      location: payload.location || '',
      qualification: payload.qualification || '',
      industry: payload.industry || '',
      skills: [],
      resumeUrl: '',
      accountStatus: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };
    store.portalUsers.unshift(user);
    logDemoActivity(store, 'PORTAL_USER_REGISTERED', user.fullName, user.role, `Demo ${user.role} account created`);
    writeStore(store);
    return { token: `${DEMO_TOKEN_PORTAL_PREFIX}${user._id}`, user, isDemo: true };
  },
  login(email, password) {
    const store = readStore();
    const user = store.portalUsers.find((u) => u.email === email.trim().toLowerCase());
    if (!user || !password) {
      const err = new Error('Use a demo portal account (student@demo.mmcg, college@demo.mmcg, industry@demo.mmcg) or create one.');
      err.response = { status: 401, data: { message: err.message } };
      throw err;
    }
    return { token: `${DEMO_TOKEN_PORTAL_PREFIX}${user._id}`, user, isDemo: true };
  },
  getMe() {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    if (!user) throw new Error('No active demo portal session');
    return user;
  },
  updateProfile(updates) {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    if (!user) throw new Error('No active demo portal session');
    Object.assign(user, updates);
    writeStore(store);
    return user;
  },
  studentOverview() {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    const regs = store.registrations.filter((r) => r.portalUser === user?._id);
    const apps = store.applications.filter((a) => a.portalUser === user?._id);
    const enqs = store.enquiries.filter((e) => e.submittedByPortalUser === user?._id);
    return { stats: { enrollmentsCount: regs.length, applicationsCount: apps.length, enquiriesCount: enqs.length }, recentRegistrations: regs, recentApplications: apps };
  },
  studentRegistrations() {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    return store.registrations
      .filter((r) => r.portalUser === user?._id)
      .map((r) => ({ ...r, course: store.courses.find((c) => c._id === r.course) || null }));
  },
  enrollCourse({ courseId }) {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    const course = store.courses.find((c) => c._id === courseId);
    const reg = {
      _id: genId('reg'),
      referenceId: genRef('TRN'),
      course: courseId,
      portalUser: user?._id,
      fullName: user?.fullName,
      email: user?.email,
      collegeName: user?.organizationName || '',
      status: 'REGISTERED',
      completedModules: [],
      createdAt: new Date().toISOString(),
    };
    store.registrations.unshift(reg);
    logDemoActivity(store, 'COURSE_ENROLLED', user?.fullName || 'Student', 'STUDENT', `Enrolled in "${course?.title}"`);
    writeStore(store);
    return { ...reg, course };
  },
  toggleCourseModule(registrationId, moduleIndex) {
    const store = readStore();
    const reg = store.registrations.find((r) => r._id === registrationId);
    if (!reg) return [];
    const current = Array.isArray(reg.completedModules) ? [...reg.completedModules] : [];
    const idx = current.indexOf(moduleIndex);
    if (idx >= 0) current.splice(idx, 1);
    else current.push(moduleIndex);
    current.sort((a, b) => a - b);
    reg.completedModules = current;
    writeStore(store);
    return current;
  },
  studentApplications() {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    return store.applications
      .filter((a) => a.portalUser === user?._id)
      .map((a) => ({ ...a, job: store.jobs.find((j) => j._id === a.job) || null }));
  },
  applyToJob({ jobId }) {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    const job = store.jobs.find((j) => j._id === jobId);
    const app = {
      _id: genId('app'),
      referenceId: genRef('APP'),
      job: jobId,
      portalUser: user?._id,
      type: job?.type === 'INTERNSHIP' ? 'INTERNSHIP' : 'PLACEMENT',
      fullName: user?.fullName,
      email: user?.email,
      mobile: user?.phone || '',
      qualification: user?.qualification || '',
      status: 'APPLIED',
      createdAt: new Date().toISOString(),
    };
    store.applications.unshift(app);
    logDemoActivity(store, 'PORTAL_JOB_APPLIED', user?.fullName || 'Student', 'STUDENT', `Applied to "${job?.title}"`);
    writeStore(store);
    return { ...app, job };
  },
  userEnquiries() {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    return store.enquiries.filter((e) => e.submittedByPortalUser === user?._id);
  },
  collegeOverview() {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    return {
      stats: {
        partnershipsCount: store.partnerships.filter((p) => p.portalUser === user?._id).length,
        enquiriesCount: store.enquiries.filter((e) => e.submittedByPortalUser === user?._id).length,
        openDrivesCount: store.jobs.filter((j) => j.status === 'OPEN').length,
        availableCoursesCount: store.courses.length,
      },
    };
  },
  collegePartnerships() {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    return store.partnerships.filter((p) => p.portalUser === user?._id && p.type === 'COLLEGE');
  },
  requestCollegePartnership(payload) {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    const part = { _id: genId('part'), type: 'COLLEGE', status: 'PROSPECT', officialEmail: user?.email, portalUser: user?._id, studentRecords: [], trainingBatches: [], placementReports: [], agreements: [], ...payload, createdAt: new Date().toISOString() };
    store.partnerships.unshift(part);
    logDemoActivity(store, 'COLLEGE_PARTNERSHIP_REQUESTED', user?.fullName || 'College', 'COLLEGE', `Requested partnership: ${part.organizationName}`);
    writeStore(store);
    return part;
  },
  addCollegePartnershipRecord(id, body) {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    const part = store.partnerships.find((p) => p._id === id && p.portalUser === user?._id);
    if (!part) throw new Error('Partnership not found');
    applyOperationalRecord(part, body);
    writeStore(store);
    return part;
  },
  collegePrograms() {
    const store = readStore();
    return { courses: store.courses, openDrives: store.jobs.filter((j) => j.status === 'OPEN') };
  },
  industryOverview() {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    const jobs = store.jobs.filter((j) => j.postedByPortalUser === user?._id);
    const ids = new Set(jobs.map((j) => j._id));
    const apps = store.applications.filter((a) => ids.has(a.job));
    return {
      stats: {
        totalJobsCount: jobs.length,
        activeJobsCount: jobs.filter((j) => j.status === 'OPEN').length,
        totalApplicants: apps.length,
        shortlistedCount: apps.filter((a) => ['SHORTLISTED', 'INTERVIEW', 'SELECTED'].includes(a.status)).length,
        enquiriesCount: store.enquiries.filter((e) => e.submittedByPortalUser === user?._id).length,
      },
    };
  },
  industryJobs() {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    return store.jobs.filter((j) => j.postedByPortalUser === user?._id);
  },
  postIndustryJob(payload) {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    const job = { _id: genId('job'), status: 'OPEN', postedByPortalUser: user?._id, ...payload, createdAt: new Date().toISOString() };
    store.jobs.unshift(job);
    logDemoActivity(store, 'INDUSTRY_JOB_POSTED', user?.fullName || 'HR', 'INDUSTRY', `Posted "${job.title}"`);
    writeStore(store);
    return job;
  },
  updateIndustryJob(id, payload) {
    const store = readStore();
    const job = store.jobs.find((j) => j._id === id);
    if (job) {
      Object.assign(job, payload);
      writeStore(store);
    }
    return job;
  },
  industryApplications() {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    const ids = new Set(store.jobs.filter((j) => j.postedByPortalUser === user?._id).map((j) => j._id));
    return store.applications
      .filter((a) => ids.has(a.job))
      .map((a) => ({ ...a, job: store.jobs.find((j) => j._id === a.job) || null }));
  },
  updateIndustryApplicationStatus(id, { status }) {
    const store = readStore();
    const app = store.applications.find((a) => a._id === id);
    if (app) {
      app.status = status;
      writeStore(store);
    }
    return app;
  },
  industryPartnerships() {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    return store.partnerships.filter((p) => p.portalUser === user?._id && p.type === 'CORPORATE');
  },
};

/* ========================
   RAZORPAY PAYMENTS DEMO (TEST MODE ONLY)
   ======================== */
export const demoPayments = {
  getConfig() {
    return { gateway: 'RAZORPAY', mode: 'TEST', configured: false, keyId: null };
  },
  createOrder({ purpose, courseId, invoiceId, amount, idempotencyKey }) {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    if (!user) throw new Error('Please sign in to proceed with payment.');
    if (!Array.isArray(store.paymentOrders)) store.paymentOrders = [];
    if (!Array.isArray(store.invoices)) store.invoices = [];

    if (idempotencyKey) {
      const existing = store.paymentOrders.find((o) => o.idempotencyKey === idempotencyKey && o.payerUser === user._id);
      if (existing) return { order: existing, razorpay: demoPayments.getConfig(), idempotent: true };
    }

    let finalAmount = 0;
    let itemTitle = '';
    let paymentCategory = '';
    let isPartialPayment = false;

    if (purpose === 'COURSE') {
      const course = store.courses.find((c) => c._id === courseId);
      if (!course) throw new Error('Training program not found.');
      const already = store.registrations.find(
        (r) => r.course === courseId && r.portalUser === user._id && r.paymentStatus === 'PAID'
      );
      if (already) {
        const err = new Error('You have already paid and enrolled in this program.');
        err.response = { status: 409, data: { message: err.message } };
        throw err;
      }
      finalAmount = Number(course.feeAmount) || 0;
      itemTitle = course.title;
      paymentCategory = course.programType || 'TRAINING_PROGRAM';
    } else {
      const inv = store.invoices.find((i) => i._id === invoiceId);
      if (!inv) throw new Error('Invoice not found.');
      const remaining = Math.max(0, Number(inv.totalAmount) - Number(inv.paidAmount || 0));
      if (remaining <= 0) throw new Error('Invoice is already paid.');
      finalAmount = amount ? Math.min(remaining, Math.max(1, Number(amount))) : remaining;
      isPartialPayment = finalAmount < remaining;
      itemTitle = `${inv.invoiceNumber} — ${inv.title}`;
      paymentCategory = inv.category;
    }

    const order = {
      _id: genId('ord'),
      receiptNumber: genRef('RCP'),
      idempotencyKey: idempotencyKey || null,
      gateway: 'RAZORPAY',
      gatewayMode: 'TEST',
      razorpayOrderId: `order_test_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      razorpayPaymentId: null,
      razorpaySignatureVerified: false,
      webhookVerified: false,
      payerType: user.role === 'INDUSTRY' ? 'CORPORATE' : user.role,
      payerUser: user._id,
      payerName: user.fullName,
      payerEmail: user.email,
      payerPhone: user.phone || '',
      organizationName: user.organizationName || '',
      paymentCategory,
      itemTitle,
      course: purpose === 'COURSE' ? courseId : null,
      invoice: purpose === 'INVOICE' ? invoiceId : null,
      amount: finalAmount,
      amountPaise: Math.round(finalAmount * 100),
      currency: 'INR',
      isPartialPayment,
      status: 'CREATED',
      refundedAmount: 0,
      refunds: [],
      auditLog: [{ event: 'ORDER_CREATED', actor: user.fullName, details: `Created Test Order INR ${finalAmount}`, at: new Date().toISOString() }],
      createdAt: new Date().toISOString(),
    };
    store.paymentOrders.unshift(order);
    writeStore(store);
    return { order, razorpay: demoPayments.getConfig() };
  },
  verifyOrder({ razorpayOrderId, razorpayPaymentId }) {
    const store = readStore();
    const order = (store.paymentOrders || []).find((o) => o.razorpayOrderId === razorpayOrderId);
    if (!order) throw new Error('Payment order not found.');
    if (order.status === 'CAPTURED' && order.razorpayPaymentId === razorpayPaymentId) {
      return { verified: true, alreadyProcessed: true, order };
    }
    order.razorpayPaymentId = razorpayPaymentId;
    order.razorpaySignatureVerified = true;
    order.status = 'CAPTURED';
    order.paidAt = new Date().toISOString();
    order.auditLog.push({ event: 'PAYMENT_SIGNATURE_VERIFIED', actor: order.payerName, details: `Verified ${razorpayPaymentId} (TEST)`, at: new Date().toISOString() });

    // Update linked invoice
    if (order.invoice) {
      const inv = (store.invoices || []).find((i) => i._id === order.invoice);
      if (inv) {
        inv.paidAmount = Math.min(inv.totalAmount, (inv.paidAmount || 0) + order.amount);
        inv.status = inv.paidAmount >= inv.totalAmount ? 'PAID' : 'PARTIALLY_PAID';
      }
    }

    // Auto-enroll student upon verified payment
    if (order.course && order.payerType === 'STUDENT') {
      let reg = store.registrations.find((r) => r.course === order.course && r.portalUser === order.payerUser);
      if (!reg) {
        reg = {
          _id: genId('reg'),
          referenceId: genRef('TRN'),
          course: order.course,
          portalUser: order.payerUser,
          fullName: order.payerName,
          email: order.payerEmail,
          collegeName: order.organizationName || '',
          status: 'ENROLLED',
          paymentStatus: 'PAID',
          paymentOrder: order._id,
          completedModules: [],
          createdAt: new Date().toISOString(),
        };
        store.registrations.unshift(reg);
      } else {
        reg.status = 'ENROLLED';
        reg.paymentStatus = 'PAID';
        reg.paymentOrder = order._id;
      }
      order.registration = reg._id;
    }

    // Create single verified FinancialTransaction revenue entry
    if (!order.financialTransaction) {
      const tx = {
        _id: genId('fin'),
        transactionCode: genRef('FIN'),
        invoiceNumber: order.receiptNumber,
        type: 'REVENUE',
        category: order.payerType === 'STUDENT' ? 'TRAINING_REVENUE' : order.payerType === 'COLLEGE' ? 'COLLEGE_CONTRACT' : 'CORPORATE_CONTRACT',
        amount: order.amount,
        paidAmount: order.amount,
        currency: 'INR',
        paymentStatus: 'RECEIVED',
        transactionDate: order.paidAt,
        clientOrVendorName: order.organizationName || order.payerName,
        paymentMethod: 'Razorpay (TEST)',
        notes: `Verified payment ${razorpayPaymentId}`,
        recordedByName: 'Razorpay Checkout (TEST)',
        createdAt: new Date().toISOString(),
      };
      if (!Array.isArray(store.transactions)) store.transactions = [];
      store.transactions.unshift(tx);
      order.financialTransaction = tx._id;
    }

    logDemoActivity(store, 'PAYMENT_VERIFIED', order.payerName, order.payerType, `Verified Razorpay payment ${order.receiptNumber} (INR ${order.amount})`);
    writeStore(store);
    return { verified: true, alreadyProcessed: false, order };
  },
  failOrder(orderId, reason) {
    const store = readStore();
    const order = (store.paymentOrders || []).find((o) => o._id === orderId);
    if (order && !['CAPTURED', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(order.status)) {
      order.status = 'FAILED';
      order.failureReason = reason || 'Payment failed.';
      order.auditLog.push({ event: 'PAYMENT_FAILED', actor: order.payerName, details: order.failureReason, at: new Date().toISOString() });
      writeStore(store);
    }
    return { order };
  },
  cancelOrder(orderId) {
    const store = readStore();
    const order = (store.paymentOrders || []).find((o) => o._id === orderId);
    if (order && !['CAPTURED', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(order.status)) {
      order.status = 'CANCELLED';
      order.auditLog.push({ event: 'PAYMENT_CANCELLED', actor: order.payerName, details: 'Cancelled by payer', at: new Date().toISOString() });
      writeStore(store);
    }
    return { order };
  },
  getMyHistory() {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    if (!user) return { orders: [], invoices: [] };
    return {
      orders: (store.paymentOrders || []).filter((o) => o.payerUser === user._id),
      invoices: (store.invoices || []).filter((i) => i.payerUser === user._id || i.payerEmail === user.email),
    };
  },
  requestRefund(orderId, { amount, reason }) {
    const store = readStore();
    const user = getDemoPortalUserFromToken(store);
    const order = (store.paymentOrders || []).find((o) => o._id === orderId);
    if (!order) throw new Error('Order not found.');
    const maxRef = Math.max(0, order.amount - (order.refundedAmount || 0));
    const reqAmt = amount ? Math.min(maxRef, Number(amount)) : maxRef;
    order.refunds.push({
      _id: genId('rfd'),
      refundCode: genRef('RFD'),
      amount: reqAmt,
      reason,
      status: 'REQUESTED',
      requestedByName: user?.fullName || order.payerName,
      requestedAt: new Date().toISOString(),
    });
    order.status = 'REFUND_REQUESTED';
    order.auditLog.push({ event: 'REFUND_REQUESTED', actor: user?.fullName || 'Payer', details: reason, at: new Date().toISOString() });
    writeStore(store);
    return { order };
  },
  adminOverview() {
    const store = readStore();
    const orders = store.paymentOrders || [];
    const invoices = store.invoices || [];
    const captured = new Set(['CAPTURED', 'REFUND_REQUESTED', 'PARTIALLY_REFUNDED', 'REFUNDED']);
    let collectedRevenue = 0;
    let totalRefunded = 0;
    let successfulCount = 0;
    let failedCount = 0;
    let cancelledCount = 0;
    let pendingOrdersCount = 0;
    let refundRequestsCount = 0;
    orders.forEach((o) => {
      if (captured.has(o.status)) {
        collectedRevenue += Number(o.amount) || 0;
        totalRefunded += Number(o.refundedAmount) || 0;
        successfulCount += 1;
      }
      if (o.status === 'FAILED') failedCount += 1;
      if (o.status === 'CANCELLED') cancelledCount += 1;
      if (o.status === 'CREATED') pendingOrdersCount += 1;
      if (o.status === 'REFUND_REQUESTED') refundRequestsCount += 1;
    });
    const pendingInvoices = invoices.filter((i) => ['PENDING', 'PARTIALLY_PAID'].includes(i.status));
    return {
      gateway: demoPayments.getConfig(),
      stats: {
        collectedRevenue,
        netCollectedRevenue: Math.max(0, collectedRevenue - totalRefunded),
        totalRefunded,
        successfulCount,
        pendingOrdersCount,
        pendingInvoicesCount: pendingInvoices.length,
        pendingInvoicesAmount: pendingInvoices.reduce((s, i) => s + Math.max(0, i.totalAmount - (i.paidAmount || 0)), 0),
        failedCount,
        cancelledCount,
        refundRequestsCount,
      },
    };
  },
  adminListOrders(params = {}) {
    let list = [...(readStore().paymentOrders || [])];
    if (params.status && params.status !== 'ALL') list = list.filter((o) => o.status === params.status);
    if (params.payerType && params.payerType !== 'ALL') list = list.filter((o) => o.payerType === params.payerType);
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (o) =>
          (o.receiptNumber || '').toLowerCase().includes(q) ||
          (o.razorpayPaymentId || '').toLowerCase().includes(q) ||
          (o.payerName || '').toLowerCase().includes(q) ||
          (o.itemTitle || '').toLowerCase().includes(q)
      );
    }
    return list;
  },
  adminListInvoices() {
    return readStore().invoices || [];
  },
  adminCreateInvoice(payload) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const matched = store.portalUsers.find((u) => u.email === payload.payerEmail.trim().toLowerCase());
    const invoice = {
      _id: genId('inv'),
      invoiceNumber: genRef('INV'),
      ...payload,
      payerUser: matched?._id || null,
      paidAmount: 0,
      currency: 'INR',
      status: 'PENDING',
      createdByName: admin.fullName,
      createdAt: new Date().toISOString(),
    };
    if (!Array.isArray(store.invoices)) store.invoices = [];
    store.invoices.unshift(invoice);
    logDemoActivity(store, 'INVOICE_CREATED', admin.fullName, admin.role, `${admin.fullName} issued ${invoice.invoiceNumber} (INR ${invoice.totalAmount})`);
    writeStore(store);
    return invoice;
  },
  adminInitiateRefund(orderId, { amount, reason }) {
    const store = readStore();
    const admin = getDemoAdminFromToken(store) || store.admins[0];
    const order = (store.paymentOrders || []).find((o) => o._id === orderId);
    if (!order) throw new Error('Payment order not found.');
    const maxRef = Math.max(0, order.amount - (order.refundedAmount || 0));
    const amt = amount ? Math.min(maxRef, Number(amount)) : maxRef;
    const refundId = `rfnd_test_${Date.now().toString(36)}`;
    const pendingReq = (order.refunds || []).find((r) => r.status === 'REQUESTED');
    if (pendingReq) {
      pendingReq.amount = amt;
      pendingReq.razorpayRefundId = refundId;
      pendingReq.status = 'PROCESSED';
      pendingReq.processedByName = admin.fullName;
      pendingReq.processedAt = new Date().toISOString();
    } else {
      order.refunds.push({
        _id: genId('rfd'),
        refundCode: genRef('RFD'),
        razorpayRefundId: refundId,
        amount: amt,
        reason,
        status: 'PROCESSED',
        requestedByName: admin.fullName,
        processedByName: admin.fullName,
        processedAt: new Date().toISOString(),
      });
    }
    order.refundedAmount = (order.refundedAmount || 0) + amt;
    order.status = order.refundedAmount >= order.amount ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
    logDemoActivity(store, 'PAYMENT_REFUNDED', admin.fullName, admin.role, `${admin.fullName} refunded INR ${amt} on ${order.receiptNumber}`);
    writeStore(store);
    return order;
  },
  exportCsv() {
    const orders = readStore().paymentOrders || [];
    downloadCsvFile(
      `mmcg-payments-report-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Receipt Number', 'Mode', 'Status', 'Payer Type', 'Payer Name', 'Email', 'Item', 'Amount (INR)', 'Refunded (INR)', 'Razorpay Order ID', 'Razorpay Payment ID', 'Date'],
      orders.map((o) => [o.receiptNumber, o.gatewayMode, o.status, o.payerType, o.payerName, o.payerEmail, o.itemTitle, o.amount, o.refundedAmount || 0, o.razorpayOrderId, o.razorpayPaymentId || '', o.createdAt])
    );
  },
};

/**
 * Interactive localStorage-backed Demo Store.
 *
 * Activates ONLY when the live Express + MongoDB API is unreachable
 * (e.g., on static Vercel demo deployments prior to hosting server/).
 * Never overrides real backend 400/401/403/409 validation or auth errors.
 */

const STORE_KEY = 'mmcg_interactive_demo_store_v1';
const DEMO_TOKEN_ADMIN_PREFIX = 'demo-admin:';
const DEMO_TOKEN_PORTAL_PREFIX = 'demo-portal:';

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

  const admins = [
    {
      _id: 'adm-super',
      fullName: 'Founder & Super Admin',
      email: 'founder@mmcg.local',
      role: 'SUPER_ADMIN',
      title: 'Founder & Super Admin',
      isActive: true,
      createdAt: new Date(now - 30 * day).toISOString(),
    },
    {
      _id: 'adm-training',
      fullName: 'Training Manager',
      email: 'training@mmcg.local',
      role: 'TRAINING_MANAGER',
      title: 'Training Manager',
      isActive: true,
      createdAt: new Date(now - 30 * day).toISOString(),
    },
    {
      _id: 'adm-placement',
      fullName: 'Placement Manager',
      email: 'placement@mmcg.local',
      role: 'PLACEMENT_MANAGER',
      title: 'Placement Manager',
      isActive: true,
      createdAt: new Date(now - 30 * day).toISOString(),
    },
    {
      _id: 'adm-ops',
      fullName: 'Operations Manager',
      email: 'operations@mmcg.local',
      role: 'OPERATIONS_MANAGER',
      title: 'Operations Manager',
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
      assignedTo: 'adm-training',
      submittedByPortalUser: 'pu-college-demo',
      notes: [
        {
          _id: 'nt-1',
          content: 'Demo note: coordinate semester schedule outline.',
          addedBy: 'adm-super',
          addedByName: 'Founder & Super Admin',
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
          note: 'Assigned to Training Manager',
          changedByName: 'Founder & Super Admin',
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
      status: 'CONVERTED',
      contactName: 'Demo HR Lead',
      email: 'industry@demo.mmcg',
      phone: '+919800000003',
      organizationName: 'Sample Corp Technologies (Demo)',
      industry: 'Information Technology',
      serviceRequired: 'Campus Hiring Pipeline',
      message: 'Sample preview corporate hiring enquiry marked converted for dashboard chart preview.',
      source: 'DEMO_PREVIEW',
      assignedTo: 'adm-placement',
      submittedByPortalUser: 'pu-industry-demo',
      notes: [],
      statusHistory: [
        {
          _id: 'sh-4',
          status: 'CONVERTED',
          note: 'Demo mandate onboarded',
          changedByName: 'Placement Manager',
          changedByRole: 'PLACEMENT_MANAGER',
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
      createdAt: new Date(now - 12 * day).toISOString(),
    },
  ];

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
      organizationName: payload.collegeName || payload.institutionName || payload.companyName || '',
      collegeName: payload.collegeName || '',
      qualification: payload.qualification || '',
      interestedService: payload.interestedService || '',
      interestedCourse: payload.interestedCourse || '',
      institutionLocation: payload.institutionLocation || '',
      partnershipInterest: payload.partnershipInterest || '',
      industry: payload.industry || '',
      serviceRequired: payload.serviceRequired || '',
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
    const categoryMap = { STUDENT: 0, COLLEGE: 0, CORPORATE: 0, GENERAL: 0 };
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
      },
      categoryBreakdown: categoryMap,
      portalUsers,
      founderWorkload: store.admins.map((a) => ({
        id: a._id,
        fullName: a.fullName,
        role: a.role,
        title: a.title,
        assignedCount: workloadMap[a._id] || 0,
      })),
      trend: [
        { label: 'W49', total: 1, converted: 0 },
        { label: 'W50', total: 2, converted: 1 },
        { label: 'Current', total, converted: statusMap.CONVERTED || 0 },
      ],
      recentEnquiries: store.enquiries.slice(0, 6).map((e) => hydrateEnquiry(store, e)),
      recentActivities: store.activities.slice(0, 8),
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
    const course = { _id: genId('crs'), slug: genId('slug'), isActive: true, ...payload, createdAt: new Date().toISOString() };
    store.courses.unshift(course);
    writeStore(store);
    return course;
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
    const job = { _id: genId('job'), status: 'OPEN', companyName: payload.companyName || 'MMCG India Solution Private Limited', ...payload, createdAt: new Date().toISOString() };
    store.jobs.unshift(job);
    writeStore(store);
    return job;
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
  listPartnerships() {
    return readStore().partnerships;
  },
  createPartnership(payload) {
    const store = readStore();
    const p = { _id: genId('part'), status: 'PROSPECT', ...payload, createdAt: new Date().toISOString() };
    store.partnerships.unshift(p);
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
  listUsers() {
    const store = readStore();
    return { admins: store.admins, portalUsers: store.portalUsers };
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
    const part = { _id: genId('part'), type: 'COLLEGE', status: 'PROSPECT', officialEmail: user?.email, portalUser: user?._id, ...payload, createdAt: new Date().toISOString() };
    store.partnerships.unshift(part);
    logDemoActivity(store, 'COLLEGE_PARTNERSHIP_REQUESTED', user?.fullName || 'College', 'COLLEGE', `Requested partnership: ${part.organizationName}`);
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

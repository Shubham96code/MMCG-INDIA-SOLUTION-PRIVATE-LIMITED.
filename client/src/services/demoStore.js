/**
 * Interactive localStorage-backed Demo Store (v4 — Exclusive Placement & Recruitment Platform).
 *
 * Activates ONLY when the live Express + MongoDB API is unreachable
 * (e.g., static Vercel frontend previews before connecting server/).
 * Zero fake completed placements, zero fake collected revenue, zero training modules.
 */

const STORE_KEY = 'mmcg_recruitment_platform_store_v4';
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

export const ACTIVE_REVENUE_CATEGORIES = [
  'FIXED_FEE_RECRUITMENT',
  'PERCENTAGE_FEE_RECRUITMENT',
  'RETAINER_RECRUITMENT',
  'PLACEMENT_SUCCESS_FEE',
];

export function isBackendUnavailableError(err) {
  if (!err) return true;
  const status = err?.response?.status;
  if (!status) return true;
  if ([404, 405, 502, 503, 504].includes(status)) return true;
  const ct = String(err?.response?.headers?.['content-type'] || '');
  if (ct.includes('text/html')) return true;
  return false;
}

export function isInvalidHtmlResponse(res) {
  const ct = String(res?.headers?.['content-type'] || '');
  return ct.includes('text/html') || (typeof res?.data === 'string' && res.data.trim().startsWith('<'));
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

function downloadCsv(filename, headers, rows) {
  const csv = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function createSeedStore() {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  // All four founders hold IDENTICAL SUPER_ADMIN permissions — zero hierarchy.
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
      email: 'founder2@mmcg.local',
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
      _id: 'pu-candidate-demo',
      fullName: 'Demo Candidate',
      email: 'candidate@demo.mmcg',
      role: 'CANDIDATE',
      phone: '+919800000001',
      location: 'Pune, Maharashtra',
      headline: 'Full-Stack Developer & Product Engineer',
      qualification: 'B.Tech Computer Science',
      totalExperience: '2 years',
      currentCtc: '6 LPA',
      expectedCtc: '10 LPA',
      noticePeriod: '30 days',
      skills: ['JavaScript', 'React', 'Node.js', 'SQL', 'TypeScript'],
      resumeUrl: '',
      resumeFile: null,
      academicInfo: {
        institution: 'Sample Engineering Institute (Demo)',
        degree: 'B.Tech',
        branch: 'Computer Science',
        graduationYear: '2024',
        cgpaOrPercentage: '8.2 CGPA',
      },
      workExperience: [
        {
          _id: 'exp-demo-1',
          company: 'Sample Software Labs (Demo)',
          role: 'Software Engineer',
          location: 'Pune',
          startDate: '2024-06',
          endDate: '',
          current: true,
          description: 'Built internal web dashboards and REST APIs using React and Node.js.',
        },
      ],
      notifications: [
        {
          _id: 'notif-demo-1',
          title: 'Welcome to MMCG Candidate Portal',
          message: 'Complete your profile, upload your resume (PDF/DOCX), and apply to published jobs for free.',
          type: 'SYSTEM',
          read: false,
          createdAt: new Date(now - 2 * day).toISOString(),
        },
      ],
      accountStatus: 'ACTIVE',
      createdAt: new Date(now - 10 * day).toISOString(),
    },
    {
      _id: 'pu-employer-demo',
      fullName: 'Demo HR Manager',
      email: 'employer@demo.mmcg',
      role: 'EMPLOYER',
      phone: '+919800000003',
      organizationName: 'Sample Tech Enterprise (Demo)',
      location: 'Bengaluru, Karnataka',
      industry: 'Technology & SaaS',
      companyMetadata: {
        companySize: '200–500 employees',
        website: '',
        hiringFocus: 'Engineering, Product & Operations',
      },
      accountStatus: 'ACTIVE',
      createdAt: new Date(now - 12 * day).toISOString(),
    },
  ];

  const partnerships = [
    {
      _id: 'comp-demo-1',
      type: 'CORPORATE',
      organizationName: 'Sample Tech Enterprise (Demo)',
      contactPerson: 'Demo HR Manager',
      officialEmail: 'employer@demo.mmcg',
      phone: '+919800000003',
      location: 'Bengaluru, Karnataka',
      industry: 'Technology & SaaS',
      companySize: '200–500 employees',
      partnershipScope: 'Full-time engineering & product recruitment (Demo record).',
      status: 'ACTIVE',
      portalUser: 'pu-employer-demo',
      contacts: [
        {
          _id: 'cnt-demo-1',
          name: 'Demo HR Manager',
          designation: 'Talent Acquisition Lead',
          email: 'employer@demo.mmcg',
          phone: '+919800000003',
          isPrimary: true,
        },
      ],
      hiringRequirements: [],
      agreements: [],
      createdAt: new Date(now - 12 * day).toISOString(),
    },
  ];

  const agreements = [
    {
      _id: 'agr-demo-1',
      agreementCode: 'MMCG-AGR-DEMO-001',
      company: 'comp-demo-1',
      companyName: 'Sample Tech Enterprise (Demo)',
      title: 'Standard Contingent Recruitment Agreement (Demo)',
      feeType: 'PERCENTAGE',
      fixedFeeAmount: null,
      percentageRate: 8.33,
      currency: 'INR',
      replacementGuaranteeDays: 90,
      paymentTermsDays: 30,
      effectiveDate: new Date(now - 10 * day).toISOString().slice(0, 10),
      expiryDate: new Date(now + 355 * day).toISOString().slice(0, 10),
      termsSummary: 'Demo percentage-based agreement (8.33% of annual offered CTC, 90-day replacement guarantee). Replace with actual signed client terms.',
      status: 'ACTIVE',
      createdByName: 'Founder 1',
      createdAt: new Date(now - 10 * day).toISOString(),
    },
  ];

  const jobs = [
    {
      _id: 'job-demo-1',
      title: 'Senior React Frontend Engineer',
      company: 'comp-demo-1',
      companyName: 'Sample Tech Enterprise (Demo)',
      department: 'Engineering',
      location: 'Bengaluru / Hybrid',
      mode: 'Hybrid',
      employmentType: 'FULL_TIME',
      type: 'FULL_TIME',
      experienceRequired: '3–5 years',
      qualification: 'B.Tech / B.E / MCA or equivalent practical experience',
      skills: ['React', 'TypeScript', 'Tailwind CSS', 'REST APIs', 'Testing'],
      salaryRange: '₹12 – 18 LPA',
      stipendOrCtc: '₹12 – 18 LPA',
      vacancies: 2,
      description: 'Lead frontend architecture for B2B SaaS dashboards, collaborate closely with product designers, and mentor junior engineers. Direct employer role coordinated by MMCG Recruitment.',
      applicationDeadline: new Date(now + 30 * day).toISOString().slice(0, 10),
      status: 'PUBLISHED',
      postedByPortalUser: 'pu-employer-demo',
      createdAt: new Date(now - 3 * day).toISOString(),
    },
    {
      _id: 'job-demo-2',
      title: 'Backend Node.js Developer',
      company: 'comp-demo-1',
      companyName: 'Sample Tech Enterprise (Demo)',
      department: 'Platform Engineering',
      location: 'Pune',
      mode: 'On-site',
      employmentType: 'FULL_TIME',
      type: 'FULL_TIME',
      experienceRequired: '2–4 years',
      qualification: 'B.Tech / B.Sc CS / MCA',
      skills: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'JWT'],
      salaryRange: '₹8 – 13 LPA',
      stipendOrCtc: '₹8 – 13 LPA',
      vacancies: 3,
      description: 'Design and maintain scalable APIs, integrate payment webhooks, and optimize database indexing for high-throughput enterprise workflows.',
      applicationDeadline: new Date(now + 45 * day).toISOString().slice(0, 10),
      status: 'PUBLISHED',
      postedByPortalUser: 'pu-employer-demo',
      createdAt: new Date(now - 5 * day).toISOString(),
    },
    {
      _id: 'job-demo-3',
      title: 'HR Talent Acquisition Specialist',
      company: null,
      companyName: 'Sample Corporate Client (Demo)',
      department: 'Human Resources',
      location: 'Remote (India)',
      mode: 'Remote',
      employmentType: 'FULL_TIME',
      type: 'FULL_TIME',
      experienceRequired: '1–3 years',
      qualification: 'MBA HR / Any Graduate with recruitment experience',
      skills: ['Sourcing', 'Screening', 'Stakeholder Coordination', 'ATS'],
      salaryRange: '₹5 – 8 LPA',
      stipendOrCtc: '₹5 – 8 LPA',
      vacancies: 1,
      description: 'Manage end-to-end hiring cycles, screen candidate resumes, coordinate panel interviews, and maintain hiring tracker hygiene.',
      applicationDeadline: new Date(now + 25 * day).toISOString().slice(0, 10),
      status: 'PUBLISHED',
      postedByPortalUser: null,
      createdAt: new Date(now - 7 * day).toISOString(),
    },
  ];

  // Zero fake completed placements and zero fake collected revenue
  const invoices = [
    {
      _id: 'inv-demo-corp-1',
      invoiceNumber: 'MMCG-INV-EMP-0001',
      payerType: 'CORPORATE',
      category: 'PERCENTAGE_FEE_PLACEMENT',
      payerUser: 'pu-employer-demo',
      linkedCompany: 'comp-demo-1',
      linkedAgreement: 'agr-demo-1',
      linkedPlacement: null,
      payerName: 'Demo HR Manager',
      payerEmail: 'employer@demo.mmcg',
      organizationName: 'Sample Tech Enterprise (Demo)',
      title: 'Sample Recruitment Fee Invoice (Demo — Unpaid)',
      description: 'Interactive demo invoice so you can test Razorpay Test Mode & manual Bank Transfer recording. Not a real transaction.',
      totalAmount: 75000,
      paidAmount: 0,
      currency: 'INR',
      allowPartialPayment: true,
      status: 'PENDING',
      dueDate: new Date(now + 21 * day).toISOString().slice(0, 10),
      adjustments: [],
      createdByName: 'Founder 1',
      createdAt: new Date(now - 1 * day).toISOString(),
    },
  ];

  return {
    admins,
    portalUsers,
    enquiries: [],
    jobs,
    applications: [],
    placements: [],
    partnerships,
    agreements,
    deals: [],
    transactions: [],
    invoices,
    paymentOrders: [],
    activityLogs: [
      {
        _id: 'log-seed-1',
        actorName: 'System',
        actorRole: 'SYSTEM',
        action: 'PLATFORM_INITIALIZED',
        summary: 'MMCG Placement & Recruitment Platform initialized (Demo Preview Mode — zero fabricated placements or revenue).',
        createdAt: new Date(now - 1 * day).toISOString(),
      },
    ],
  };
}

function loadStore() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage read errors
  }
  const seeded = createSeedStore();
  saveStore(seeded);
  return seeded;
}

function saveStore(store) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
}

function addLog(store, { actorName, actorRole, action, targetType, targetId, summary }) {
  store.activityLogs.unshift({
    _id: genId('log'),
    actorName: actorName || 'System',
    actorRole: actorRole || 'SYSTEM',
    action,
    targetType: targetType || '',
    targetId: targetId || '',
    summary,
    createdAt: new Date().toISOString(),
  });
}

function getActivePortalUser(store) {
  const token = window.localStorage.getItem('mmcg_portal_token') || '';
  const id = token.startsWith(DEMO_TOKEN_PORTAL_PREFIX)
    ? token.slice(DEMO_TOKEN_PORTAL_PREFIX.length)
    : 'pu-candidate-demo';
  return store.portalUsers.find((u) => u._id === id) || null;
}

function getActiveAdmin(store) {
  const token = window.localStorage.getItem('mmcg_admin_token') || '';
  const id = token.startsWith(DEMO_TOKEN_ADMIN_PREFIX)
    ? token.slice(DEMO_TOKEN_ADMIN_PREFIX.length)
    : 'adm-founder-1';
  return store.admins.find((a) => a._id === id) || store.admins[0];
}

function normalizeRole(role) {
  if (role === 'STUDENT' || role === 'CANDIDATE') return 'CANDIDATE';
  if (role === 'INDUSTRY' || role === 'EMPLOYER') return 'EMPLOYER';
  return role;
}

function computeProfileCompletion(user) {
  let score = 0;
  if (user.fullName && user.phone) score += 1;
  if (user.location) score += 1;
  if (user.qualification || user.academicInfo?.degree) score += 1;
  if ((user.skills || []).length > 0) score += 1;
  if ((user.workExperience || []).length > 0 || user.totalExperience) score += 1;
  if (user.resumeFile?.fileName || user.resumeUrl) score += 1;
  if (user.headline) score += 1;
  return Math.round((score / 7) * 100);
}

function computeFinanceSummary(store) {
  let receivedRevenue = 0;
  let pendingReceivables = 0;
  let totalExpenses = 0;
  let pendingExpenses = 0;
  const revenueByCategory = Object.fromEntries(ACTIVE_REVENUE_CATEGORIES.map((c) => [c, 0]));
  const monthlyMap = new Map();

  for (const tx of store.transactions) {
    const d = new Date(tx.transactionDate || tx.createdAt);
    const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
    if (!monthlyMap.has(monthKey)) monthlyMap.set(monthKey, { monthKey, label, revenue: 0, expenses: 0, profit: 0 });
    const bucket = monthlyMap.get(monthKey);
    const amt = Number(tx.amount) || 0;
    const paid = tx.paymentStatus === 'RECEIVED' || tx.paymentStatus === 'PAID'
      ? amt
      : tx.paymentStatus === 'PARTIAL'
      ? Math.min(amt, Number(tx.paidAmount) || 0)
      : 0;
    const rem = Math.max(0, amt - paid);

    if (tx.type === 'REVENUE') {
      receivedRevenue += paid;
      pendingReceivables += rem;
      revenueByCategory[tx.category] = (revenueByCategory[tx.category] || 0) + paid;
      bucket.revenue += paid;
    } else {
      totalExpenses += paid;
      pendingExpenses += rem;
      bucket.expenses += paid;
    }
    bucket.profit = bucket.revenue - bucket.expenses;
  }

  return {
    transactionCount: store.transactions.length,
    receivedRevenue,
    pendingReceivables,
    totalExpenses,
    pendingExpenses,
    netProfit: receivedRevenue - totalExpenses,
    revenueByCategory,
    monthlySeries: Array.from(monthlyMap.values()),
  };
}

function syncPlacementFromInvoice(store, invoice) {
  if (!invoice?.linkedPlacement) return;
  const plc = store.placements.find((p) => p._id === invoice.linkedPlacement);
  if (!plc) return;
  plc.invoiceStatus = invoice.status === 'PAID' ? 'PAID' : invoice.status === 'PARTIALLY_PAID' ? 'PARTIALLY_PAID' : invoice.status === 'REFUNDED' ? 'REFUNDED' : 'PENDING';
  plc.paymentStatus = invoice.status === 'PAID' ? 'PAID' : invoice.status === 'PARTIALLY_PAID' ? 'PARTIALLY_PAID' : invoice.status === 'REFUNDED' ? 'REFUNDED' : 'UNPAID';
}

/* ============================================================
   PUBLIC DEMO METHODS
   ============================================================ */
export const demoPublic = {
  getJobs(params = {}) {
    const store = loadStore();
    return store.jobs.filter((j) => {
      if (!['PUBLISHED', 'OPEN'].includes(j.status)) return false;
      if (params.mode && params.mode !== 'ALL' && j.mode !== params.mode) return false;
      if (params.employmentType && params.employmentType !== 'ALL' && (j.employmentType || j.type) !== params.employmentType) return false;
      if (params.department && params.department !== 'ALL' && (j.department || '').toLowerCase() !== params.department.toLowerCase()) return false;
      if (params.search && params.search.trim()) {
        const q = params.search.trim().toLowerCase();
        const hay = `${j.title} ${j.companyName} ${j.department} ${j.location} ${(j.skills || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  },
  createEnquiry(category, payload, source = 'PUBLIC_WEBSITE', portalUser = null) {
    const store = loadStore();
    const referenceId = genRef('ENQ');
    const enq = {
      _id: genId('enq'),
      referenceId,
      category,
      status: 'NEW',
      contactName: payload.contactPerson || payload.fullName || 'Enquiry Contact',
      email: (payload.officialEmail || payload.email || '').toLowerCase(),
      phone: payload.phone || payload.mobile || '',
      organizationName: payload.companyName || payload.institutionName || payload.collegeName || payload.organizationName || '',
      industry: payload.industry || '',
      serviceRequired: payload.serviceRequired || payload.interestedService || payload.partnershipInterest || '',
      message: payload.message || '',
      source,
      submittedByPortalUser: portalUser?._id || null,
      assignedTo: null,
      notes: [],
      statusHistory: [
        {
          status: 'NEW',
          note: 'Enquiry logged in interactive preview mode.',
          changedByName: 'System',
          changedAt: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
    };
    store.enquiries.unshift(enq);
    addLog(store, {
      actorName: enq.contactName,
      actorRole: category,
      action: 'ENQUIRY_CREATED',
      targetType: 'Enquiry',
      targetId: enq.referenceId,
      summary: `New ${category} enquiry ${enq.referenceId} from ${enq.organizationName || enq.contactName}`,
    });
    saveStore(store);
    return {
      ok: true,
      referenceId,
      enquiry: enq,
      emailStatus: { foundersNotified: false, confirmationSent: false },
      isPreviewMode: true,
    };
  },
  createApplication(type, payload) {
    const store = loadStore();
    const job = payload.jobId ? store.jobs.find((j) => j._id === payload.jobId) : null;
    const referenceId = genRef('APP');
    const app = {
      _id: genId('app'),
      referenceId,
      job: job ? { _id: job._id, title: job.title, companyName: job.companyName, location: job.location, mode: job.mode, department: job.department } : null,
      jobId: job?._id || null,
      portalUser: null,
      type: type || 'PLACEMENT',
      fullName: payload.fullName,
      email: (payload.email || '').toLowerCase(),
      mobile: payload.mobile,
      qualification: payload.qualification || '',
      roleInterest: payload.roleInterest || job?.title || '',
      experience: payload.experience || '',
      skills: payload.skills || [],
      resumeUrl: payload.resumeUrl || '',
      resumeFileName: '',
      message: payload.message || '',
      status: 'APPLIED',
      interviews: [],
      placement: null,
      statusHistory: [
        { status: 'APPLIED', note: 'Free candidate application submitted.', changedByLabel: payload.fullName, changedAt: new Date().toISOString() },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.applications.unshift(app);
    addLog(store, {
      actorName: app.fullName,
      actorRole: 'CANDIDATE',
      action: 'APPLICATION_SUBMITTED',
      targetType: 'JobApplication',
      targetId: referenceId,
      summary: `Free application ${referenceId} submitted for ${job?.title || app.roleInterest || 'Open Role'}`,
    });
    saveStore(store);
    return { ok: true, referenceId, isPreviewMode: true };
  },
  trackApplication(referenceId) {
    const store = loadStore();
    const clean = String(referenceId || '').trim().toUpperCase();
    const app = store.applications.find((a) => a.referenceId.toUpperCase() === clean);
    if (!app) {
      return { found: false, isPreviewMode: true, message: `No application found with ID "${clean}".` };
    }
    return {
      found: true,
      isPreviewMode: true,
      data: {
        referenceId: app.referenceId,
        type: app.type,
        status: app.status,
        jobTitle: app.job?.title || app.roleInterest || null,
        companyName: app.job?.companyName || null,
        interviewsScheduled: (app.interviews || []).length,
        submittedAt: app.createdAt,
        updatedAt: app.updatedAt || app.createdAt,
        history: app.statusHistory || [],
      },
    };
  },
};

/* ============================================================
   PORTAL DEMO METHODS (Candidate & Employer Only)
   ============================================================ */
export const demoPortal = {
  register(payload) {
    const store = loadStore();
    const email = (payload.email || '').trim().toLowerCase();
    if (store.portalUsers.some((u) => u.email === email)) {
      const err = new Error('Account already exists.');
      err.response = { status: 409, data: { message: 'An account with this email already exists.' } };
      throw err;
    }
    const role = normalizeRole(payload.role);
    const user = {
      _id: genId('pu'),
      fullName: payload.fullName,
      email,
      role,
      phone: payload.phone || '',
      organizationName: payload.organizationName || '',
      location: payload.location || '',
      qualification: payload.qualification || '',
      industry: payload.industry || '',
      headline: '',
      totalExperience: '',
      currentCtc: '',
      expectedCtc: '',
      noticePeriod: '',
      skills: payload.skills || [],
      resumeUrl: '',
      resumeFile: null,
      academicInfo: { institution: '', degree: payload.qualification || '', branch: '', graduationYear: '', cgpaOrPercentage: '' },
      workExperience: [],
      notifications: [
        {
          _id: genId('notif'),
          title: role === 'EMPLOYER' ? 'Welcome to MMCG Employer Portal' : 'Welcome to MMCG Candidate Portal',
          message: role === 'EMPLOYER'
            ? 'Submit job mandates, shortlist applicants, and manage recruitment agreements & invoices.'
            : 'Upload your resume (PDF/DOCX) and apply to published jobs at zero cost.',
          type: 'SYSTEM',
          read: false,
          createdAt: new Date().toISOString(),
        },
      ],
      companyMetadata: { companySize: '', website: '', hiringFocus: '' },
      accountStatus: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };
    store.portalUsers.unshift(user);
    if (role === 'EMPLOYER') {
      store.partnerships.unshift({
        _id: genId('comp'),
        type: 'CORPORATE',
        organizationName: user.organizationName || user.fullName,
        contactPerson: user.fullName,
        officialEmail: user.email,
        phone: user.phone,
        location: user.location,
        industry: user.industry,
        status: 'PROSPECT',
        portalUser: user._id,
        contacts: [{ _id: genId('cnt'), name: user.fullName, email: user.email, phone: user.phone, designation: 'Primary Contact', isPrimary: true }],
        hiringRequirements: [],
        agreements: [],
        createdAt: new Date().toISOString(),
      });
    }
    saveStore(store);
    return { token: `${DEMO_TOKEN_PORTAL_PREFIX}${user._id}`, user };
  },
  login(email, _password) {
    const store = loadStore();
    const clean = (email || '').trim().toLowerCase();
    const user = store.portalUsers.find((u) => u.email === clean);
    if (!user) {
      const err = new Error('Invalid credentials.');
      err.response = { status: 401, data: { message: 'Account not found. Try candidate@demo.mmcg or employer@demo.mmcg, or create a free account.' } };
      throw err;
    }
    return { token: `${DEMO_TOKEN_PORTAL_PREFIX}${user._id}`, user };
  },
  getMe() {
    const store = loadStore();
    return getActivePortalUser(store);
  },
  updateProfile(updates) {
    const store = loadStore();
    const user = getActivePortalUser(store);
    if (!user) throw new Error('Not signed in');
    Object.assign(user, updates);
    saveStore(store);
    return user;
  },
  uploadResume(payload) {
    const store = loadStore();
    const user = getActivePortalUser(store);
    if (!user) throw new Error('Not signed in');
    const size = Math.floor(((payload.data || '').length * 3) / 4);
    user.resumeFile = {
      fileName: payload.fileName,
      mimeType: payload.mimeType,
      size,
      uploadedAt: new Date().toISOString(),
      data: payload.data,
    };
    addLog(store, {
      actorName: user.fullName,
      actorRole: 'CANDIDATE',
      action: 'RESUME_UPLOADED',
      summary: `Candidate uploaded resume "${payload.fileName}"`,
    });
    saveStore(store);
    return { resumeFile: user.resumeFile };
  },
  candidateOverview() {
    const store = loadStore();
    const user = getActivePortalUser(store);
    if (!user) return { stats: {}, recentApplications: [], placements: [] };
    const apps = store.applications.filter((a) => a.portalUser === user._id || a.email === user.email);
    const placements = store.placements
      .filter((p) => p.candidate === user._id || p.candidateEmail === user.email)
      .map(({ placementCode, companyName, jobTitle, joiningDate, placementStatus, verifiedAt }) => ({
        placementCode, companyName, jobTitle, joiningDate, placementStatus, verifiedAt,
      }));
    const interviewsCount = apps.reduce((s, a) => s + (a.interviews || []).filter((i) => i.status === 'SCHEDULED' || i.status === 'RESCHEDULED').length, 0);
    return {
      stats: {
        profileCompletion: computeProfileCompletion(user),
        applicationsCount: apps.length,
        shortlistedCount: apps.filter((a) => ['SHORTLISTED', 'INTERVIEW_SCHEDULED', 'INTERVIEWED', 'SELECTED', 'PLACED'].includes(a.status)).length,
        interviewsCount,
        placementsCount: placements.filter((p) => p.placementStatus === 'VERIFIED_PLACED').length,
        unreadNotifications: (user.notifications || []).filter((n) => !n.read).length,
      },
      recentApplications: apps.slice(0, 5),
      placements,
    };
  },
  candidateApplications() {
    const store = loadStore();
    const user = getActivePortalUser(store);
    if (!user) return [];
    return store.applications.filter((a) => a.portalUser === user._id || a.email === user.email);
  },
  applyToJob(payload) {
    const store = loadStore();
    const user = getActivePortalUser(store);
    const job = store.jobs.find((j) => j._id === payload.jobId);
    if (!job) throw new Error('Job not found');
    const dup = store.applications.find((a) => a.jobId === job._id && (a.portalUser === user._id || a.email === user.email));
    if (dup) {
      const err = new Error('Already applied.');
      err.response = { status: 409, data: { message: `You have already applied to this role (Ref: ${dup.referenceId}).` } };
      throw err;
    }
    const app = {
      _id: genId('app'),
      referenceId: genRef('APP'),
      job: { _id: job._id, title: job.title, companyName: job.companyName, location: job.location, mode: job.mode, department: job.department, salaryRange: job.salaryRange },
      jobId: job._id,
      portalUser: user._id,
      type: job.employmentType === 'INTERNSHIP' ? 'INTERNSHIP' : 'PLACEMENT',
      fullName: user.fullName,
      email: user.email,
      mobile: user.phone || 'Not provided',
      qualification: payload.qualification || user.qualification || '',
      roleInterest: job.title,
      experience: payload.experience || user.totalExperience || '',
      skills: payload.skills || user.skills || [],
      resumeUrl: payload.resumeUrl || user.resumeUrl || '',
      resumeFileName: user.resumeFile?.fileName || '',
      message: payload.message || '',
      status: 'APPLIED',
      interviews: [],
      placement: null,
      statusHistory: [
        { status: 'APPLIED', note: 'Free application submitted via Candidate Portal.', changedByLabel: user.fullName, changedAt: new Date().toISOString() },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.applications.unshift(app);
    addLog(store, {
      actorName: user.fullName,
      actorRole: 'CANDIDATE',
      action: 'PORTAL_JOB_APPLIED',
      targetId: app.referenceId,
      summary: `Candidate applied free to "${job.title}" (${job.companyName})`,
    });
    saveStore(store);
    return app;
  },
  candidateInterviews() {
    const apps = this.candidateApplications();
    const out = [];
    for (const app of apps) {
      for (const r of app.interviews || []) {
        out.push({
          ...r,
          applicationId: app._id,
          referenceId: app.referenceId,
          jobTitle: app.job?.title || app.roleInterest,
          companyName: app.job?.companyName || 'Employer',
        });
      }
    }
    return out;
  },
  candidatePlacements() {
    const store = loadStore();
    const user = getActivePortalUser(store);
    if (!user) return [];
    return store.placements
      .filter((p) => p.candidate === user._id || p.candidateEmail === user.email)
      .map(({ placementCode, companyName, jobTitle, joiningDate, placementStatus, verifiedAt, notes }) => ({
        placementCode, companyName, jobTitle, joiningDate, placementStatus, verifiedAt, notes,
      }));
  },
  candidateNotifications() {
    const store = loadStore();
    const user = getActivePortalUser(store);
    return [...(user?.notifications || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  markAllNotificationsRead() {
    const store = loadStore();
    const user = getActivePortalUser(store);
    if (!user) return;
    for (const n of user.notifications || []) n.read = true;
    saveStore(store);
  },
  userEnquiries() {
    const store = loadStore();
    const user = getActivePortalUser(store);
    if (!user) return [];
    return store.enquiries.filter((e) => e.submittedByPortalUser === user._id || e.email === user.email);
  },
  employerOverview() {
    const store = loadStore();
    const user = getActivePortalUser(store);
    const jobs = this.employerJobs();
    const jobIds = jobs.map((j) => j._id);
    const apps = store.applications.filter((a) => jobIds.includes(a.jobId));
    const orgLower = (user?.organizationName || '').toLowerCase();
    const placements = store.placements.filter((p) => (p.companyName || '').toLowerCase() === orgLower);
    const agreements = store.agreements.filter((a) => (a.companyName || '').toLowerCase() === orgLower);
    return {
      stats: {
        activeJobs: jobs.filter((j) => ['PUBLISHED', 'OPEN'].includes(j.status)).length,
        totalJobs: jobs.length,
        applicationsCount: apps.length,
        shortlistedCount: apps.filter((a) => ['SHORTLISTED', 'INTERVIEW_SCHEDULED', 'INTERVIEWED', 'SELECTED', 'PLACED'].includes(a.status)).length,
        verifiedPlacements: placements.filter((p) => p.placementStatus === 'VERIFIED_PLACED').length,
        activeAgreements: agreements.filter((a) => a.status === 'ACTIVE').length,
        enquiriesCount: this.userEnquiries().length,
      },
    };
  },
  employerJobs() {
    const store = loadStore();
    const user = getActivePortalUser(store);
    if (!user) return [];
    const orgLower = (user.organizationName || '').toLowerCase();
    return store.jobs.filter((j) => j.postedByPortalUser === user._id || (orgLower && (j.companyName || '').toLowerCase() === orgLower));
  },
  postEmployerJob(payload) {
    const store = loadStore();
    const user = getActivePortalUser(store);
    const job = {
      _id: genId('job'),
      ...payload,
      companyName: payload.companyName || user?.organizationName || user?.fullName || 'Employer',
      employmentType: payload.employmentType || 'FULL_TIME',
      type: payload.employmentType || 'FULL_TIME',
      stipendOrCtc: payload.salaryRange || '',
      eligibility: payload.qualification || '',
      status: payload.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
      postedByPortalUser: user?._id || null,
      createdAt: new Date().toISOString(),
    };
    store.jobs.unshift(job);
    addLog(store, {
      actorName: user?.fullName || 'Employer',
      actorRole: 'EMPLOYER',
      action: 'EMPLOYER_JOB_CREATED',
      summary: `Employer submitted job "${job.title}" (${job.companyName})`,
    });
    saveStore(store);
    return job;
  },
  employerApplications() {
    const store = loadStore();
    const jobIds = this.employerJobs().map((j) => j._id);
    return store.applications.filter((a) => jobIds.includes(a.jobId));
  },
  updateEmployerAppStatus(id, payload) {
    return demoAdmin.updateApplicationStatus(id, payload);
  },
  employerAgreements() {
    const store = loadStore();
    const user = getActivePortalUser(store);
    const orgLower = (user?.organizationName || '').toLowerCase();
    return store.agreements.filter((a) => (a.companyName || '').toLowerCase() === orgLower);
  },
  employerPlacements() {
    const store = loadStore();
    const user = getActivePortalUser(store);
    const orgLower = (user?.organizationName || '').toLowerCase();
    return store.placements.filter((p) => (p.companyName || '').toLowerCase() === orgLower);
  },
};

/* ============================================================
   EQUAL 4-FOUNDER SUPER_ADMIN DEMO METHODS
   ============================================================ */
export const demoAdmin = {
  login(email, _password) {
    const store = loadStore();
    const clean = (email || '').trim().toLowerCase();
    const admin = store.admins.find((a) => a.email === clean) || store.admins[0];
    return { token: `${DEMO_TOKEN_ADMIN_PREFIX}${admin._id}`, admin };
  },
  getMe() {
    return getActiveAdmin(loadStore());
  },
  listFounders() {
    return loadStore().admins;
  },
  getAnalytics() {
    const store = loadStore();
    const statusMap = {};
    for (const e of store.enquiries) statusMap[e.status] = (statusMap[e.status] || 0) + 1;
    const appMap = {};
    for (const a of store.applications) appMap[a.status] = (appMap[a.status] || 0) + 1;
    const scheduledInterviews = store.applications.reduce(
      (sum, a) => sum + (a.interviews || []).filter((i) => i.status === 'SCHEDULED' || i.status === 'RESCHEDULED').length,
      0
    );
    const pendingInvoices = store.invoices.filter((i) => ['PENDING', 'PARTIALLY_PAID'].includes(i.status));
    const pendingTasks = pendingInvoices.slice(0, 5).map((inv) => ({
      id: `inv-${inv._id}`,
      kind: 'INVOICE',
      title: `Pending invoice: ${inv.invoiceNumber} — ${inv.organizationName}`,
      meta: `Balance ₹${Math.max(0, (inv.totalAmount || 0) - (inv.paidAmount || 0)).toLocaleString('en-IN')}`,
      to: '/admin/payments',
    }));

    return {
      kpis: {
        publishedJobs: store.jobs.filter((j) => ['PUBLISHED', 'OPEN'].includes(j.status)).length,
        totalJobs: store.jobs.length,
        totalApplications: store.applications.length,
        shortlistedCount: (appMap.SHORTLISTED || 0) + (appMap.INTERVIEW_SCHEDULED || 0) + (appMap.INTERVIEWED || 0) + (appMap.SELECTED || 0) + (appMap.PLACED || 0),
        scheduledInterviews,
        verifiedPlacements: store.placements.filter((p) => p.placementStatus === 'VERIFIED_PLACED').length,
        activeCompanies: store.partnerships.filter((p) => p.type === 'CORPORATE').length,
        activeAgreements: store.agreements.filter((a) => a.status === 'ACTIVE').length,
        candidatesCount: store.portalUsers.filter((u) => normalizeRole(u.role) === 'CANDIDATE').length,
        totalEnquiries: store.enquiries.length,
        newEnquiries: statusMap.NEW || 0,
        pendingEnquiries: (statusMap.ASSIGNED || 0) + (statusMap.FOLLOW_UP || 0),
        contactedLeads: statusMap.CONTACTED || 0,
        convertedLeads: statusMap.CONVERTED || 0,
        closedEnquiries: statusMap.CLOSED || 0,
      },
      applicationBreakdown: Object.entries(appMap).map(([status, count]) => ({ status, count })),
      financialSummary: computeFinanceSummary(store),
      founders: store.admins,
      recentEnquiries: store.enquiries.slice(0, 6),
      recentActivities: store.activityLogs.slice(0, 10),
      pendingTasks,
    };
  },
  listEnquiries(params = {}) {
    const store = loadStore();
    const list = store.enquiries.filter((e) => {
      if (params.category && params.category !== 'ALL' && e.category !== params.category) return false;
      if (params.status && params.status !== 'ALL' && e.status !== params.status) return false;
      if (params.search && params.search.trim()) {
        const q = params.search.trim().toLowerCase();
        if (!`${e.referenceId} ${e.contactName} ${e.email} ${e.organizationName} ${e.phone}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
    return { enquiries: list, pagination: { page: 1, limit: 50, total: list.length, pages: 1 } };
  },
  getEnquiry(id) {
    return loadStore().enquiries.find((e) => e._id === id) || null;
  },
  updateEnquiryStatus(id, payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const e = store.enquiries.find((x) => x._id === id);
    if (!e) throw new Error('Enquiry not found');
    e.status = payload.status;
    e.statusHistory.push({ status: payload.status, note: payload.note || '', changedByName: admin.fullName, changedAt: new Date().toISOString() });
    addLog(store, { actorName: admin.fullName, actorRole: 'SUPER_ADMIN', action: 'ENQUIRY_STATUS_UPDATED', targetId: e.referenceId, summary: `${admin.fullName} updated enquiry ${e.referenceId} to ${e.status}` });
    saveStore(store);
    return e;
  },
  assignEnquiry(id, payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const e = store.enquiries.find((x) => x._id === id);
    const target = store.admins.find((a) => a._id === payload.adminId);
    if (!e || !target) throw new Error('Record not found');
    e.assignedTo = { _id: target._id, fullName: target.fullName, role: target.role };
    if (e.status === 'NEW') e.status = 'ASSIGNED';
    addLog(store, { actorName: admin.fullName, actorRole: 'SUPER_ADMIN', action: 'ENQUIRY_ASSIGNED', targetId: e.referenceId, summary: `${admin.fullName} assigned ${e.referenceId} to ${target.fullName}` });
    saveStore(store);
    return e;
  },
  addNote(id, content) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const e = store.enquiries.find((x) => x._id === id);
    if (!e) throw new Error('Enquiry not found');
    e.notes.push({ _id: genId('n'), content, addedByName: admin.fullName, createdAt: new Date().toISOString() });
    saveStore(store);
    return e;
  },
  exportCsv() {
    const store = loadStore();
    downloadCsv('mmcg-enquiries.csv', ['Ref', 'Category', 'Status', 'Contact', 'Organization', 'Email', 'Phone', 'Message'], store.enquiries.map((e) => [e.referenceId, e.category, e.status, e.contactName, e.organizationName, e.email, e.phone, e.message]));
  },
  exportReport(type) {
    const store = loadStore();
    if (type === 'applications') {
      downloadCsv('mmcg-applications.csv', ['Ref', 'Candidate', 'Email', 'Job', 'Company', 'Status', 'Interviews'], store.applications.map((a) => [a.referenceId, a.fullName, a.email, a.job?.title || a.roleInterest, a.job?.companyName || '', a.status, (a.interviews || []).length]));
    } else if (type === 'placements') {
      downloadCsv('mmcg-placements.csv', ['Code', 'Candidate', 'Company', 'Job', 'Status', 'Fee Type', 'Fee (INR)', 'Invoice Status', 'Payment Status'], store.placements.map((p) => [p.placementCode, p.candidateName, p.companyName, p.jobTitle, p.placementStatus, p.feeType, p.recruitmentFee, p.invoiceStatus, p.paymentStatus]));
    } else if (type === 'candidates') {
      downloadCsv('mmcg-candidates.csv', ['Name', 'Email', 'Phone', 'Location', 'Headline', 'Experience', 'Skills', 'Resume'], store.portalUsers.filter((u) => normalizeRole(u.role) === 'CANDIDATE').map((u) => [u.fullName, u.email, u.phone, u.location, u.headline, u.totalExperience, (u.skills || []).join('; '), u.resumeFile?.fileName || u.resumeUrl || '']));
    } else {
      downloadCsv('mmcg-finance.csv', ['Code', 'Invoice', 'Type', 'Category', 'Employer', 'Amount', 'Paid', 'Status', 'Method'], store.transactions.map((t) => [t.transactionCode, t.invoiceNumber, t.type, t.category, t.clientOrVendorName, t.amount, t.paidAmount, t.paymentStatus, t.paymentMethod]));
    }
  },
  // Jobs
  listJobs() {
    return loadStore().jobs;
  },
  createJob(payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const job = {
      _id: genId('job'),
      ...payload,
      employmentType: payload.employmentType || 'FULL_TIME',
      type: payload.employmentType || 'FULL_TIME',
      stipendOrCtc: payload.salaryRange || '',
      eligibility: payload.qualification || '',
      status: payload.status || 'PUBLISHED',
      createdAt: new Date().toISOString(),
    };
    store.jobs.unshift(job);
    addLog(store, { actorName: admin.fullName, actorRole: 'SUPER_ADMIN', action: 'JOB_CREATED', targetId: job._id, summary: `${admin.fullName} created job "${job.title}" (${job.companyName}) [${job.status}]` });
    saveStore(store);
    return job;
  },
  updateJob(id, payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const job = store.jobs.find((j) => j._id === id);
    if (!job) throw new Error('Job not found');
    Object.assign(job, payload);
    if (payload.employmentType) job.type = payload.employmentType;
    if (payload.salaryRange) job.stipendOrCtc = payload.salaryRange;
    if (payload.qualification) job.eligibility = payload.qualification;
    addLog(store, { actorName: admin.fullName, actorRole: 'SUPER_ADMIN', action: 'JOB_UPDATED', targetId: job._id, summary: `${admin.fullName} updated job "${job.title}" [${job.status}]` });
    saveStore(store);
    return job;
  },
  deleteJob(id) {
    const store = loadStore();
    store.jobs = store.jobs.filter((j) => j._id !== id);
    saveStore(store);
    return { ok: true };
  },
  // Applications & Interviews
  listApplications() {
    const store = loadStore();
    return store.applications.map((a) => ({
      ...a,
      candidateProfile: store.portalUsers.find((u) => u._id === a.portalUser) || null,
    }));
  },
  updateApplicationStatus(id, payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const app = store.applications.find((a) => a._id === id);
    if (!app) throw new Error('Application not found');
    app.status = payload.status;
    app.updatedAt = new Date().toISOString();
    app.statusHistory.push({ status: payload.status, note: payload.note || `Moved to ${payload.status.replace(/_/g, ' ')}.`, changedByLabel: admin.fullName, changedAt: new Date().toISOString() });
    const cand = store.portalUsers.find((u) => u._id === app.portalUser);
    if (cand) {
      cand.notifications = cand.notifications || [];
      cand.notifications.unshift({
        _id: genId('notif'),
        title: `Application ${app.referenceId}: ${payload.status.replace(/_/g, ' ')}`,
        message: `Your application for "${app.job?.title || app.roleInterest}" is now ${payload.status.replace(/_/g, ' ')}.`,
        type: 'APPLICATION',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
    addLog(store, { actorName: admin.fullName, actorRole: 'SUPER_ADMIN', action: 'APPLICATION_STATUS_UPDATED', targetId: app.referenceId, summary: `${admin.fullName} moved ${app.referenceId} to ${app.status}` });
    saveStore(store);
    return app;
  },
  scheduleInterview(id, payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const app = store.applications.find((a) => a._id === id);
    if (!app) throw new Error('Application not found');
    const round = {
      _id: genId('int'),
      roundName: payload.roundName,
      scheduledAt: payload.scheduledAt,
      mode: payload.mode || 'Online',
      locationOrLink: payload.locationOrLink || '',
      interviewerName: payload.interviewerName || '',
      status: 'SCHEDULED',
      result: 'PENDING',
      feedback: payload.feedback || '',
      scheduledByName: admin.fullName,
      createdAt: new Date().toISOString(),
    };
    app.interviews = app.interviews || [];
    app.interviews.push(round);
    app.status = 'INTERVIEW_SCHEDULED';
    app.statusHistory.push({ status: 'INTERVIEW_SCHEDULED', note: `Scheduled ${round.roundName} (${round.mode}).`, changedByLabel: admin.fullName, changedAt: new Date().toISOString() });
    const cand = store.portalUsers.find((u) => u._id === app.portalUser);
    if (cand) {
      cand.notifications = cand.notifications || [];
      cand.notifications.unshift({
        _id: genId('notif'),
        title: `Interview Scheduled: ${round.roundName}`,
        message: `${round.roundName} (${round.mode}) for "${app.job?.title || app.roleInterest}" on ${new Date(round.scheduledAt).toLocaleString()}.`,
        type: 'INTERVIEW',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
    addLog(store, { actorName: admin.fullName, actorRole: 'SUPER_ADMIN', action: 'INTERVIEW_SCHEDULED', targetId: app.referenceId, summary: `${admin.fullName} scheduled ${round.roundName} for ${app.fullName}` });
    saveStore(store);
    return app;
  },
  updateInterview(appId, interviewId, payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const app = store.applications.find((a) => a._id === appId);
    const round = app?.interviews?.find((i) => i._id === interviewId);
    if (!round) throw new Error('Interview round not found');
    Object.assign(round, payload);
    if (payload.status === 'COMPLETED' && !['SELECTED', 'PLACED', 'REJECTED'].includes(app.status)) {
      app.status = 'INTERVIEWED';
      app.statusHistory.push({ status: 'INTERVIEWED', note: `${round.roundName} completed — Result: ${round.result}.`, changedByLabel: admin.fullName, changedAt: new Date().toISOString() });
    }
    saveStore(store);
    return app;
  },
  // Placements
  listPlacements() {
    const store = loadStore();
    return store.placements.map((p) => ({
      ...p,
      invoiceObj: p.invoice ? store.invoices.find((i) => i._id === p.invoice) || null : null,
      agreementObj: p.agreement ? store.agreements.find((a) => a._id === p.agreement) || null : null,
    }));
  },
  createPlacement(payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    let feeType = payload.feeType || 'CUSTOM';
    let feePercentage = payload.feePercentage ?? null;
    let recruitmentFee = Number(payload.recruitmentFee ?? 0);
    if (payload.agreement) {
      const agr = store.agreements.find((a) => a._id === payload.agreement);
      if (agr) {
        feeType = agr.feeType;
        if (agr.feeType === 'FIXED') {
          recruitmentFee = Number(agr.fixedFeeAmount || 0);
          feePercentage = null;
        } else if (agr.feeType === 'PERCENTAGE') {
          feePercentage = Number(agr.percentageRate || 0);
          if (payload.offeredAnnualCtc && payload.offeredAnnualCtc > 0) {
            recruitmentFee = Math.round((Number(payload.offeredAnnualCtc) * feePercentage) / 100);
          }
        }
      }
    }
    const plc = {
      _id: genId('plc'),
      placementCode: genRef('PLC'),
      application: payload.application || null,
      candidate: payload.candidate || null,
      candidateName: payload.candidateName,
      candidateEmail: payload.candidateEmail || '',
      company: payload.company || null,
      companyName: payload.companyName,
      job: payload.job || null,
      jobTitle: payload.jobTitle,
      agreement: payload.agreement || null,
      offeredAnnualCtc: payload.offeredAnnualCtc ?? null,
      feeType,
      feePercentage,
      recruitmentFee,
      joiningDate: payload.joiningDate || null,
      placementStatus: payload.placementStatus || 'OFFER_ACCEPTED',
      invoice: null,
      invoiceStatus: 'NOT_INVOICED',
      paymentStatus: 'UNPAID',
      notes: payload.notes || '',
      verifiedByName: payload.placementStatus === 'VERIFIED_PLACED' ? admin.fullName : '',
      verifiedAt: payload.placementStatus === 'VERIFIED_PLACED' ? new Date().toISOString() : null,
      createdAt: new Date().toISOString(),
    };
    store.placements.unshift(plc);
    if (payload.application) {
      const app = store.applications.find((a) => a._id === payload.application);
      if (app) {
        app.placement = plc._id;
        app.status = plc.placementStatus === 'VERIFIED_PLACED' ? 'PLACED' : 'SELECTED';
      }
    }
    addLog(store, { actorName: admin.fullName, actorRole: 'SUPER_ADMIN', action: 'PLACEMENT_CREATED', targetId: plc.placementCode, summary: `${admin.fullName} recorded placement ${plc.placementCode} (${plc.candidateName} → ${plc.companyName}) [${plc.placementStatus}]` });
    saveStore(store);
    return plc;
  },
  updatePlacement(id, payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const plc = store.placements.find((p) => p._id === id);
    if (!plc) throw new Error('Placement not found');
    Object.assign(plc, payload);
    if (payload.placementStatus === 'VERIFIED_PLACED' && !plc.verifiedAt) {
      plc.verifiedByName = admin.fullName;
      plc.verifiedAt = new Date().toISOString();
      if (plc.application) {
        const app = store.applications.find((a) => a._id === plc.application);
        if (app) app.status = 'PLACED';
      }
    }
    addLog(store, { actorName: admin.fullName, actorRole: 'SUPER_ADMIN', action: 'PLACEMENT_UPDATED', targetId: plc.placementCode, summary: `${admin.fullName} updated placement ${plc.placementCode} to ${plc.placementStatus}` });
    saveStore(store);
    return plc;
  },
  generatePlacementInvoice(placementId, body = {}) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const plc = store.placements.find((p) => p._id === placementId);
    if (!plc) throw new Error('Placement not found');
    if (!plc.recruitmentFee || plc.recruitmentFee <= 0) {
      const err = new Error('Set explicit recruitment fee (> 0) first.');
      err.response = { status: 400, data: { message: 'Please set an explicit agreed recruitment fee (> 0) on this placement before generating an invoice.' } };
      throw err;
    }
    const comp = store.partnerships.find((c) => c._id === plc.company || (c.organizationName || '').toLowerCase() === (plc.companyName || '').toLowerCase());
    const invoice = {
      _id: genId('inv'),
      invoiceNumber: genRef('INV'),
      payerType: 'CORPORATE',
      category: plc.feeType === 'FIXED' ? 'FIXED_FEE_PLACEMENT' : plc.feeType === 'PERCENTAGE' ? 'PERCENTAGE_FEE_PLACEMENT' : 'RECRUITMENT_FEE',
      payerUser: comp?.portalUser || null,
      linkedCompany: comp?._id || null,
      linkedAgreement: plc.agreement || null,
      linkedPlacement: plc._id,
      payerName: body.payerName || comp?.contactPerson || plc.companyName,
      payerEmail: (body.payerEmail || comp?.officialEmail || 'billing@company.example').toLowerCase(),
      organizationName: plc.companyName,
      title: `Recruitment Fee — ${plc.jobTitle} (${plc.candidateName})`,
      description: `Placement ${plc.placementCode} · Fee Type: ${plc.feeType}${plc.feePercentage ? ` (${plc.feePercentage}%)` : ''}`,
      totalAmount: Number(plc.recruitmentFee),
      paidAmount: 0,
      currency: 'INR',
      allowPartialPayment: true,
      status: 'PENDING',
      adjustments: [],
      createdByName: admin.fullName,
      createdAt: new Date().toISOString(),
    };
    store.invoices.unshift(invoice);
    plc.invoice = invoice._id;
    plc.invoiceStatus = 'PENDING';
    addLog(store, { actorName: admin.fullName, actorRole: 'SUPER_ADMIN', action: 'PLACEMENT_INVOICED', targetId: invoice.invoiceNumber, summary: `${admin.fullName} generated company invoice ${invoice.invoiceNumber} (₹${invoice.totalAmount}) for ${plc.placementCode}` });
    saveStore(store);
    return { invoice, placement: plc };
  },
  // Companies, Contacts & Agreements
  listPartnerships(params = {}) {
    const store = loadStore();
    return store.partnerships.filter((p) => !params.type || params.type === 'ALL' || p.type === params.type);
  },
  createPartnership(payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const p = {
      _id: genId('comp'),
      ...payload,
      type: 'CORPORATE',
      contacts: payload.contactPerson ? [{ _id: genId('cnt'), name: payload.contactPerson, email: payload.officialEmail, phone: payload.phone || '', designation: 'Primary Contact', isPrimary: true }] : [],
      hiringRequirements: [],
      agreements: [],
      createdAt: new Date().toISOString(),
    };
    store.partnerships.unshift(p);
    addLog(store, { actorName: admin.fullName, actorRole: 'SUPER_ADMIN', action: 'COMPANY_CREATED', summary: `${admin.fullName} added company "${p.organizationName}"` });
    saveStore(store);
    return p;
  },
  updatePartnership(id, payload) {
    const store = loadStore();
    const p = store.partnerships.find((x) => x._id === id);
    if (!p) throw new Error('Company not found');
    Object.assign(p, payload);
    saveStore(store);
    return p;
  },
  addCompanyContact(id, contact) {
    const store = loadStore();
    const p = store.partnerships.find((x) => x._id === id);
    if (!p) throw new Error('Company not found');
    p.contacts = p.contacts || [];
    p.contacts.push({ _id: genId('cnt'), ...contact });
    saveStore(store);
    return p;
  },
  getCompanySummary(id) {
    const store = loadStore();
    const company = store.partnerships.find((c) => c._id === id);
    if (!company) return null;
    const lower = (company.organizationName || '').toLowerCase();
    return {
      company,
      jobs: store.jobs.filter((j) => j.company === id || (j.companyName || '').toLowerCase() === lower),
      agreements: store.agreements.filter((a) => a.company === id || (a.companyName || '').toLowerCase() === lower),
      placements: store.placements.filter((p) => p.company === id || (p.companyName || '').toLowerCase() === lower),
      invoices: store.invoices.filter((i) => i.linkedCompany === id || (i.organizationName || '').toLowerCase() === lower),
      enquiries: store.enquiries.filter((e) => (e.organizationName || '').toLowerCase() === lower || e.email === company.officialEmail),
      payments: store.paymentOrders.filter((o) => (o.organizationName || '').toLowerCase() === lower),
    };
  },
  listAgreements() {
    return loadStore().agreements;
  },
  createAgreement(payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const agr = {
      _id: genId('agr'),
      agreementCode: genRef('AGR'),
      ...payload,
      fixedFeeAmount: payload.feeType === 'FIXED' ? Number(payload.fixedFeeAmount) : null,
      percentageRate: payload.feeType === 'PERCENTAGE' ? Number(payload.percentageRate) : null,
      createdByName: admin.fullName,
      createdAt: new Date().toISOString(),
    };
    store.agreements.unshift(agr);
    addLog(store, { actorName: admin.fullName, actorRole: 'SUPER_ADMIN', action: 'AGREEMENT_CREATED', targetId: agr.agreementCode, summary: `${admin.fullName} created ${agr.feeType} agreement ${agr.agreementCode} for ${agr.companyName}` });
    saveStore(store);
    return agr;
  },
  updateAgreement(id, payload) {
    const store = loadStore();
    const agr = store.agreements.find((a) => a._id === id);
    if (!agr) throw new Error('Agreement not found');
    Object.assign(agr, payload);
    saveStore(store);
    return agr;
  },
  // Candidates
  listCandidates() {
    const store = loadStore();
    return store.portalUsers
      .filter((u) => normalizeRole(u.role) === 'CANDIDATE')
      .map((u) => ({
        ...u,
        applications: store.applications.filter((a) => a.portalUser === u._id || a.email === u.email),
        placements: store.placements.filter((p) => p.candidate === u._id || p.candidateEmail === u.email),
      }));
  },
  getCandidateResume(id) {
    const u = loadStore().portalUsers.find((x) => x._id === id);
    return { candidateName: u?.fullName || '', resumeFile: u?.resumeFile || null, resumeUrl: u?.resumeUrl || '' };
  },
  // Finance
  getFinanceSummary() {
    return computeFinanceSummary(loadStore());
  },
  listTransactions(params = {}) {
    return loadStore().transactions.filter((t) => (!params.type || params.type === 'ALL' || t.type === params.type));
  },
  createTransaction(payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const tx = {
      _id: genId('tx'),
      transactionCode: genRef('FIN'),
      ...payload,
      paidAmount: payload.paymentStatus === 'RECEIVED' || payload.paymentStatus === 'PAID' ? Number(payload.amount) : Number(payload.paidAmount || 0),
      recordedByName: admin.fullName,
      createdAt: new Date().toISOString(),
    };
    store.transactions.unshift(tx);
    addLog(store, { actorName: admin.fullName, actorRole: 'SUPER_ADMIN', action: 'TRANSACTION_RECORDED', targetId: tx.transactionCode, summary: `${admin.fullName} recorded ${tx.type} ₹${tx.amount} — ${tx.clientOrVendorName}` });
    saveStore(store);
    return tx;
  },
  updateTransaction(id, payload) {
    const store = loadStore();
    const tx = store.transactions.find((t) => t._id === id);
    if (!tx) throw new Error('Transaction not found');
    Object.assign(tx, payload);
    if (tx.paymentStatus === 'RECEIVED' || tx.paymentStatus === 'PAID') tx.paidAmount = Number(tx.amount);
    saveStore(store);
    return tx;
  },
  deleteTransaction(id) {
    const store = loadStore();
    store.transactions = store.transactions.filter((t) => t._id !== id);
    saveStore(store);
    return { ok: true };
  },
  listUsers() {
    const store = loadStore();
    return { admins: store.admins, portalUsers: store.portalUsers };
  },
  createAdminUser(payload) {
    const store = loadStore();
    const admin = { _id: genId('adm'), fullName: payload.fullName, email: payload.email.toLowerCase(), role: 'SUPER_ADMIN', title: payload.title || 'Co-Founder & Super Admin', isActive: true, createdAt: new Date().toISOString() };
    store.admins.push(admin);
    saveStore(store);
    return admin;
  },
  updatePortalUserStatus(id, accountStatus) {
    const store = loadStore();
    const u = store.portalUsers.find((x) => x._id === id);
    if (!u) throw new Error('User not found');
    u.accountStatus = accountStatus;
    saveStore(store);
    return u;
  },
  listActivityLogs() {
    const logs = loadStore().activityLogs;
    return { logs, pagination: { page: 1, limit: 100, total: logs.length, pages: 1 } };
  },
};

/* ============================================================
   EMPLOYER-ONLY PAYMENTS DEMO (Razorpay Test Mode + Bank Transfers)
   ============================================================ */
export const demoPayments = {
  getConfig() {
    return { configured: false, mode: 'TEST', keyId: 'rzp_test_demo_preview', currency: 'INR' };
  },
  createOrder(payload) {
    const store = loadStore();
    const user = getActivePortalUser(store);
    if (!user || normalizeRole(user.role) !== 'EMPLOYER') {
      const err = new Error('Candidates never pay on MMCG.');
      err.response = { status: 403, data: { message: 'Candidates never pay to register or apply for jobs on MMCG. Payments are strictly for employer invoices.' } };
      throw err;
    }
    const inv = store.invoices.find((i) => i._id === payload.invoiceId);
    if (!inv) throw new Error('Invoice not found');
    const remaining = Math.max(0, Number(inv.totalAmount) - Number(inv.paidAmount || 0));
    const amount = payload.amount ? Math.min(remaining, Number(payload.amount)) : remaining;
    const order = {
      _id: genId('pay'),
      receiptNumber: genRef('RCP'),
      gateway: 'RAZORPAY',
      gatewayMode: 'TEST',
      razorpayOrderId: `order_test_${Date.now().toString(36)}`,
      razorpayPaymentId: '',
      razorpaySignatureVerified: false,
      webhookVerified: false,
      payerType: 'CORPORATE',
      payerUser: user._id,
      payerName: user.fullName,
      payerEmail: user.email,
      organizationName: user.organizationName || inv.organizationName,
      paymentCategory: inv.category,
      itemTitle: `${inv.invoiceNumber} — ${inv.title}`,
      invoice: inv._id,
      amount,
      amountPaise: Math.round(amount * 100),
      currency: 'INR',
      isPartialPayment: amount < remaining,
      status: 'CREATED',
      refundedAmount: 0,
      refunds: [],
      auditLog: [{ event: 'ORDER_CREATED', actor: user.fullName, details: `Created TEST Razorpay order for ₹${amount}`, at: new Date().toISOString() }],
      createdAt: new Date().toISOString(),
    };
    store.paymentOrders.unshift(order);
    saveStore(store);
    return { order, razorpay: this.getConfig() };
  },
  verifyOrder(payload) {
    const store = loadStore();
    const order = store.paymentOrders.find((o) => o.razorpayOrderId === payload.razorpayOrderId);
    if (!order) throw new Error('Order not found');
    order.razorpayPaymentId = payload.razorpayPaymentId;
    order.razorpaySignatureVerified = true;
    order.status = 'CAPTURED';
    order.paidAt = new Date().toISOString();
    order.auditLog.push({ event: 'PAYMENT_SIGNATURE_VERIFIED', actor: order.payerName, details: `Verified ${payload.razorpayPaymentId} (TEST)`, at: new Date().toISOString() });

    const inv = store.invoices.find((i) => i._id === order.invoice);
    if (inv) {
      inv.paidAmount = Math.min(inv.totalAmount, Number(inv.paidAmount || 0) + order.amount);
      inv.status = inv.paidAmount >= inv.totalAmount ? 'PAID' : 'PARTIALLY_PAID';
      syncPlacementFromInvoice(store, inv);
    }

    store.transactions.unshift({
      _id: genId('tx'),
      transactionCode: genRef('FIN'),
      invoiceNumber: inv?.invoiceNumber || order.receiptNumber,
      type: 'REVENUE',
      category: String(order.paymentCategory).includes('FIXED') ? 'FIXED_FEE_RECRUITMENT' : 'PERCENTAGE_FEE_RECRUITMENT',
      amount: order.amount,
      paidAmount: order.amount,
      paymentStatus: 'RECEIVED',
      transactionDate: order.paidAt,
      clientOrVendorName: order.organizationName || order.payerName,
      paymentMethod: 'Razorpay (TEST)',
      notes: `Verified payment ${order.razorpayPaymentId}`,
      recordedByName: order.payerName,
      createdAt: new Date().toISOString(),
    });
    addLog(store, { actorName: order.payerName, actorRole: 'EMPLOYER', action: 'PAYMENT_VERIFIED', targetId: order.receiptNumber, summary: `Verified employer Razorpay payment ${order.receiptNumber} (₹${order.amount})` });
    saveStore(store);
    return { verified: true, order };
  },
  failOrder(id, reason) {
    const store = loadStore();
    const o = store.paymentOrders.find((x) => x._id === id);
    if (o) { o.status = 'FAILED'; o.failureReason = reason || 'Simulated failure'; saveStore(store); }
    return { order: o };
  },
  cancelOrder(id) {
    const store = loadStore();
    const o = store.paymentOrders.find((x) => x._id === id);
    if (o) { o.status = 'CANCELLED'; saveStore(store); }
    return { order: o };
  },
  getMyHistory() {
    const store = loadStore();
    const user = getActivePortalUser(store);
    if (!user) return { orders: [], invoices: [] };
    return {
      orders: store.paymentOrders.filter((o) => o.payerUser === user._id || o.payerEmail === user.email),
      invoices: store.invoices.filter((i) => i.payerUser === user._id || i.payerEmail === user.email),
    };
  },
  requestRefund(id, payload) {
    const store = loadStore();
    const o = store.paymentOrders.find((x) => x._id === id);
    if (!o) throw new Error('Order not found');
    o.refunds.push({ refundCode: genRef('RFD'), amount: payload.amount || o.amount, reason: payload.reason, status: 'REQUESTED', requestedAt: new Date().toISOString() });
    o.status = 'REFUND_REQUESTED';
    saveStore(store);
    return { order: o };
  },
  adminOverview() {
    const store = loadStore();
    const captured = new Set(['CAPTURED', 'REFUND_REQUESTED', 'PARTIALLY_REFUNDED', 'REFUNDED']);
    let collectedRevenue = 0; let razorpayCollected = 0; let bankTransferCollected = 0; let totalRefunded = 0;
    let successfulCount = 0; let failedCount = 0; let cancelledCount = 0; let refundRequestsCount = 0;
    for (const o of store.paymentOrders) {
      if (captured.has(o.status)) {
        collectedRevenue += Number(o.amount) || 0;
        if (o.gateway === 'BANK_TRANSFER') bankTransferCollected += Number(o.amount) || 0;
        else razorpayCollected += Number(o.amount) || 0;
        totalRefunded += Number(o.refundedAmount) || 0;
        successfulCount += 1;
      }
      if (o.status === 'FAILED') failedCount += 1;
      if (o.status === 'CANCELLED') cancelledCount += 1;
      if (o.status === 'REFUND_REQUESTED') refundRequestsCount += 1;
    }
    const pendingInvoices = store.invoices.filter((i) => ['PENDING', 'PARTIALLY_PAID'].includes(i.status));
    const pendingInvoicesAmount = pendingInvoices.reduce((s, i) => s + Math.max(0, i.totalAmount - (i.paidAmount || 0)), 0);
    const totalAdjustments = store.invoices.reduce((s, i) => s + (i.adjustments || []).reduce((x, a) => x + Number(a.amount || 0), 0), 0);
    return {
      gateway: this.getConfig(),
      stats: {
        collectedRevenue, razorpayCollected, bankTransferCollected,
        netCollectedRevenue: Math.max(0, collectedRevenue - totalRefunded),
        totalRefunded, totalAdjustments, successfulCount,
        pendingInvoicesCount: pendingInvoices.length, pendingInvoicesAmount,
        failedCount, cancelledCount, refundRequestsCount,
      },
    };
  },
  adminListOrders(params = {}) {
    return loadStore().paymentOrders.filter((o) => {
      if (params.status && params.status !== 'ALL' && o.status !== params.status) return false;
      if (params.gateway && params.gateway !== 'ALL' && o.gateway !== params.gateway) return false;
      return true;
    });
  },
  adminListInvoices() {
    return loadStore().invoices;
  },
  adminCreateInvoice(payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const inv = {
      _id: genId('inv'),
      invoiceNumber: genRef('INV'),
      payerType: 'CORPORATE',
      ...payload,
      totalAmount: Number(payload.totalAmount),
      paidAmount: 0,
      currency: 'INR',
      allowPartialPayment: payload.allowPartialPayment !== false,
      status: 'PENDING',
      adjustments: [],
      createdByName: admin.fullName,
      createdAt: new Date().toISOString(),
    };
    store.invoices.unshift(inv);
    addLog(store, { actorName: admin.fullName, actorRole: 'SUPER_ADMIN', action: 'INVOICE_CREATED', targetId: inv.invoiceNumber, summary: `${admin.fullName} issued invoice ${inv.invoiceNumber} (₹${inv.totalAmount}) to ${inv.organizationName}` });
    saveStore(store);
    return inv;
  },
  adminRecordBankTransfer(invoiceId, payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const inv = store.invoices.find((i) => i._id === invoiceId);
    if (!inv) throw new Error('Invoice not found');
    const cleanRef = String(payload.referenceNumber || '').trim().toUpperCase();
    if (store.paymentOrders.some((o) => o.bankTransferDetails?.referenceNumber === cleanRef)) {
      const err = new Error('Duplicate UTR');
      err.response = { status: 409, data: { message: `Bank transfer reference "${cleanRef}" is already recorded.` } };
      throw err;
    }
    const amt = Number(payload.amount);
    const order = {
      _id: genId('pay'),
      receiptNumber: genRef('RCP'),
      gateway: 'BANK_TRANSFER',
      gatewayMode: 'MANUAL',
      bankTransferDetails: {
        transferMode: payload.transferMode || 'NEFT',
        referenceNumber: cleanRef,
        bankName: payload.bankName || '',
        transferDate: payload.transferDate || new Date().toISOString(),
        verifiedByName: admin.fullName,
        remarks: payload.remarks || '',
      },
      payerType: 'CORPORATE',
      payerName: inv.payerName,
      payerEmail: inv.payerEmail,
      organizationName: inv.organizationName,
      paymentCategory: inv.category,
      itemTitle: `${inv.invoiceNumber} — ${inv.title}`,
      invoice: inv._id,
      amount: amt,
      amountPaise: Math.round(amt * 100),
      currency: 'INR',
      status: 'CAPTURED',
      paidAt: payload.transferDate || new Date().toISOString(),
      refundedAmount: 0,
      refunds: [],
      auditLog: [{ event: 'BANK_TRANSFER_VERIFIED', actor: admin.fullName, details: `Verified ${payload.transferMode} (${cleanRef}) ₹${amt}`, at: new Date().toISOString() }],
      createdAt: new Date().toISOString(),
    };
    store.paymentOrders.unshift(order);
    inv.paidAmount = Math.min(inv.totalAmount, Number(inv.paidAmount || 0) + amt);
    inv.status = inv.paidAmount >= inv.totalAmount ? 'PAID' : 'PARTIALLY_PAID';
    syncPlacementFromInvoice(store, inv);
    store.transactions.unshift({
      _id: genId('tx'),
      transactionCode: genRef('FIN'),
      invoiceNumber: inv.invoiceNumber,
      type: 'REVENUE',
      category: String(inv.category).includes('FIXED') ? 'FIXED_FEE_RECRUITMENT' : 'PERCENTAGE_FEE_RECRUITMENT',
      amount: amt,
      paidAmount: amt,
      paymentStatus: 'RECEIVED',
      transactionDate: order.paidAt,
      clientOrVendorName: inv.organizationName,
      paymentMethod: `Bank Transfer (${payload.transferMode}) · ${cleanRef}`,
      notes: payload.remarks || '',
      recordedByName: admin.fullName,
      createdAt: new Date().toISOString(),
    });
    addLog(store, { actorName: admin.fullName, actorRole: 'SUPER_ADMIN', action: 'BANK_TRANSFER_RECORDED', targetId: inv.invoiceNumber, summary: `${admin.fullName} verified ${payload.transferMode} transfer ₹${amt} (${cleanRef}) for ${inv.organizationName}` });
    saveStore(store);
    return { order, invoice: inv };
  },
  adminRecordAdjustment(invoiceId, payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const inv = store.invoices.find((i) => i._id === invoiceId);
    if (!inv) throw new Error('Invoice not found');
    inv.adjustments = inv.adjustments || [];
    inv.adjustments.push({
      adjustmentCode: genRef('ADJ'),
      type: payload.type,
      amount: Number(payload.amount),
      reason: payload.reason,
      recordedByName: admin.fullName,
      recordedAt: new Date().toISOString(),
    });
    if (payload.type === 'REFUND' && Number(payload.amount) >= Number(inv.paidAmount || 0) && inv.paidAmount > 0) {
      inv.status = 'REFUNDED';
      syncPlacementFromInvoice(store, inv);
    }
    saveStore(store);
    return inv;
  },
  adminInitiateRefund(orderId, payload) {
    const store = loadStore();
    const admin = getActiveAdmin(store);
    const o = store.paymentOrders.find((x) => x._id === orderId);
    if (!o) throw new Error('Payment not found');
    const amt = Number(payload.amount || o.amount);
    o.refundedAmount = (o.refundedAmount || 0) + amt;
    o.status = o.refundedAmount >= o.amount ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
    o.refunds.push({ refundCode: genRef('RFD'), razorpayRefundId: `rfnd_test_${Date.now().toString(36)}`, amount: amt, reason: payload.reason, status: 'PROCESSED', processedByName: admin.fullName, processedAt: new Date().toISOString() });
    if (o.invoice && o.status === 'REFUNDED') {
      const inv = store.invoices.find((i) => i._id === o.invoice);
      if (inv) { inv.status = 'REFUNDED'; syncPlacementFromInvoice(store, inv); }
    }
    saveStore(store);
    return o;
  },
  exportCsv() {
    const store = loadStore();
    downloadCsv('mmcg-company-payments.csv', ['Receipt', 'Gateway', 'Mode', 'Status', 'Company', 'Invoice/Item', 'Amount', 'Refunded', 'Ref'], store.paymentOrders.map((o) => [o.receiptNumber, o.gateway, o.gatewayMode, o.status, o.organizationName, o.itemTitle, o.amount, o.refundedAmount || 0, o.razorpayPaymentId || o.bankTransferDetails?.referenceNumber || '']));
  },
};

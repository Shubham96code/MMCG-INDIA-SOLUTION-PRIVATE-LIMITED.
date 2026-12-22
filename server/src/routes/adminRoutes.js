import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';
import { PortalUser } from '../models/PortalUser.js';
import { Enquiry } from '../models/Enquiry.js';
import { Job } from '../models/Job.js';
import { JobApplication } from '../models/JobApplication.js';
import { Partnership } from '../models/Partnership.js';
import { RecruitmentAgreement } from '../models/RecruitmentAgreement.js';
import { Placement } from '../models/Placement.js';
import { Invoice } from '../models/Invoice.js';
import { PaymentOrder } from '../models/PaymentOrder.js';
import { TeamMember } from '../models/TeamMember.js';
import { WebsiteContent } from '../models/WebsiteContent.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { BusinessDeal, DEAL_STAGES } from '../models/BusinessDeal.js';
import {
  FinancialTransaction,
  ACTIVE_REVENUE_CATEGORIES,
} from '../models/FinancialTransaction.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  updateEnquiryStatusSchema,
  assignEnquirySchema,
  enquiryNoteSchema,
  createJobSchema,
  partnershipSchema,
  companyContactSchema,
  createAgreementSchema,
  createPlacementSchema,
  updatePlacementSchema,
  operationalRecordSchema,
  applicationStatusSchema,
  scheduleInterviewSchema,
  updateInterviewSchema,
  adminCreateSchema,
  createDealSchema,
  updateDealSchema,
  createTransactionSchema,
  updateTransactionSchema,
} from '../validation/schemas.js';
import { escapeCsvCell, generateReferenceId } from '../services/idGenerator.js';
import { logActivity } from '../services/activityService.js';

const router = Router();

function buildEnquiryFilter(query = {}) {
  const filter = {};
  if (query.category && query.category !== 'ALL') filter.category = String(query.category);
  if (query.status && query.status !== 'ALL') filter.status = String(query.status);
  if (query.assignedTo && query.assignedTo !== 'ALL') filter.assignedTo = query.assignedTo;
  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(String(query.from));
    if (query.to) filter.createdAt.$lte = new Date(String(query.to));
  }
  if (query.search) {
    const escaped = String(query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { referenceId: regex },
      { contactName: regex },
      { email: regex },
      { organizationName: regex },
      { phone: regex },
    ];
  }
  return filter;
}

async function computeFinancialSummary() {
  const transactions = await FinancialTransaction.find({}).sort({ transactionDate: 1 }).lean();

  let receivedRevenue = 0;
  let pendingReceivables = 0;
  let totalExpenses = 0;
  let pendingExpenses = 0;

  const revenueByCategory = {};
  for (const cat of ACTIVE_REVENUE_CATEGORIES) revenueByCategory[cat] = 0;

  const monthlyMap = new Map();

  for (const tx of transactions) {
    const d = tx.transactionDate ? new Date(tx.transactionDate) : new Date(tx.createdAt);
    const monthKey = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' });
    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, { monthKey, label, revenue: 0, expenses: 0, profit: 0 });
    }
    const bucket = monthlyMap.get(monthKey);
    const amount = Number(tx.amount) || 0;
    const paid =
      tx.paymentStatus === 'RECEIVED' || tx.paymentStatus === 'PAID'
        ? amount
        : tx.paymentStatus === 'PARTIAL'
        ? Math.min(amount, Math.max(0, Number(tx.paidAmount) || 0))
        : 0;
    const remaining = Math.max(0, amount - paid);

    if (tx.type === 'REVENUE') {
      receivedRevenue += paid;
      pendingReceivables += remaining;
      revenueByCategory[tx.category] = (revenueByCategory[tx.category] || 0) + paid;
      bucket.revenue += paid;
    } else {
      totalExpenses += paid;
      pendingExpenses += remaining;
      bucket.expenses += paid;
    }
    bucket.profit = bucket.revenue - bucket.expenses;
  }

  return {
    transactionCount: transactions.length,
    receivedRevenue,
    pendingReceivables,
    totalExpenses,
    pendingExpenses,
    netProfit: receivedRevenue - totalExpenses,
    revenueByCategory,
    monthlySeries: Array.from(monthlyMap.values()),
  };
}

async function notifyCandidate(portalUserId, payload) {
  if (!portalUserId) return;
  await PortalUser.findByIdAndUpdate(portalUserId, {
    $push: {
      notifications: {
        title: payload.title,
        message: payload.message,
        type: payload.type || 'APPLICATION',
        relatedId: payload.relatedId || '',
        read: false,
        createdAt: new Date(),
      },
    },
  }).catch(() => {});
}

/* ============================================================
   RETIRED TRAINING ENDPOINTS
   ============================================================ */
router.all(['/courses*', '/registrations*'], requireAdmin('SUPER_ADMIN'), (_req, res) => {
  return res.status(410).json({
    message:
      'MMCG is exclusively a Placement and Recruitment company. Training modules are permanently retired.',
  });
});

/* ============================================================
   RECRUITMENT ANALYTICS OVERVIEW (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/analytics/overview', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const [
      statusCountsRaw,
      appStatusCountsRaw,
      publishedJobsCount,
      totalJobsCount,
      verifiedPlacementsCount,
      activeCompaniesCount,
      activeAgreementsCount,
      candidatesCount,
      recentEnquiries,
      recentActivities,
      applicationsWithInterviews,
      financialSummary,
      pendingInvoices,
      followUpEnquiries,
      founders,
    ] = await Promise.all([
      Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      JobApplication.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Job.countDocuments({ status: { $in: ['PUBLISHED', 'OPEN'] } }),
      Job.countDocuments({}),
      // STRICT: ONLY VERIFIED_PLACED placements count as completed placements
      Placement.countDocuments({ placementStatus: 'VERIFIED_PLACED' }),
      Partnership.countDocuments({ type: 'CORPORATE' }),
      RecruitmentAgreement.countDocuments({ status: 'ACTIVE' }),
      PortalUser.countDocuments({ role: { $in: ['CANDIDATE', 'STUDENT'] } }),
      Enquiry.find({})
        .populate('assignedTo', 'fullName role title')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      ActivityLog.find({}).sort({ createdAt: -1 }).limit(10).lean(),
      JobApplication.find({ 'interviews.0': { $exists: true } }).select('interviews').lean(),
      computeFinancialSummary(),
      Invoice.find({ status: { $in: ['PENDING', 'PARTIALLY_PAID'] } })
        .sort({ dueDate: 1, createdAt: -1 })
        .limit(5)
        .select('invoiceNumber organizationName totalAmount paidAmount status dueDate')
        .lean(),
      Enquiry.find({ status: { $in: ['NEW', 'FOLLOW_UP'] } })
        .sort({ followUpDate: 1, createdAt: -1 })
        .limit(5)
        .select('referenceId contactName category status followUpDate')
        .lean(),
      Admin.find({ isActive: true }).select('fullName role title email').lean(),
    ]);

    const statusMap = Object.fromEntries(statusCountsRaw.map((s) => [s._id, s.count]));
    const appMap = Object.fromEntries(appStatusCountsRaw.map((a) => [a._id, a.count]));
    const totalEnquiries = Object.values(statusMap).reduce((sum, n) => sum + n, 0);
    const totalApplications = Object.values(appMap).reduce((sum, n) => sum + n, 0);
    const scheduledInterviews = applicationsWithInterviews.reduce(
      (sum, a) => sum + (a.interviews || []).filter((i) => i.status === 'SCHEDULED' || i.status === 'RESCHEDULED').length,
      0
    );

    const pendingTasks = [
      ...followUpEnquiries.map((e) => ({
        id: `enq-${e._id}`,
        kind: 'ENQUIRY',
        title: `Follow up: ${e.contactName} (${e.referenceId})`,
        meta: `${e.category} · ${e.status}`,
        to: '/admin/enquiries',
      })),
      ...pendingInvoices.map((inv) => ({
        id: `inv-${inv._id}`,
        kind: 'INVOICE',
        title: `Pending invoice: ${inv.invoiceNumber} — ${inv.organizationName}`,
        meta: `Balance INR ${Math.max(0, (inv.totalAmount || 0) - (inv.paidAmount || 0)).toLocaleString('en-IN')}`,
        to: '/admin/payments',
      })),
    ];

    res.json({
      kpis: {
        publishedJobs: publishedJobsCount,
        totalJobs: totalJobsCount,
        totalApplications,
        shortlistedCount:
          (appMap.SHORTLISTED || 0) +
          (appMap.INTERVIEW_SCHEDULED || 0) +
          (appMap.INTERVIEWED || 0) +
          (appMap.SELECTED || 0) +
          (appMap.PLACED || 0),
        scheduledInterviews,
        verifiedPlacements: verifiedPlacementsCount,
        activeCompanies: activeCompaniesCount,
        activeAgreements: activeAgreementsCount,
        candidatesCount,
        totalEnquiries,
        newEnquiries: statusMap.NEW || 0,
        pendingEnquiries: (statusMap.ASSIGNED || 0) + (statusMap.FOLLOW_UP || 0),
        contactedLeads: statusMap.CONTACTED || 0,
        convertedLeads: statusMap.CONVERTED || 0,
        closedEnquiries: statusMap.CLOSED || 0,
      },
      applicationBreakdown: appStatusCountsRaw.map((a) => ({ status: a._id, count: a.count })),
      financialSummary,
      founders,
      recentEnquiries,
      recentActivities,
      pendingTasks,
    });
  } catch (err) {
    next(err);
  }
});

/* ============================================================
   ENQUIRIES CRM (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/enquiries', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const filter = buildEnquiryFilter(req.query);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const [enquiries, total] = await Promise.all([
      Enquiry.find(filter)
        .populate('assignedTo', 'fullName role title email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Enquiry.countDocuments(filter),
    ]);
    res.json({ enquiries, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
  } catch (err) {
    next(err);
  }
});

router.get('/enquiries/export/csv', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const filter = buildEnquiryFilter(req.query);
    const enquiries = await Enquiry.find(filter)
      .populate('assignedTo', 'fullName')
      .sort({ createdAt: -1 })
      .lean();
    const headers = [
      'Reference ID',
      'Category',
      'Status',
      'Contact Name',
      'Organization',
      'Email',
      'Phone',
      'Service / Role',
      'Industry',
      'Assigned To',
      'Message',
      'Created At',
    ];
    const rows = enquiries.map((e) =>
      [
        e.referenceId,
        e.category,
        e.status,
        e.contactName,
        e.organizationName || e.collegeName || '',
        e.email,
        e.phone,
        e.serviceRequired || e.interestedService || '',
        e.industry || '',
        e.assignedTo?.fullName || 'Unassigned',
        e.message,
        new Date(e.createdAt).toISOString(),
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="mmcg-enquiries.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

router.get('/enquiries/:id', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id)
      .populate('assignedTo', 'fullName role title email')
      .lean();
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' });
    res.json({ enquiry });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/enquiries/:id/status',
  requireAdmin('SUPER_ADMIN'),
  validateBody(updateEnquiryStatusSchema),
  async (req, res, next) => {
    try {
      const enquiry = await Enquiry.findById(req.params.id);
      if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' });
      enquiry.status = req.validatedBody.status;
      if (req.validatedBody.followUpDate !== undefined) {
        enquiry.followUpDate = req.validatedBody.followUpDate
          ? new Date(req.validatedBody.followUpDate)
          : null;
      }
      enquiry.statusHistory.push({
        status: req.validatedBody.status,
        note: req.validatedBody.note || `Status updated to ${req.validatedBody.status}.`,
        changedBy: req.admin._id,
        changedByName: req.admin.fullName,
        changedByRole: req.admin.role,
        changedAt: new Date(),
      });
      await enquiry.save();
      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'ENQUIRY_STATUS_UPDATED',
        targetType: 'Enquiry',
        targetId: enquiry.referenceId,
        summary: `${req.admin.fullName} updated enquiry ${enquiry.referenceId} to ${enquiry.status}`,
      });
      const updated = await Enquiry.findById(enquiry._id).populate('assignedTo', 'fullName role title email');
      res.json({ enquiry: updated });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/enquiries/:id/assign',
  requireAdmin('SUPER_ADMIN'),
  validateBody(assignEnquirySchema),
  async (req, res, next) => {
    try {
      const [enquiry, targetAdmin] = await Promise.all([
        Enquiry.findById(req.params.id),
        Admin.findById(req.validatedBody.adminId),
      ]);
      if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' });
      if (!targetAdmin || !targetAdmin.isActive) {
        return res.status(404).json({ message: 'Target founder account not found.' });
      }
      enquiry.assignedTo = targetAdmin._id;
      if (enquiry.status === 'NEW') enquiry.status = 'ASSIGNED';
      enquiry.statusHistory.push({
        status: enquiry.status,
        note: req.validatedBody.note || `Assigned to ${targetAdmin.fullName}.`,
        changedBy: req.admin._id,
        changedByName: req.admin.fullName,
        changedByRole: req.admin.role,
        changedAt: new Date(),
      });
      await enquiry.save();
      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'ENQUIRY_ASSIGNED',
        targetType: 'Enquiry',
        targetId: enquiry.referenceId,
        summary: `${req.admin.fullName} assigned ${enquiry.referenceId} to ${targetAdmin.fullName}`,
      });
      const updated = await Enquiry.findById(enquiry._id).populate('assignedTo', 'fullName role title email');
      res.json({ enquiry: updated });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/enquiries/:id/notes',
  requireAdmin('SUPER_ADMIN'),
  validateBody(enquiryNoteSchema),
  async (req, res, next) => {
    try {
      const enquiry = await Enquiry.findById(req.params.id);
      if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' });
      enquiry.notes.push({
        content: req.validatedBody.content,
        addedBy: req.admin._id,
        addedByName: req.admin.fullName,
        addedByRole: req.admin.role,
        createdAt: new Date(),
      });
      await enquiry.save();
      const updated = await Enquiry.findById(enquiry._id).populate('assignedTo', 'fullName role title email');
      res.status(201).json({ enquiry: updated });
    } catch (err) {
      next(err);
    }
  }
);

/* ============================================================
   JOBS CRUD (14-Field Mandate Management — Equal SUPER_ADMIN)
   ============================================================ */
router.get('/jobs', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'ALL') {
      filter.status =
        req.query.status === 'PUBLISHED'
          ? { $in: ['PUBLISHED', 'OPEN'] }
          : String(req.query.status);
    }
    const jobs = await Job.find(filter)
      .populate('company', 'organizationName industry location')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ jobs });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/jobs',
  requireAdmin('SUPER_ADMIN'),
  validateBody(createJobSchema),
  async (req, res, next) => {
    try {
      const data = req.validatedBody;
      let companyId = data.company || null;
      let companyName = data.companyName;
      if (companyId) {
        const comp = await Partnership.findById(companyId).select('organizationName').lean();
        if (comp) companyName = comp.organizationName;
      }

      const job = await Job.create({
        title: data.title,
        company: companyId,
        companyName,
        department: data.department || '',
        location: data.location || '',
        mode: data.mode || 'On-site',
        employmentType: data.employmentType || 'FULL_TIME',
        type: data.type || data.employmentType || 'FULL_TIME',
        experienceRequired: data.experienceRequired || '',
        qualification: data.qualification || '',
        eligibility: data.eligibility || data.qualification || '',
        skills: data.skills || [],
        salaryRange: data.salaryRange || '',
        stipendOrCtc: data.stipendOrCtc || data.salaryRange || '',
        vacancies: data.vacancies || 1,
        description: data.description,
        applicationDeadline: data.applicationDeadline ? new Date(data.applicationDeadline) : null,
        status: data.status || 'PUBLISHED',
        postedByAdmin: req.admin._id,
      });

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'JOB_CREATED',
        targetType: 'Job',
        targetId: job._id,
        summary: `${req.admin.fullName} created job "${job.title}" (${job.companyName}) [${job.status}]`,
      });
      res.status(201).json({ job });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/jobs/:id',
  requireAdmin('SUPER_ADMIN'),
  validateBody(createJobSchema.partial()),
  async (req, res, next) => {
    try {
      const updates = { ...req.validatedBody };
      if (updates.applicationDeadline !== undefined) {
        updates.applicationDeadline = updates.applicationDeadline
          ? new Date(updates.applicationDeadline)
          : null;
      }
      if (updates.employmentType && !updates.type) {
        updates.type = updates.employmentType;
      }
      if (updates.salaryRange && !updates.stipendOrCtc) {
        updates.stipendOrCtc = updates.salaryRange;
      }
      if (updates.qualification && !updates.eligibility) {
        updates.eligibility = updates.qualification;
      }
      const job = await Job.findByIdAndUpdate(
        req.params.id,
        { $set: updates },
        { new: true, runValidators: true }
      );
      if (!job) return res.status(404).json({ message: 'Job listing not found.' });

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'JOB_UPDATED',
        targetType: 'Job',
        targetId: job._id,
        summary: `${req.admin.fullName} updated job "${job.title}" [${job.status}]`,
      });
      res.json({ job });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/jobs/:id', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job listing not found.' });
    await logActivity({
      actorType: 'ADMIN',
      actorId: req.admin._id,
      actorName: req.admin.fullName,
      actorRole: req.admin.role,
      action: 'JOB_DELETED',
      targetType: 'Job',
      targetId: req.params.id,
      summary: `${req.admin.fullName} deleted job "${job.title}"`,
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

/* ============================================================
   APPLICATIONS & INTERVIEW SCHEDULING (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/applications', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'ALL') filter.status = String(req.query.status);
    if (req.query.jobId && req.query.jobId !== 'ALL') filter.job = req.query.jobId;
    const applications = await JobApplication.find(filter)
      .populate('job', 'title companyName company department location mode salaryRange')
      .populate('portalUser', 'fullName email phone location qualification totalExperience resumeFile.fileName resumeUrl')
      .populate('placement', 'placementCode placementStatus invoiceStatus paymentStatus')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ applications });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/applications/:id/status',
  requireAdmin('SUPER_ADMIN'),
  validateBody(applicationStatusSchema),
  async (req, res, next) => {
    try {
      const application = await JobApplication.findById(req.params.id).populate('job', 'title companyName');
      if (!application) return res.status(404).json({ message: 'Application not found.' });

      application.status = req.validatedBody.status;
      application.statusHistory.push({
        status: req.validatedBody.status,
        note: req.validatedBody.note || `Updated to ${req.validatedBody.status.replace(/_/g, ' ')}.`,
        changedByLabel: req.admin.fullName,
        changedAt: new Date(),
      });
      await application.save();

      await notifyCandidate(application.portalUser, {
        title: `Application ${application.referenceId}: ${req.validatedBody.status.replace(/_/g, ' ')}`,
        message: `Your application for "${application.job?.title || application.roleInterest || 'Open Role'}" has moved to ${req.validatedBody.status.replace(/_/g, ' ')}.${req.validatedBody.note ? ` Note: ${req.validatedBody.note}` : ''}`,
        type: 'APPLICATION',
        relatedId: application.referenceId,
      });

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'APPLICATION_STATUS_UPDATED',
        targetType: 'JobApplication',
        targetId: application.referenceId,
        summary: `${req.admin.fullName} moved ${application.referenceId} (${application.fullName}) to ${application.status}`,
      });

      res.json({ application });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/applications/:id/interviews',
  requireAdmin('SUPER_ADMIN'),
  validateBody(scheduleInterviewSchema),
  async (req, res, next) => {
    try {
      const application = await JobApplication.findById(req.params.id).populate('job', 'title companyName');
      if (!application) return res.status(404).json({ message: 'Application not found.' });

      const round = {
        roundName: req.validatedBody.roundName,
        scheduledAt: new Date(req.validatedBody.scheduledAt),
        mode: req.validatedBody.mode,
        locationOrLink: req.validatedBody.locationOrLink || '',
        interviewerName: req.validatedBody.interviewerName || '',
        feedback: req.validatedBody.feedback || '',
        status: 'SCHEDULED',
        result: 'PENDING',
        scheduledByName: req.admin.fullName,
        createdAt: new Date(),
      };
      application.interviews.push(round);
      application.status = 'INTERVIEW_SCHEDULED';
      application.statusHistory.push({
        status: 'INTERVIEW_SCHEDULED',
        note: `Scheduled ${round.roundName} (${round.mode}) on ${round.scheduledAt.toLocaleString()}.`,
        changedByLabel: req.admin.fullName,
        changedAt: new Date(),
      });
      await application.save();

      await notifyCandidate(application.portalUser, {
        title: `Interview Scheduled: ${round.roundName}`,
        message: `Your ${round.roundName} (${round.mode}) for "${application.job?.title || application.roleInterest}" is scheduled for ${round.scheduledAt.toLocaleString()}.`,
        type: 'INTERVIEW',
        relatedId: application.referenceId,
      });

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'INTERVIEW_SCHEDULED',
        targetType: 'JobApplication',
        targetId: application.referenceId,
        summary: `${req.admin.fullName} scheduled ${round.roundName} for ${application.fullName} (${application.referenceId})`,
      });

      res.status(201).json({ application });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/applications/:id/interviews/:interviewId',
  requireAdmin('SUPER_ADMIN'),
  validateBody(updateInterviewSchema),
  async (req, res, next) => {
    try {
      const application = await JobApplication.findById(req.params.id).populate('job', 'title');
      if (!application) return res.status(404).json({ message: 'Application not found.' });
      const round = application.interviews.id(req.params.interviewId);
      if (!round) return res.status(404).json({ message: 'Interview round not found.' });

      if (req.validatedBody.status) round.status = req.validatedBody.status;
      if (req.validatedBody.result) round.result = req.validatedBody.result;
      if (req.validatedBody.feedback !== undefined) round.feedback = req.validatedBody.feedback;
      if (req.validatedBody.scheduledAt) round.scheduledAt = new Date(req.validatedBody.scheduledAt);
      if (req.validatedBody.locationOrLink !== undefined) {
        round.locationOrLink = req.validatedBody.locationOrLink;
      }

      if (req.validatedBody.status === 'COMPLETED' && !['SELECTED', 'PLACED', 'REJECTED'].includes(application.status)) {
        application.status = 'INTERVIEWED';
        application.statusHistory.push({
          status: 'INTERVIEWED',
          note: `${round.roundName} completed — Result: ${round.result}.`,
          changedByLabel: req.admin.fullName,
          changedAt: new Date(),
        });
      }
      await application.save();

      await notifyCandidate(application.portalUser, {
        title: `Interview Update: ${round.roundName}`,
        message: `Round "${round.roundName}" for ${application.job?.title || 'your role'} — Status: ${round.status}, Result: ${round.result}.`,
        type: 'INTERVIEW',
        relatedId: application.referenceId,
      });

      res.json({ application });
    } catch (err) {
      next(err);
    }
  }
);

/* ============================================================
   PLACEMENTS MANAGEMENT (Verified-Only Counting — Equal SUPER_ADMIN)
   ============================================================ */
router.get('/placements', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const placements = await Placement.find({})
      .populate('agreement', 'agreementCode title feeType fixedFeeAmount percentageRate')
      .populate('invoice', 'invoiceNumber totalAmount paidAmount status')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ placements });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/placements',
  requireAdmin('SUPER_ADMIN'),
  validateBody(createPlacementSchema),
  async (req, res, next) => {
    try {
      const data = req.validatedBody;
      let feeType = data.feeType || 'CUSTOM';
      let feePercentage = data.feePercentage ?? null;
      let recruitmentFee = Number(data.recruitmentFee ?? 0);

      // Compute strictly from explicit employer agreement when linked — NEVER auto-assume a rate!
      if (data.agreement) {
        const agreement = await RecruitmentAgreement.findById(data.agreement).lean();
        if (!agreement) {
          return res.status(404).json({ message: 'Selected recruitment agreement not found.' });
        }
        feeType = agreement.feeType;
        if (agreement.feeType === 'FIXED') {
          recruitmentFee = Number(agreement.fixedFeeAmount || 0);
          feePercentage = null;
        } else if (agreement.feeType === 'PERCENTAGE') {
          feePercentage = Number(agreement.percentageRate || 0);
          if (data.offeredAnnualCtc && data.offeredAnnualCtc > 0) {
            recruitmentFee = Math.round((Number(data.offeredAnnualCtc) * feePercentage) / 100);
          } else if (data.recruitmentFee === undefined) {
            return res.status(400).json({
              message:
                'Offered annual CTC is required to calculate the fee for a PERCENTAGE-based agreement.',
            });
          }
        }
      }

      const placement = await Placement.create({
        placementCode: generateReferenceId('PLC'),
        application: data.application || undefined,
        candidate: data.candidate || null,
        candidateName: data.candidateName,
        candidateEmail: data.candidateEmail || '',
        company: data.company || null,
        companyName: data.companyName,
        job: data.job || null,
        jobTitle: data.jobTitle,
        agreement: data.agreement || null,
        offeredAnnualCtc: data.offeredAnnualCtc ?? null,
        feeType,
        feePercentage,
        recruitmentFee,
        joiningDate: data.joiningDate ? new Date(data.joiningDate) : null,
        placementStatus: data.placementStatus || 'OFFER_ACCEPTED',
        notes: data.notes || '',
        verifiedBy: data.placementStatus === 'VERIFIED_PLACED' ? req.admin._id : null,
        verifiedByName: data.placementStatus === 'VERIFIED_PLACED' ? req.admin.fullName : '',
        verifiedAt: data.placementStatus === 'VERIFIED_PLACED' ? new Date() : null,
      });

      if (data.application) {
        await JobApplication.findByIdAndUpdate(data.application, {
          $set: {
            placement: placement._id,
            status: data.placementStatus === 'VERIFIED_PLACED' ? 'PLACED' : 'SELECTED',
          },
          $push: {
            statusHistory: {
              status: data.placementStatus === 'VERIFIED_PLACED' ? 'PLACED' : 'SELECTED',
              note: `Placement record ${placement.placementCode} created (${placement.placementStatus}).`,
              changedByLabel: req.admin.fullName,
              changedAt: new Date(),
            },
          },
        });
      }

      await notifyCandidate(data.candidate, {
        title: `Placement Update: ${placement.jobTitle}`,
        message: `Your placement record with ${placement.companyName} (${placement.placementCode}) has status ${placement.placementStatus.replace(/_/g, ' ')}.`,
        type: 'PLACEMENT',
        relatedId: placement.placementCode,
      });

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'PLACEMENT_CREATED',
        targetType: 'Placement',
        targetId: placement.placementCode,
        summary: `${req.admin.fullName} recorded placement ${placement.placementCode} (${placement.candidateName} at ${placement.companyName}) [${placement.placementStatus}]`,
      });

      res.status(201).json({ placement });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/placements/:id',
  requireAdmin('SUPER_ADMIN'),
  validateBody(updatePlacementSchema),
  async (req, res, next) => {
    try {
      const placement = await Placement.findById(req.params.id);
      if (!placement) return res.status(404).json({ message: 'Placement record not found.' });

      const data = req.validatedBody;
      if (data.offeredAnnualCtc !== undefined) placement.offeredAnnualCtc = data.offeredAnnualCtc;
      if (data.feeType !== undefined) placement.feeType = data.feeType;
      if (data.feePercentage !== undefined) placement.feePercentage = data.feePercentage;
      if (data.recruitmentFee !== undefined) placement.recruitmentFee = data.recruitmentFee;
      if (data.joiningDate !== undefined) {
        placement.joiningDate = data.joiningDate ? new Date(data.joiningDate) : null;
      }
      if (data.notes !== undefined) placement.notes = data.notes;
      if (data.placementStatus) {
        placement.placementStatus = data.placementStatus;
        if (data.placementStatus === 'VERIFIED_PLACED' && !placement.verifiedAt) {
          placement.verifiedBy = req.admin._id;
          placement.verifiedByName = req.admin.fullName;
          placement.verifiedAt = new Date();
        }
        if (placement.application && data.placementStatus === 'VERIFIED_PLACED') {
          await JobApplication.findByIdAndUpdate(placement.application, {
            $set: { status: 'PLACED' },
          });
        }
      }
      await placement.save();

      await notifyCandidate(placement.candidate, {
        title: `Placement Status: ${placement.placementStatus.replace(/_/g, ' ')}`,
        message: `Your placement at ${placement.companyName} (${placement.jobTitle}) is now ${placement.placementStatus.replace(/_/g, ' ')}.`,
        type: 'PLACEMENT',
        relatedId: placement.placementCode,
      });

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'PLACEMENT_UPDATED',
        targetType: 'Placement',
        targetId: placement.placementCode,
        summary: `${req.admin.fullName} updated placement ${placement.placementCode} to ${placement.placementStatus}`,
      });

      res.json({ placement });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/placements/:id/generate-invoice', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const placement = await Placement.findById(req.params.id);
    if (!placement) return res.status(404).json({ message: 'Placement record not found.' });
    if (placement.invoice) {
      return res.status(409).json({ message: 'An invoice has already been generated for this placement.' });
    }
    if (!placement.recruitmentFee || placement.recruitmentFee <= 0) {
      return res.status(400).json({
        message:
          'Please set an explicit agreed recruitment fee (> 0) on this placement before generating a company invoice.',
      });
    }

    let payerEmail = req.body?.payerEmail || '';
    let payerName = req.body?.payerName || placement.companyName;
    let payerUser = null;
    if (placement.company) {
      const comp = await Partnership.findById(placement.company).lean();
      if (comp) {
        payerEmail = payerEmail || comp.officialEmail;
        payerName = req.body?.payerName || comp.contactPerson || comp.organizationName;
        payerUser = comp.portalUser || null;
      }
    }
    if (!payerEmail) {
      return res.status(400).json({ message: 'Employer billing email is required to generate an invoice.' });
    }

    const category =
      placement.feeType === 'FIXED'
        ? 'FIXED_FEE_PLACEMENT'
        : placement.feeType === 'PERCENTAGE'
        ? 'PERCENTAGE_FEE_PLACEMENT'
        : 'RECRUITMENT_FEE';

    const invoice = await Invoice.create({
      invoiceNumber: generateReferenceId('INV'),
      payerType: 'CORPORATE',
      category,
      payerUser,
      linkedCompany: placement.company || null,
      linkedAgreement: placement.agreement || null,
      linkedPlacement: placement._id,
      payerName,
      payerEmail: payerEmail.toLowerCase(),
      organizationName: placement.companyName,
      title: `Recruitment Fee — ${placement.jobTitle} (${placement.candidateName})`,
      description: `Placement Code: ${placement.placementCode} · Fee Type: ${placement.feeType}${placement.feePercentage ? ` (${placement.feePercentage}%)` : ''}`,
      totalAmount: placement.recruitmentFee,
      paidAmount: 0,
      allowPartialPayment: true,
      status: 'PENDING',
      createdBy: req.admin._id,
      createdByName: req.admin.fullName,
    });

    placement.invoice = invoice._id;
    placement.invoiceStatus = 'PENDING';
    await placement.save();

    await logActivity({
      actorType: 'ADMIN',
      actorId: req.admin._id,
      actorName: req.admin.fullName,
      actorRole: req.admin.role,
      action: 'PLACEMENT_INVOICED',
      targetType: 'Invoice',
      targetId: invoice.invoiceNumber,
      summary: `${req.admin.fullName} generated company invoice ${invoice.invoiceNumber} (INR ${invoice.totalAmount}) for placement ${placement.placementCode}`,
    });

    res.status(201).json({ invoice, placement });
  } catch (err) {
    next(err);
  }
});

/* ============================================================
   COMPANIES, CONTACTS & AGREEMENTS (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/partnerships', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const filter = req.query.type && req.query.type !== 'ALL' ? { type: String(req.query.type) } : {};
    const partnerships = await Partnership.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ partnerships });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/partnerships',
  requireAdmin('SUPER_ADMIN'),
  validateBody(partnershipSchema),
  async (req, res, next) => {
    try {
      const partnership = await Partnership.create({
        ...req.validatedBody,
        type: 'CORPORATE',
        managedBy: req.admin._id,
      });
      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'COMPANY_CREATED',
        targetType: 'Partnership',
        targetId: partnership._id,
        summary: `${req.admin.fullName} added company "${partnership.organizationName}"`,
      });
      res.status(201).json({ partnership });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/partnerships/:id',
  requireAdmin('SUPER_ADMIN'),
  validateBody(partnershipSchema.partial()),
  async (req, res, next) => {
    try {
      const partnership = await Partnership.findByIdAndUpdate(
        req.params.id,
        { $set: req.validatedBody },
        { new: true, runValidators: true }
      );
      if (!partnership) return res.status(404).json({ message: 'Company record not found.' });
      res.json({ partnership });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/partnerships/:id/contacts',
  requireAdmin('SUPER_ADMIN'),
  validateBody(companyContactSchema),
  async (req, res, next) => {
    try {
      const company = await Partnership.findById(req.params.id);
      if (!company) return res.status(404).json({ message: 'Company not found.' });
      company.contacts.push(req.validatedBody);
      await company.save();
      res.status(201).json({ company });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/companies/:id/summary', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const company = await Partnership.findById(req.params.id).lean();
    if (!company) return res.status(404).json({ message: 'Company not found.' });

    const nameRegex = new RegExp(`^${company.organizationName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    const [jobs, agreements, placements, invoices, enquiries, payments] = await Promise.all([
      Job.find({ $or: [{ company: company._id }, { companyName: nameRegex }] }).sort({ createdAt: -1 }).lean(),
      RecruitmentAgreement.find({ $or: [{ company: company._id }, { companyName: nameRegex }] }).sort({ createdAt: -1 }).lean(),
      Placement.find({ $or: [{ company: company._id }, { companyName: nameRegex }] }).sort({ createdAt: -1 }).lean(),
      Invoice.find({ $or: [{ linkedCompany: company._id }, { organizationName: nameRegex }] }).sort({ createdAt: -1 }).lean(),
      Enquiry.find({ $or: [{ organizationName: nameRegex }, { email: company.officialEmail }] }).sort({ createdAt: -1 }).lean(),
      PaymentOrder.find({ organizationName: nameRegex }).sort({ createdAt: -1 }).lean(),
    ]);

    res.json({ company, jobs, agreements, placements, invoices, enquiries, payments });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/partnerships/:id/records',
  requireAdmin('SUPER_ADMIN'),
  validateBody(operationalRecordSchema),
  async (req, res, next) => {
    try {
      const partnership = await Partnership.findById(req.params.id);
      if (!partnership) return res.status(404).json({ message: 'Company not found.' });
      if (req.validatedBody.recordType === 'AGREEMENT') {
        partnership.agreements.push({
          title: req.validatedBody.title,
          documentType: req.validatedBody.documentType || 'Recruitment Agreement',
          status: req.validatedBody.status || 'DRAFT',
          signedDate: req.validatedBody.signedDate || '',
          documentUrl: req.validatedBody.documentUrl || '',
        });
      }
      await partnership.save();
      res.status(201).json({ partnership });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/agreements', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const agreements = await RecruitmentAgreement.find({})
      .populate('company', 'organizationName industry officialEmail')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ agreements });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/agreements',
  requireAdmin('SUPER_ADMIN'),
  validateBody(createAgreementSchema),
  async (req, res, next) => {
    try {
      const data = req.validatedBody;
      let companyName = data.companyName;
      if (data.company) {
        const comp = await Partnership.findById(data.company).select('organizationName').lean();
        if (comp) companyName = comp.organizationName;
      }

      const agreement = await RecruitmentAgreement.create({
        agreementCode: generateReferenceId('AGR'),
        company: data.company || null,
        companyName,
        title: data.title,
        feeType: data.feeType,
        fixedFeeAmount: data.feeType === 'FIXED' ? data.fixedFeeAmount : null,
        percentageRate: data.feeType === 'PERCENTAGE' ? data.percentageRate : null,
        replacementGuaranteeDays: data.replacementGuaranteeDays ?? 60,
        paymentTermsDays: data.paymentTermsDays ?? 30,
        effectiveDate: data.effectiveDate ? new Date(data.effectiveDate) : null,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
        documentUrl: data.documentUrl || '',
        termsSummary: data.termsSummary || '',
        status: data.status || 'ACTIVE',
        createdBy: req.admin._id,
        createdByName: req.admin.fullName,
      });

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'AGREEMENT_CREATED',
        targetType: 'RecruitmentAgreement',
        targetId: agreement.agreementCode,
        summary: `${req.admin.fullName} created ${agreement.feeType} agreement ${agreement.agreementCode} for ${agreement.companyName}`,
      });

      res.status(201).json({ agreement });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/agreements/:id',
  requireAdmin('SUPER_ADMIN'),
  validateBody(createAgreementSchema.innerType().partial()),
  async (req, res, next) => {
    try {
      const agreement = await RecruitmentAgreement.findByIdAndUpdate(
        req.params.id,
        { $set: req.validatedBody },
        { new: true, runValidators: true }
      );
      if (!agreement) return res.status(404).json({ message: 'Agreement not found.' });
      res.json({ agreement });
    } catch (err) {
      next(err);
    }
  }
);

/* ============================================================
   CANDIDATES & PROTECTED RESUME ACCESS (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/candidates', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const [users, applications, placements] = await Promise.all([
      PortalUser.find({ role: { $in: ['CANDIDATE', 'STUDENT'] } }).sort({ createdAt: -1 }).lean(),
      JobApplication.find({}).populate('job', 'title companyName').lean(),
      Placement.find({}).lean(),
    ]);

    const candidates = users.map((u) => ({
      ...u,
      applications: applications.filter((a) => String(a.portalUser) === String(u._id)),
      placements: placements.filter((p) => String(p.candidate) === String(u._id)),
    }));
    res.json({ candidates });
  } catch (err) {
    next(err);
  }
});

router.get('/candidates/:id/resume', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const candidate = await PortalUser.findById(req.params.id)
      .select('+resumeFile.data resumeFile resumeUrl fullName')
      .lean();
    if (!candidate) return res.status(404).json({ message: 'Candidate not found.' });
    if (!candidate.resumeFile?.fileName && !candidate.resumeUrl) {
      return res.status(404).json({ message: 'No resume uploaded for this candidate.' });
    }
    res.json({
      candidateName: candidate.fullName,
      resumeFile: candidate.resumeFile || null,
      resumeUrl: candidate.resumeUrl || '',
    });
  } catch (err) {
    next(err);
  }
});

/* ============================================================
   FINANCE LEDGER (Employer Recruitment Revenue Only — Equal SUPER_ADMIN)
   ============================================================ */
router.get('/finance/summary', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const summary = await computeFinancialSummary();
    res.json(summary);
  } catch (err) {
    next(err);
  }
});

router.get('/finance/transactions', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.type && req.query.type !== 'ALL') filter.type = String(req.query.type);
    if (req.query.paymentStatus && req.query.paymentStatus !== 'ALL') {
      filter.paymentStatus = String(req.query.paymentStatus);
    }
    const transactions = await FinancialTransaction.find(filter)
      .sort({ transactionDate: -1, createdAt: -1 })
      .lean();
    res.json({ transactions });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/finance/transactions',
  requireAdmin('SUPER_ADMIN'),
  validateBody(createTransactionSchema),
  async (req, res, next) => {
    try {
      const data = req.validatedBody;
      const paidAmount =
        data.paymentStatus === 'RECEIVED' || data.paymentStatus === 'PAID'
          ? data.amount
          : data.paymentStatus === 'PARTIAL'
          ? Math.min(data.amount, Number(data.paidAmount) || 0)
          : 0;
      const tx = await FinancialTransaction.create({
        transactionCode: generateReferenceId('FIN'),
        ...data,
        paidAmount,
        transactionDate: data.transactionDate ? new Date(data.transactionDate) : new Date(),
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        recordedBy: req.admin._id,
        recordedByName: req.admin.fullName,
      });
      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'TRANSACTION_RECORDED',
        targetType: 'FinancialTransaction',
        targetId: tx.transactionCode,
        summary: `${req.admin.fullName} recorded ${tx.type} (${tx.category}) INR ${tx.amount} — ${tx.clientOrVendorName}`,
      });
      res.status(201).json({ transaction: tx });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/finance/transactions/:id',
  requireAdmin('SUPER_ADMIN'),
  validateBody(updateTransactionSchema),
  async (req, res, next) => {
    try {
      const tx = await FinancialTransaction.findById(req.params.id);
      if (!tx) return res.status(404).json({ message: 'Transaction not found.' });
      Object.entries(req.validatedBody).forEach(([k, v]) => {
        if (v !== undefined) tx[k] = k === 'dueDate' ? (v ? new Date(v) : null) : v;
      });
      if (tx.paymentStatus === 'RECEIVED' || tx.paymentStatus === 'PAID') {
        tx.paidAmount = tx.amount;
      }
      await tx.save();
      res.json({ transaction: tx });
    } catch (err) {
      next(err);
    }
  }
);

/* ============================================================
   BUSINESS DEALS (Retained for Pipeline Continuity)
   ============================================================ */
router.get('/deals', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const deals = await BusinessDeal.find({})
      .populate('assignedFounder', 'fullName email')
      .sort({ updatedAt: -1 })
      .lean();
    res.json({ deals, stages: DEAL_STAGES });
  } catch (err) {
    next(err);
  }
});

router.post('/deals', requireAdmin('SUPER_ADMIN'), validateBody(createDealSchema), async (req, res, next) => {
  try {
    const deal = await BusinessDeal.create({
      referenceId: generateReferenceId('DL'),
      ...req.validatedBody,
      nextTaskDue: req.validatedBody.nextTaskDue ? new Date(req.validatedBody.nextTaskDue) : null,
      stageHistory: [{ stage: req.validatedBody.stage || 'ENQUIRY', note: req.validatedBody.note || '', changedByName: req.admin.fullName, changedAt: new Date() }],
    });
    res.status(201).json({ deal });
  } catch (err) {
    next(err);
  }
});

router.patch('/deals/:id', requireAdmin('SUPER_ADMIN'), validateBody(updateDealSchema), async (req, res, next) => {
  try {
    const deal = await BusinessDeal.findByIdAndUpdate(req.params.id, { $set: req.validatedBody }, { new: true });
    if (!deal) return res.status(404).json({ message: 'Deal not found.' });
    res.json({ deal });
  } catch (err) {
    next(err);
  }
});

/* ============================================================
   DOWNLOADABLE CSV REPORTS (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/reports/export/:type', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const type = String(req.params.type || '').toLowerCase();
    let headers = [];
    let rows = [];
    let filename = `mmcg-${type}-report.csv`;

    if (type === 'applications') {
      const apps = await JobApplication.find({}).populate('job', 'title companyName').sort({ createdAt: -1 }).lean();
      headers = ['Reference ID', 'Candidate', 'Email', 'Phone', 'Job Title', 'Company', 'Experience', 'Status', 'Interviews', 'Resume', 'Applied At'];
      rows = apps.map((a) => [
        a.referenceId,
        a.fullName,
        a.email,
        a.mobile,
        a.job?.title || a.roleInterest || '',
        a.job?.companyName || '',
        a.experience || '',
        a.status,
        (a.interviews || []).length,
        a.resumeFileName || a.resumeUrl || '',
        new Date(a.createdAt).toISOString(),
      ]);
    } else if (type === 'placements') {
      const plcs = await Placement.find({}).sort({ createdAt: -1 }).lean();
      headers = ['Placement Code', 'Candidate', 'Employer', 'Job Title', 'Status', 'Fee Type', 'Offered CTC (INR)', 'Fee %', 'Recruitment Fee (INR)', 'Joining Date', 'Invoice Status', 'Payment Status'];
      rows = plcs.map((p) => [
        p.placementCode,
        p.candidateName,
        p.companyName,
        p.jobTitle,
        p.placementStatus,
        p.feeType,
        p.offeredAnnualCtc ?? '',
        p.feePercentage ?? '',
        p.recruitmentFee || 0,
        p.joiningDate ? new Date(p.joiningDate).toISOString().slice(0, 10) : '',
        p.invoiceStatus,
        p.paymentStatus,
      ]);
    } else if (type === 'finance') {
      const txs = await FinancialTransaction.find({}).sort({ transactionDate: -1 }).lean();
      headers = ['Code', 'Invoice No', 'Type', 'Category', 'Employer / Vendor', 'Amount (INR)', 'Paid Amount (INR)', 'Status', 'Method', 'Date', 'Recorded By', 'Notes'];
      rows = txs.map((t) => [
        t.transactionCode,
        t.invoiceNumber,
        t.type,
        t.category,
        t.clientOrVendorName,
        t.amount,
        t.paidAmount,
        t.paymentStatus,
        t.paymentMethod,
        new Date(t.transactionDate).toISOString().slice(0, 10),
        t.recordedByName,
        t.notes,
      ]);
    } else if (type === 'candidates') {
      const users = await PortalUser.find({ role: { $in: ['CANDIDATE', 'STUDENT'] } }).sort({ createdAt: -1 }).lean();
      headers = ['Full Name', 'Email', 'Phone', 'Location', 'Headline', 'Experience', 'Qualification', 'Skills', 'Resume Uploaded', 'Status'];
      rows = users.map((u) => [
        u.fullName,
        u.email,
        u.phone,
        u.location,
        u.headline || '',
        u.totalExperience || '',
        u.qualification || u.academicInfo?.degree || '',
        (u.skills || []).join('; '),
        u.resumeFile?.fileName || u.resumeUrl || '',
        u.accountStatus,
      ]);
    } else {
      return res.status(400).json({ message: 'Unknown report type.' });
    }

    const csv = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))].join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(csv);
  } catch (err) {
    return next(err);
  }
});

/* ============================================================
   USERS, TEAM, CONTENT & ACTIVITY LOGS (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/founders', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const founders = await Admin.find({ isActive: true })
      .select('fullName role title email')
      .sort({ createdAt: 1 })
      .lean();
    res.json({ founders });
  } catch (err) {
    next(err);
  }
});

router.get('/users', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const [admins, portalUsers] = await Promise.all([
      Admin.find({}).sort({ createdAt: 1 }).lean(),
      PortalUser.find({}).sort({ createdAt: -1 }).lean(),
    ]);
    res.json({ admins, portalUsers });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/users/admins',
  requireAdmin('SUPER_ADMIN'),
  validateBody(adminCreateSchema),
  async (req, res, next) => {
    try {
      const data = req.validatedBody;
      const passwordHash = await bcrypt.hash(data.password, 12);
      const admin = await Admin.create({
        fullName: data.fullName,
        email: data.email,
        passwordHash,
        role: 'SUPER_ADMIN',
        title: data.title || 'Co-Founder & Super Admin',
      });
      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'ADMIN_CREATED',
        targetType: 'Admin',
        targetId: admin._id,
        summary: `${req.admin.fullName} added Super Admin account for ${admin.fullName}`,
      });
      res.status(201).json({ admin: admin.toJSON() });
    } catch (err) {
      next(err);
    }
  }
);

router.patch('/users/portal/:id/status', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const nextStatus = req.body?.accountStatus;
    if (!['ACTIVE', 'SUSPENDED'].includes(nextStatus)) {
      return res.status(400).json({ message: 'Invalid account status.' });
    }
    const user = await PortalUser.findByIdAndUpdate(
      req.params.id,
      { $set: { accountStatus: nextStatus } },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'Portal user not found.' });
    res.json({ user: user.toJSON() });
  } catch (err) {
    next(err);
  }
});

router.get('/team', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const members = await TeamMember.find({}).sort({ displayOrder: 1 }).lean();
    res.json({ members });
  } catch (err) {
    next(err);
  }
});

router.get('/content', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const content = await WebsiteContent.find({}).sort({ section: 1 }).lean();
    res.json({ content });
  } catch (err) {
    next(err);
  }
});

router.get('/activity-logs', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
    const [logs, total] = await Promise.all([
      ActivityLog.find({}).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      ActivityLog.countDocuments({}),
    ]);
    res.json({ logs, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
  } catch (err) {
    next(err);
  }
});

export default router;

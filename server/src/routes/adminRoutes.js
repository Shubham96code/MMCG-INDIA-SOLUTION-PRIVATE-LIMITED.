import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';
import { PortalUser } from '../models/PortalUser.js';
import { Enquiry } from '../models/Enquiry.js';
import { Course } from '../models/Course.js';
import { TrainingRegistration } from '../models/TrainingRegistration.js';
import { Job } from '../models/Job.js';
import { JobApplication } from '../models/JobApplication.js';
import { Partnership } from '../models/Partnership.js';
import { TeamMember } from '../models/TeamMember.js';
import { WebsiteContent } from '../models/WebsiteContent.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { BusinessDeal, DEAL_STAGES } from '../models/BusinessDeal.js';
import { FinancialTransaction, REVENUE_CATEGORIES } from '../models/FinancialTransaction.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  updateEnquiryStatusSchema,
  assignEnquirySchema,
  enquiryNoteSchema,
  createCourseSchema,
  createJobSchema,
  partnershipSchema,
  operationalRecordSchema,
  applicationStatusSchema,
  adminCreateSchema,
  createDealSchema,
  updateDealSchema,
  createTransactionSchema,
  updateTransactionSchema,
  issueCertificateSchema,
} from '../validation/schemas.js';
import { escapeCsvCell, generateReferenceId, slugify } from '../services/idGenerator.js';
import { logActivity } from '../services/activityService.js';

const router = Router();

// All four founders hold identical SUPER_ADMIN access — no role-based enquiry scoping.
function buildEnquiryFilter(query = {}) {
  const filter = {};
  if (query.category && query.category !== 'ALL') {
    filter.category = String(query.category);
  }
  if (query.status && query.status !== 'ALL') {
    filter.status = String(query.status);
  }
  if (query.assignedTo && query.assignedTo !== 'ALL') {
    filter.assignedTo = query.assignedTo;
  }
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
      { topicOrSkill: regex },
    ];
  }
  return filter;
}

/**
 * Strictly computes financial metrics from verified FinancialTransaction documents only.
 * Enquiries and BusinessDeal.proposedValue are NEVER counted as revenue.
 */
async function computeFinancialSummary() {
  const transactions = await FinancialTransaction.find({}).sort({ transactionDate: 1 }).lean();

  let receivedRevenue = 0;
  let pendingReceivables = 0;
  let totalExpenses = 0;
  let pendingExpenses = 0;

  const revenueByCategory = {};
  for (const cat of REVENUE_CATEGORIES) {
    revenueByCategory[cat] = 0;
  }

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

function appendOperationalRecord(partnership, body) {
  switch (body.recordType) {
    case 'STUDENT_RECORD':
      partnership.studentRecords.push({
        studentName: body.studentName,
        email: body.email || '',
        branch: body.branch || '',
        graduationYear: body.graduationYear || '',
        status: body.status || 'ENROLLED',
      });
      return `Added student record "${body.studentName}"`;
    case 'TRAINING_BATCH':
      partnership.trainingBatches.push({
        batchName: body.batchName,
        courseTitle: body.courseTitle || '',
        startDate: body.startDate || '',
        endDate: body.endDate || '',
        studentCount: body.studentCount || 0,
        status: body.status || 'PLANNED',
      });
      return `Added training batch "${body.batchName}"`;
    case 'PLACEMENT_REPORT':
      partnership.placementReports.push({
        cycleName: body.cycleName,
        eligibleCount: body.eligibleCount || 0,
        shortlistedCount: body.shortlistedCount || 0,
        placedCount: body.placedCount || 0,
        notes: body.notes || '',
      });
      return `Recorded placement report "${body.cycleName}"`;
    case 'AGREEMENT':
      partnership.agreements.push({
        title: body.title,
        documentType: body.documentType || 'MoU',
        status: body.status || 'DRAFT',
        signedDate: body.signedDate || '',
        documentUrl: body.documentUrl || '',
      });
      return `Added agreement "${body.title}"`;
    default:
      return 'Updated record';
  }
}

/* ============================================================
   ANALYTICS OVERVIEW (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/analytics/overview', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const [
      statusCountsRaw,
      categoryCountsRaw,
      portalCountsRaw,
      workloadRaw,
      founders,
      recentEnquiries,
      recentActivities,
      activeCoursesCount,
      openJobsCount,
      partnershipsCount,
      dealStageCountsRaw,
      financialSummary,
      followUpEnquiries,
      openTaskDeals,
      pendingInvoices,
    ] = await Promise.all([
      Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Enquiry.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
      PortalUser.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Enquiry.aggregate([
        { $match: { assignedTo: { $ne: null } } },
        { $group: { _id: '$assignedTo', count: { $sum: 1 } } },
      ]),
      Admin.find({ isActive: true }).select('fullName role title email').lean(),
      Enquiry.find({})
        .populate('assignedTo', 'fullName role title')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      ActivityLog.find({}).sort({ createdAt: -1 }).limit(10).lean(),
      Course.countDocuments({ isActive: true }),
      Job.countDocuments({ status: 'OPEN' }),
      Partnership.countDocuments({}),
      BusinessDeal.aggregate([{ $group: { _id: '$stage', count: { $sum: 1 } } }]),
      computeFinancialSummary(),
      Enquiry.find({ status: { $in: ['NEW', 'FOLLOW_UP'] } })
        .sort({ followUpDate: 1, createdAt: -1 })
        .limit(5)
        .select('referenceId contactName category status followUpDate')
        .lean(),
      BusinessDeal.find({ stage: { $ne: 'COMPLETION' }, nextTask: { $ne: '' } })
        .sort({ nextTaskDue: 1, updatedAt: -1 })
        .limit(5)
        .select('referenceId title stage nextTask nextTaskDue')
        .lean(),
      FinancialTransaction.find({ paymentStatus: { $in: ['PENDING', 'PARTIAL', 'OVERDUE'] } })
        .sort({ dueDate: 1, createdAt: -1 })
        .limit(5)
        .select('transactionCode invoiceNumber clientOrVendorName type amount paidAmount paymentStatus dueDate')
        .lean(),
    ]);

    const statusMap = Object.fromEntries(statusCountsRaw.map((s) => [s._id, s.count]));
    const categoryMap = Object.fromEntries(categoryCountsRaw.map((c) => [c._id, c.count]));
    const portalMap = Object.fromEntries(portalCountsRaw.map((p) => [p._id, p.count]));
    const workloadMap = Object.fromEntries(workloadRaw.map((w) => [String(w._id), w.count]));
    const dealStageCounts = Object.fromEntries(DEAL_STAGES.map((s) => [s, 0]));
    for (const row of dealStageCountsRaw) {
      dealStageCounts[row._id] = row.count;
    }

    const total = Object.values(statusMap).reduce((sum, n) => sum + n, 0);
    const pending = (statusMap.ASSIGNED || 0) + (statusMap.FOLLOW_UP || 0);
    const activeDealsCount = DEAL_STAGES.filter((s) => s !== 'COMPLETION').reduce(
      (sum, s) => sum + (dealStageCounts[s] || 0),
      0
    );

    const sixWeeksAgo = new Date(Date.now() - 42 * 24 * 60 * 60 * 1000);
    const trendRaw = await Enquiry.aggregate([
      { $match: { createdAt: { $gte: sixWeeksAgo } } },
      {
        $group: {
          _id: {
            year: { $isoWeekYear: '$createdAt' },
            week: { $isoWeek: '$createdAt' },
          },
          total: { $sum: 1 },
          converted: {
            $sum: { $cond: [{ $eq: ['$status', 'CONVERTED'] }, 1, 0] },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.week': 1 } },
    ]);

    const trend = trendRaw.map((item) => ({
      label: `W${item._id.week}`,
      total: item.total,
      converted: item.converted,
    }));

    const pendingTasks = [
      ...followUpEnquiries.map((e) => ({
        id: `enq-${e._id}`,
        kind: 'ENQUIRY',
        title: `${e.referenceId} · ${e.contactName}`,
        subtitle: `${e.category} · ${e.status}`,
        dueDate: e.followUpDate,
        link: '/admin/enquiries',
      })),
      ...openTaskDeals.map((d) => ({
        id: `deal-${d._id}`,
        kind: 'DEAL',
        title: `${d.referenceId} · ${d.nextTask}`,
        subtitle: `${d.title} (${d.stage})`,
        dueDate: d.nextTaskDue,
        link: '/admin/workflow',
      })),
      ...pendingInvoices.map((t) => ({
        id: `fin-${t._id}`,
        kind: 'FINANCE',
        title: `${t.invoiceNumber || t.transactionCode} · ${t.clientOrVendorName}`,
        subtitle: `${t.type} · ${t.paymentStatus}`,
        dueDate: t.dueDate,
        link: '/admin/finance',
      })),
    ];

    res.json({
      kpis: {
        totalEnquiries: total,
        newEnquiries: statusMap.NEW || 0,
        pendingEnquiries: pending,
        contactedLeads: statusMap.CONTACTED || 0,
        interestedLeads: statusMap.INTERESTED || 0,
        convertedLeads: statusMap.CONVERTED || 0,
        closedEnquiries: statusMap.CLOSED || 0,
        activeCoursesCount,
        openJobsCount,
        partnershipsCount,
        activeDealsCount,
      },
      statusBreakdown: statusMap,
      categoryBreakdown: {
        STUDENT: categoryMap.STUDENT || 0,
        COLLEGE: categoryMap.COLLEGE || 0,
        CORPORATE: categoryMap.CORPORATE || 0,
        TRAINING: categoryMap.TRAINING || 0,
        GENERAL: categoryMap.GENERAL || 0,
      },
      portalUsers: {
        STUDENT: portalMap.STUDENT || 0,
        COLLEGE: portalMap.COLLEGE || 0,
        INDUSTRY: portalMap.INDUSTRY || 0,
      },
      dealStageCounts,
      financialSummary,
      pendingTasks,
      founderWorkload: founders.map((f) => ({
        id: f._id,
        fullName: f.fullName,
        role: f.role,
        title: f.title,
        assignedCount: workloadMap[String(f._id)] || 0,
      })),
      trend,
      recentEnquiries,
      recentActivities,
    });
  } catch (err) {
    next(err);
  }
});

/* ============================================================
   ENQUIRY MANAGEMENT (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/enquiries/export/csv', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const filter = buildEnquiryFilter(req.query);
    const enquiries = await Enquiry.find(filter)
      .populate('assignedTo', 'fullName role')
      .sort({ createdAt: -1 })
      .lean();

    const headers = [
      'Reference ID',
      'Category',
      'Status',
      'Contact Name',
      'Email',
      'Phone',
      'Organization',
      'Interest / Service / Topic',
      'Assigned To',
      'Founders Notified',
      'Confirmation Sent',
      'Submitted At',
      'Message',
    ];

    const rows = enquiries.map((e) =>
      [
        e.referenceId,
        e.category,
        e.status,
        e.contactName,
        e.email,
        e.phone,
        e.organizationName || e.collegeName || '',
        e.topicOrSkill || e.interestedService || e.partnershipInterest || e.serviceRequired || '',
        e.assignedTo ? `${e.assignedTo.fullName} (${e.assignedTo.role})` : 'Unassigned',
        e.emailDelivery?.foundersNotified ? 'Yes' : 'No',
        e.emailDelivery?.confirmationSent ? 'Yes' : 'No',
        new Date(e.createdAt).toISOString(),
        e.message,
      ]
        .map(escapeCsvCell)
        .join(',')
    );

    const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="mmcg-enquiries-export.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

router.get('/enquiries', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const filter = buildEnquiryFilter(req.query);
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const [enquiries, total] = await Promise.all([
      Enquiry.find(filter)
        .populate('assignedTo', 'fullName role title email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Enquiry.countDocuments(filter),
    ]);
    res.json({
      enquiries,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
    });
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
    return res.json({ enquiry });
  } catch (err) {
    return next(err);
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
        note: req.validatedBody.note || '',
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
        summary: `${req.admin.fullName} changed ${enquiry.referenceId} to ${enquiry.status}`,
      });

      const populated = await enquiry.populate('assignedTo', 'fullName role title email');
      return res.json({ enquiry: populated });
    } catch (err) {
      return next(err);
    }
  }
);

router.patch(
  '/enquiries/:id/assign',
  requireAdmin('SUPER_ADMIN'),
  validateBody(assignEnquirySchema),
  async (req, res, next) => {
    try {
      const [enquiry, assignee] = await Promise.all([
        Enquiry.findById(req.params.id),
        Admin.findOne({ _id: req.validatedBody.adminId, isActive: true }),
      ]);
      if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' });
      if (!assignee) return res.status(404).json({ message: 'Assignee founder not found.' });

      enquiry.assignedTo = assignee._id;
      if (enquiry.status === 'NEW') {
        enquiry.status = 'ASSIGNED';
      }
      enquiry.statusHistory.push({
        status: enquiry.status,
        note: req.validatedBody.note || `Assigned to ${assignee.fullName}`,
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
        summary: `${req.admin.fullName} assigned ${enquiry.referenceId} to ${assignee.fullName}`,
      });

      const populated = await enquiry.populate('assignedTo', 'fullName role title email');
      return res.json({ enquiry: populated });
    } catch (err) {
      return next(err);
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

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'ENQUIRY_NOTE_ADDED',
        targetType: 'Enquiry',
        targetId: enquiry.referenceId,
        summary: `${req.admin.fullName} added an internal note on ${enquiry.referenceId}`,
      });

      const populated = await enquiry.populate('assignedTo', 'fullName role title email');
      return res.status(201).json({ enquiry: populated });
    } catch (err) {
      return next(err);
    }
  }
);

// Promote an enquiry into a tracked 9-stage BusinessDeal
router.post('/enquiries/:id/promote-deal', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' });

    const existing = await BusinessDeal.findOne({ linkedEnquiry: enquiry._id });
    if (existing) {
      return res.status(200).json({ deal: existing, alreadyExists: true });
    }

    const vertical =
      enquiry.category === 'TRAINING'
        ? 'TRAINING'
        : enquiry.category === 'CORPORATE'
        ? 'PLACEMENT'
        : enquiry.category === 'COLLEGE'
        ? 'INDUSTRY_CONNECT'
        : 'TRAINING';

    const clientType =
      enquiry.category === 'COLLEGE'
        ? 'COLLEGE'
        : enquiry.category === 'CORPORATE'
        ? 'CORPORATE'
        : 'STUDENT_COHORT';

    const deal = await BusinessDeal.create({
      referenceId: generateReferenceId('DEAL'),
      title: `${enquiry.organizationName || enquiry.contactName} — ${enquiry.category} Engagement`,
      vertical,
      clientType,
      organizationName: enquiry.organizationName || enquiry.collegeName || '',
      contactName: enquiry.contactName,
      email: enquiry.email,
      phone: enquiry.phone,
      stage: 'LEAD',
      proposedValue: 0,
      linkedEnquiry: enquiry._id,
      assignedFounder: enquiry.assignedTo || req.admin._id,
      nextTask: 'Initial discovery discussion',
      stageHistory: [
        {
          stage: 'ENQUIRY',
          note: `Originated from enquiry ${enquiry.referenceId}`,
          changedBy: req.admin._id,
          changedByName: req.admin.fullName,
        },
        {
          stage: 'LEAD',
          note: `Promoted to workflow pipeline by ${req.admin.fullName}`,
          changedBy: req.admin._id,
          changedByName: req.admin.fullName,
        },
      ],
      createdBy: req.admin._id,
    });

    await logActivity({
      actorType: 'ADMIN',
      actorId: req.admin._id,
      actorName: req.admin.fullName,
      actorRole: req.admin.role,
      action: 'DEAL_PROMOTED_FROM_ENQUIRY',
      targetType: 'BusinessDeal',
      targetId: deal.referenceId,
      summary: `${req.admin.fullName} promoted ${enquiry.referenceId} to pipeline deal ${deal.referenceId}`,
    });

    const populated = await deal.populate('assignedFounder', 'fullName role title email');
    return res.status(201).json({ deal: populated });
  } catch (err) {
    return next(err);
  }
});

/* ============================================================
   9-STAGE BUSINESS WORKFLOW / DEALS (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/deals', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.stage && req.query.stage !== 'ALL') filter.stage = String(req.query.stage);
    if (req.query.vertical && req.query.vertical !== 'ALL') filter.vertical = String(req.query.vertical);
    if (req.query.search) {
      const escaped = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { referenceId: regex },
        { title: regex },
        { organizationName: regex },
        { contactName: regex },
      ];
    }
    const deals = await BusinessDeal.find(filter)
      .populate('assignedFounder', 'fullName role title email')
      .sort({ updatedAt: -1 })
      .lean();
    res.json({ deals });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/deals',
  requireAdmin('SUPER_ADMIN'),
  validateBody(createDealSchema),
  async (req, res, next) => {
    try {
      const data = req.validatedBody;
      const deal = await BusinessDeal.create({
        referenceId: generateReferenceId('DEAL'),
        title: data.title,
        vertical: data.vertical,
        clientType: data.clientType,
        organizationName: data.organizationName || '',
        contactName: data.contactName,
        email: data.email || '',
        phone: data.phone || '',
        stage: data.stage || 'ENQUIRY',
        proposedValue: data.proposedValue || 0,
        assignedFounder: data.assignedFounder || req.admin._id,
        nextTask: data.nextTask || '',
        nextTaskDue: data.nextTaskDue ? new Date(data.nextTaskDue) : null,
        stageHistory: [
          {
            stage: data.stage || 'ENQUIRY',
            note: data.note || `Created by ${req.admin.fullName}`,
            changedBy: req.admin._id,
            changedByName: req.admin.fullName,
          },
        ],
        createdBy: req.admin._id,
      });

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'DEAL_CREATED',
        targetType: 'BusinessDeal',
        targetId: deal.referenceId,
        summary: `${req.admin.fullName} created deal "${deal.title}" (${deal.stage})`,
      });

      const populated = await deal.populate('assignedFounder', 'fullName role title email');
      res.status(201).json({ deal: populated });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/deals/:id',
  requireAdmin('SUPER_ADMIN'),
  validateBody(updateDealSchema),
  async (req, res, next) => {
    try {
      const deal = await BusinessDeal.findById(req.params.id);
      if (!deal) return res.status(404).json({ message: 'Deal not found.' });

      const data = req.validatedBody;
      const stageChanged = data.stage && data.stage !== deal.stage;
      if (data.title !== undefined) deal.title = data.title;
      if (data.stage !== undefined) deal.stage = data.stage;
      if (data.proposedValue !== undefined) deal.proposedValue = data.proposedValue;
      if (data.assignedFounder !== undefined) deal.assignedFounder = data.assignedFounder || null;
      if (data.nextTask !== undefined) deal.nextTask = data.nextTask;
      if (data.nextTaskDue !== undefined) {
        deal.nextTaskDue = data.nextTaskDue ? new Date(data.nextTaskDue) : null;
      }

      if (stageChanged || data.note) {
        deal.stageHistory.push({
          stage: deal.stage,
          note: data.note || `Moved to ${deal.stage}`,
          changedBy: req.admin._id,
          changedByName: req.admin.fullName,
        });
      }
      await deal.save();

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: stageChanged ? 'DEAL_STAGE_UPDATED' : 'DEAL_UPDATED',
        targetType: 'BusinessDeal',
        targetId: deal.referenceId,
        summary: `${req.admin.fullName} updated deal ${deal.referenceId} (${deal.stage})`,
      });

      const populated = await deal.populate('assignedFounder', 'fullName role title email');
      return res.json({ deal: populated });
    } catch (err) {
      return next(err);
    }
  }
);

/* ============================================================
   VERIFIED REVENUE & FINANCIAL MANAGEMENT (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/finance/summary', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const summary = await computeFinancialSummary();
    res.json({ summary });
  } catch (err) {
    next(err);
  }
});

router.get('/finance/transactions', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.type && req.query.type !== 'ALL') filter.type = String(req.query.type);
    if (req.query.category && req.query.category !== 'ALL') filter.category = String(req.query.category);
    if (req.query.paymentStatus && req.query.paymentStatus !== 'ALL') {
      filter.paymentStatus = String(req.query.paymentStatus);
    }
    const transactions = await FinancialTransaction.find(filter)
      .populate('linkedDeal', 'referenceId title stage')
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
      const isSettled = data.paymentStatus === 'RECEIVED' || data.paymentStatus === 'PAID';
      const paidAmount = isSettled
        ? data.amount
        : Math.min(data.amount, Math.max(0, data.paidAmount || 0));

      const transaction = await FinancialTransaction.create({
        transactionCode: generateReferenceId('FIN'),
        invoiceNumber: data.invoiceNumber || '',
        type: data.type,
        category: data.category,
        amount: data.amount,
        paidAmount,
        currency: data.currency || 'INR',
        paymentStatus: data.paymentStatus,
        transactionDate: data.transactionDate ? new Date(data.transactionDate) : new Date(),
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        clientOrVendorName: data.clientOrVendorName,
        linkedDeal: data.linkedDeal || null,
        paymentMethod: data.paymentMethod || '',
        notes: data.notes || '',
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
        targetId: transaction.transactionCode,
        summary: `${req.admin.fullName} recorded ${transaction.type} (${transaction.category}) of INR ${transaction.amount}`,
      });

      res.status(201).json({ transaction });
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

      const data = req.validatedBody;
      if (data.invoiceNumber !== undefined) tx.invoiceNumber = data.invoiceNumber;
      if (data.amount !== undefined) tx.amount = data.amount;
      if (data.paymentStatus !== undefined) tx.paymentStatus = data.paymentStatus;
      if (data.paidAmount !== undefined) {
        tx.paidAmount = Math.min(tx.amount, Math.max(0, data.paidAmount));
      }
      if (tx.paymentStatus === 'RECEIVED' || tx.paymentStatus === 'PAID') {
        tx.paidAmount = tx.amount;
      } else if (tx.paymentStatus === 'PENDING' || tx.paymentStatus === 'OVERDUE') {
        if (data.paidAmount === undefined) tx.paidAmount = 0;
      }
      if (data.dueDate !== undefined) tx.dueDate = data.dueDate ? new Date(data.dueDate) : null;
      if (data.paymentMethod !== undefined) tx.paymentMethod = data.paymentMethod;
      if (data.notes !== undefined) tx.notes = data.notes;
      await tx.save();

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'TRANSACTION_UPDATED',
        targetType: 'FinancialTransaction',
        targetId: tx.transactionCode,
        summary: `${req.admin.fullName} updated ${tx.transactionCode} to ${tx.paymentStatus}`,
      });

      return res.json({ transaction: tx });
    } catch (err) {
      return next(err);
    }
  }
);

router.delete('/finance/transactions/:id', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const tx = await FinancialTransaction.findByIdAndDelete(req.params.id);
    if (!tx) return res.status(404).json({ message: 'Transaction not found.' });

    await logActivity({
      actorType: 'ADMIN',
      actorId: req.admin._id,
      actorName: req.admin.fullName,
      actorRole: req.admin.role,
      action: 'TRANSACTION_DELETED',
      targetType: 'FinancialTransaction',
      targetId: tx.transactionCode,
      summary: `${req.admin.fullName} deleted transaction ${tx.transactionCode}`,
    });

    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

/* ============================================================
   TRAINING COURSES & REGISTRATIONS (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/courses', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const courses = await Course.find({}).sort({ createdAt: -1 }).lean();
    res.json({ courses });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/courses',
  requireAdmin('SUPER_ADMIN'),
  validateBody(createCourseSchema),
  async (req, res, next) => {
    try {
      const data = req.validatedBody;
      const slug = data.slug ? slugify(data.slug) : `${slugify(data.title)}-${Date.now().toString(36)}`;
      const course = await Course.create({
        ...data,
        slug,
        createdBy: req.admin._id,
      });
      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'COURSE_CREATED',
        targetType: 'Course',
        targetId: course._id,
        summary: `${req.admin.fullName} created training course "${course.title}"`,
      });
      res.status(201).json({ course });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/courses/:id',
  requireAdmin('SUPER_ADMIN'),
  validateBody(createCourseSchema.partial()),
  async (req, res, next) => {
    try {
      const course = await Course.findByIdAndUpdate(
        req.params.id,
        { $set: req.validatedBody },
        { new: true, runValidators: true }
      );
      if (!course) return res.status(404).json({ message: 'Course not found.' });
      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'COURSE_UPDATED',
        targetType: 'Course',
        targetId: course._id,
        summary: `${req.admin.fullName} updated training course "${course.title}"`,
      });
      return res.json({ course });
    } catch (err) {
      return next(err);
    }
  }
);

router.delete('/courses/:id', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    await logActivity({
      actorType: 'ADMIN',
      actorId: req.admin._id,
      actorName: req.admin.fullName,
      actorRole: req.admin.role,
      action: 'COURSE_DELETED',
      targetType: 'Course',
      targetId: course._id,
      summary: `${req.admin.fullName} deleted training course "${course.title}"`,
    });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/registrations', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const registrations = await TrainingRegistration.find({})
      .populate('course', 'title category')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ registrations });
  } catch (err) {
    next(err);
  }
});

/* ============================================================
   JOBS & APPLICATIONS (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/jobs', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const jobs = await Job.find({}).sort({ createdAt: -1 }).lean();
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
      const job = await Job.create({
        ...req.validatedBody,
        companyName: req.validatedBody.companyName || 'MMCG India Solution Private Limited',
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
        summary: `${req.admin.fullName} posted job/internship "${job.title}"`,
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
      const job = await Job.findByIdAndUpdate(
        req.params.id,
        { $set: req.validatedBody },
        { new: true, runValidators: true }
      );
      if (!job) return res.status(404).json({ message: 'Job not found.' });
      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'JOB_UPDATED',
        targetType: 'Job',
        targetId: job._id,
        summary: `${req.admin.fullName} updated job "${job.title}"`,
      });
      return res.json({ job });
    } catch (err) {
      return next(err);
    }
  }
);

router.delete('/jobs/:id', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found.' });
    await logActivity({
      actorType: 'ADMIN',
      actorId: req.admin._id,
      actorName: req.admin.fullName,
      actorRole: req.admin.role,
      action: 'JOB_DELETED',
      targetType: 'Job',
      targetId: job._id,
      summary: `${req.admin.fullName} deleted job "${job.title}"`,
    });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/applications', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const applications = await JobApplication.find({})
      .populate('job', 'title companyName type')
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
      const app = await JobApplication.findById(req.params.id);
      if (!app) return res.status(404).json({ message: 'Application not found.' });
      app.status = req.validatedBody.status;
      app.statusHistory.push({
        status: req.validatedBody.status,
        note: req.validatedBody.note || '',
        changedByLabel: `${req.admin.fullName} (${req.admin.role})`,
        changedAt: new Date(),
      });
      await app.save();
      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'APPLICATION_STAGE_UPDATED',
        targetType: 'JobApplication',
        targetId: app.referenceId,
        summary: `${req.admin.fullName} updated application ${app.referenceId} to ${app.status}`,
      });
      return res.json({ application: app });
    } catch (err) {
      return next(err);
    }
  }
);

/* ============================================================
   PARTNERSHIPS & OPERATIONAL RECORDS (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/partnerships', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.type && ['COLLEGE', 'CORPORATE'].includes(String(req.query.type))) {
      filter.type = String(req.query.type);
    }
    const partnerships = await Partnership.find(filter)
      .populate('managedBy', 'fullName role')
      .sort({ createdAt: -1 })
      .lean();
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
        managedBy: req.admin._id,
      });
      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'PARTNERSHIP_CREATED',
        targetType: 'Partnership',
        targetId: partnership._id,
        summary: `${req.admin.fullName} added ${partnership.type} partnership: ${partnership.organizationName}`,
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
      if (!partnership) return res.status(404).json({ message: 'Partnership not found.' });
      return res.json({ partnership });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  '/partnerships/:id/records',
  requireAdmin('SUPER_ADMIN'),
  validateBody(operationalRecordSchema),
  async (req, res, next) => {
    try {
      const partnership = await Partnership.findById(req.params.id);
      if (!partnership) return res.status(404).json({ message: 'Partnership not found.' });
      const summary = appendOperationalRecord(partnership, req.validatedBody);
      await partnership.save();

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: `PARTNERSHIP_${req.validatedBody.recordType}_ADDED`,
        targetType: 'Partnership',
        targetId: partnership._id,
        summary: `${req.admin.fullName}: ${summary} (${partnership.organizationName})`,
      });

      return res.status(201).json({ partnership });
    } catch (err) {
      return next(err);
    }
  }
);

/* ============================================================
   CANDIDATES & CERTIFICATES (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/candidates', requireAdmin('SUPER_ADMIN'), async (_req, res, next) => {
  try {
    const [students, registrations, applications] = await Promise.all([
      PortalUser.find({ role: 'STUDENT' }).sort({ createdAt: -1 }).lean(),
      TrainingRegistration.find({}).populate('course', 'title category').lean(),
      JobApplication.find({}).populate('job', 'title companyName').lean(),
    ]);

    const candidates = students.map((s) => ({
      ...s,
      registrations: registrations.filter((r) => String(r.portalUser) === String(s._id)),
      applications: applications.filter((a) => String(a.portalUser) === String(s._id)),
    }));
    res.json({ candidates });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/candidates/:id/certificates',
  requireAdmin('SUPER_ADMIN'),
  validateBody(issueCertificateSchema),
  async (req, res, next) => {
    try {
      const student = await PortalUser.findOne({ _id: req.params.id, role: 'STUDENT' });
      if (!student) return res.status(404).json({ message: 'Candidate not found.' });

      const cert = {
        title: req.validatedBody.title,
        courseId: req.validatedBody.courseId || null,
        certificateCode: generateReferenceId('CERT'),
        issuedAt: new Date(),
        issuedByName: req.admin.fullName,
      };
      student.certificates.push(cert);
      await student.save();

      await logActivity({
        actorType: 'ADMIN',
        actorId: req.admin._id,
        actorName: req.admin.fullName,
        actorRole: req.admin.role,
        action: 'CERTIFICATE_ISSUED',
        targetType: 'PortalUser',
        targetId: student._id,
        summary: `${req.admin.fullName} issued certificate "${cert.title}" to ${student.fullName}`,
      });

      return res.status(201).json({ candidate: student.toJSON() });
    } catch (err) {
      return next(err);
    }
  }
);

/* ============================================================
   DOWNLOADABLE CSV REPORTS (Equal SUPER_ADMIN)
   ============================================================ */
router.get('/reports/export/:type', requireAdmin('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const type = String(req.params.type || '').toLowerCase();
    let headers = [];
    let rows = [];
    let filename = `mmcg-${type}-report.csv`;

    if (type === 'deals') {
      const deals = await BusinessDeal.find({}).populate('assignedFounder', 'fullName').lean();
      headers = ['Reference ID', 'Title', 'Vertical', 'Client Type', 'Organization', 'Contact', 'Stage', 'Proposed Value (INR - Not Revenue)', 'Next Task', 'Assigned Founder', 'Created At'];
      rows = deals.map((d) => [
        d.referenceId,
        d.title,
        d.vertical,
        d.clientType,
        d.organizationName,
        d.contactName,
        d.stage,
        d.proposedValue || 0,
        d.nextTask,
        d.assignedFounder?.fullName || 'Unassigned',
        new Date(d.createdAt).toISOString(),
      ]);
    } else if (type === 'finance') {
      const txs = await FinancialTransaction.find({}).sort({ transactionDate: -1 }).lean();
      headers = ['Code', 'Invoice No', 'Type', 'Category', 'Client / Vendor', 'Amount (INR)', 'Paid Amount (INR)', 'Status', 'Method', 'Date', 'Recorded By', 'Notes'];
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
      const students = await PortalUser.find({ role: 'STUDENT' }).sort({ createdAt: -1 }).lean();
      headers = ['Full Name', 'Email', 'Phone', 'College', 'Degree', 'Branch', 'Graduation Year', 'CGPA/%', 'Skills', 'Certificates Count', 'Status'];
      rows = students.map((s) => [
        s.fullName,
        s.email,
        s.phone,
        s.organizationName,
        s.academicInfo?.degree || '',
        s.academicInfo?.branch || '',
        s.academicInfo?.graduationYear || '',
        s.academicInfo?.cgpaOrPercentage || '',
        (s.skills || []).join('; '),
        (s.certificates || []).length,
        s.accountStatus,
      ]);
    } else {
      return res.status(400).json({ message: 'Unknown report type.' });
    }

    const csv = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((r) => r.map(escapeCsvCell).join(',')),
    ].join('\r\n');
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
    return res.json({ user: user.toJSON() });
  } catch (err) {
    return next(err);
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
      ActivityLog.find({})
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      ActivityLog.countDocuments({}),
    ]);
    res.json({ logs, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
  } catch (err) {
    next(err);
  }
});

export default router;

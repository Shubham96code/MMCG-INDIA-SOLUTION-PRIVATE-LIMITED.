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
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  updateEnquiryStatusSchema,
  assignEnquirySchema,
  enquiryNoteSchema,
  createCourseSchema,
  createJobSchema,
  partnershipSchema,
  applicationStatusSchema,
  adminCreateSchema,
} from '../validation/schemas.js';
import { escapeCsvCell, slugify } from '../services/idGenerator.js';
import { logActivity } from '../services/activityService.js';

const router = Router();

function buildEnquiryScopeFilter(admin, query = {}) {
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
    ];
  }

  // Backend-enforced role scoping
  if (admin.role === 'TRAINING_MANAGER') {
    filter.$and = [
      ...(filter.$and || []),
      { $or: [{ category: 'STUDENT' }, { assignedTo: admin._id }] },
    ];
  } else if (admin.role === 'PLACEMENT_MANAGER') {
    filter.$and = [
      ...(filter.$and || []),
      { $or: [{ category: { $in: ['STUDENT', 'CORPORATE'] } }, { assignedTo: admin._id }] },
    ];
  } else if (admin.role === 'OPERATIONS_MANAGER') {
    filter.$and = [
      ...(filter.$and || []),
      {
        $or: [
          { category: { $in: ['GENERAL', 'COLLEGE', 'CORPORATE'] } },
          { assignedTo: admin._id },
        ],
      },
    ];
  }
  return filter;
}

/* ============================================================
   ANALYTICS OVERVIEW
   ============================================================ */
router.get('/analytics/overview', requireAdmin(), async (_req, res, next) => {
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
      ActivityLog.find({}).sort({ createdAt: -1 }).limit(8).lean(),
      Course.countDocuments({ isActive: true }),
      Job.countDocuments({ status: 'OPEN' }),
      Partnership.countDocuments({}),
    ]);

    const statusMap = Object.fromEntries(statusCountsRaw.map((s) => [s._id, s.count]));
    const categoryMap = Object.fromEntries(categoryCountsRaw.map((c) => [c._id, c.count]));
    const portalMap = Object.fromEntries(portalCountsRaw.map((p) => [p._id, p.count]));
    const workloadMap = Object.fromEntries(workloadRaw.map((w) => [String(w._id), w.count]));

    const total = Object.values(statusMap).reduce((sum, n) => sum + n, 0);
    const pending =
      (statusMap.ASSIGNED || 0) + (statusMap.FOLLOW_UP || 0);

    // 6-week trend aggregation from live MongoDB timestamps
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
      },
      statusBreakdown: statusMap,
      categoryBreakdown: {
        STUDENT: categoryMap.STUDENT || 0,
        COLLEGE: categoryMap.COLLEGE || 0,
        CORPORATE: categoryMap.CORPORATE || 0,
        GENERAL: categoryMap.GENERAL || 0,
      },
      portalUsers: {
        STUDENT: portalMap.STUDENT || 0,
        COLLEGE: portalMap.COLLEGE || 0,
        INDUSTRY: portalMap.INDUSTRY || 0,
      },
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
   ENQUIRY MANAGEMENT
   ============================================================ */
router.get('/enquiries/export/csv', requireAdmin(), async (req, res, next) => {
  try {
    const filter = buildEnquiryScopeFilter(req.admin, req.query);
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
      'Interest / Service',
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
        e.interestedService || e.partnershipInterest || e.serviceRequired || '',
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

router.get('/enquiries', requireAdmin(), async (req, res, next) => {
  try {
    const filter = buildEnquiryScopeFilter(req.admin, req.query);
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

router.get('/enquiries/:id', requireAdmin(), async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id)
      .populate('assignedTo', 'fullName role title email')
      .lean();
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found.' });
    }
    return res.json({ enquiry });
  } catch (err) {
    return next(err);
  }
});

router.patch(
  '/enquiries/:id/status',
  requireAdmin(),
  validateBody(updateEnquiryStatusSchema),
  async (req, res, next) => {
    try {
      const enquiry = await Enquiry.findById(req.params.id);
      if (!enquiry) {
        return res.status(404).json({ message: 'Enquiry not found.' });
      }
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
  requireAdmin('SUPER_ADMIN', 'OPERATIONS_MANAGER'),
  validateBody(assignEnquirySchema),
  async (req, res, next) => {
    try {
      const [enquiry, assignee] = await Promise.all([
        Enquiry.findById(req.params.id),
        Admin.findOne({ _id: req.validatedBody.adminId, isActive: true }),
      ]);
      if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' });
      if (!assignee) return res.status(404).json({ message: 'Assignee admin not found.' });

      enquiry.assignedTo = assignee._id;
      if (enquiry.status === 'NEW') {
        enquiry.status = 'ASSIGNED';
      }
      enquiry.statusHistory.push({
        status: enquiry.status,
        note: req.validatedBody.note || `Assigned to ${assignee.fullName} (${assignee.role})`,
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
  requireAdmin(),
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

/* ============================================================
   TRAINING COURSES & REGISTRATIONS (SUPER_ADMIN, TRAINING_MANAGER)
   ============================================================ */
router.get('/courses', requireAdmin('SUPER_ADMIN', 'TRAINING_MANAGER'), async (_req, res, next) => {
  try {
    const courses = await Course.find({}).sort({ createdAt: -1 }).lean();
    res.json({ courses });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/courses',
  requireAdmin('SUPER_ADMIN', 'TRAINING_MANAGER'),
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
        summary: `Created training course "${course.title}"`,
      });
      res.status(201).json({ course });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/courses/:id',
  requireAdmin('SUPER_ADMIN', 'TRAINING_MANAGER'),
  validateBody(createCourseSchema.partial()),
  async (req, res, next) => {
    try {
      const course = await Course.findByIdAndUpdate(
        req.params.id,
        { $set: req.validatedBody },
        { new: true, runValidators: true }
      );
      if (!course) return res.status(404).json({ message: 'Course not found.' });
      return res.json({ course });
    } catch (err) {
      return next(err);
    }
  }
);

router.get(
  '/registrations',
  requireAdmin('SUPER_ADMIN', 'TRAINING_MANAGER'),
  async (_req, res, next) => {
    try {
      const registrations = await TrainingRegistration.find({})
        .populate('course', 'title category')
        .sort({ createdAt: -1 })
        .lean();
      res.json({ registrations });
    } catch (err) {
      next(err);
    }
  }
);

/* ============================================================
   JOBS & APPLICATIONS (SUPER_ADMIN, PLACEMENT_MANAGER)
   ============================================================ */
router.get('/jobs', requireAdmin('SUPER_ADMIN', 'PLACEMENT_MANAGER'), async (_req, res, next) => {
  try {
    const jobs = await Job.find({}).sort({ createdAt: -1 }).lean();
    res.json({ jobs });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/jobs',
  requireAdmin('SUPER_ADMIN', 'PLACEMENT_MANAGER'),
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
        summary: `Posted job/internship "${job.title}"`,
      });
      res.status(201).json({ job });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/jobs/:id',
  requireAdmin('SUPER_ADMIN', 'PLACEMENT_MANAGER'),
  validateBody(createJobSchema.partial()),
  async (req, res, next) => {
    try {
      const job = await Job.findByIdAndUpdate(
        req.params.id,
        { $set: req.validatedBody },
        { new: true, runValidators: true }
      );
      if (!job) return res.status(404).json({ message: 'Job not found.' });
      return res.json({ job });
    } catch (err) {
      return next(err);
    }
  }
);

router.get(
  '/applications',
  requireAdmin('SUPER_ADMIN', 'PLACEMENT_MANAGER'),
  async (_req, res, next) => {
    try {
      const applications = await JobApplication.find({})
        .populate('job', 'title companyName type')
        .sort({ createdAt: -1 })
        .lean();
      res.json({ applications });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/applications/:id/status',
  requireAdmin('SUPER_ADMIN', 'PLACEMENT_MANAGER'),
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
      return res.json({ application: app });
    } catch (err) {
      return next(err);
    }
  }
);

/* ============================================================
   PARTNERSHIPS (SUPER_ADMIN, OPERATIONS_MANAGER)
   ============================================================ */
router.get(
  '/partnerships',
  requireAdmin('SUPER_ADMIN', 'OPERATIONS_MANAGER'),
  async (_req, res, next) => {
    try {
      const partnerships = await Partnership.find({})
        .populate('managedBy', 'fullName role')
        .sort({ createdAt: -1 })
        .lean();
      res.json({ partnerships });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/partnerships',
  requireAdmin('SUPER_ADMIN', 'OPERATIONS_MANAGER'),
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
        summary: `Added ${partnership.type} partnership: ${partnership.organizationName}`,
      });
      res.status(201).json({ partnership });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/partnerships/:id',
  requireAdmin('SUPER_ADMIN', 'OPERATIONS_MANAGER'),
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

/* ============================================================
   USERS, TEAM, CONTENT & ACTIVITY LOGS
   ============================================================ */
// Read-only list of founders for assignment dropdowns
router.get('/founders', requireAdmin(), async (_req, res, next) => {
  try {
    const founders = await Admin.find({ isActive: true })
      .select('fullName role title email')
      .sort({ role: 1 })
      .lean();
    res.json({ founders });
  } catch (err) {
    next(err);
  }
});

// Super Admin User Management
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
        role: data.role,
        title: data.title || data.role,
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

router.get('/activity-logs', requireAdmin(), async (req, res, next) => {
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

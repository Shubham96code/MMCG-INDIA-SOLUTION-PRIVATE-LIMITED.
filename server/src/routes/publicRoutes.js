import { Router } from 'express';
import { Job } from '../models/Job.js';
import { JobApplication } from '../models/JobApplication.js';
import { TeamMember } from '../models/TeamMember.js';
import { WebsiteContent } from '../models/WebsiteContent.js';
import { validateBody } from '../middleware/validate.js';
import { optionalPortalAuth } from '../middleware/auth.js';
import { submissionLimiter } from '../middleware/rateLimits.js';
import { publicEnquirySchema, applicationSchema } from '../validation/schemas.js';
import { createEnquiryWithNotifications } from '../services/enquiryProcessor.js';
import { generateReferenceId } from '../services/idGenerator.js';
import { logActivity } from '../services/activityService.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'mmcg-india-solution-api',
    model: 'placement-and-recruitment',
    timestamp: new Date().toISOString(),
  });
});

// Public Enquiry Submission (Employer Recruitment Enquiry / Candidate Support / General)
router.post(
  '/enquiries',
  submissionLimiter,
  optionalPortalAuth,
  validateBody(publicEnquirySchema),
  async (req, res, next) => {
    try {
      const payload = req.validatedBody;
      // Silent honeypot protection
      if (payload.website) {
        return res.status(201).json({
          referenceId: generateReferenceId('ENQ'),
          message: 'Enquiry received.',
          emailStatus: { foundersNotified: false, confirmationSent: false },
        });
      }

      const { enquiry, emailDelivery } = await createEnquiryWithNotifications({
        payload,
        portalUser: req.portalUser || null,
        source: payload.source || 'PUBLIC_WEBSITE',
      });

      return res.status(201).json({
        referenceId: enquiry.referenceId,
        category: enquiry.category,
        status: enquiry.status,
        message: 'Thank you. Your enquiry has been saved and shared with our leadership team.',
        emailStatus: {
          foundersNotified: emailDelivery.foundersNotified,
          confirmationSent: emailDelivery.confirmationSent,
        },
      });
    } catch (err) {
      return next(err);
    }
  }
);

// Training programs retired — MMCG is exclusively a Placement & Recruitment company
router.all('/courses*', (_req, res) => {
  return res.status(410).json({
    message:
      'MMCG India Solution Private Limited is exclusively a Placement and Recruitment Services company. Training programs and courses are not offered.',
  });
});

// Public Published Jobs with filtering (PUBLISHED + legacy OPEN)
router.get('/jobs', async (req, res, next) => {
  try {
    const filter = { status: { $in: ['PUBLISHED', 'OPEN'] } };
    const { type, employmentType, mode, department, location, search } = req.query;

    if (employmentType && ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP'].includes(String(employmentType))) {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [{ employmentType: String(employmentType) }, { type: String(employmentType) }],
      });
    } else if (type && ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'CAREER'].includes(String(type))) {
      filter.type = String(type);
    }

    if (mode && ['On-site', 'Hybrid', 'Remote'].includes(String(mode))) {
      filter.mode = String(mode);
    }
    if (department && department !== 'ALL') {
      filter.department = new RegExp(String(department).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }
    if (location && location !== 'ALL') {
      filter.location = new RegExp(String(location).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { title: regex },
          { companyName: regex },
          { department: regex },
          { location: regex },
          { skills: regex },
        ],
      });
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(60, Math.max(1, Number(req.query.limit) || 24));
    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .select('-postedByAdmin')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Job.countDocuments(filter),
    ]);

    res.json({ jobs, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
  } catch (err) {
    next(err);
  }
});

// Single Public Published Job Detail
router.get('/jobs/:id', async (req, res, next) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, status: { $in: ['PUBLISHED', 'OPEN'] } })
      .select('-postedByAdmin')
      .lean();
    if (!job) {
      return res.status(404).json({ message: 'Job listing is not available or has been closed.' });
    }
    res.json({ job });
  } catch (err) {
    next(err);
  }
});

// Public Free Job Application (Candidates never pay)
router.post(
  '/applications',
  submissionLimiter,
  optionalPortalAuth,
  validateBody(applicationSchema),
  async (req, res, next) => {
    try {
      const data = req.validatedBody;
      let linkedJob = null;
      if (data.jobId) {
        linkedJob = await Job.findOne({
          _id: data.jobId,
          status: { $in: ['PUBLISHED', 'OPEN'] },
        });
        if (!linkedJob) {
          return res.status(404).json({ message: 'Selected job listing is no longer open.' });
        }
      }

      const referenceId = generateReferenceId('APP');
      const application = await JobApplication.create({
        referenceId,
        job: linkedJob?._id || null,
        portalUser: req.portalUser?._id || null,
        type: data.type || 'PLACEMENT',
        fullName: data.fullName,
        email: data.email,
        mobile: data.mobile,
        qualification: data.qualification || '',
        roleInterest: data.roleInterest || linkedJob?.title || '',
        experience: data.experience || '',
        skills: data.skills || [],
        resumeUrl: data.resumeUrl || req.portalUser?.resumeUrl || '',
        resumeFileName: req.portalUser?.resumeFile?.fileName || '',
        message: data.message || '',
        status: 'APPLIED',
        statusHistory: [
          {
            status: 'APPLIED',
            note: 'Free candidate application submitted.',
            changedByLabel: data.fullName,
            changedAt: new Date(),
          },
        ],
      });

      await logActivity({
        actorType: req.portalUser ? 'PORTAL_USER' : 'SYSTEM',
        actorId: req.portalUser?._id || null,
        actorName: data.fullName,
        actorRole: req.portalUser?.role || 'CANDIDATE',
        action: 'APPLICATION_SUBMITTED',
        targetType: 'JobApplication',
        targetId: application.referenceId,
        summary: `New free application ${application.referenceId} for ${linkedJob?.title || data.roleInterest || 'Open Role'}`,
      });

      return res.status(201).json({
        referenceId: application.referenceId,
        status: application.status,
        message: 'Application received successfully. Candidates are never charged.',
      });
    } catch (err) {
      return next(err);
    }
  }
);

// Public Application Status Lookup (returns safe non-PII status only)
router.get('/applications/track/:referenceId', async (req, res, next) => {
  try {
    const cleanRef = String(req.params.referenceId || '').trim().toUpperCase();
    const app = await JobApplication.findOne({ referenceId: cleanRef })
      .select('referenceId type status createdAt updatedAt statusHistory interviews job')
      .populate('job', 'title companyName location mode')
      .lean();
    if (!app) {
      return res.status(404).json({
        message: `No application found with reference ID "${cleanRef}". Please verify the ID and try again.`,
      });
    }
    return res.json({
      referenceId: app.referenceId,
      type: app.type,
      status: app.status,
      jobTitle: app.job?.title || null,
      companyName: app.job?.companyName || null,
      interviewsScheduled: (app.interviews || []).length,
      submittedAt: app.createdAt,
      updatedAt: app.updatedAt,
      history: (app.statusHistory || []).map((h) => ({
        status: h.status,
        note: h.note,
        changedAt: h.changedAt,
      })),
    });
  } catch (err) {
    return next(err);
  }
});

// Public Team & Website Content
router.get('/team', async (_req, res, next) => {
  try {
    const members = await TeamMember.find({ isVisible: true }).sort({ displayOrder: 1 }).lean();
    res.json({ members });
  } catch (err) {
    next(err);
  }
});

router.get('/content', async (_req, res, next) => {
  try {
    const items = await WebsiteContent.find({}).lean();
    res.json({ content: items });
  } catch (err) {
    next(err);
  }
});

export default router;

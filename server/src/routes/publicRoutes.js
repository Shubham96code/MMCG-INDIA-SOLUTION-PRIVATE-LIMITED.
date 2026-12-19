import { Router } from 'express';
import { Course } from '../models/Course.js';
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
    timestamp: new Date().toISOString(),
  });
});

// Public Enquiry Submission (Student / College / Corporate / General)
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

// Public Active Courses
router.get('/courses', async (req, res, next) => {
  try {
    const filter = { isActive: true };
    if (req.query.category && req.query.category !== 'All') {
      filter.category = String(req.query.category);
    }
    const courses = await Course.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ courses });
  } catch (err) {
    next(err);
  }
});

// Public Open Jobs / Internships / Careers
router.get('/jobs', async (req, res, next) => {
  try {
    const filter = { status: 'OPEN' };
    if (req.query.type && ['FULL_TIME', 'INTERNSHIP', 'CAREER'].includes(String(req.query.type))) {
      filter.type = String(req.query.type);
    }
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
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

// Public Job / Internship / Career Application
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
        linkedJob = await Job.findOne({ _id: data.jobId, status: 'OPEN' });
        if (!linkedJob) {
          return res.status(404).json({ message: 'Selected opportunity is no longer open.' });
        }
      }

      const referenceId = generateReferenceId('APP');
      const application = await JobApplication.create({
        referenceId,
        job: linkedJob?._id || null,
        portalUser: req.portalUser?._id || null,
        type: data.type,
        fullName: data.fullName,
        email: data.email,
        mobile: data.mobile,
        qualification: data.qualification || '',
        roleInterest: data.roleInterest || '',
        experience: data.experience || '',
        skills: data.skills || [],
        resumeUrl: data.resumeUrl || '',
        message: data.message || '',
        status: 'APPLIED',
        statusHistory: [
          {
            status: 'APPLIED',
            note: 'Application submitted.',
            changedByLabel: data.fullName,
            changedAt: new Date(),
          },
        ],
      });

      await logActivity({
        actorType: req.portalUser ? 'PORTAL_USER' : 'SYSTEM',
        actorId: req.portalUser?._id || null,
        actorName: data.fullName,
        actorRole: req.portalUser?.role || 'PUBLIC',
        action: 'APPLICATION_SUBMITTED',
        targetType: 'JobApplication',
        targetId: application.referenceId,
        summary: `New ${application.type} application ${application.referenceId}`,
      });

      return res.status(201).json({
        referenceId: application.referenceId,
        status: application.status,
        message: 'Application received successfully.',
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
      .select('referenceId type status createdAt updatedAt statusHistory job')
      .populate('job', 'title companyName type')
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

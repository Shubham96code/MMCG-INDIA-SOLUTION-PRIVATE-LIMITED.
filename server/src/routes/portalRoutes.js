import { Router } from 'express';
import { z } from 'zod';
import { Course } from '../models/Course.js';
import { TrainingRegistration } from '../models/TrainingRegistration.js';
import { Job } from '../models/Job.js';
import { JobApplication } from '../models/JobApplication.js';
import { Partnership } from '../models/Partnership.js';
import { Enquiry } from '../models/Enquiry.js';
import { requirePortal } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createEnquiryWithNotifications } from '../services/enquiryProcessor.js';
import { generateReferenceId } from '../services/idGenerator.js';
import { logActivity } from '../services/activityService.js';
import {
  createJobSchema,
  applicationStatusSchema,
  studentEnquirySchema,
  collegeEnquirySchema,
  corporateEnquirySchema,
  trainingEnquirySchema,
  operationalRecordSchema,
} from '../validation/schemas.js';

const router = Router();

const enrollSchema = z.object({
  courseId: z.string().trim().min(10),
  qualification: z.string().trim().max(140).optional(),
  collegeName: z.string().trim().max(180).optional(),
  notes: z.string().trim().max(1000).optional(),
});

const studentApplySchema = z.object({
  jobId: z.string().trim().min(10),
  qualification: z.string().trim().max(140).optional(),
  skills: z.array(z.string().trim().max(60)).optional(),
  resumeUrl: z.string().trim().url().optional().or(z.literal('')),
  message: z.string().trim().max(2000).optional(),
});

const collegePartnershipSchema = z.object({
  organizationName: z.string().trim().min(2).max(180).optional(),
  contactPerson: z.string().trim().min(2).max(140).optional(),
  phone: z.string().trim().max(30).optional(),
  location: z.string().trim().max(140).optional(),
  partnershipScope: z.string().trim().min(4).max(1000),
  notes: z.string().trim().max(1500).optional(),
});

/* ============================================================
   STUDENT PORTAL (/api/v1/portal/student/*)
   ============================================================ */
router.get('/student/overview', requirePortal('STUDENT'), async (req, res, next) => {
  try {
    const userId = req.portalUser._id;
    const [enrollmentsCount, applicationsCount, enquiriesCount, recentRegistrations, recentApplications] =
      await Promise.all([
        TrainingRegistration.countDocuments({ portalUser: userId }),
        JobApplication.countDocuments({ portalUser: userId }),
        Enquiry.countDocuments({ submittedByPortalUser: userId }),
        TrainingRegistration.find({ portalUser: userId })
          .populate('course', 'title category format')
          .sort({ createdAt: -1 })
          .limit(5)
          .lean(),
        JobApplication.find({ portalUser: userId })
          .populate('job', 'title companyName type location')
          .sort({ createdAt: -1 })
          .limit(5)
          .lean(),
      ]);

    res.json({
      stats: { enrollmentsCount, applicationsCount, enquiriesCount },
      recentRegistrations,
      recentApplications,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/student/registrations', requirePortal('STUDENT'), async (req, res, next) => {
  try {
    const registrations = await TrainingRegistration.find({ portalUser: req.portalUser._id })
      .populate('course', 'title category format duration')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ registrations });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/student/registrations',
  requirePortal('STUDENT'),
  validateBody(enrollSchema),
  async (req, res, next) => {
    try {
      const course = await Course.findOne({ _id: req.validatedBody.courseId, isActive: true });
      if (!course) {
        return res.status(404).json({ message: 'Selected training program was not found.' });
      }
      // Enforce verified payment for fee-based training programs (never bypass checkout)
      if (course.feeAmount && course.feeAmount > 0) {
        return res.status(402).json({
          message: `This program requires a verified Razorpay payment of INR ${course.feeAmount} before enrollment.`,
          requiresPayment: true,
          feeAmount: course.feeAmount,
        });
      }
      const existing = await TrainingRegistration.findOne({
        course: course._id,
        portalUser: req.portalUser._id,
        status: { $ne: 'CANCELLED' },
      });
      if (existing) {
        return res.status(409).json({
          message: `You are already registered for this course (Ref: ${existing.referenceId}).`,
        });
      }

      const registration = await TrainingRegistration.create({
        referenceId: generateReferenceId('TRN'),
        course: course._id,
        portalUser: req.portalUser._id,
        fullName: req.portalUser.fullName,
        email: req.portalUser.email,
        mobile: req.portalUser.phone || 'Not provided',
        collegeName: req.validatedBody.collegeName || req.portalUser.organizationName || '',
        qualification: req.validatedBody.qualification || req.portalUser.qualification || '',
        notes: req.validatedBody.notes || '',
        status: 'REGISTERED',
      });

      await logActivity({
        actorType: 'PORTAL_USER',
        actorId: req.portalUser._id,
        actorName: req.portalUser.fullName,
        actorRole: 'STUDENT',
        action: 'COURSE_ENROLLED',
        targetType: 'TrainingRegistration',
        targetId: registration.referenceId,
        summary: `Student enrolled in "${course.title}"`,
      });

      const populated = await registration.populate('course', 'title category format');
      return res.status(201).json({ registration: populated });
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/student/applications', requirePortal('STUDENT'), async (req, res, next) => {
  try {
    const applications = await JobApplication.find({ portalUser: req.portalUser._id })
      .populate('job', 'title companyName type location mode status')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ applications });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/student/applications',
  requirePortal('STUDENT'),
  validateBody(studentApplySchema),
  async (req, res, next) => {
    try {
      const job = await Job.findOne({ _id: req.validatedBody.jobId, status: 'OPEN' });
      if (!job) {
        return res.status(404).json({ message: 'Selected opportunity is no longer open.' });
      }
      const existing = await JobApplication.findOne({
        job: job._id,
        portalUser: req.portalUser._id,
      });
      if (existing) {
        return res.status(409).json({
          message: `You have already applied to this opportunity (Ref: ${existing.referenceId}).`,
        });
      }

      const application = await JobApplication.create({
        referenceId: generateReferenceId('APP'),
        job: job._id,
        portalUser: req.portalUser._id,
        type: job.type === 'INTERNSHIP' ? 'INTERNSHIP' : 'PLACEMENT',
        fullName: req.portalUser.fullName,
        email: req.portalUser.email,
        mobile: req.portalUser.phone || 'Not provided',
        qualification: req.validatedBody.qualification || req.portalUser.qualification || '',
        skills: req.validatedBody.skills || req.portalUser.skills || [],
        resumeUrl: req.validatedBody.resumeUrl || req.portalUser.resumeUrl || '',
        message: req.validatedBody.message || '',
        status: 'APPLIED',
        statusHistory: [
          {
            status: 'APPLIED',
            note: 'Applied through Student Portal.',
            changedByLabel: req.portalUser.fullName,
            changedAt: new Date(),
          },
        ],
      });

      await logActivity({
        actorType: 'PORTAL_USER',
        actorId: req.portalUser._id,
        actorName: req.portalUser.fullName,
        actorRole: 'STUDENT',
        action: 'PORTAL_JOB_APPLIED',
        targetType: 'JobApplication',
        targetId: application.referenceId,
        summary: `Student applied to "${job.title}" (${job.companyName})`,
      });

      const populated = await application.populate('job', 'title companyName type location');
      return res.status(201).json({ application: populated });
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/student/enquiries', requirePortal('STUDENT'), async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find({ submittedByPortalUser: req.portalUser._id })
      .select('-notes')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/student/enquiries',
  requirePortal('STUDENT'),
  validateBody(studentEnquirySchema),
  async (req, res, next) => {
    try {
      const { enquiry, emailDelivery } = await createEnquiryWithNotifications({
        payload: req.validatedBody,
        portalUser: req.portalUser,
        source: 'STUDENT_PORTAL',
      });
      res.status(201).json({
        referenceId: enquiry.referenceId,
        enquiry,
        emailStatus: {
          foundersNotified: emailDelivery.foundersNotified,
          confirmationSent: emailDelivery.confirmationSent,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

/* ============================================================
   COLLEGE PORTAL (/api/v1/portal/college/*)
   ============================================================ */
router.get('/college/overview', requirePortal('COLLEGE'), async (req, res, next) => {
  try {
    const userId = req.portalUser._id;
    const [partnershipsCount, enquiriesCount, openDrivesCount, availableCoursesCount, partnerships] =
      await Promise.all([
        Partnership.countDocuments({ portalUser: userId, type: 'COLLEGE' }),
        Enquiry.countDocuments({ submittedByPortalUser: userId }),
        Job.countDocuments({ status: 'OPEN', type: { $in: ['FULL_TIME', 'INTERNSHIP'] } }),
        Course.countDocuments({ isActive: true }),
        Partnership.find({ portalUser: userId, type: 'COLLEGE' }).sort({ createdAt: -1 }).lean(),
      ]);

    res.json({
      stats: { partnershipsCount, enquiriesCount, openDrivesCount, availableCoursesCount },
      partnerships,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/college/partnerships', requirePortal('COLLEGE'), async (req, res, next) => {
  try {
    const partnerships = await Partnership.find({
      portalUser: req.portalUser._id,
      type: 'COLLEGE',
    })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ partnerships });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/college/partnerships',
  requirePortal('COLLEGE'),
  validateBody(collegePartnershipSchema),
  async (req, res, next) => {
    try {
      const data = req.validatedBody;
      const partnership = await Partnership.create({
        type: 'COLLEGE',
        organizationName: data.organizationName || req.portalUser.organizationName || req.portalUser.fullName,
        contactPerson: data.contactPerson || req.portalUser.fullName,
        officialEmail: req.portalUser.email,
        phone: data.phone || req.portalUser.phone || '',
        location: data.location || req.portalUser.location || '',
        partnershipScope: data.partnershipScope,
        notes: data.notes || '',
        status: 'PROSPECT',
        portalUser: req.portalUser._id,
      });

      await logActivity({
        actorType: 'PORTAL_USER',
        actorId: req.portalUser._id,
        actorName: req.portalUser.fullName,
        actorRole: 'COLLEGE',
        action: 'COLLEGE_PARTNERSHIP_REQUESTED',
        targetType: 'Partnership',
        targetId: partnership._id,
        summary: `College partnership requested by ${partnership.organizationName}`,
      });

      res.status(201).json({ partnership });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/college/partnerships/:id/records',
  requirePortal('COLLEGE'),
  validateBody(operationalRecordSchema),
  async (req, res, next) => {
    try {
      const partnership = await Partnership.findOne({
        _id: req.params.id,
        portalUser: req.portalUser._id,
        type: 'COLLEGE',
      });
      if (!partnership) {
        return res.status(404).json({ message: 'Partnership record not found for this institution.' });
      }
      const b = req.validatedBody;
      if (b.recordType === 'STUDENT_RECORD') {
        partnership.studentRecords.push({
          studentName: b.studentName,
          email: b.email || '',
          branch: b.branch || '',
          graduationYear: b.graduationYear || '',
          status: b.status || 'ENROLLED',
        });
      } else if (b.recordType === 'TRAINING_BATCH') {
        partnership.trainingBatches.push({
          batchName: b.batchName,
          courseTitle: b.courseTitle || '',
          startDate: b.startDate || '',
          endDate: b.endDate || '',
          studentCount: b.studentCount || 0,
          status: b.status || 'PLANNED',
        });
      } else if (b.recordType === 'PLACEMENT_REPORT') {
        partnership.placementReports.push({
          cycleName: b.cycleName,
          eligibleCount: b.eligibleCount || 0,
          shortlistedCount: b.shortlistedCount || 0,
          placedCount: b.placedCount || 0,
          notes: b.notes || '',
        });
      } else if (b.recordType === 'AGREEMENT') {
        partnership.agreements.push({
          title: b.title,
          documentType: b.documentType || 'MoU',
          status: b.status || 'DRAFT',
          signedDate: b.signedDate || '',
          documentUrl: b.documentUrl || '',
        });
      }
      await partnership.save();
      res.status(201).json({ partnership });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/college/enquiries', requirePortal('COLLEGE'), async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find({ submittedByPortalUser: req.portalUser._id })
      .select('-notes')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/college/enquiries',
  requirePortal('COLLEGE'),
  validateBody(collegeEnquirySchema),
  async (req, res, next) => {
    try {
      const { enquiry, emailDelivery } = await createEnquiryWithNotifications({
        payload: req.validatedBody,
        portalUser: req.portalUser,
        source: 'COLLEGE_PORTAL',
      });
      res.status(201).json({
        referenceId: enquiry.referenceId,
        enquiry,
        emailStatus: {
          foundersNotified: emailDelivery.foundersNotified,
          confirmationSent: emailDelivery.confirmationSent,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/college/programs', requirePortal('COLLEGE'), async (_req, res, next) => {
  try {
    const [courses, openDrives] = await Promise.all([
      Course.find({ isActive: true }).sort({ createdAt: -1 }).lean(),
      Job.find({ status: 'OPEN', type: { $in: ['FULL_TIME', 'INTERNSHIP'] } })
        .select('title companyName type location mode eligibility skills createdAt')
        .sort({ createdAt: -1 })
        .lean(),
    ]);
    res.json({ courses, openDrives });
  } catch (err) {
    next(err);
  }
});

/* ============================================================
   INDUSTRY / CORPORATE PORTAL (/api/v1/portal/industry/*)
   ============================================================ */
router.get('/industry/overview', requirePortal('INDUSTRY'), async (req, res, next) => {
  try {
    const userId = req.portalUser._id;
    const companyJobs = await Job.find({ postedByPortalUser: userId }).select('_id status').lean();
    const jobIds = companyJobs.map((j) => j._id);

    const [activeJobsCount, totalApplicants, shortlistedCount, enquiriesCount] = await Promise.all([
      companyJobs.filter((j) => j.status === 'OPEN').length,
      jobIds.length ? JobApplication.countDocuments({ job: { $in: jobIds } }) : 0,
      jobIds.length
        ? JobApplication.countDocuments({
            job: { $in: jobIds },
            status: { $in: ['SHORTLISTED', 'INTERVIEW', 'SELECTED'] },
          })
        : 0,
      Enquiry.countDocuments({ submittedByPortalUser: userId }),
    ]);

    res.json({
      stats: {
        totalJobsCount: companyJobs.length,
        activeJobsCount,
        totalApplicants,
        shortlistedCount,
        enquiriesCount,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/industry/jobs', requirePortal('INDUSTRY'), async (req, res, next) => {
  try {
    const jobs = await Job.find({ postedByPortalUser: req.portalUser._id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ jobs });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/industry/jobs',
  requirePortal('INDUSTRY'),
  validateBody(createJobSchema),
  async (req, res, next) => {
    try {
      const data = req.validatedBody;
      const job = await Job.create({
        title: data.title,
        companyName: data.companyName || req.portalUser.organizationName || req.portalUser.fullName,
        type: data.type === 'CAREER' ? 'FULL_TIME' : data.type,
        location: data.location || req.portalUser.location || '',
        mode: data.mode || 'On-site',
        skills: data.skills || [],
        eligibility: data.eligibility || '',
        description: data.description,
        stipendOrCtc: data.stipendOrCtc || '',
        status: data.status || 'OPEN',
        postedByPortalUser: req.portalUser._id,
      });

      await logActivity({
        actorType: 'PORTAL_USER',
        actorId: req.portalUser._id,
        actorName: req.portalUser.fullName,
        actorRole: 'INDUSTRY',
        action: 'INDUSTRY_JOB_POSTED',
        targetType: 'Job',
        targetId: job._id,
        summary: `${job.companyName} posted "${job.title}"`,
      });

      res.status(201).json({ job });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/industry/jobs/:id',
  requirePortal('INDUSTRY'),
  validateBody(createJobSchema.partial()),
  async (req, res, next) => {
    try {
      const job = await Job.findById(req.params.id);
      if (!job) {
        return res.status(404).json({ message: 'Job mandate not found.' });
      }
      // Strict ownership enforcement
      if (!job.postedByPortalUser || String(job.postedByPortalUser) !== String(req.portalUser._id)) {
        return res.status(403).json({ message: 'You can only manage job mandates created by your company.' });
      }
      const allowed = [
        'title',
        'location',
        'mode',
        'skills',
        'eligibility',
        'description',
        'stipendOrCtc',
        'status',
      ];
      allowed.forEach((field) => {
        if (req.validatedBody[field] !== undefined) {
          job[field] = req.validatedBody[field];
        }
      });
      await job.save();
      res.json({ job });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/industry/applications', requirePortal('INDUSTRY'), async (req, res, next) => {
  try {
    const ownedJobs = await Job.find({ postedByPortalUser: req.portalUser._id }).select('_id').lean();
    const jobIds = ownedJobs.map((j) => j._id);
    if (jobIds.length === 0) {
      return res.json({ applications: [] });
    }
    const applications = await JobApplication.find({ job: { $in: jobIds } })
      .populate('job', 'title companyName type')
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ applications });
  } catch (err) {
    return next(err);
  }
});

router.patch(
  '/industry/applications/:id/status',
  requirePortal('INDUSTRY'),
  validateBody(applicationStatusSchema),
  async (req, res, next) => {
    try {
      const application = await JobApplication.findById(req.params.id).populate('job');
      if (!application || !application.job) {
        return res.status(404).json({ message: 'Application not found.' });
      }
      // Strict ownership enforcement: company can update only applicants for its own jobs
      if (
        !application.job.postedByPortalUser ||
        String(application.job.postedByPortalUser) !== String(req.portalUser._id)
      ) {
        return res.status(403).json({
          message: 'You can only update applicants for your own company mandates.',
        });
      }
      application.status = req.validatedBody.status;
      application.statusHistory.push({
        status: req.validatedBody.status,
        note: req.validatedBody.note || '',
        changedByLabel: req.portalUser.organizationName || req.portalUser.fullName,
        changedAt: new Date(),
      });
      await application.save();

      await logActivity({
        actorType: 'PORTAL_USER',
        actorId: req.portalUser._id,
        actorName: req.portalUser.fullName,
        actorRole: 'INDUSTRY',
        action: 'APPLICATION_STAGE_UPDATED',
        targetType: 'JobApplication',
        targetId: application.referenceId,
        summary: `Updated ${application.referenceId} to ${application.status}`,
      });

      return res.json({ application });
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/industry/partnerships', requirePortal('INDUSTRY'), async (req, res, next) => {
  try {
    const partnerships = await Partnership.find({
      portalUser: req.portalUser._id,
      type: 'CORPORATE',
    })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ partnerships });
  } catch (err) {
    next(err);
  }
});

router.get('/industry/enquiries', requirePortal('INDUSTRY'), async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find({ submittedByPortalUser: req.portalUser._id })
      .select('-notes')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/industry/enquiries',
  requirePortal('INDUSTRY'),
  validateBody(z.discriminatedUnion('category', [corporateEnquirySchema, trainingEnquirySchema])),
  async (req, res, next) => {
    try {
      const { enquiry, emailDelivery } = await createEnquiryWithNotifications({
        payload: req.validatedBody,
        portalUser: req.portalUser,
        source: 'INDUSTRY_PORTAL',
      });
      res.status(201).json({
        referenceId: enquiry.referenceId,
        enquiry,
        emailStatus: {
          foundersNotified: emailDelivery.foundersNotified,
          confirmationSent: emailDelivery.confirmationSent,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;

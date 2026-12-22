import { Router } from 'express';
import { z } from 'zod';
import { PortalUser } from '../models/PortalUser.js';
import { Job } from '../models/Job.js';
import { JobApplication } from '../models/JobApplication.js';
import { Partnership } from '../models/Partnership.js';
import { RecruitmentAgreement } from '../models/RecruitmentAgreement.js';
import { Placement } from '../models/Placement.js';
import { Enquiry } from '../models/Enquiry.js';
import { requirePortal } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { createEnquiryWithNotifications } from '../services/enquiryProcessor.js';
import { generateReferenceId } from '../services/idGenerator.js';
import { logActivity } from '../services/activityService.js';
import {
  createJobSchema,
  applicationStatusSchema,
  corporateEnquirySchema,
  studentEnquirySchema,
  resumeUploadSchema,
  employerRequirementSchema,
} from '../validation/schemas.js';

const router = Router();

const candidateApplySchema = z.object({
  jobId: z.string().trim().min(10),
  qualification: z.string().trim().max(140).optional(),
  experience: z.string().trim().max(80).optional(),
  skills: z.array(z.string().trim().max(60)).optional(),
  resumeUrl: z.string().trim().url().optional().or(z.literal('')),
  message: z.string().trim().max(2000).optional(),
});

function computeProfileCompletion(user) {
  let score = 0;
  const total = 7;
  if (user.fullName && user.phone) score += 1;
  if (user.location) score += 1;
  if (user.qualification || user.academicInfo?.degree) score += 1;
  if ((user.skills || []).length > 0) score += 1;
  if ((user.workExperience || []).length > 0 || user.totalExperience) score += 1;
  if (user.resumeFile?.fileName || user.resumeUrl) score += 1;
  if (user.headline) score += 1;
  return Math.round((score / total) * 100);
}

/* ============================================================
   RETIRED TRAINING ENDPOINTS
   ============================================================ */
router.all('/student/registrations*', (_req, res) => {
  return res.status(410).json({
    message:
      'MMCG is exclusively a Placement and Recruitment company. Training registrations are retired.',
  });
});

/* ============================================================
   CANDIDATE PORTAL (/api/v1/portal/candidate/* + legacy /student/*)
   100% FREE — Candidates NEVER pay to register or apply for jobs.
   ============================================================ */
const handleCandidateOverview = async (req, res, next) => {
  try {
    const userId = req.portalUser._id;
    const [applications, placements, enquiriesCount] = await Promise.all([
      JobApplication.find({ portalUser: userId })
        .populate('job', 'title companyName location mode employmentType status')
        .sort({ createdAt: -1 })
        .lean(),
      Placement.find({ candidate: userId })
        .select('placementCode companyName jobTitle joiningDate placementStatus verifiedAt')
        .sort({ createdAt: -1 })
        .lean(),
      Enquiry.countDocuments({ submittedByPortalUser: userId }),
    ]);

    const interviewsCount = applications.reduce(
      (sum, a) => sum + (a.interviews || []).filter((i) => i.status === 'SCHEDULED' || i.status === 'RESCHEDULED').length,
      0
    );
    const shortlistedCount = applications.filter((a) =>
      ['SHORTLISTED', 'INTERVIEW_SCHEDULED', 'INTERVIEWED', 'SELECTED', 'PLACED'].includes(a.status)
    ).length;
    const unreadNotifications = (req.portalUser.notifications || []).filter((n) => !n.read).length;

    res.json({
      stats: {
        profileCompletion: computeProfileCompletion(req.portalUser),
        applicationsCount: applications.length,
        shortlistedCount,
        interviewsCount,
        placementsCount: placements.filter((p) => p.placementStatus === 'VERIFIED_PLACED').length,
        enquiriesCount,
        unreadNotifications,
      },
      recentApplications: applications.slice(0, 5),
      placements,
    });
  } catch (err) {
    next(err);
  }
};

router.get('/candidate/overview', requirePortal('CANDIDATE'), handleCandidateOverview);
router.get('/student/overview', requirePortal('CANDIDATE'), handleCandidateOverview);

// Resume upload (stored safely on PortalUser.resumeFile with data hidden from bulk reads)
router.post(
  '/candidate/resume',
  requirePortal('CANDIDATE'),
  validateBody(resumeUploadSchema),
  async (req, res, next) => {
    try {
      const { fileName, mimeType, data } = req.validatedBody;
      const estimatedBytes = Math.floor((data.length * 3) / 4);
      if (estimatedBytes > 2 * 1024 * 1024) {
        return res.status(400).json({ message: 'Resume file must be 2 MB or smaller.' });
      }

      req.portalUser.resumeFile = {
        fileName,
        mimeType,
        size: estimatedBytes,
        uploadedAt: new Date(),
        data,
      };
      await req.portalUser.save();

      await logActivity({
        actorType: 'PORTAL_USER',
        actorId: req.portalUser._id,
        actorName: req.portalUser.fullName,
        actorRole: 'CANDIDATE',
        action: 'RESUME_UPLOADED',
        targetType: 'PortalUser',
        targetId: req.portalUser._id,
        summary: `Candidate uploaded resume "${fileName}"`,
      });

      return res.json({
        message: 'Resume uploaded securely.',
        resumeFile: {
          fileName,
          mimeType,
          size: estimatedBytes,
          uploadedAt: req.portalUser.resumeFile.uploadedAt,
        },
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/candidate/resume', requirePortal('CANDIDATE'), async (req, res, next) => {
  try {
    const user = await PortalUser.findById(req.portalUser._id)
      .select('+resumeFile.data resumeFile resumeUrl')
      .lean();
    if (!user?.resumeFile?.fileName && !user?.resumeUrl) {
      return res.status(404).json({ message: 'No resume uploaded yet.' });
    }
    return res.json({
      resumeFile: user.resumeFile || null,
      resumeUrl: user.resumeUrl || '',
    });
  } catch (err) {
    return next(err);
  }
});

const handleGetCandidateApplications = async (req, res, next) => {
  try {
    const applications = await JobApplication.find({ portalUser: req.portalUser._id })
      .populate('job', 'title companyName department location mode employmentType salaryRange status')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ applications });
  } catch (err) {
    next(err);
  }
};

router.get('/candidate/applications', requirePortal('CANDIDATE'), handleGetCandidateApplications);
router.get('/student/applications', requirePortal('CANDIDATE'), handleGetCandidateApplications);

const handleCreateCandidateApplication = async (req, res, next) => {
  try {
    const job = await Job.findOne({
      _id: req.validatedBody.jobId,
      status: { $in: ['PUBLISHED', 'OPEN'] },
    });
    if (!job) {
      return res.status(404).json({ message: 'Selected job listing is no longer open.' });
    }
    const existing = await JobApplication.findOne({
      job: job._id,
      portalUser: req.portalUser._id,
    });
    if (existing) {
      return res.status(409).json({
        message: `You have already applied to this role (Ref: ${existing.referenceId}).`,
      });
    }

    const application = await JobApplication.create({
      referenceId: generateReferenceId('APP'),
      job: job._id,
      portalUser: req.portalUser._id,
      type: job.employmentType === 'INTERNSHIP' || job.type === 'INTERNSHIP' ? 'INTERNSHIP' : 'PLACEMENT',
      fullName: req.portalUser.fullName,
      email: req.portalUser.email,
      mobile: req.portalUser.phone || 'Not provided',
      qualification: req.validatedBody.qualification || req.portalUser.qualification || req.portalUser.academicInfo?.degree || '',
      roleInterest: job.title,
      experience: req.validatedBody.experience || req.portalUser.totalExperience || '',
      skills: req.validatedBody.skills || req.portalUser.skills || [],
      resumeUrl: req.validatedBody.resumeUrl || req.portalUser.resumeUrl || '',
      resumeFileName: req.portalUser.resumeFile?.fileName || '',
      message: req.validatedBody.message || '',
      status: 'APPLIED',
      statusHistory: [
        {
          status: 'APPLIED',
          note: 'Free application submitted through Candidate Portal.',
          changedByLabel: req.portalUser.fullName,
          changedAt: new Date(),
        },
      ],
    });

    await logActivity({
      actorType: 'PORTAL_USER',
      actorId: req.portalUser._id,
      actorName: req.portalUser.fullName,
      actorRole: 'CANDIDATE',
      action: 'PORTAL_JOB_APPLIED',
      targetType: 'JobApplication',
      targetId: application.referenceId,
      summary: `Candidate applied free to "${job.title}" (${job.companyName})`,
    });

    const populated = await application.populate('job', 'title companyName department location mode employmentType salaryRange');
    return res.status(201).json({ application: populated });
  } catch (err) {
    return next(err);
  }
};

router.post(
  '/candidate/applications',
  requirePortal('CANDIDATE'),
  validateBody(candidateApplySchema),
  handleCreateCandidateApplication
);
router.post(
  '/student/applications',
  requirePortal('CANDIDATE'),
  validateBody(candidateApplySchema),
  handleCreateCandidateApplication
);

router.get('/candidate/interviews', requirePortal('CANDIDATE'), async (req, res, next) => {
  try {
    const applications = await JobApplication.find({ portalUser: req.portalUser._id })
      .populate('job', 'title companyName location mode')
      .lean();
    const interviews = [];
    for (const app of applications) {
      for (const round of app.interviews || []) {
        interviews.push({
          ...round,
          applicationId: app._id,
          referenceId: app.referenceId,
          jobTitle: app.job?.title || app.roleInterest || 'Open Role',
          companyName: app.job?.companyName || 'Employer',
        });
      }
    }
    interviews.sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt));
    res.json({ interviews });
  } catch (err) {
    next(err);
  }
});

// Candidate views ONLY their selection & joining info — NEVER employer recruitment fees!
router.get('/candidate/placements', requirePortal('CANDIDATE'), async (req, res, next) => {
  try {
    const placements = await Placement.find({ candidate: req.portalUser._id })
      .select('placementCode companyName jobTitle joiningDate placementStatus verifiedAt notes')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ placements });
  } catch (err) {
    next(err);
  }
});

router.get('/candidate/notifications', requirePortal('CANDIDATE'), async (req, res) => {
  const sorted = [...(req.portalUser.notifications || [])].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
  res.json({ notifications: sorted });
});

router.patch('/candidate/notifications/read-all', requirePortal('CANDIDATE'), async (req, res, next) => {
  try {
    for (const n of req.portalUser.notifications || []) {
      n.read = true;
    }
    await req.portalUser.save();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/candidate/enquiries', requirePortal('CANDIDATE'), async (req, res, next) => {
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
  '/candidate/enquiries',
  requirePortal('CANDIDATE'),
  validateBody(studentEnquirySchema),
  async (req, res, next) => {
    try {
      const { enquiry, emailDelivery } = await createEnquiryWithNotifications({
        payload: req.validatedBody,
        portalUser: req.portalUser,
        source: 'CANDIDATE_PORTAL',
      });
      res.status(201).json({ enquiry, emailStatus: emailDelivery });
    } catch (err) {
      next(err);
    }
  }
);

/* ============================================================
   EMPLOYER PORTAL (/api/v1/portal/employer/* + legacy /industry/*)
   ============================================================ */
async function resolveEmployerCompanyFilter(user) {
  const orgLower = (user.organizationName || '').trim();
  const orConds = [{ portalUser: user._id }];
  if (user.email) orConds.push({ officialEmail: user.email });
  if (orgLower) {
    orConds.push({
      organizationName: new RegExp(`^${orgLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    });
  }
  const companies = await Partnership.find({ type: 'CORPORATE', $or: orConds }).select('_id organizationName').lean();
  return companies;
}

const handleEmployerOverview = async (req, res, next) => {
  try {
    const userId = req.portalUser._id;
    const companies = await resolveEmployerCompanyFilter(req.portalUser);
    const companyIds = companies.map((c) => c._id);

    const jobs = await Job.find({
      $or: [
        { postedByPortalUser: userId },
        ...(companyIds.length ? [{ company: { $in: companyIds } }] : []),
      ],
    })
      .select('_id status')
      .lean();
    const jobIds = jobs.map((j) => j._id);

    const [applicationsCount, shortlistedCount, placementsCount, agreementsCount, enquiriesCount] =
      await Promise.all([
        jobIds.length ? JobApplication.countDocuments({ job: { $in: jobIds } }) : 0,
        jobIds.length
          ? JobApplication.countDocuments({
              job: { $in: jobIds },
              status: { $in: ['SHORTLISTED', 'INTERVIEW_SCHEDULED', 'INTERVIEWED', 'SELECTED', 'PLACED'] },
            })
          : 0,
        companyIds.length
          ? Placement.countDocuments({ company: { $in: companyIds }, placementStatus: 'VERIFIED_PLACED' })
          : 0,
        companyIds.length ? RecruitmentAgreement.countDocuments({ company: { $in: companyIds }, status: 'ACTIVE' }) : 0,
        Enquiry.countDocuments({ submittedByPortalUser: userId }),
      ]);

    res.json({
      stats: {
        activeJobs: jobs.filter((j) => ['PUBLISHED', 'OPEN'].includes(j.status)).length,
        totalJobs: jobs.length,
        applicationsCount,
        shortlistedCount,
        verifiedPlacements: placementsCount,
        activeAgreements: agreementsCount,
        enquiriesCount,
      },
      companies,
    });
  } catch (err) {
    next(err);
  }
};

router.get('/employer/overview', requirePortal('EMPLOYER'), handleEmployerOverview);
router.get('/industry/overview', requirePortal('EMPLOYER'), handleEmployerOverview);

const handleEmployerJobs = async (req, res, next) => {
  try {
    const companies = await resolveEmployerCompanyFilter(req.portalUser);
    const companyIds = companies.map((c) => c._id);
    const jobs = await Job.find({
      $or: [
        { postedByPortalUser: req.portalUser._id },
        ...(companyIds.length ? [{ company: { $in: companyIds } }] : []),
      ],
    })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ jobs });
  } catch (err) {
    next(err);
  }
};

router.get('/employer/jobs', requirePortal('EMPLOYER'), handleEmployerJobs);
router.get('/industry/jobs', requirePortal('EMPLOYER'), handleEmployerJobs);

const handleEmployerCreateJob = async (req, res, next) => {
  try {
    const data = req.validatedBody;
    const companies = await resolveEmployerCompanyFilter(req.portalUser);
    const job = await Job.create({
      title: data.title,
      company: companies[0]?._id || null,
      companyName: data.companyName || req.portalUser.organizationName || req.portalUser.fullName,
      department: data.department || '',
      location: data.location || req.portalUser.location || '',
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
      status: data.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
      postedByPortalUser: req.portalUser._id,
    });

    await logActivity({
      actorType: 'PORTAL_USER',
      actorId: req.portalUser._id,
      actorName: req.portalUser.fullName,
      actorRole: 'EMPLOYER',
      action: 'EMPLOYER_JOB_CREATED',
      targetType: 'Job',
      targetId: job._id,
      summary: `Employer submitted job requirement "${job.title}" (${job.companyName})`,
    });

    res.status(201).json({ job });
  } catch (err) {
    next(err);
  }
};

router.post('/employer/jobs', requirePortal('EMPLOYER'), validateBody(createJobSchema), handleEmployerCreateJob);
router.post('/industry/jobs', requirePortal('EMPLOYER'), validateBody(createJobSchema), handleEmployerCreateJob);

const handleEmployerApplications = async (req, res, next) => {
  try {
    const companies = await resolveEmployerCompanyFilter(req.portalUser);
    const companyIds = companies.map((c) => c._id);
    const jobs = await Job.find({
      $or: [
        { postedByPortalUser: req.portalUser._id },
        ...(companyIds.length ? [{ company: { $in: companyIds } }] : []),
      ],
    })
      .select('_id')
      .lean();
    const jobIds = jobs.map((j) => j._id);
    const applications = jobIds.length
      ? await JobApplication.find({ job: { $in: jobIds } })
          .populate('job', 'title companyName department location mode')
          .sort({ createdAt: -1 })
          .lean()
      : [];
    res.json({ applications });
  } catch (err) {
    next(err);
  }
};

router.get('/employer/applications', requirePortal('EMPLOYER'), handleEmployerApplications);
router.get('/industry/applications', requirePortal('EMPLOYER'), handleEmployerApplications);

const handleEmployerAppStatus = async (req, res, next) => {
  try {
    const application = await JobApplication.findById(req.params.id).populate('job');
    if (!application || !application.job) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    const companies = await resolveEmployerCompanyFilter(req.portalUser);
    const companyIds = companies.map((c) => String(c._id));
    const ownsJob =
      String(application.job.postedByPortalUser) === String(req.portalUser._id) ||
      (application.job.company && companyIds.includes(String(application.job.company)));
    if (!ownsJob) {
      return res.status(403).json({ message: 'You cannot manage applicants for another company.' });
    }

    application.status = req.validatedBody.status;
    application.statusHistory.push({
      status: req.validatedBody.status,
      note: req.validatedBody.note || 'Status updated by employer.',
      changedByLabel: req.portalUser.fullName,
      changedAt: new Date(),
    });
    await application.save();

    if (application.portalUser) {
      await PortalUser.findByIdAndUpdate(application.portalUser, {
        $push: {
          notifications: {
            title: `Application ${application.referenceId} Updated`,
            message: `Your application status for "${application.job.title}" is now ${req.validatedBody.status.replace(/_/g, ' ')}.`,
            type: 'APPLICATION',
            relatedId: application.referenceId,
            read: false,
            createdAt: new Date(),
          },
        },
      });
    }

    res.json({ application });
  } catch (err) {
    next(err);
  }
};

router.patch(
  '/employer/applications/:id/status',
  requirePortal('EMPLOYER'),
  validateBody(applicationStatusSchema),
  handleEmployerAppStatus
);
router.patch(
  '/industry/applications/:id/status',
  requirePortal('EMPLOYER'),
  validateBody(applicationStatusSchema),
  handleEmployerAppStatus
);

router.get('/employer/agreements', requirePortal('EMPLOYER'), async (req, res, next) => {
  try {
    const companies = await resolveEmployerCompanyFilter(req.portalUser);
    const companyIds = companies.map((c) => c._id);
    const agreements = companyIds.length
      ? await RecruitmentAgreement.find({ company: { $in: companyIds } }).sort({ createdAt: -1 }).lean()
      : [];
    res.json({ agreements });
  } catch (err) {
    next(err);
  }
});

router.get('/employer/placements', requirePortal('EMPLOYER'), async (req, res, next) => {
  try {
    const companies = await resolveEmployerCompanyFilter(req.portalUser);
    const companyIds = companies.map((c) => c._id);
    const placements = companyIds.length
      ? await Placement.find({ company: { $in: companyIds } }).sort({ createdAt: -1 }).lean()
      : [];
    res.json({ placements });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/employer/requirements',
  requirePortal('EMPLOYER'),
  validateBody(employerRequirementSchema),
  async (req, res, next) => {
    try {
      const companies = await resolveEmployerCompanyFilter(req.portalUser);
      let company = companies.length ? await Partnership.findById(companies[0]._id) : null;
      if (!company) {
        company = await Partnership.create({
          type: 'CORPORATE',
          organizationName: req.portalUser.organizationName || req.portalUser.fullName,
          contactPerson: req.portalUser.fullName,
          officialEmail: req.portalUser.email,
          phone: req.portalUser.phone || '',
          industry: req.portalUser.industry || '',
          portalUser: req.portalUser._id,
          status: 'PROSPECT',
        });
      }
      company.hiringRequirements.push({ ...req.validatedBody, status: 'OPEN', addedAt: new Date() });
      await company.save();
      res.status(201).json({ company });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/employer/enquiries', requirePortal('EMPLOYER'), async (req, res, next) => {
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
  '/employer/enquiries',
  requirePortal('EMPLOYER'),
  validateBody(corporateEnquirySchema),
  async (req, res, next) => {
    try {
      const { enquiry, emailDelivery } = await createEnquiryWithNotifications({
        payload: req.validatedBody,
        portalUser: req.portalUser,
        source: 'EMPLOYER_PORTAL',
      });
      res.status(201).json({ enquiry, emailStatus: emailDelivery });
    } catch (err) {
      next(err);
    }
  }
);

export default router;

import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'APPLIED',
  'SCREENING',
  'SHORTLISTED',
  'INTERVIEW',
  'SELECTED',
  'REJECTED',
];

const applicationHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: APPLICATION_STATUSES, required: true },
    note: { type: String, trim: true, maxlength: 500, default: '' },
    changedByLabel: { type: String, trim: true, default: 'System' },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const jobApplicationSchema = new mongoose.Schema(
  {
    referenceId: { type: String, required: true, unique: true, index: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', default: null, index: true },
    portalUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PortalUser',
      default: null,
      index: true,
    },
    type: {
      type: String,
      enum: ['PLACEMENT', 'INTERNSHIP', 'CAREER'],
      default: 'PLACEMENT',
      index: true,
    },
    fullName: { type: String, required: true, trim: true, maxlength: 140 },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    mobile: { type: String, required: true, trim: true, maxlength: 30 },
    qualification: { type: String, trim: true, maxlength: 140, default: '' },
    roleInterest: { type: String, trim: true, maxlength: 140, default: '' },
    experience: { type: String, trim: true, maxlength: 80, default: '' },
    skills: { type: [String], default: [] },
    resumeUrl: { type: String, trim: true, maxlength: 300, default: '' },
    message: { type: String, trim: true, maxlength: 2000, default: '' },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'APPLIED',
      index: true,
    },
    statusHistory: { type: [applicationHistorySchema], default: [] },
  },
  { timestamps: true }
);

export const JobApplication =
  mongoose.models.JobApplication || mongoose.model('JobApplication', jobApplicationSchema);

import mongoose from 'mongoose';

export const JOB_EMPLOYMENT_TYPES = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP'];
export const JOB_LEGACY_TYPES = [...JOB_EMPLOYMENT_TYPES, 'CAREER'];
export const JOB_STATUSES = ['DRAFT', 'PUBLISHED', 'OPEN', 'CLOSED'];

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Partnership',
      default: null,
      index: true,
    },
    companyName: { type: String, required: true, trim: true, maxlength: 160 },
    department: { type: String, trim: true, maxlength: 120, default: '' },
    location: { type: String, trim: true, maxlength: 140, default: '' },
    mode: {
      type: String,
      enum: ['On-site', 'Hybrid', 'Remote'],
      default: 'On-site',
    },
    employmentType: {
      type: String,
      enum: JOB_EMPLOYMENT_TYPES,
      default: 'FULL_TIME',
      index: true,
    },
    // Preserved for backward compatibility with existing records
    type: {
      type: String,
      enum: JOB_LEGACY_TYPES,
      default: 'FULL_TIME',
      index: true,
    },
    experienceRequired: { type: String, trim: true, maxlength: 120, default: '' },
    qualification: { type: String, trim: true, maxlength: 300, default: '' },
    eligibility: { type: String, trim: true, maxlength: 400, default: '' },
    skills: { type: [String], default: [] },
    salaryRange: { type: String, trim: true, maxlength: 120, default: '' },
    stipendOrCtc: { type: String, trim: true, maxlength: 120, default: '' },
    vacancies: { type: Number, min: 1, default: 1 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    applicationDeadline: { type: Date, default: null },
    status: {
      type: String,
      enum: JOB_STATUSES,
      default: 'PUBLISHED',
      index: true,
    },
    postedByAdmin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    postedByPortalUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PortalUser',
      default: null,
      index: true,
    },
  },
  { timestamps: true }
);

jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ companyName: 1, department: 1 });

export const Job = mongoose.models.Job || mongoose.model('Job', jobSchema);

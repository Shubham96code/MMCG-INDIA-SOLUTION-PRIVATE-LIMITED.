import mongoose from 'mongoose';

export const PORTAL_ROLES = ['CANDIDATE', 'EMPLOYER', 'STUDENT', 'INDUSTRY', 'COLLEGE'];

const workExperienceSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true, maxlength: 160 },
    role: { type: String, required: true, trim: true, maxlength: 160 },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    startDate: { type: String, trim: true, maxlength: 30, default: '' },
    endDate: { type: String, trim: true, maxlength: 30, default: '' },
    current: { type: Boolean, default: false },
    description: { type: String, trim: true, maxlength: 1200, default: '' },
  },
  { _id: true }
);

const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 600 },
    type: {
      type: String,
      enum: ['APPLICATION', 'INTERVIEW', 'PLACEMENT', 'INVOICE', 'SYSTEM'],
      default: 'SYSTEM',
    },
    read: { type: Boolean, default: false },
    relatedId: { type: String, trim: true, maxlength: 100, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const portalUserSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: PORTAL_ROLES, required: true, index: true },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    organizationName: { type: String, trim: true, maxlength: 160, default: '' },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    qualification: { type: String, trim: true, maxlength: 120, default: '' },
    industry: { type: String, trim: true, maxlength: 120, default: '' },
    skills: { type: [String], default: [] },

    // Candidate profile fields
    headline: { type: String, trim: true, maxlength: 180, default: '' },
    totalExperience: { type: String, trim: true, maxlength: 60, default: '' },
    currentCtc: { type: String, trim: true, maxlength: 60, default: '' },
    expectedCtc: { type: String, trim: true, maxlength: 60, default: '' },
    noticePeriod: { type: String, trim: true, maxlength: 60, default: '' },
    resumeUrl: { type: String, trim: true, maxlength: 300, default: '' },
    resumeFile: {
      fileName: { type: String, trim: true, maxlength: 200, default: '' },
      mimeType: { type: String, trim: true, maxlength: 120, default: '' },
      size: { type: Number, min: 0, default: 0 },
      uploadedAt: { type: Date, default: null },
      // Binary payload strictly hidden from bulk queries to protect candidate PII
      data: { type: String, default: '', select: false },
    },
    academicInfo: {
      institution: { type: String, trim: true, maxlength: 180, default: '' },
      degree: { type: String, trim: true, maxlength: 120, default: '' },
      branch: { type: String, trim: true, maxlength: 120, default: '' },
      graduationYear: { type: String, trim: true, maxlength: 10, default: '' },
      cgpaOrPercentage: { type: String, trim: true, maxlength: 30, default: '' },
    },
    workExperience: { type: [workExperienceSchema], default: [] },
    notifications: { type: [notificationSchema], default: [] },

    // Employer metadata
    companyMetadata: {
      companySize: { type: String, trim: true, maxlength: 60, default: '' },
      website: { type: String, trim: true, maxlength: 200, default: '' },
      hiringFocus: { type: String, trim: true, maxlength: 200, default: '' },
    },

    // Legacy field kept read-safe for existing documents
    certificates: { type: [mongoose.Schema.Types.Mixed], default: [] },
    collegeMetadata: { type: mongoose.Schema.Types.Mixed, default: {} },

    accountStatus: {
      type: String,
      enum: ['ACTIVE', 'SUSPENDED'],
      default: 'ACTIVE',
      index: true,
    },
    verifiedByAdmin: { type: Boolean, default: false },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

portalUserSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.passwordHash;
    if (ret.resumeFile && ret.resumeFile.data !== undefined) {
      delete ret.resumeFile.data;
    }
    return ret;
  },
});

export const PortalUser =
  mongoose.models.PortalUser || mongoose.model('PortalUser', portalUserSchema);

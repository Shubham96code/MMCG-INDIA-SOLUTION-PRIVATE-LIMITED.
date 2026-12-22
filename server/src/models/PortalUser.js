import mongoose from 'mongoose';

export const PORTAL_ROLES = ['STUDENT', 'COLLEGE', 'INDUSTRY'];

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
    resumeUrl: { type: String, trim: true, maxlength: 300, default: '' },
    academicInfo: {
      degree: { type: String, trim: true, maxlength: 120, default: '' },
      branch: { type: String, trim: true, maxlength: 120, default: '' },
      graduationYear: { type: String, trim: true, maxlength: 10, default: '' },
      cgpaOrPercentage: { type: String, trim: true, maxlength: 30, default: '' },
    },
    certificates: {
      type: [
        new mongoose.Schema(
          {
            title: { type: String, required: true, trim: true, maxlength: 180 },
            courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
            certificateCode: { type: String, required: true, trim: true, maxlength: 60 },
            issuedAt: { type: Date, default: Date.now },
            issuedByName: { type: String, trim: true, maxlength: 120, default: 'MMCG India Solution' },
          },
          { _id: true }
        ),
      ],
      default: [],
    },
    collegeMetadata: {
      accreditation: { type: String, trim: true, maxlength: 120, default: '' },
      studentStrength: { type: String, trim: true, maxlength: 40, default: '' },
      tpoName: { type: String, trim: true, maxlength: 120, default: '' },
      website: { type: String, trim: true, maxlength: 200, default: '' },
    },
    companyMetadata: {
      companySize: { type: String, trim: true, maxlength: 60, default: '' },
      website: { type: String, trim: true, maxlength: 200, default: '' },
      hiringFocus: { type: String, trim: true, maxlength: 200, default: '' },
    },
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
    return ret;
  },
});

export const PortalUser =
  mongoose.models.PortalUser || mongoose.model('PortalUser', portalUserSchema);

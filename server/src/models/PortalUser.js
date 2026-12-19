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

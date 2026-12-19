import mongoose from 'mongoose';

export const ADMIN_ROLES = [
  'SUPER_ADMIN',
  'TRAINING_MANAGER',
  'PLACEMENT_MANAGER',
  'OPERATIONS_MANAGER',
];

const adminSchema = new mongoose.Schema(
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
    role: { type: String, enum: ADMIN_ROLES, required: true, index: true },
    title: { type: String, trim: true, maxlength: 120, default: '' },
    isActive: { type: Boolean, default: true, index: true },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

adminSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.passwordHash;
    return ret;
  },
});

export const Admin = mongoose.models.Admin || mongoose.model('Admin', adminSchema);

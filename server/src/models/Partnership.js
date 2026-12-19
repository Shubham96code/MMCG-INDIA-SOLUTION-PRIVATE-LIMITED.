import mongoose from 'mongoose';

const partnershipSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['COLLEGE', 'CORPORATE'], required: true, index: true },
    organizationName: { type: String, required: true, trim: true, maxlength: 180 },
    contactPerson: { type: String, required: true, trim: true, maxlength: 140 },
    officialEmail: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    location: { type: String, trim: true, maxlength: 140, default: '' },
    industry: { type: String, trim: true, maxlength: 140, default: '' },
    partnershipScope: { type: String, trim: true, maxlength: 1000, default: '' },
    status: {
      type: String,
      enum: ['PROSPECT', 'ACTIVE', 'PAUSED', 'COMPLETED'],
      default: 'PROSPECT',
      index: true,
    },
    portalUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PortalUser',
      default: null,
      index: true,
    },
    managedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    notes: { type: String, trim: true, maxlength: 1500, default: '' },
  },
  { timestamps: true }
);

export const Partnership =
  mongoose.models.Partnership || mongoose.model('Partnership', partnershipSchema);

import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    designation: { type: String, trim: true, maxlength: 120, default: '' },
    email: { type: String, trim: true, lowercase: true, maxlength: 160, default: '' },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: true }
);

const hiringRequirementSchema = new mongoose.Schema(
  {
    roleTitle: { type: String, required: true, trim: true, maxlength: 160 },
    department: { type: String, trim: true, maxlength: 120, default: '' },
    vacancies: { type: Number, min: 1, default: 1 },
    experienceRange: { type: String, trim: true, maxlength: 80, default: '' },
    budgetRange: { type: String, trim: true, maxlength: 100, default: '' },
    urgency: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      default: 'MEDIUM',
    },
    status: {
      type: String,
      enum: ['OPEN', 'IN_PROGRESS', 'FILLED', 'CLOSED'],
      default: 'OPEN',
    },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const partnershipSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['COLLEGE', 'CORPORATE'], default: 'CORPORATE', index: true },
    organizationName: { type: String, required: true, trim: true, maxlength: 180 },
    contactPerson: { type: String, required: true, trim: true, maxlength: 140 },
    officialEmail: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    location: { type: String, trim: true, maxlength: 140, default: '' },
    industry: { type: String, trim: true, maxlength: 140, default: '' },
    website: { type: String, trim: true, maxlength: 200, default: '' },
    companySize: { type: String, trim: true, maxlength: 60, default: '' },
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
    contacts: { type: [contactSchema], default: [] },
    hiringRequirements: { type: [hiringRequirementSchema], default: [] },
    // Legacy arrays retained for schema safety on existing records
    studentRecords: { type: [mongoose.Schema.Types.Mixed], default: [] },
    trainingBatches: { type: [mongoose.Schema.Types.Mixed], default: [] },
    placementReports: { type: [mongoose.Schema.Types.Mixed], default: [] },
    agreements: {
      type: [
        new mongoose.Schema(
          {
            title: { type: String, required: true, trim: true, maxlength: 180 },
            documentType: { type: String, trim: true, maxlength: 80, default: 'Recruitment Agreement' },
            status: {
              type: String,
              enum: ['DRAFT', 'SHARED', 'SIGNED', 'EXPIRED'],
              default: 'DRAFT',
            },
            signedDate: { type: String, trim: true, maxlength: 40, default: '' },
            documentUrl: { type: String, trim: true, maxlength: 300, default: '' },
            addedAt: { type: Date, default: Date.now },
          },
          { _id: true }
        ),
      ],
      default: [],
    },
  },
  { timestamps: true }
);

export const Partnership =
  mongoose.models.Partnership || mongoose.model('Partnership', partnershipSchema);

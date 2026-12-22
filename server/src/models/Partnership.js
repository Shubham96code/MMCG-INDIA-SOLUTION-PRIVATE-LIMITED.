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
    studentRecords: {
      type: [
        new mongoose.Schema(
          {
            studentName: { type: String, required: true, trim: true, maxlength: 140 },
            email: { type: String, trim: true, lowercase: true, maxlength: 160, default: '' },
            branch: { type: String, trim: true, maxlength: 120, default: '' },
            graduationYear: { type: String, trim: true, maxlength: 10, default: '' },
            status: {
              type: String,
              enum: ['ENROLLED', 'TRAINING', 'READY', 'PLACED'],
              default: 'ENROLLED',
            },
            addedAt: { type: Date, default: Date.now },
          },
          { _id: true }
        ),
      ],
      default: [],
    },
    trainingBatches: {
      type: [
        new mongoose.Schema(
          {
            batchName: { type: String, required: true, trim: true, maxlength: 140 },
            courseTitle: { type: String, trim: true, maxlength: 180, default: '' },
            startDate: { type: String, trim: true, maxlength: 40, default: '' },
            endDate: { type: String, trim: true, maxlength: 40, default: '' },
            studentCount: { type: Number, min: 0, default: 0 },
            status: {
              type: String,
              enum: ['PLANNED', 'ONGOING', 'COMPLETED'],
              default: 'PLANNED',
            },
            addedAt: { type: Date, default: Date.now },
          },
          { _id: true }
        ),
      ],
      default: [],
    },
    placementReports: {
      type: [
        new mongoose.Schema(
          {
            cycleName: { type: String, required: true, trim: true, maxlength: 140 },
            eligibleCount: { type: Number, min: 0, default: 0 },
            shortlistedCount: { type: Number, min: 0, default: 0 },
            placedCount: { type: Number, min: 0, default: 0 },
            notes: { type: String, trim: true, maxlength: 1000, default: '' },
            recordedAt: { type: Date, default: Date.now },
          },
          { _id: true }
        ),
      ],
      default: [],
    },
    agreements: {
      type: [
        new mongoose.Schema(
          {
            title: { type: String, required: true, trim: true, maxlength: 180 },
            documentType: { type: String, trim: true, maxlength: 80, default: 'MoU' },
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

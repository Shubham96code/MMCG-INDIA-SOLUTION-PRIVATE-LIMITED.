import mongoose from 'mongoose';

export const ENQUIRY_CATEGORIES = ['STUDENT', 'COLLEGE', 'CORPORATE', 'TRAINING', 'GENERAL'];
export const ENQUIRY_STATUSES = [
  'NEW',
  'ASSIGNED',
  'CONTACTED',
  'FOLLOW_UP',
  'INTERESTED',
  'CONVERTED',
  'CLOSED',
];

const noteSchema = new mongoose.Schema(
  {
    content: { type: String, required: true, trim: true, maxlength: 1500 },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
    addedByName: { type: String, trim: true, default: '' },
    addedByRole: { type: String, trim: true, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ENQUIRY_STATUSES, required: true },
    note: { type: String, trim: true, maxlength: 500, default: '' },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    changedByName: { type: String, trim: true, default: 'System' },
    changedByRole: { type: String, trim: true, default: 'SYSTEM' },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const enquirySchema = new mongoose.Schema(
  {
    referenceId: { type: String, required: true, unique: true, index: true },
    category: { type: String, enum: ENQUIRY_CATEGORIES, required: true, index: true },
    status: { type: String, enum: ENQUIRY_STATUSES, default: 'NEW', index: true },

    // Normalized core fields
    contactName: { type: String, required: true, trim: true, maxlength: 140 },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    organizationName: { type: String, trim: true, maxlength: 180, default: '' },
    message: { type: String, required: true, trim: true, maxlength: 3000 },

    // Category-specific fields
    collegeName: { type: String, trim: true, maxlength: 180, default: '' },
    qualification: { type: String, trim: true, maxlength: 140, default: '' },
    interestedService: { type: String, trim: true, maxlength: 140, default: '' },
    interestedCourse: { type: String, trim: true, maxlength: 180, default: '' },
    privacyConsent: { type: Boolean, default: false },
    institutionLocation: { type: String, trim: true, maxlength: 140, default: '' },
    partnershipInterest: { type: String, trim: true, maxlength: 160, default: '' },
    industry: { type: String, trim: true, maxlength: 140, default: '' },
    serviceRequired: { type: String, trim: true, maxlength: 160, default: '' },
    audienceType: { type: String, trim: true, maxlength: 80, default: '' },
    topicOrSkill: { type: String, trim: true, maxlength: 180, default: '' },
    expectedBatchSize: { type: String, trim: true, maxlength: 40, default: '' },
    preferredMode: { type: String, trim: true, maxlength: 60, default: '' },
    source: { type: String, trim: true, maxlength: 80, default: 'PUBLIC_WEBSITE' },

    // Relationships & workflow
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null, index: true },
    submittedByPortalUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PortalUser',
      default: null,
      index: true,
    },
    followUpDate: { type: Date, default: null },
    notes: { type: [noteSchema], default: [] },
    statusHistory: { type: [statusHistorySchema], default: [] },

    // Resilient email delivery audit
    emailDelivery: {
      foundersNotified: { type: Boolean, default: false },
      foundersRecipients: { type: [String], default: [] },
      foundersError: { type: String, default: '' },
      confirmationSent: { type: Boolean, default: false },
      confirmationError: { type: String, default: '' },
      lastAttemptAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

// Fast duplicate detection (same email + category within rolling window)
enquirySchema.index({ email: 1, category: 1, createdAt: -1 });
enquirySchema.index({ createdAt: -1 });

export const Enquiry = mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema);

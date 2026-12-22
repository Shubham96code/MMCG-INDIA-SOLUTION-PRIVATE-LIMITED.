import mongoose from 'mongoose';

export const DEAL_STAGES = [
  'ENQUIRY',
  'LEAD',
  'DISCUSSION',
  'PROPOSAL',
  'AGREEMENT',
  'SERVICE_DELIVERY',
  'INVOICE',
  'PAYMENT',
  'COMPLETION',
];

export const DEAL_VERTICALS = ['PLACEMENT', 'TRAINING', 'INDUSTRY_CONNECT'];
export const DEAL_CLIENT_TYPES = ['STUDENT_COHORT', 'COLLEGE', 'CORPORATE'];

const stageHistorySchema = new mongoose.Schema(
  {
    stage: { type: String, enum: DEAL_STAGES, required: true },
    note: { type: String, trim: true, maxlength: 600, default: '' },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    changedByName: { type: String, trim: true, default: 'Founder' },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

/**
 * 9-stage business workflow pipeline record.
 * IMPORTANT: proposedValue is strictly a pipeline estimate and is NEVER
 * automatically counted as verified revenue.
 */
const businessDealSchema = new mongoose.Schema(
  {
    referenceId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    vertical: { type: String, enum: DEAL_VERTICALS, required: true, index: true },
    clientType: { type: String, enum: DEAL_CLIENT_TYPES, required: true, index: true },
    organizationName: { type: String, trim: true, maxlength: 180, default: '' },
    contactName: { type: String, required: true, trim: true, maxlength: 140 },
    email: { type: String, lowercase: true, trim: true, default: '' },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    stage: { type: String, enum: DEAL_STAGES, default: 'ENQUIRY', index: true },
    proposedValue: { type: Number, min: 0, default: 0 },
    linkedEnquiry: { type: mongoose.Schema.Types.ObjectId, ref: 'Enquiry', default: null },
    linkedPartnership: { type: mongoose.Schema.Types.ObjectId, ref: 'Partnership', default: null },
    assignedFounder: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null, index: true },
    nextTask: { type: String, trim: true, maxlength: 240, default: '' },
    nextTaskDue: { type: Date, default: null },
    stageHistory: { type: [stageHistorySchema], default: [] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true }
);

businessDealSchema.index({ createdAt: -1 });

export const BusinessDeal =
  mongoose.models.BusinessDeal || mongoose.model('BusinessDeal', businessDealSchema);

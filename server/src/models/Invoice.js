import mongoose from 'mongoose';

export const INVOICE_PAYER_TYPES = ['CORPORATE', 'COLLEGE', 'STUDENT'];

export const INVOICE_CATEGORIES = [
  // Primary employer-only recruitment categories
  'RECRUITMENT_FEE',
  'FIXED_FEE_PLACEMENT',
  'PERCENTAGE_FEE_PLACEMENT',
  'RETAINER_RECRUITMENT',
  // Legacy enum entries kept read-safe for existing documents
  'CORPORATE_RECRUITMENT',
  'CORPORATE_PARTNERSHIP',
  'CORPORATE_TRAINING',
  'COLLEGE_TRAINING_CONTRACT',
  'COLLEGE_WORKSHOP',
  'COLLEGE_INSTITUTIONAL_INVOICE',
  'STUDENT_TRAINING',
  'COURSE_ENROLLMENT',
  'WORKSHOP',
  'CERTIFICATION',
];

export const INVOICE_STATUSES = [
  'PENDING',
  'PARTIALLY_PAID',
  'PAID',
  'CANCELLED',
  'REFUNDED',
];

const adjustmentSchema = new mongoose.Schema(
  {
    adjustmentCode: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['REFUND', 'CREDIT_NOTE', 'FEE_ADJUSTMENT'],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
    reason: { type: String, required: true, trim: true, maxlength: 600 },
    recordedByName: { type: String, trim: true, maxlength: 120, default: '' },
    recordedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    payerType: { type: String, enum: INVOICE_PAYER_TYPES, default: 'CORPORATE', index: true },
    category: { type: String, enum: INVOICE_CATEGORIES, required: true, index: true },
    payerUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PortalUser',
      default: null,
      index: true,
    },
    payerName: { type: String, required: true, trim: true, maxlength: 160 },
    payerEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    organizationName: { type: String, trim: true, maxlength: 180, default: '' },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 1500, default: '' },
    totalAmount: { type: Number, required: true, min: 1 },
    paidAmount: { type: Number, min: 0, default: 0 },
    currency: { type: String, trim: true, default: 'INR', maxlength: 10 },
    allowPartialPayment: { type: Boolean, default: true },
    status: { type: String, enum: INVOICE_STATUSES, default: 'PENDING', index: true },
    dueDate: { type: Date, default: null },
    linkedDeal: { type: mongoose.Schema.Types.ObjectId, ref: 'BusinessDeal', default: null },
    linkedPartnership: { type: mongoose.Schema.Types.ObjectId, ref: 'Partnership', default: null },
    linkedCompany: { type: mongoose.Schema.Types.ObjectId, ref: 'Partnership', default: null },
    linkedAgreement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RecruitmentAgreement',
      default: null,
    },
    linkedPlacement: { type: mongoose.Schema.Types.ObjectId, ref: 'Placement', default: null },
    adjustments: { type: [adjustmentSchema], default: [] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    createdByName: { type: String, trim: true, maxlength: 120, default: '' },
  },
  { timestamps: true }
);

invoiceSchema.index({ createdAt: -1 });

export const Invoice = mongoose.models.Invoice || mongoose.model('Invoice', invoiceSchema);

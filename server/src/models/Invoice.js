import mongoose from 'mongoose';

export const INVOICE_PAYER_TYPES = ['STUDENT', 'COLLEGE', 'CORPORATE'];

export const INVOICE_CATEGORIES = [
  'STUDENT_TRAINING',
  'COURSE_ENROLLMENT',
  'WORKSHOP',
  'CERTIFICATION',
  'COLLEGE_TRAINING_CONTRACT',
  'COLLEGE_WORKSHOP',
  'COLLEGE_INSTITUTIONAL_INVOICE',
  'CORPORATE_RECRUITMENT',
  'CORPORATE_TRAINING',
  'CORPORATE_PARTNERSHIP',
];

export const INVOICE_STATUSES = [
  'PENDING',
  'PARTIALLY_PAID',
  'PAID',
  'CANCELLED',
  'REFUNDED',
];

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    payerType: { type: String, enum: INVOICE_PAYER_TYPES, required: true, index: true },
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
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    createdByName: { type: String, trim: true, maxlength: 120, default: '' },
  },
  { timestamps: true }
);

invoiceSchema.index({ createdAt: -1 });

export const Invoice = mongoose.models.Invoice || mongoose.model('Invoice', invoiceSchema);

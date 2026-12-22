import mongoose from 'mongoose';

export const PLACEMENT_STATUSES = [
  'OFFER_ACCEPTED',
  'JOINING_CONFIRMED',
  'VERIFIED_PLACED',
  'JOINING_DELAYED',
  'DROPPED_OUT',
];

export const PLACEMENT_FEE_TYPES = ['FIXED', 'PERCENTAGE', 'CUSTOM'];
export const PLACEMENT_INVOICE_STATUSES = [
  'NOT_INVOICED',
  'PENDING',
  'PARTIALLY_PAID',
  'PAID',
  'REFUNDED',
];
export const PLACEMENT_PAYMENT_STATUSES = ['UNPAID', 'PARTIALLY_PAID', 'PAID', 'REFUNDED'];

const placementSchema = new mongoose.Schema(
  {
    placementCode: { type: String, required: true, unique: true, index: true },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'JobApplication',
      unique: true,
      sparse: true,
      default: undefined,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PortalUser',
      default: null,
      index: true,
    },
    candidateName: { type: String, required: true, trim: true, maxlength: 160 },
    candidateEmail: { type: String, lowercase: true, trim: true, maxlength: 160, default: '' },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Partnership',
      default: null,
      index: true,
    },
    companyName: { type: String, required: true, trim: true, maxlength: 180 },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', default: null },
    jobTitle: { type: String, required: true, trim: true, maxlength: 180 },
    agreement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RecruitmentAgreement',
      default: null,
    },
    offeredAnnualCtc: { type: Number, min: 0, default: null },
    feeType: { type: String, enum: PLACEMENT_FEE_TYPES, default: 'CUSTOM' },
    feePercentage: { type: Number, min: 0, max: 100, default: null },
    // Strictly derived from agreement or explicit founder input — never auto-guessed
    recruitmentFee: { type: Number, min: 0, default: 0 },
    joiningDate: { type: Date, default: null },
    // ONLY VERIFIED_PLACED counts toward completed placements
    placementStatus: {
      type: String,
      enum: PLACEMENT_STATUSES,
      default: 'OFFER_ACCEPTED',
      index: true,
    },
    invoice: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', default: null },
    invoiceStatus: {
      type: String,
      enum: PLACEMENT_INVOICE_STATUSES,
      default: 'NOT_INVOICED',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: PLACEMENT_PAYMENT_STATUSES,
      default: 'UNPAID',
      index: true,
    },
    notes: { type: String, trim: true, maxlength: 1500, default: '' },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    verifiedByName: { type: String, trim: true, maxlength: 120, default: '' },
    verifiedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

placementSchema.index({ createdAt: -1 });

export const Placement =
  mongoose.models.Placement || mongoose.model('Placement', placementSchema);

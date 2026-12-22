import mongoose from 'mongoose';

export const AGREEMENT_FEE_TYPES = ['FIXED', 'PERCENTAGE'];
export const AGREEMENT_STATUSES = ['DRAFT', 'ACTIVE', 'EXPIRED', 'TERMINATED'];

const recruitmentAgreementSchema = new mongoose.Schema(
  {
    agreementCode: { type: String, required: true, unique: true, index: true },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Partnership',
      default: null,
      index: true,
    },
    companyName: { type: String, required: true, trim: true, maxlength: 180 },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    feeType: { type: String, enum: AGREEMENT_FEE_TYPES, required: true },
    // Explicit fee fields — NEVER auto-assumed when creating placements or invoices
    fixedFeeAmount: { type: Number, min: 0, default: null },
    percentageRate: { type: Number, min: 0, max: 100, default: null },
    currency: { type: String, trim: true, default: 'INR', maxlength: 10 },
    replacementGuaranteeDays: { type: Number, min: 0, default: 60 },
    paymentTermsDays: { type: Number, min: 0, default: 30 },
    effectiveDate: { type: Date, default: null },
    expiryDate: { type: Date, default: null },
    documentUrl: { type: String, trim: true, maxlength: 300, default: '' },
    termsSummary: { type: String, trim: true, maxlength: 2000, default: '' },
    status: { type: String, enum: AGREEMENT_STATUSES, default: 'ACTIVE', index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    createdByName: { type: String, trim: true, maxlength: 120, default: '' },
  },
  { timestamps: true }
);

recruitmentAgreementSchema.index({ createdAt: -1 });

export const RecruitmentAgreement =
  mongoose.models.RecruitmentAgreement ||
  mongoose.model('RecruitmentAgreement', recruitmentAgreementSchema);

import mongoose from 'mongoose';

export const TRANSACTION_TYPES = ['REVENUE', 'EXPENSE'];

// Exclusive employer-paid recruitment revenue categories
export const REVENUE_CATEGORIES = [
  'FIXED_FEE_RECRUITMENT',
  'PERCENTAGE_FEE_RECRUITMENT',
  'RETAINER_RECRUITMENT',
  'PLACEMENT_SUCCESS_FEE',
  // Legacy entries kept readable for historical documents
  'RECRUITMENT_REVENUE',
  'CORPORATE_CONTRACT',
  'TRAINING_REVENUE',
  'COLLEGE_CONTRACT',
  'INTERNSHIP_REVENUE',
];

export const ACTIVE_REVENUE_CATEGORIES = [
  'FIXED_FEE_RECRUITMENT',
  'PERCENTAGE_FEE_RECRUITMENT',
  'RETAINER_RECRUITMENT',
  'PLACEMENT_SUCCESS_FEE',
];

export const EXPENSE_CATEGORIES = [
  'OPERATIONAL_EXPENSE',
  'INFRASTRUCTURE_EXPENSE',
  'MARKETING_EXPENSE',
  'OTHER_EXPENSE',
  // Legacy
  'TRAINER_PAYOUT',
];

export const ALL_TRANSACTION_CATEGORIES = [...REVENUE_CATEGORIES, ...EXPENSE_CATEGORIES];

export const PAYMENT_STATUSES = ['PENDING', 'PARTIAL', 'RECEIVED', 'PAID', 'OVERDUE'];

/**
 * Verified financial ledger entry.
 * Revenue is earned strictly from employer-paid recruitment services.
 * Enquiries and proposed contracts are NEVER automatically recorded here.
 */
const financialTransactionSchema = new mongoose.Schema(
  {
    transactionCode: { type: String, required: true, unique: true, index: true },
    invoiceNumber: { type: String, trim: true, maxlength: 80, default: '' },
    type: { type: String, enum: TRANSACTION_TYPES, required: true, index: true },
    category: { type: String, enum: ALL_TRANSACTION_CATEGORIES, required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, min: 0, default: 0 },
    currency: { type: String, trim: true, default: 'INR', maxlength: 10 },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: 'PENDING', index: true },
    transactionDate: { type: Date, default: Date.now, index: true },
    dueDate: { type: Date, default: null },
    clientOrVendorName: { type: String, required: true, trim: true, maxlength: 180 },
    linkedDeal: { type: mongoose.Schema.Types.ObjectId, ref: 'BusinessDeal', default: null },
    linkedPlacement: { type: mongoose.Schema.Types.ObjectId, ref: 'Placement', default: null },
    linkedCompany: { type: mongoose.Schema.Types.ObjectId, ref: 'Partnership', default: null },
    paymentMethod: { type: String, trim: true, maxlength: 80, default: '' },
    notes: { type: String, trim: true, maxlength: 1500, default: '' },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    recordedByName: { type: String, trim: true, maxlength: 120, default: '' },
  },
  { timestamps: true }
);

financialTransactionSchema.index({ transactionDate: -1 });

export const FinancialTransaction =
  mongoose.models.FinancialTransaction ||
  mongoose.model('FinancialTransaction', financialTransactionSchema);

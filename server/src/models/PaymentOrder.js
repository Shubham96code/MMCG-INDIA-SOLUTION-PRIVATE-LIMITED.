import mongoose from 'mongoose';

export const PAYMENT_STATUSES = [
  'CREATED',
  'ATTEMPTED',
  'CAPTURED',
  'FAILED',
  'CANCELLED',
  'REFUND_REQUESTED',
  'PARTIALLY_REFUNDED',
  'REFUNDED',
];

const refundSchema = new mongoose.Schema(
  {
    refundCode: { type: String, required: true, trim: true },
    razorpayRefundId: { type: String, trim: true, default: '' },
    amount: { type: Number, required: true, min: 1 },
    reason: { type: String, trim: true, maxlength: 600, default: '' },
    status: {
      type: String,
      enum: ['REQUESTED', 'PROCESSING', 'PROCESSED', 'FAILED', 'REJECTED'],
      default: 'REQUESTED',
    },
    requestedByName: { type: String, trim: true, default: '' },
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    processedByName: { type: String, trim: true, default: '' },
    requestedAt: { type: Date, default: Date.now },
    processedAt: { type: Date, default: null },
  },
  { _id: true }
);

const auditEntrySchema = new mongoose.Schema(
  {
    event: { type: String, required: true, trim: true },
    actor: { type: String, trim: true, default: 'System' },
    details: { type: String, trim: true, maxlength: 800, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: true }
);

const bankTransferDetailsSchema = new mongoose.Schema(
  {
    transferMode: {
      type: String,
      enum: ['NEFT', 'RTGS', 'IMPS', 'WIRE', 'CHEQUE'],
      default: 'NEFT',
    },
    // Sparse unique index on referenceNumber prevents duplicate UTR recording
    referenceNumber: { type: String, trim: true, maxlength: 120 },
    bankName: { type: String, trim: true, maxlength: 140, default: '' },
    transferDate: { type: Date, default: null },
    verifiedByName: { type: String, trim: true, maxlength: 120, default: '' },
    remarks: { type: String, trim: true, maxlength: 800, default: '' },
  },
  { _id: false }
);

const paymentOrderSchema = new mongoose.Schema(
  {
    receiptNumber: { type: String, required: true, unique: true, index: true },
    idempotencyKey: { type: String, trim: true, unique: true, sparse: true, index: true },
    gateway: { type: String, enum: ['RAZORPAY', 'BANK_TRANSFER'], default: 'RAZORPAY' },
    gatewayMode: { type: String, enum: ['TEST', 'LIVE', 'MANUAL'], default: 'TEST' },
    // Sparse unique so manual verified bank transfers don't require a Razorpay Order ID
    razorpayOrderId: { type: String, trim: true, unique: true, sparse: true, index: true },
    razorpayPaymentId: { type: String, trim: true, unique: true, sparse: true, index: true },
    razorpaySignatureVerified: { type: Boolean, default: false },
    webhookVerified: { type: Boolean, default: false },
    bankTransferDetails: { type: bankTransferDetailsSchema, default: undefined },

    payerType: {
      type: String,
      enum: ['CORPORATE', 'COLLEGE', 'STUDENT'],
      default: 'CORPORATE',
      index: true,
    },
    payerUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PortalUser',
      default: null,
      index: true,
    },
    payerName: { type: String, required: true, trim: true, maxlength: 160 },
    payerEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    payerPhone: { type: String, trim: true, maxlength: 30, default: '' },
    organizationName: { type: String, trim: true, maxlength: 180, default: '' },

    paymentCategory: { type: String, required: true, trim: true, index: true },
    itemTitle: { type: String, required: true, trim: true, maxlength: 220 },

    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
    invoice: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', default: null },
    placement: { type: mongoose.Schema.Types.ObjectId, ref: 'Placement', default: null },
    registration: { type: mongoose.Schema.Types.ObjectId, ref: 'TrainingRegistration', default: null },
    financialTransaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FinancialTransaction',
      default: null,
    },

    amount: { type: Number, required: true, min: 1 },
    amountPaise: { type: Number, required: true, min: 100 },
    currency: { type: String, trim: true, default: 'INR', maxlength: 10 },
    isPartialPayment: { type: Boolean, default: false },

    status: { type: String, enum: PAYMENT_STATUSES, default: 'CREATED', index: true },
    failureReason: { type: String, trim: true, maxlength: 500, default: '' },
    paidAt: { type: Date, default: null },
    refundedAmount: { type: Number, min: 0, default: 0 },
    refunds: { type: [refundSchema], default: [] },
    auditLog: { type: [auditEntrySchema], default: [] },
  },
  { timestamps: true }
);

paymentOrderSchema.index({ createdAt: -1 });
paymentOrderSchema.index(
  { 'bankTransferDetails.referenceNumber': 1 },
  { unique: true, sparse: true }
);

export const PaymentOrder =
  mongoose.models.PaymentOrder || mongoose.model('PaymentOrder', paymentOrderSchema);

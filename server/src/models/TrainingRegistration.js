import mongoose from 'mongoose';

const trainingRegistrationSchema = new mongoose.Schema(
  {
    referenceId: { type: String, required: true, unique: true, index: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    portalUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PortalUser',
      default: null,
      index: true,
    },
    fullName: { type: String, required: true, trim: true, maxlength: 140 },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    mobile: { type: String, required: true, trim: true, maxlength: 30 },
    collegeName: { type: String, trim: true, maxlength: 180, default: '' },
    qualification: { type: String, trim: true, maxlength: 140, default: '' },
    notes: { type: String, trim: true, maxlength: 1000, default: '' },
    status: {
      type: String,
      enum: ['REGISTERED', 'ENROLLED', 'COMPLETED', 'CANCELLED'],
      default: 'REGISTERED',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['FREE', 'PENDING_PAYMENT', 'PAID', 'REFUNDED'],
      default: 'FREE',
      index: true,
    },
    paymentOrder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PaymentOrder',
      default: null,
    },
  },
  { timestamps: true }
);

trainingRegistrationSchema.index({ course: 1, email: 1 });

export const TrainingRegistration =
  mongoose.models.TrainingRegistration ||
  mongoose.model('TrainingRegistration', trainingRegistrationSchema);

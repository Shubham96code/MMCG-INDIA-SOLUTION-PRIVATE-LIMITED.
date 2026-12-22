import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    category: {
      type: String,
      enum: ['Technical', 'Aptitude', 'Communication', 'Custom'],
      required: true,
      index: true,
    },
    format: { type: String, trim: true, maxlength: 100, default: 'Campus / Cohort-Based' },
    eligibility: { type: String, trim: true, maxlength: 300, default: '' },
    summary: { type: String, required: true, trim: true, maxlength: 1200 },
    skills: { type: [String], default: [] },
    modules: { type: [String], default: [] },
    duration: { type: String, trim: true, maxlength: 80, default: '' },
    feeAmount: { type: Number, min: 0, default: 0 },
    currency: { type: String, trim: true, default: 'INR', maxlength: 10 },
    programType: {
      type: String,
      enum: ['TRAINING_PROGRAM', 'COURSE_ENROLLMENT', 'WORKSHOP', 'CERTIFICATION'],
      default: 'TRAINING_PROGRAM',
    },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true }
);

export const Course = mongoose.models.Course || mongoose.model('Course', courseSchema);

import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    companyName: { type: String, required: true, trim: true, maxlength: 160 },
    type: {
      type: String,
      enum: ['FULL_TIME', 'INTERNSHIP', 'CAREER'],
      required: true,
      index: true,
    },
    location: { type: String, trim: true, maxlength: 140, default: '' },
    mode: {
      type: String,
      enum: ['On-site', 'Hybrid', 'Remote'],
      default: 'On-site',
    },
    skills: { type: [String], default: [] },
    eligibility: { type: String, trim: true, maxlength: 400, default: '' },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    stipendOrCtc: { type: String, trim: true, maxlength: 120, default: '' },
    status: {
      type: String,
      enum: ['DRAFT', 'OPEN', 'CLOSED'],
      default: 'OPEN',
      index: true,
    },
    postedByAdmin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    postedByPortalUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PortalUser',
      default: null,
      index: true,
    },
  },
  { timestamps: true }
);

export const Job = mongoose.models.Job || mongoose.model('Job', jobSchema);

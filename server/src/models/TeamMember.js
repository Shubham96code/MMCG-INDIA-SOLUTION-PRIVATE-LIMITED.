import mongoose from 'mongoose';

const teamMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    roleTitle: { type: String, required: true, trim: true, maxlength: 120 },
    initials: { type: String, required: true, trim: true, maxlength: 4 },
    focus: { type: String, trim: true, maxlength: 120, default: '' },
    summary: { type: String, trim: true, maxlength: 600, default: '' },
    responsibilities: { type: [String], default: [] },
    tone: { type: String, enum: ['blue', 'emerald', 'pink', 'neutral'], default: 'neutral' },
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const TeamMember =
  mongoose.models.TeamMember || mongoose.model('TeamMember', teamMemberSchema);

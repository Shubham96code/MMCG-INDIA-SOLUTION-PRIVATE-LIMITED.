import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    actorType: {
      type: String,
      enum: ['ADMIN', 'PORTAL_USER', 'SYSTEM'],
      default: 'SYSTEM',
    },
    actorId: { type: mongoose.Schema.Types.ObjectId, default: null },
    actorName: { type: String, trim: true, default: 'System' },
    actorRole: { type: String, trim: true, default: 'SYSTEM' },
    action: { type: String, required: true, trim: true, maxlength: 100, index: true },
    targetType: { type: String, trim: true, maxlength: 60, default: '' },
    targetId: { type: String, trim: true, maxlength: 80, default: '' },
    summary: { type: String, required: true, trim: true, maxlength: 500 },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });

export const ActivityLog =
  mongoose.models.ActivityLog || mongoose.model('ActivityLog', activityLogSchema);

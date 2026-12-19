import mongoose from 'mongoose';

const websiteContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    section: { type: String, required: true, trim: true, index: true },
    title: { type: String, trim: true, maxlength: 240, default: '' },
    body: { type: String, trim: true, maxlength: 5000, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true }
);

export const WebsiteContent =
  mongoose.models.WebsiteContent || mongoose.model('WebsiteContent', websiteContentSchema);

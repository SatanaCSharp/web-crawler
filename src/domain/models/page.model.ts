import mongoose from 'mongoose';

const pageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, unique: true, index: true },
    metadata: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      keywords: { type: String, default: '' },
    },
    crawledAt: { type: Date, required: true },
    /** Depth at which this page was discovered (0 = seed URL). */
    depth: { type: Number, required: true },
  },
  { timestamps: true },
);

export const PageModel = mongoose.model('Page', pageSchema);

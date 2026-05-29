import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  cover: { type: String, default: '' },
  summary: { type: String, default: '' },
  content: { type: String, default: '' },
  category: { type: String, default: '' },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  seo: {
    title: { type: String, default: '' },
    keywords: { type: String, default: '' },
    description: { type: String, default: '' },
  },
}, { timestamps: true });

export default mongoose.model('Article', articleSchema);

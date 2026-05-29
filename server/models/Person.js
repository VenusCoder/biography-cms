import mongoose from 'mongoose';

const personSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  avatar: { type: String, default: '' },
  banner: { type: String, default: '' },
  summary: { type: String, default: '' },
  birthDate: { type: Date },
  deathDate: { type: Date },
  gender: { type: String, enum: ['male', 'female', ''], default: '' },
  occupation: { type: String, default: '' },
  birthplace: { type: String, default: '' },
  isRecommended: { type: Boolean, default: false },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  seo: {
    title: { type: String, default: '' },
    keywords: { type: String, default: '' },
    description: { type: String, default: '' },
  },
}, { timestamps: true });

export default mongoose.model('Person', personSchema);

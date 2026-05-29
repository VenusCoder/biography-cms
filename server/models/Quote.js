import mongoose from 'mongoose';

const quoteSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  author: { type: String, default: '' },
  content: { type: String, required: true },
  source: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('Quote', quoteSchema);

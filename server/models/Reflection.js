import mongoose from 'mongoose';

const reflectionSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  title: { type: String, required: true },
  content: { type: String, default: '' },
  tags: [{ type: String }],
}, { timestamps: true });

export default mongoose.model('Reflection', reflectionSchema);

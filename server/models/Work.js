import mongoose from 'mongoose';

const workSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  title: { type: String, required: true },
  cover: { type: String, default: '' },
  desc: { type: String, default: '' },
  year: { type: String, default: '' },
  category: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('Work', workSchema);

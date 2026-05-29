import mongoose from 'mongoose';

const timelineSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  year: { type: String, required: true },
  title: { type: String, required: true },
  content: { type: String, default: '' },
  icon: { type: String, default: '' },
  sort: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Timeline', timelineSchema);

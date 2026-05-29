import mongoose from 'mongoose';

const historyEventSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  title: { type: String, required: true },
  date: { type: String, default: '' },
  content: { type: String, default: '' },
  category: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('HistoryEvent', historyEventSchema);

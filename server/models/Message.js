import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  visitorName: { type: String, required: true },
  content: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved'], default: 'pending' },
}, { timestamps: true });

export default mongoose.model('Message', messageSchema);

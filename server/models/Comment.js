import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['Person', 'Article'], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
  content: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved'], default: 'approved' },
}, { timestamps: true });

export default mongoose.model('Comment', commentSchema);

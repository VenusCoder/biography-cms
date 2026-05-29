import mongoose from 'mongoose';

const lifeStageSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  stage: { type: String, enum: ['childhood', 'youth', 'middle', 'elder'], required: true },
  title: { type: String, required: true },
  content: { type: String, default: '' },
  cover: { type: String, default: '' },
  sort: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('LifeStage', lifeStageSchema);

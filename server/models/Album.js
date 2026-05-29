import mongoose from 'mongoose';

const albumSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  title: { type: String, required: true },
  cover: { type: String, default: '' },
  desc: { type: String, default: '' },
  sort: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Album', albumSchema);

import mongoose from 'mongoose';

const photoSchema = new mongoose.Schema({
  albumId: { type: mongoose.Schema.Types.ObjectId, ref: 'Album', required: true },
  url: { type: String, required: true },
  caption: { type: String, default: '' },
  sort: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Photo', photoSchema);

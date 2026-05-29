import mongoose from 'mongoose';

const footprintSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  location: { type: String, required: true },
  coordinates: { type: String, default: '' },
  year: { type: String, default: '' },
  desc: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('Footprint', footprintSchema);

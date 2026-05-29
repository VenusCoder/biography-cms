import mongoose from 'mongoose';

const familyMemberSchema = new mongoose.Schema({
  personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
  name: { type: String, required: true },
  relation: { type: String, required: true },
  avatar: { type: String, default: '' },
  desc: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('FamilyMember', familyMemberSchema);

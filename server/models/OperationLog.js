import mongoose from 'mongoose';

const operationLogSchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  action: { type: String, required: true },
  target: { type: String, default: '' },
  detail: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('OperationLog', operationLogSchema);

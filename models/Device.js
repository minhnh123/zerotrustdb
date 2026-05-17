import mongoose from 'mongoose';

const DeviceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  macAddress: { type: String, required: true },
  os: { type: String, required: true },
  firewallStatus: { type: Boolean, required: true },
  antivirusStatus: { type: Boolean, required: true },
  isCompliant: { type: Boolean, required: true },
  lastCheck: { type: Date, default: Date.now }
});

export default mongoose.models.Device || mongoose.model('Device', DeviceSchema);
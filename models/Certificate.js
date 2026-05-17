import mongoose from 'mongoose';

const CertificateSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Device', required: true },
  serialNumber: { type: String, required: true, unique: true },
  publicKey: { type: String, required: true },
  status: { type: String, enum: ['ACTIVE', 'REVOKED', 'EXPIRED'], default: 'ACTIVE' },
  issuedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true }
});

export default mongoose.models.Certificate || mongoose.model('Certificate', CertificateSchema);
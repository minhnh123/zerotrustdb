import mongoose from "mongoose";

const PolicySchema = new mongoose.Schema(
  {
    name: { type: String, default: "Global_ZeroTrust_Policy" },
    requireFirewall: { type: Boolean, default: true },
    requireAntivirus: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.models.Policy || mongoose.model("Policy", PolicySchema);

const mongoose = require('mongoose');

const aiUsageSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    feature: { type: String, required: true },
    model: { type: String, required: true },
    inputTokens: { type: Number, default: 0 },
    outputTokens: { type: Number, default: 0 },
    status: { type: String, enum: ['success', 'failed', 'unavailable'], default: 'success' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AIUsage', aiUsageSchema);

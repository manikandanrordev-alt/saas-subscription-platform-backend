const mongoose = require('mongoose');

const usageRecordSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    featureKey: { type: String, required: true },
    periodStart: { type: Date, required: true },
    periodEnd: { type: Date, required: true },
    usageCount: { type: Number, default: 0, min: 0 },
    reservedCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

usageRecordSchema.index({ userId: 1, featureKey: 1, periodStart: 1 }, { unique: true });

module.exports = mongoose.model('UsageRecord', usageRecordSchema);

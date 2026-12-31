const mongoose = require('mongoose');

const webhookEventSchema = new mongoose.Schema(
  {
    provider: { type: String, required: true },
    providerEventId: { type: String, required: true },
    eventType: { type: String, required: true },
    processingStatus: { type: String, enum: ['received', 'processed', 'ignored', 'failed'], default: 'received' },
  },
  { timestamps: true }
);

webhookEventSchema.index({ provider: 1, providerEventId: 1 }, { unique: true });

module.exports = mongoose.model('WebhookEvent', webhookEventSchema);

const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
    planKey: { type: String, required: true },
    planName: { type: String, required: true },
    priceSnapshotPaise: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['active', 'cancelled', 'expired', 'pending'], default: 'active' },
    periodStart: { type: Date, required: true },
    periodEnd: { type: Date, required: true },
    cancelAtPeriodEnd: { type: Boolean, default: false },
    scheduledPlanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Enforce at most one active subscription per user
subscriptionSchema.index({ userId: 1 }, { unique: true, partialFilterExpression: { status: 'active' } });

module.exports = mongoose.model('Subscription', subscriptionSchema);

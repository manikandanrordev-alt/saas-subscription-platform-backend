const mongoose = require('mongoose');

const planSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    pricePaise: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'INR', enum: ['INR'] },
    billingInterval: { type: String, default: 'monthly', enum: ['monthly'] },
    limits: {
      projects: { type: Number, required: true },
      reportsPerMonth: { type: Number, required: true },
      aiAnswersPerMonth: { type: Number, required: true },
    },
    features: {
      advancedAnalytics: { type: Boolean, default: false },
      reportExport: { type: Boolean, default: false },
      aiSummaries: { type: Boolean, default: false },
    },
    isActive: { type: Boolean, default: true },
    version: { type: Number, default: 1 },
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

module.exports = mongoose.model('Plan', planSchema);

/**
 * models/Form.js  (WEBHOOK DASHBOARD)
 * Mongoose model for all form submissions.
 * formType field distinguishes contact / partner / sponsorship.
 */

const mongoose = require('mongoose');

const FormSchema = new mongoose.Schema(
  {
    formType: {
      type: String,
      enum: ['contact', 'partner', 'sponsorship'],
      required: true,
      index: true,
    },

    // Common fields
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    message: { type: String, trim: true },

    // Partner-specific
    companyName: { type: String, trim: true },
    website: { type: String, trim: true },
    description: { type: String, trim: true },

    // Sponsorship-specific
    organizationName: { type: String, trim: true },
    eventName: { type: String, trim: true },
    amount: { type: String, trim: true },
    details: { type: String, trim: true },

    // Email status tracking
    emailStatus: {
      type: String,
      enum: ['pending', 'queued', 'sent', 'failed'],
      default: 'pending',
    },
    emailSentAt: { type: Date },
  },
  {
    timestamps: true,   // createdAt, updatedAt
    versionKey: false,
  }
);

// Index for dashboard queries
FormSchema.index({ createdAt: -1 });
FormSchema.index({ email: 1 });

module.exports = mongoose.model('Form', FormSchema);
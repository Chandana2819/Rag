const mongoose = require("mongoose");

module.exports = mongoose.model("Webhook", new mongoose.Schema({
  name:    { type: String,   default: "" },
  url:     { type: String,   required: true },
  secret:  { type: String,   default: "" },
  enabled: { type: Boolean,  default: true },
  events:  {
    type: [String],
    default: [
      "contact_form_submitted", "partner_form_submitted",
      "sponsorship_submitted",  "event_created",
      "doc.uploaded",           "doc.deleted",
      "ask.completed",          "chat.completed",
      "search.completed",       "compare.completed",
    ],
  },
  stats: {
    total:   { type: Number, default: 0 },
    success: { type: Number, default: 0 },
    failed:  { type: Number, default: 0 },
  },
  lastFiredAt: { type: Date,   default: null },
  lastStatus:  { type: Number, default: null },
}, { timestamps: true }));
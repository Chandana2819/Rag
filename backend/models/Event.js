const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  event: {
    type: String,
    required: true,
  },

  payload: {
    type: Object,
    required: true,
  },

  metadata: {
    ip: String,
    userAgent: String,
    source: String,
  },

  metrics: {
    durationMs: Number,
    counter: Number,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Event", eventSchema);

const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  webhookId:    { type: mongoose.Schema.Types.ObjectId, ref: "Webhook", required: true },
  webhookName:  { type: String,  default: "" },
  webhookUrl:   { type: String,  required: true },
  event:        { type: String,  required: true },
  payload:      { type: Object,  default: {} },
  status:       { type: Number,  default: null },
  success:      { type: Boolean, default: false },
  durationMs:   { type: Number,  default: 0 },
  responseBody: { type: String,  default: "" },
  deliveredAt:  { type: Date,    default: Date.now },
}, { timestamps: false });

schema.index({ deliveredAt: -1 });
schema.index({ webhookId: 1, deliveredAt: -1 });
schema.index({ event: 1, deliveredAt: -1 });

module.exports = mongoose.model("WebhookDelivery", schema);
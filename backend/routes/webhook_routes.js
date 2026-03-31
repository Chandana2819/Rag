const express          = require("express");
const router           = express.Router();
const axios            = require("axios");
const Webhook          = require("../models/Webhook");
const WebhookDelivery  = require("../models/Webhookdelivery");

// ── GET /api/webhooks/list ─────────────────────────────────
router.get("/list", async (req, res) => {
  try {
    const webhooks = await Webhook.find().sort({ createdAt: -1 });
    res.json({ webhooks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/webhooks/create ──────────────────────────────
router.post("/create", async (req, res) => {
  try {
    const { url, events, description, secret, name } = req.body;
    if (!url) return res.status(400).json({ error: "URL is required" });
    if (!events?.length) return res.status(400).json({ error: "At least one event is required" });
    const hook = await Webhook.create({ url, events, description, secret, name });
    res.status(201).json({ webhook: hook });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/webhooks/:id ───────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    await Webhook.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH /api/webhooks/:id/toggle ────────────────────────
router.patch("/:id/toggle", async (req, res) => {
  try {
    const { enabled } = req.body;
    const hook = await Webhook.findByIdAndUpdate(req.params.id, { enabled }, { new: true });
    res.json({ webhook: hook });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/webhooks/test/:id ───────────────────────────
router.post("/test/:id", async (req, res) => {
  try {
    const hook = await Webhook.findById(req.params.id);
    if (!hook) return res.status(404).json({ error: "Webhook not found" });

    const payload = {
      event:     "test.ping",
      data:      { message: "This is a test webhook from IGE — Indian Global Expo", timestamp: new Date().toISOString() },
      timestamp: new Date().toISOString(),
    };

    const start = Date.now();
    try {
      const response = await axios.post(hook.url, payload, { timeout: 10000 });
      const durationMs = Date.now() - start;

      await Webhook.findByIdAndUpdate(req.params.id, {
        lastFiredAt: new Date(), lastStatus: response.status,
        $inc: { "stats.total": 1, "stats.success": 1 },
      });

      await WebhookDelivery.create({
        webhookId: hook._id, webhookName: hook.description || hook.url,
        webhookUrl: hook.url, event: "test.ping",
        payload, status: response.status, success: true,
        durationMs, responseBody: JSON.stringify(response.data || {}).slice(0, 500),
      });

      res.json({ success: true, status: response.status });
    } catch (err) {
      const durationMs = Date.now() - start;

      await Webhook.findByIdAndUpdate(req.params.id, {
        lastFiredAt: new Date(), lastStatus: err.response?.status || 0,
        $inc: { "stats.total": 1, "stats.failed": 1 },
      });

      await WebhookDelivery.create({
        webhookId: hook._id, webhookName: hook.description || hook.url,
        webhookUrl: hook.url, event: "test.ping",
        payload, status: err.response?.status || 0, success: false,
        durationMs, responseBody: err.message,
      });

      res.json({ success: false, error: err.message });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/webhooks/trigger ────────────────────────────
router.post("/trigger", async (req, res) => {
  const { event, payload } = req.body;
  try {
    const hooks   = await Webhook.find({ events: event, enabled: true });
    const results = [];

    for (const hook of hooks) {
      const start = Date.now();
      try {
        const response = await axios.post(hook.url, {
          event, data: payload, timestamp: new Date().toISOString(),
        }, { timeout: 10000 });
        const durationMs = Date.now() - start;

        await Webhook.findByIdAndUpdate(hook._id, {
          lastFiredAt: new Date(), lastStatus: response.status,
          $inc: { "stats.total": 1, "stats.success": 1 },
        });

        await WebhookDelivery.create({
          webhookId: hook._id, webhookName: hook.description || hook.url,
          webhookUrl: hook.url, event, payload,
          status: response.status, success: true,
          durationMs, responseBody: JSON.stringify(response.data || {}).slice(0, 500),
        });

        results.push({ url: hook.url, status: response.status, success: true });
        console.log("Webhook delivered →", hook.url);
      } catch (err) {
        const durationMs = Date.now() - start;

        await Webhook.findByIdAndUpdate(hook._id, {
          lastFiredAt: new Date(), lastStatus: err.response?.status || 0,
          $inc: { "stats.total": 1, "stats.failed": 1 },
        });

        await WebhookDelivery.create({
          webhookId: hook._id, webhookName: hook.description || hook.url,
          webhookUrl: hook.url, event, payload,
          status: err.response?.status || 0, success: false,
          durationMs, responseBody: err.message,
        });

        results.push({ url: hook.url, error: err.message, success: false });
        console.error("Webhook failed →", hook.url, err.message);
      }
    }

    res.json({ success: true, fired: hooks.length, results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/webhooks/deliveries ──────────────────────────
router.get("/deliveries", async (req, res) => {
  try {
    const { limit = 50, event, success } = req.query;
    const filter = {};
    if (event) filter.event = event;
    if (success !== undefined) filter.success = success === "true";

    const deliveries = await WebhookDelivery.find(filter)
      .sort({ deliveredAt: -1 })
      .limit(parseInt(limit));

    const total   = await WebhookDelivery.countDocuments();
    const success_ = await WebhookDelivery.countDocuments({ success: true });
    const failed  = await WebhookDelivery.countDocuments({ success: false });

    res.json({ deliveries, stats: { total, success: success_, failed } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/webhooks/deliveries/clear ─────────────────
router.delete("/deliveries/clear", async (req, res) => {
  try {
    await WebhookDelivery.deleteMany({});
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
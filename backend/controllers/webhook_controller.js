const crypto = require("crypto");
const Webhook = require("../models/Webhook");

exports.createWebhook = async (req, res) => {
  try {
    const { url, events } = req.body;

    if (!url || !events || !events.length) {
      return res.status(400).json({
        message: "URL and events are required"
      });
    }

    const webhook = await Webhook.create({
      url,
      events,
      secret: crypto.randomBytes(32).toString("hex")
    });

    res.status(201).json(webhook);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getWebhooks = async (req, res) => {
  try {
    const webhooks = await Webhook.find();
    res.json(webhooks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

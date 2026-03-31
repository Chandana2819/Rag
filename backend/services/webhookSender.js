const axios = require("axios");
const Log = require("../models/Log");
const signPayload = require("../utils/signer");

module.exports = async function sendWebhook(webhook, event) {
  const payload = {
    event: event.name,
    data: event.payload
  };

  const signed = signPayload(webhook.secret, payload);

  try {
    const response = await axios.post(webhook.url, signed.body, {
      headers: {
        "Content-Type": "application/json",
        "webhook-id": signed.id,
        "webhook-timestamp": signed.timestamp,
        "webhook-signature": signed.signature
      }
    });

    await Log.create({
      eventName: event.name,
      webhookUrl: webhook.url,
      status: "success",
      payload,
      headers: {
        "webhook-id": signed.id,
        "webhook-timestamp": signed.timestamp,
        "webhook-signature": signed.signature
      },
      response: {
        status: response.status
      }
    });
  } catch (error) {
    await Log.create({
      eventName: event.name,
      webhookUrl: webhook.url,
      status: "failed",
      payload,
      headers: {
        "webhook-id": signed.id,
        "webhook-timestamp": signed.timestamp,
        "webhook-signature": signed.signature
      },
      error: error.message
    });
  }
};

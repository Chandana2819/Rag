const crypto = require("crypto");

module.exports = function signPayload(secret, payload) {
  const id = crypto.randomUUID();
  const timestamp = Date.now().toString();
  const body = JSON.stringify(payload);

  // HMAC SHA256 signature
  const signature = crypto
    .createHmac("sha256", secret)
    .update(id + "." + timestamp + "." + body)
    .digest("hex");

  return {
    id,
    timestamp,
    signature,
    body,
  };
};

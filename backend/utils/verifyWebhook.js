const crypto = require("crypto");

module.exports = function verifyWebhook(secret) {
  return (req, res, next) => {
    try {
      const id = req.headers["webhook-id"];
      const timestamp = req.headers["webhook-timestamp"];
      const signature = req.headers["webhook-signature"];

      if (!id || !timestamp || !signature) {
        return res.status(400).send("Missing signature headers");
      }

      const body = JSON.stringify(req.body);

      const expectedSignature = crypto
        .createHmac("sha256", secret)
        .update(id + "." + timestamp + "." + body)
        .digest("hex");

      if (expectedSignature !== signature) {
        return res.status(401).send("Invalid signature");
      }

      // Optional: prevent replay attacks (5 min window)
      const now = Date.now();
      if (Math.abs(now - Number(timestamp)) > 5 * 60 * 1000) {
        return res.status(400).send("Request too old");
      }

      next();
    } catch (err) {
      return res.status(500).send("Verification error");
    }
  };
};

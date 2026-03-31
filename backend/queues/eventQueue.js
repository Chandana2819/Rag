const { Queue } = require("bullmq");
const IORedis = require("ioredis");

const connection = new IORedis({
  host: process.env.REDIS_HOST,
  port: Number(process.env.REDIS_PORT),
  username: process.env.REDIS_USERNAME,
  password: process.env.REDIS_PASSWORD,
  db: Number(process.env.REDIS_DB) || 0,
});

connection.on("connect", () => {
  console.log(" Redis connected (BullMQ)");
});

connection.on("error", (err) => {
  console.error(" Redis error:", err.message);
});

const emailQueue = new Queue("email", { connection });
const logQueue = new Queue("logs", { connection });

module.exports = {
  emit: async ({ name, payload }) => {
    try {
      console.log(`🔥 Event: ${name}`);

      await emailQueue.add("send-email", payload);

      await logQueue.add("log", {
        level: "info",
        message: `${name} submitted`,
        metadata: payload,
      });

      console.log("✅ Jobs added to queue");
    } catch (err) {
      console.log("❌ Queue error:", err.message);
    }
  },
};
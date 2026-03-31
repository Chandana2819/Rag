const { Queue } = require("bullmq");
const IORedis = require("ioredis");


// ✅ Redis Connection (works local + docker)
const connection = new IORedis({
  host: process.env.REDIS_HOST || "localhost",
  port: process.env.REDIS_PORT || 6379,
  maxRetriesPerRequest: null
});

connection.on("connect", () => {
  console.log(" BullMQ connected to Redis");
});

connection.on("error", (err) => {
  console.error(" Redis error:", err.message);
});

//
// ✅ Queues
//
const emailQueue = new Queue("email", { connection });
const logQueue = new Queue("logs", { connection });

//
// ✅ Event Emitter
//
module.exports = {
  emit: async ({ name, payload }) => {
    try {
      console.log("=================================");
      console.log(` New ${name.toUpperCase()} event`);
      console.log("Data:", payload);

      // Email Job
      await emailQueue.add("send-email", payload);

      // Log Job
      await logQueue.add("log", {
        level: "info",
        message: `${name} submitted`,
        metadata: payload
      });

      console.log(" Email job enqueued");
      console.log(" Log job enqueued");
      console.log(`[event] name=${name}`);
      console.log(`[metric] ${name}_total=1`);
      console.log("=================================");

    } catch (err) {
      console.error(" Event engine error:", err.message);
    }
  }
};

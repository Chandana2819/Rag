const { Queue } = require("bullmq");

const redisConnection = {
  host: process.env.REDIS_HOST,
  port: Number(process.env.REDIS_PORT),
  username: process.env.REDIS_USERNAME,
  password: process.env.REDIS_PASSWORD,
  db: Number(process.env.REDIS_DB) || 0,
};

const contactQueue = new Queue("contact-queue", {
  connection: redisConnection,
});

const partnerQueue = new Queue("partner-queue", {
  connection: redisConnection,
});

module.exports = { contactQueue, partnerQueue };
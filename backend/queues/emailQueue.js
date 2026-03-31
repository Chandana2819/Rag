/**
 * emailQueue.js
 * BullMQ queue for outbound emails.
 * Consumed by emailWorker.js
 */

const { Queue } = require('bullmq');
const redisConnection = require('../config/redis');

const emailQueue = new Queue('email', {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 3000 },
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 200 },
  },
});

emailQueue.on('error', (err) => {
  console.error('[emailQueue] Queue error:', err.message);
});

module.exports = { emailQueue };
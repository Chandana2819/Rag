const { Queue } = require("bullmq");
const connection = require("./connection");

const logQueue = new Queue("logs", { connection });

module.exports = logQueue;

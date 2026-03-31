const IORedis = require("ioredis");

const connection = new IORedis({
  host:                 process.env.REDIS_HOST,
  port:                 Number(process.env.REDIS_PORT),
  username:             process.env.REDIS_USERNAME,
  password:             process.env.REDIS_PASSWORD,
  db:                   Number(process.env.REDIS_DB) || 0,
  maxRetriesPerRequest: null, // ← ADD THIS
});

connection.on("connect", () => console.log(" Redis connected"));
connection.on("error",   (err) => console.error(" Redis error:", err.message));

module.exports = connection;
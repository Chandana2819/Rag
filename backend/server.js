
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
// Suppress noisy ClickHouse socket warnings
const originalWarn = console.warn;
console.warn = (...args) => {
  if (typeof args[0] === 'string' && args[0].includes('@clickhouse/client')) return;
  originalWarn.apply(console, args);
};


const express  = require("express");
const mongoose = require("mongoose");
const cors     = require("cors");
const Redis    = require("ioredis");
const { Connection, Client } = require("@temporalio/client");

const initClickHouse  = require("./database/init_clickhouse");
const requestLogger   = require("./middleware/requestLogger");
const dataClassifier  = require("./middleware/dataClassifier");

const formRoutes    = require("./routes/form_routes");
const eventRoutes   = require("./routes/event_routes");
const webhookRoutes = require("./routes/webhook_routes");
const ragProxy = require("./routes/rag_proxy");

const app = express();

// ── CORS — allow Vite frontend
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
  ],
  credentials: true,
}));

app.use(express.json());
app.use(requestLogger);
app.use(dataClassifier);

app.use("/api/forms",    formRoutes);
app.use("/api/events",   eventRoutes);
app.use("/api/webhooks", webhookRoutes);
app.use("/api/rag", ragProxy);

let temporalConnected = false;
let redisConnected    = false;

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    mongo:    mongoose.connection.readyState === 1,
    redis:    redisConnected,
    temporal: temporalConnected,
  });
});

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(" MongoDB connected —", mongoose.connection.name);

    await initClickHouse();
    console.log(" ClickHouse initialized");

    const redis = new Redis({
      host:     process.env.REDIS_HOST,
      port:     process.env.REDIS_PORT,
      username: process.env.REDIS_USERNAME,
      password: process.env.REDIS_PASSWORD,
      db:       process.env.REDIS_DB || 0,
    });
    await redis.ping();
    redisConnected = true;
    console.log(" Redis connected");

    try {
      const connection = await Connection.connect({ address: process.env.TEMPORAL_ADDRESS });
      new Client({ connection });
      temporalConnected = true;
      console.log(" Temporal connected to", process.env.TEMPORAL_ADDRESS);
    } catch (err) {
      temporalConnected = false;
      console.error(" Temporal connection failed:", err.message);
    }

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  } catch (err) {
    console.error(" Failed to start server:", err.message);
    process.exit(1);
  }
}

startServer();
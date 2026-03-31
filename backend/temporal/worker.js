require("dotenv").config();

const { Worker, NativeConnection } = require("@temporalio/worker");
const mongoose = require("mongoose");
const activities = require("./activities");

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Mongo connected (worker)");

    // 🔥 Use NativeConnection (NOT Client Connection)
    const connection = await NativeConnection.connect({
      address: process.env.TEMPORAL_ADDRESS,
    });

    const worker = await Worker.create({
      connection,
      workflowsPath: require.resolve("./workflows"),
      activities,
      taskQueue: "sponsorship-queue",
    });

    console.log("🚀 Temporal Worker running...");
    await worker.run();

  } catch (err) {
    console.error("❌ Worker failed:", err);
    process.exit(1);
  }
}

run();
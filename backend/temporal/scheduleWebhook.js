require("dotenv").config();
const { Client, Connection } = require("@temporalio/client");

async function createSchedule() {
  const connection = await Connection.connect({
    address: "localhost:7233",   // ✅ force correct address
  });

  const client = new Client({
    connection,
    namespace: "default",
  });

  const scheduleId = "one-time-webhook";

  try {
    await client.schedule.delete(scheduleId);
    console.log("🗑️ Old schedule deleted");
  } catch {}

  const runAt = new Date(Date.now() + 60 * 1000);

  await client.schedule.create({
    scheduleId,
    spec: {
      startAt: runAt,
      intervals: [{ every: "1m" }],
      remainingActions: 1,
    },
    action: {
      type: "startWorkflow",
      workflowType: "sponsorshipWorkflow",
      taskQueue: "sponsorship-queue",
      args: [
        {
          name: "Scheduled User",
          email: "mallapurchandana@gmail.com",
          organization: "Schedule Org",
          type: "silver",
          message: "Scheduled workflow run",
        },
      ],
    },
  });

  console.log("✅ One-time schedule created");
  console.log("⏰ Will run at:", runAt.toLocaleTimeString());
}

createSchedule();
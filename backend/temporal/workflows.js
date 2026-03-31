const { proxyActivities, defineSignal, setHandler } = require("@temporalio/workflow");

const activities = proxyActivities({
  startToCloseTimeout: "1 minute",
});

const approveSignal = defineSignal("approve");

exports.sponsorshipWorkflow = async function sponsorshipWorkflow(payload) {
  console.log("Workflow started with:", payload);

  await activities.sendEmail(payload);
  await activities.saveLog(payload);

  console.log("Waiting for approval signal...");

  await new Promise((resolve) => {
    setHandler(approveSignal, () => {
      console.log("Approval received!");
      resolve();
    });
  });

  console.log("Workflow completed after approval");

  return "approved";
};
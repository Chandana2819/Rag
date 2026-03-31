const { Client, Connection } = require("@temporalio/client");

let temporalClient;

async function getTemporalClient() {
  if (!temporalClient) {
    const connection = await Connection.connect({
      address: "localhost:7233",
    });

    temporalClient = new Client({
      connection,
      namespace: "default", // important
    });
  }

  return temporalClient;
}

module.exports = { getTemporalClient };

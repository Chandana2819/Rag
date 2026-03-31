const { createClient } = require('@clickhouse/client');

async function initClickHouse() {
  try {
    const client = createClient({
      url:      process.env.CLICKHOUSE_URL,
      username: process.env.CLICKHOUSE_USER,
      password: process.env.CLICKHOUSE_PASSWORD,
    });

    // Must consume the result stream to avoid socket warnings
    const ping = await client.query({ query: 'SELECT 1' });
    await ping.json();

    // Create database
    await client.exec({
      query: `CREATE DATABASE IF NOT EXISTS webhookDB`
    });

    // Create form_logs table
    await client.exec({
      query: `
        CREATE TABLE IF NOT EXISTS webhookDB.form_logs
        (
          event_type  String,
          form_type   String,
          email       String,
          duration_ms UInt32,
          processor   String,
          created_at  DateTime
        )
        ENGINE = MergeTree()
        ORDER BY created_at
      `
    });

    // Create events table
    await client.exec({
      query: `
        CREATE TABLE IF NOT EXISTS webhookDB.events
        (
          event_name String,
          form_type  String,
          email      String,
          ip         String,
          method     String,
          created_at DateTime
        )
        ENGINE = MergeTree()
        ORDER BY created_at
      `
    });

    // Create metrics table
    await client.exec({
      query: `
        CREATE TABLE IF NOT EXISTS webhookDB.metrics
        (
          metric_name String,
          form_type   String,
          value       UInt32,
          created_at  DateTime
        )
        ENGINE = MergeTree()
        ORDER BY created_at
      `
    });

    console.log("ClickHouse initialized successfully");

    await client.close();

  } catch (err) {
    console.error(" ClickHouse init failed:", err.message);
  }
}

module.exports = initClickHouse;
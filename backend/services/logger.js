const clickhouse = require('../config/clickhouse');

async function log({ type, message, metadata = {}, level = 'info' }) {
  try {
    await clickhouse.insert({
      table: 'logs',
      values: [{
        type,
        message,
        metadata: JSON.stringify(metadata),
        level
      }],
      format: 'JSONEachRow'
    });

  } catch (err) {
    console.error("ClickHouse log error:", err.message);
  }
}

module.exports = { log };

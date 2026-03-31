const clickhouse = require("../config/clickhouse");

exports.log = async ({
  log_type,
  level = "info",
  message,
  user_id = "",
  ip_address = "",
  metadata = {},
}) => {
  await clickhouse.insert({
    table: "logs",
    values: [
      {
        log_type,
        level,
        message,
        user_id,
        ip_address,
        metadata: JSON.stringify(metadata),
      },
    ],
    format: "JSONEachRow",
  });
};

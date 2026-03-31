const logService = require("../services/logService");

module.exports = (action, userId, metadata = {}) => {
  logService.log({
    log_type: "audit",
    message: action,
    user_id: userId,
    metadata,
  });
};
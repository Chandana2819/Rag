// backend/utils/observability.js

function nowIso() {
  return new Date().toISOString();
}

/**
 * Core JSON structured logger
 */
function write(level, category, message, data = {}) {
  const payload = {
    timestamp: nowIso(),
    level,
    category,
    message,
    ...data,
  };

  console.log(JSON.stringify(payload));
}

/* ===============================
   LOG TYPES
================================= */

function appLog(message, data = {}) {
  write("info", "application", message, data);
}

function accessLog(message, data = {}) {
  write("info", "access", message, data);
}

function securityLog(message, data = {}) {
  write("warn", "security", message, data);
}

function auditLog(message, data = {}) {
  write("info", "audit", message, data);
}

function eventLog(message, data = {}) {
  write("info", "event", message, data);
}

function transactionLog(message, data = {}) {
  write("info", "transaction", message, data);
}

function workflowLog(message, data = {}) {
  write("info", "workflow", message, data);
}

function errorLog(message, data = {}) {
  write("error", "application", message, data);
}

/* ===============================
   METRICS (LIKE YOUR REFERENCE)
================================= */

function metric({ name, value }) {
  console.log(`[metric] ${name}=${value}`);
}

function incrementMetric(name) {
  console.log(`[metric] ${name}_total=1`);
}

module.exports = {
  appLog,
  accessLog,
  securityLog,
  auditLog,
  eventLog,
  transactionLog,
  workflowLog,
  errorLog,
  metric,
  incrementMetric,
};

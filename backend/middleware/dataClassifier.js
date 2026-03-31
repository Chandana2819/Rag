const STORAGE = {
  MONGODB: "mongodb",
  CLICKHOUSE: "clickhouse",
  BOTH: "both",
  NONE: "none",
};

const PROCESSOR = {
  BULLMQ: "bullmq",
  TEMPORAL: "temporal",
  NONE: "none",
};

function classifyData(req) {
  const { path, method } = req;

  // CONTACT FORM → BullMQ + Mongo + ClickHouse
  if (path === "/api/forms/contact" && method === "POST") {
    return {
      storage: STORAGE.BOTH,
      processor: PROCESSOR.BULLMQ,
      mongoModel: "Contact",
      eventName: "contact_form_submitted",
      queueName: "contactQueue",
    };
  }

  // PARTNER FORM → BullMQ + Mongo + ClickHouse
  if (path === "/api/forms/partner" && method === "POST") {
    return {
      storage: STORAGE.BOTH,
      processor: PROCESSOR.BULLMQ,
      mongoModel: "Partner",
      eventName: "partner_form_submitted",
      queueName: "partnerQueue",
    };
  }

  // SPONSOR FORM → Temporal + Mongo + ClickHouse
  if (path === "/api/forms/sponsorship" && method === "POST") {
    return {
      storage: STORAGE.BOTH,
      processor: PROCESSOR.TEMPORAL,
      mongoModel: "Sponsorship",
      eventName: "sponsorship_submitted",
      workflowName: "sponsorshipWorkflow",
    };
  }

  // Metrics → ClickHouse only
  if (path.startsWith("/api/metrics")) {
    return {
      storage: STORAGE.CLICKHOUSE,
      processor: PROCESSOR.NONE,
    };
  }

  return {
    storage: STORAGE.NONE,
    processor: PROCESSOR.NONE,
  };
}

module.exports = function dataClassifier(req, res, next) {
  const classification = classifyData(req);

  req.dataContext = {
    classification,
    payload: req.body,
    timestamp: new Date(),
    metadata: {
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    },
  };

  next();
};

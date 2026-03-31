const { Client, Connection } = require("@temporalio/client");
const { sendRAGEmail }       = require("../services/ragEmailService");

const Contact     = require("../models/Contact");
const Partner     = require("../models/Partner");
const Sponsorship = require("../models/Sponsorship");
const Event       = require("../models/Event");
const axios       = require("axios");

// Input sanitizer (prevents SQL injection in ClickHouse) ──
function sanitize(s) {
  return String(s || "").replace(/'/g, "''").trim().slice(0, 500);
}

// Input validators 
function validateContact(body) {
  const { name, email, message } = body;
  if (!name?.trim() || !email?.trim() || !message?.trim())
    return "name, email and message are required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Invalid email address";
  if (message.length > 5000)
    return "Message too long (max 5000 characters)";
  return null;
}

function validatePartner(body) {
  const { name, email, company, goals } = body;
  if (!name?.trim() || !email?.trim() || !company?.trim() || !goals?.trim())
    return "name, email, company and goals are required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Invalid email address";
  return null;
}

function validateSponsorship(body) {
  const { name, email, organization, type, message } = body;
  if (!name?.trim() || !email?.trim() || !organization?.trim() || !type?.trim() || !message?.trim())
    return "name, email, organization, type and message are required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Invalid email address";
  return null;
}

//  Temporal client 
let temporalClient;
async function getTemporalClient() {
  if (!temporalClient) {
    const connection = await Connection.connect({
      address: process.env.TEMPORAL_ADDRESS || "144.91.102.139:7233",
    });
    temporalClient = new Client({ connection });
  }
  return temporalClient;
}

//  Counters 
let contactCounter     = 0;
let partnerCounter     = 0;
let sponsorshipCounter = 0;

// ClickHouse insert 
async function clickhouseInsert(query) {
  try {
    await axios.post(process.env.CLICKHOUSE_URL, query, {
      headers: { "Content-Type": "text/plain" },
      auth: {
        username: process.env.CLICKHOUSE_USER,
        password: process.env.CLICKHOUSE_PASSWORD,
      },
    });
  } catch (err) {
    console.error("ClickHouse Error:", err.response?.data || err.message);
  }
}

async function storeClickhouseData({ eventType, formType, email, duration, processor, counter, req }) {
  await clickhouseInsert(
    `INSERT INTO webhookDB.form_logs (event_type, form_type, email, duration_ms, processor, created_at)
     VALUES ('${sanitize(eventType)}', '${sanitize(formType)}', '${sanitize(email)}', ${duration}, '${sanitize(processor)}', now())`
  );
  await clickhouseInsert(
    `INSERT INTO webhookDB.events (event_name, form_type, email, ip, method, created_at)
     VALUES ('${sanitize(eventType)}', '${sanitize(formType)}', '${sanitize(email)}', '${sanitize(req.ip)}', '${sanitize(req.method)}', now())`
  );
  await clickhouseInsert(
    `INSERT INTO webhookDB.metrics (metric_name, form_type, value, created_at)
     VALUES ('${sanitize(formType)}_submitted_total', '${sanitize(formType)}', ${counter}, now())`
  );
  console.log("ClickHouse Stored:", { eventType, formType, email, duration, processor });
}

// Safe Mongo event
async function safeCreateEvent({ eventName, payload, req, duration, counter }) {
  try {
    await Event.create({
      event: eventName,
      payload,
      metadata: { ip: req.ip, userAgent: req.headers["user-agent"], source: req.originalUrl, method: req.method },
      metrics:  { durationMs: duration, counter },
    });
    console.log("Mongo Event Stored:", eventName);
  } catch (err) {
    console.error("Mongo Event Failed:", err.message);
  }
}

//CONTACT
exports.submitContact = async (req, res) => {
  const start = Date.now();
  try {
    const validationError = validateContact(req.body);
    if (validationError) return res.status(400).json({ error: validationError });

    const payload = {
      name:    req.body.name.trim(),
      email:   req.body.email.trim().toLowerCase(),
      message: req.body.message.trim(),
    };

    const contact = await Contact.create(payload);
    console.log("Mongo Stored (Contact):", contact._id);

    sendRAGEmail("contact", payload); // fire-and-forget

    const duration = Date.now() - start;
    contactCounter++;

    await safeCreateEvent({ eventName: "contact_form_submitted", payload, req, duration, counter: contactCounter });
    await storeClickhouseData({ eventType: "contact_form_submitted", formType: "contact", email: payload.email, duration, processor: "direct", counter: contactCounter, req });

    res.status(201).json({ success: true, data: contact });
  } catch (err) {
    console.error("Contact error:", err);
    res.status(500).json({ error: err.message });
  }
};

//PARTNER 
exports.submitPartner = async (req, res) => {
  const start = Date.now();
  try {
    const validationError = validatePartner(req.body);
    if (validationError) return res.status(400).json({ error: validationError });

    const payload = {
      name:    req.body.name.trim(),
      email:   req.body.email.trim().toLowerCase(),
      company: req.body.company.trim(),
      goals:   req.body.goals.trim(),
    };

    const partner = await Partner.create(payload);
    console.log("Mongo Stored (Partner):", partner._id);

    sendRAGEmail("partner", payload);

    const duration = Date.now() - start;
    partnerCounter++;

    await safeCreateEvent({ eventName: "partner_form_submitted", payload, req, duration, counter: partnerCounter });
    await storeClickhouseData({ eventType: "partner_form_submitted", formType: "partner", email: payload.email, duration, processor: "direct", counter: partnerCounter, req });

    res.status(201).json({ success: true, data: partner });
  } catch (err) {
    console.error("Partner error:", err);
    res.status(500).json({ error: err.message });
  }
};

//SPONSORSHIP
exports.submitSponsorship = async (req, res) => {
  const start = Date.now();
  try {
    const validationError = validateSponsorship(req.body);
    if (validationError) return res.status(400).json({ error: validationError });

    const payload = {
      name:         req.body.name.trim(),
      email:        req.body.email.trim().toLowerCase(),
      organization: req.body.organization.trim(),
      type:         req.body.type.trim(),
      message:      req.body.message.trim(),
    };

    const sponsor = await Sponsorship.create(payload);
    console.log("Mongo Stored (Sponsorship):", sponsor._id);

    let workflowId = null;
    try {
      const client = await getTemporalClient();
      const handle = await client.workflow.start("sponsorshipWorkflow", {
        taskQueue:  "sponsorship-queue",
        workflowId: `sponsor-${Date.now()}`,
        args:       [payload],
      });
      workflowId = handle.workflowId;
      console.log("Temporal Workflow:", workflowId);
    } catch {
      console.log("Temporal skipped");
    }

    sendRAGEmail("sponsorship", payload);

    const duration = Date.now() - start;
    sponsorshipCounter++;

    await safeCreateEvent({ eventName: "sponsorship_submitted", payload, req, duration, counter: sponsorshipCounter });
    await storeClickhouseData({ eventType: "sponsorship_submitted", formType: "sponsorship", email: payload.email, duration, processor: "temporal", counter: sponsorshipCounter, req });

    res.status(201).json({ success: true, data: sponsor, workflowId });
  } catch (err) {
    console.error("Sponsorship error:", err);
    res.status(500).json({ error: err.message });
  }
};
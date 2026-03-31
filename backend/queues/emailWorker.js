// queues/emailWorker.js
// Updated env vars:
//   SMTP_HOST, SMTP_PORT, SMTP_SECURE  — your .env uses SMTP_* not EMAIL_*
//   SMTP_USER, SMTP_PASS, SMTP_FROM
require("dotenv").config();

const { Worker }        = require("bullmq");
const nodemailer        = require("nodemailer");
const connection        = require("./connection");
const { generateEmail } = require("../services/ragEmailService");

// Nodemailer transporter using SMTP_* env vars
let _transporter;
function getTransporter() {
  if (!_transporter) {
    _transporter = nodemailer.createTransport({
      host:   process.env.SMTP_HOST   || "smtp.gmail.com",
      port:   parseInt(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",   // false for port 587 (STARTTLS)
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return _transporter;
}

const FROM = `"${process.env.SMTP_FROM || process.env.COMPANY_NAME || "RAGDoc"}" <${process.env.SMTP_USER}>`;

const worker = new Worker(
  "email-queue",
  async (job) => {
    const { type, email, data } = job.data;
    console.log(`\n📬 [${job.name}] → ${email}  (type: ${type})`);

    // 1. Generate content via RAG pipeline
    const { subject, html, text } = await generateEmail(type, data);
    console.log(`   ✅ Content ready — "${subject}"`);

    // 2. Send via SMTP
    const info = await getTransporter().sendMail({ from: FROM, to: email, subject, html, text });
    console.log(`   ✅ Sent → ${email}  messageId: ${info.messageId}`);

    return { success: true, email, subject };
  },
  { connection, concurrency: 3 }
);

worker.on("completed", (job) => console.log(`✅ Job ${job.id} done`));
worker.on("failed",    (job, err) => console.error(`❌ Job ${job?.id} failed: ${err.message}`));
worker.on("error",     (err) => console.error("❌ Worker error:", err.message));

console.log("✅ Email worker running…");
module.exports = worker;
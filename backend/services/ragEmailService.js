// backend/services/ragEmailService.js
const axios      = require("axios");
const nodemailer = require("nodemailer");

const RAG_BASE_URL = process.env.RAG_PIPELINE_URL || "http://localhost:4000";

const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST   || "smtp.gmail.com",
  port:   Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// ── Build question for /api/ask ───────────────────────
function buildQuestion(formType, payload) {
  if (formType === "contact")
    return payload.message
      ? `A user sent this message: "${payload.message.slice(0, 300)}". Please provide a helpful, detailed answer.`
      : `Provide helpful information for a general contact enquiry from ${payload.name || "a user"}.`;
  if (formType === "partner")
    return `What are the partnership requirements, tiers, and benefits for IGE? ` +
           `The applicant is ${payload.name || "a company"} from ${payload.company || "an organisation"}.`;
  if (formType === "sponsorship")
    return `What are the sponsorship packages, pricing, and benefits for IGE? ` +
           `The enquiry is from ${payload.organization || payload.name || "an organisation"}, ` +
           `type: ${payload.type || "not specified"}.`;
  return `Provide relevant information for a ${formType} form submission.`;
}

// ── Shared HTML helpers ───────────────────────────────
function buildEmailShell(bodyHtml) {
  const addr   = process.env.COMPANY_ADDRESS || "4th Block Jayanagar, Bengaluru, India";
  const mail   = process.env.SUPPORT_EMAIL   || "support@igenworld.com";
  const header = `<div style="background:#1e293b;padding:28px 40px;">
    <p style="margin:0;font-size:22px;font-weight:700;color:#fff;">IGE — Indian Global Expo</p>
  </div>`;
  const footer = `<div style="padding:20px 40px;border-top:1px solid #e5e7eb;">
    <p style="margin:0;font-size:12px;color:#9ca3af;">
      ${addr}<br>
      <a href="mailto:${mail}" style="color:#f97316;">${mail}</a>
    </p>
  </div>`;
  return `<div style="font-family:'Helvetica Neue',Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.1);">
    ${header}
    <div style="padding:40px;">${bodyHtml}</div>
    ${footer}
  </div>`;
}

const p = (t) => `<p style="color:#374151;line-height:1.6;margin:0 0 14px;">${t}</p>`;

// ── Sanitize RAG answer before putting it in an email ─
function sanitizeForEmail(text) {
  const badPhrases = [
    /the (provided )?document context does not contain[^.]*\./gi,
    /based on (the )?(available |provided )?context[^.]*\./gi,
    /it is not possible to provide[^.]*\./gi,
    /however,?\s*based on[^.]*\./gi,
    /in (the context of|summary)[^.]*\./gi,
    /given the lack of[^.]*\./gi,
    /without further (information|context)[^.]*\./gi,
    /sources?:\s*[^\n]*/gi,
    /\(source \d+[^)]*\)/gi,
    /\[source \d+\][^\n]*/gi,
    /\[doc \d+\][^\n]*/gi,
    /here are the steps[^:]*:[\s\S]*?(?=\n\n|warm regards|$)/gi,
    /\d+\.\s+(search for|look for|contact)[^\n]*/gi,
    // Strip document name references
    /as outlined in our [^,.\n]+[,.]?/gi,
    /according to our (documentation|[^,.\n]+ document)[^,.\n]*/gi,
    /our [a-z0-9_\-]+\.pdf (document )?further explains/gi,
    /in our [a-z0-9_\-]+\.pdf[^,.\n]*/gi,
    /the [a-z0-9_\-]+\.pdf (document )?[a-z]+s/gi,
    /\b[a-z0-9_\-]+\.pdf\b/gi,
  ];
  let clean = text;
  for (const pattern of badPhrases) clean = clean.replace(pattern, "");
  return clean.replace(/\n{3,}/g, "\n\n").trim();
}

// ── Convert plain RAG text → clean email paragraphs ──
function ragAnswerToHtml(answer) {
  const clean = sanitizeForEmail(answer);
  return clean
    .split(/\n{2,}/)
    .map(s => s.trim())
    .filter(Boolean)
    .map(s => /^(\d+\.|[-•])/.test(s)
      ? `<ul style="padding-left:20px;color:#374151;margin:0 0 14px;">${
          s.split("\n")
           .map(l => `<li style="margin-bottom:6px;line-height:1.6;">${l.replace(/^(\d+\.|[-•])\s*/, "")}</li>`)
           .join("")
        }</ul>`
      : p(s.replace(/\n/g, "<br/>"))
    )
    .join("");
}

// ── Fallback HTML email templates ────────────────────
function fallbackEmail(formType, payload) {
  const name = (payload.name || "there").split(" ")[0];

  const templates = {
    contact: {
      subject: `Thanks for reaching out, ${name}!`,
      html: buildEmailShell(`
        ${p(`Hi ${name},`)}
        ${p("Thank you so much for getting in touch with us! We've received your message and our team will personally review it.")}
        ${p("We'll get back to you within 24 hours. In the meantime, feel free to reply to this email if you have anything urgent.")}
        ${p("Warm regards,<br><strong>The IGE Team</strong>")}
      `),
    },
    partner: {
      subject: `Partnership Application Received — ${payload.company || name}`,
      html: buildEmailShell(`
        ${p(`Hi ${name},`)}
        ${p(`Thank you for your interest in partnering with IGE! We've received your application from <strong>${payload.company || "your organisation"}</strong> and our partnerships team will give it a thorough review.`)}
        ${p("We'll be in touch within 3 business days to discuss the next steps.")}
        ${p("Warm regards,<br><strong>The IGE Partnerships Team</strong>")}
      `),
    },
    sponsorship: {
      subject: `Sponsorship Request Received — ${payload.organization || name}`,
      html: buildEmailShell(`
        ${p(`Hi ${name},`)}
        ${p(`Thank you for your <strong>${payload.type || "sponsorship"}</strong> enquiry from <strong>${payload.organization || "your organisation"}</strong>. We're genuinely excited about this opportunity!`)}
        ${p("Our sponsorship team will review your request and respond within 5 business days with detailed package information.")}
        ${p("Warm regards,<br><strong>The IGE Sponsorship Team</strong>")}
      `),
    },
  };

  return templates[formType] || {
    subject: `Thank you for your submission, ${name}!`,
    html: buildEmailShell(`
      ${p(`Hi ${name},`)}
      ${p("Thank you for your submission! We'll be in touch soon.")}
      ${p("Warm regards,<br><strong>The IGE Team</strong>")}
    `),
  };
}

// ── Wait for RAG API to be ready ─────────────────────
async function waitForRAG(maxWaitMs = 30000) {
  const start    = Date.now();
  const interval = 2000;
  console.log("[RAG] Waiting for RAG API to be ready...");
  while (Date.now() - start < maxWaitMs) {
    try {
      const res = await axios.get(`${RAG_BASE_URL}/health`, { timeout: 2000 });
      if (res.data?.ready === true) {
        console.log("[RAG] RAG API is ready ✅");
        return true;
      }
    } catch {
      // not ready yet, keep waiting
    }
    await new Promise(r => setTimeout(r, interval));
  }
  console.warn("[RAG] RAG API not ready after 30s — using fallback");
  return false;
}

// ── Call RAG /api/ask then format as a clean email ────
async function tryRAGEmail(formType, payload) {
  const MAX_RETRIES = 3;
  const RETRY_DELAY = 3000;
  const question    = buildQuestion(formType, payload);
  const name        = (payload.name || "there").split(" ")[0];

  // ── Wait for RAG API to finish booting ──
  const ready = await waitForRAG(30000);
  if (!ready) return null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`[RAG] Calling /api/ask (attempt ${attempt})...`);

      const res = await axios.post(
        `${RAG_BASE_URL}/api/ask`,
        { question },
        { timeout: 15000 }
      );

      const answer = res.data?.answer;
      if (!answer || answer.includes("No relevant content found")) {
        console.warn("[RAG] No useful answer — using fallback");
        return null;
      }

      console.log(`[RAG] Got answer (${answer.length} chars)`);

      const intros = {
        contact:     p("Thank you for getting in touch with IGE! Here's some information that may help:"),
        partner:     p("Thank you for your partnership application! Here's what you need to know:"),
        sponsorship: p("Thank you for your sponsorship interest! Here are the details:"),
      };
      const subjects = {
        contact:     `Thanks for reaching out, ${name}!`,
        partner:     `Partnership Application Received — ${payload.company || name}`,
        sponsorship: `Sponsorship Request Received — ${payload.organization || name}`,
      };

      const html = buildEmailShell(`
        ${p(`Hi ${name},`)}
        ${intros[formType] || ""}
        ${ragAnswerToHtml(answer)}
        ${p("Warm regards,<br><strong>The IGE Team</strong>")}
      `);

      return { subject: subjects[formType] || `Thank you, ${name}!`, html };

    } catch (err) {
      const retryable = ["ECONNRESET", "ECONNREFUSED", "ETIMEDOUT"]
        .some(code => err.message?.includes(code) || err.code === code);

      if (retryable && attempt < MAX_RETRIES) {
        console.warn(`[RAG] ${err.code || err.message} — retry ${attempt}/${MAX_RETRIES} in ${RETRY_DELAY / 1000}s`);
        await new Promise(r => setTimeout(r, RETRY_DELAY));
        continue;
      }

      console.warn(`[RAG] RAG API error: ${err.message} — using fallback`);
      return null;
    }
  }

  return null;
}

// ── Main export ───────────────────────────────────────
async function sendRAGEmail(formType, payload) {
  try {
    console.log(`[RAG] Sending email — formType="${formType}" → ${payload.email}`);

    const ragResult         = await tryRAGEmail(formType, payload);
    const { subject, html } = ragResult || fallbackEmail(formType, payload);

    console.log(ragResult ? `[RAG] Using RAG-powered email` : `[RAG] Using fallback template`);

    let lastErr;
    for (let i = 0; i < 3; i++) {
      try {
        const info = await transporter.sendMail({
          from:    `"${process.env.SMTP_FROM || "IGE — Indian Global Expo"}" <${process.env.SMTP_USER}>`,
          to:      payload.email,
          subject,
          html,
        });
        console.log(`[RAG] Email sent → ${payload.email} | messageId=${info.messageId}`);
        return { sent: true, messageId: info.messageId };
      } catch (err) {
        lastErr = err;
        console.error(`[RAG] SMTP attempt ${i + 1} failed:`, err.message);
        if (i < 2) await new Promise(r => setTimeout(r, 2000));
      }
    }
    throw lastErr;

  } catch (err) {
    console.error(`[RAG] Email failed for "${formType}":`, err.message);
  }
}

module.exports = { sendRAGEmail };
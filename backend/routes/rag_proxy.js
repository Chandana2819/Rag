// backend/routes/rag_proxy.js
const express = require("express");
const router  = require("express").Router();
const multer  = require("multer");
const axios   = require("axios");
const FormData = require("form-data");

const RAG_BASE = (process.env.RAG_PIPELINE_URL || "http://localhost:4000") + "/api";

const upload = multer({
  storage: multer.memoryStorage(),
  limits:  { fileSize: 50 * 1024 * 1024 }
});

// ── Docs ──────────────────────────────────────────────
router.post("/docs/upload", upload.single("pdf"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  try {
    const fd = new FormData();
    fd.append("pdf", req.file.buffer, {
      filename:    req.file.originalname,
      contentType: "application/pdf",
    });
    const force  = req.query.force === "true" ? "?force=true" : "";
    const ragRes = await axios.post(`${RAG_BASE}/docs/upload${force}`, fd, {
      headers: {
        ...fd.getHeaders(),
        "Connection": "keep-alive",
      },
      maxBodyLength:    Infinity,
      maxContentLength: Infinity,
      timeout:          30 * 60 * 1000,
      httpAgent:  new (require("http").Agent)({ keepAlive: true }),
      httpsAgent: new (require("https").Agent)({ keepAlive: true }),
    });
    res.status(ragRes.status).json(ragRes.data);
  } catch (err) {
    const status = err.response?.status || 502;
    const data   = err.response?.data   || { error: "RAG pipeline unavailable", detail: err.message };
    console.error("❌ RAG proxy upload error:", err.message);
    res.status(status).json(data);
  }
});
router.get("/docs", async (req, res) => {
  try {
    const ragRes = await axios.get(`${RAG_BASE}/docs`);
    res.json(ragRes.data);
  } catch (err) {
    res.status(502).json({ error: "RAG pipeline unavailable", detail: err.message });
  }
});

router.delete("/docs/:filename", async (req, res) => {
  try {
    const ragRes = await axios.delete(`${RAG_BASE}/docs/${encodeURIComponent(req.params.filename)}`);
    res.json(ragRes.data);
  } catch (err) {
    res.status(502).json({ error: "RAG pipeline unavailable", detail: err.message });
  }
});

// ── Search ────────────────────────────────────────────
async function proxyPost(req, res, path) {
  try {
    const ragRes = await axios.post(`${RAG_BASE}${path}`, req.body);
    res.json(ragRes.data);
  } catch (err) {
    const status = err.response?.status || 502;
    res.status(status).json(err.response?.data || { error: "RAG pipeline unavailable" });
  }
}

async function proxyGet(req, res, path) {
  try {
    const qs     = new URLSearchParams(req.query).toString();
    const ragRes = await axios.get(`${RAG_BASE}${path}${qs ? "?" + qs : ""}`);
    res.json(ragRes.data);
  } catch (err) {
    const status = err.response?.status || 502;
    res.status(status).json(err.response?.data || { error: "RAG pipeline unavailable" });
  }
}

router.post("/search",            (req, res) => proxyPost(req, res, "/search"));
router.post("/search/grouped",    (req, res) => proxyPost(req, res, "/search/grouped"));
router.post("/search/confident",  (req, res) => proxyPost(req, res, "/search/confident"));
router.post("/search/multistage", (req, res) => proxyPost(req, res, "/search/multistage"));
router.post("/search/context",    (req, res) => proxyPost(req, res, "/search/context"));
router.get("/search/orderby",     (req, res) => proxyGet(req,  res, "/search/orderby"));
router.get("/search/random",      (req, res) => proxyGet(req,  res, "/search/random"));

// ── Q&A ───────────────────────────────────────────────
router.post("/ask",     (req, res) => proxyPost(req, res, "/ask"));
router.post("/chat",    (req, res) => proxyPost(req, res, "/chat"));
router.post("/compare", (req, res) => proxyPost(req, res, "/compare"));

// ── Stats ─────────────────────────────────────────────
router.get("/stats", async (req, res) => {
  try {
    const ragRes = await axios.get(`${RAG_BASE}/stats`);
    res.json(ragRes.data);
  } catch (err) {
    res.status(502).json({ error: "RAG pipeline unavailable" });
  }
});

// ── Email reply (called internally by ragEmailService) ─
router.post("/generate-reply", (req, res) => proxyPost(req, res, "/rag/generate-reply"));

module.exports = router;
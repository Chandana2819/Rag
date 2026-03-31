const BASE = "/api/rag";

async function call(method, path, body = null, base = BASE) {
  const opts = { method, headers: {} };
  if (body && !(body instanceof FormData)) {
    opts.headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(body);
  } else if (body) {
    opts.body = body;
  }
  const res = await fetch(`${base}${path}`, opts);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    if (err.error === "duplicate") throw new Error("duplicate");
    throw new Error(err.error || err.message || "Request failed");
  }
  return res.json();
}

export const api = {
  // Docs
  uploadPDF:        (file) => { const fd = new FormData(); fd.append("pdf", file); return call("POST", "/docs/upload", fd); },
  listDocs:         () => call("GET", "/docs"),
  deleteDoc:        (filename) => call("DELETE", `/docs/${encodeURIComponent(filename)}`),

  // Search
  search:           (query, source, topK) => call("POST", "/search", { query, source, topK }),
  searchGrouped:    (query) => call("POST", "/search/grouped", { query }),
  searchConfident:  (query, threshold) => call("POST", "/search/confident", { query, threshold }),
  searchMultiStage: (query, topK) => call("POST", "/search/multistage", { query, topK }),
  searchContext:    (positiveIds, negativeIds) => call("POST", "/search/context", { positiveIds, negativeIds }),
  searchOrderBy:    (field, direction, source) => call("GET", `/search/orderby?field=${field}&direction=${direction}${source ? `&source=${encodeURIComponent(source)}` : ""}`),
  searchRandom:     (limit, source) => call("GET", `/search/random?limit=${limit}${source ? `&source=${encodeURIComponent(source)}` : ""}`),

  // Q&A
  ask:              (question, source) => call("POST", "/ask", { question, source }),
  chat:             (question, source, history) => call("POST", "/chat", { question, source, history }),
  compare:          (query, sources) => call("POST", "/compare", { query, sources }),
  stats:            () => call("GET", "/stats"),

  // Forms
  submitContact:     (data) => call("POST", "/contact",     data, "/api/forms"),
  submitPartner:     (data) => call("POST", "/partner",     data, "/api/forms"),
  submitSponsorship: (data) => call("POST", "/sponsorship", data, "/api/forms"),
};
import React, { useState, useEffect } from "react";
import { Send, AlertCircle } from "lucide-react";
import { useTheme } from "../../components/layout/Themecontext";
import { api } from "../../lib/api";

function ChunkCard({ chunk, isDark }) {
  const pct = Math.min(100, Math.round((chunk.score || 0) * 100));
  const color = pct >= 75
    ? { bg: "rgba(34,197,94,0.1)",  border: "rgba(34,197,94,0.2)",  text: isDark ? "#86efac" : "#16a34a" }
    : pct >= 55
    ? { bg: "rgba(234,179,8,0.1)",  border: "rgba(234,179,8,0.2)",  text: isDark ? "#fde047" : "#ca8a04" }
    : { bg: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
        border: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
        text: isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)" };

  const t = {
    cardBg:          isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
    cardBorder:      isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)",
    bodyText:        isDark ? "rgba(255,255,255,0.6)"  : "rgba(0,0,0,0.6)",
    pageBadgeBg:     isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
    pageBadgeBorder: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)",
    pageBadgeColor:  isDark ? "rgba(255,255,255,0.4)"  : "rgba(0,0,0,0.45)",
  };

  return (
    <div style={{ background: t.cardBg, border: `1px solid ${t.cardBorder}`, borderRadius: 10, padding: "14px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8, flexWrap: "wrap", gap: 6 }}>
        <div style={{ display: "flex", gap: 6 }}>
          <span style={{ background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.2)", color: "#ea580c", padding: "2px 8px", borderRadius: 20, fontSize: 11 }}>📄 {chunk.source}</span>
          <span style={{ background: t.pageBadgeBg, border: `1px solid ${t.pageBadgeBorder}`, color: t.pageBadgeColor, padding: "2px 8px", borderRadius: 20, fontSize: 11 }}>p. {chunk.page}</span>
        </div>
        {chunk.score != null && (
          <span style={{ background: color.bg, border: `1px solid ${color.border}`, color: color.text, padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>
            {pct}% match
          </span>
        )}
      </div>
      <p style={{ color: t.bodyText, fontSize: 13, lineHeight: 1.6, margin: 0, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
        {chunk.text}
      </p>
    </div>
  );
}

export default function RagAsk() {
  const { isDark } = useTheme();
  const [docs,     setDocs]     = useState([]);
  const [question, setQuestion] = useState("");
  const [source,   setSource]   = useState("");
  const [result,   setResult]   = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);

  const t = {
    color:       isDark ? "#fff"                   : "#111",
    cardBg:      isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
    cardBorder:  isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)",
    inputBg:     isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
    inputBorder: isDark ? "rgba(255,255,255,0.1)"  : "rgba(0,0,0,0.15)",
    inputFocus:  "rgba(249,115,22,0.5)",
    inputColor:  isDark ? "#fff"                   : "#111",
    labelColor:  isDark ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.4)",
    answerLabel: isDark ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.4)",
    answerText:  isDark ? "#fff"                   : "#111",
    srcLabel:    isDark ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.4)",
    emptyText:   isDark ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.3)",
    emptyBg:     isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)",
    emptyBorder: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
    spinColor:   isDark ? "rgba(255,255,255,0.3)"  : "rgba(0,0,0,0.35)",
    optionBg:    isDark ? "#1e293b"                : "#fff",
    optionColor: isDark ? "#fff"                   : "#111",
  };

  const inputStyle = {
    width: "100%",
    background: t.inputBg,
    border: `1px solid ${t.inputBorder}`,
    borderRadius: 10,
    padding: "12px 16px",
    color: t.inputColor,
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "'DM Sans', sans-serif",
    transition: "border-color 0.2s",
  };

  const optStyle = { color: t.optionColor, background: t.optionBg };

  useEffect(() => {
    api.listDocs()
      .then(d => setDocs(Array.isArray(d) ? d : (d?.docs ?? [])))
      .catch(() => {});
  }, []);

  const run = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true); setError(null); setResult(null);
    try { setResult(await api.ask(question, source || null)); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const focus = e => e.target.style.borderColor = t.inputFocus;
  const blur  = e => e.target.style.borderColor = t.inputBorder;

  return (
    <div style={{ maxWidth: 720, color: t.color, fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ background: t.cardBg, border: `1px solid ${t.cardBorder}`, borderRadius: 16, padding: 24, marginBottom: 24 }}>
        <form onSubmit={run} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <textarea
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder="What is the refund policy? / Summarise chapter 3 / Who wrote this?"
            rows={3}
            style={{ ...inputStyle, resize: "none", lineHeight: 1.6 }}
            onFocus={focus}
            onBlur={blur}
          />
          <div style={{ display: "flex", gap: 10 }}>
            <select
              value={source}
              onChange={e => setSource(e.target.value)}
              style={{ ...inputStyle, flex: 1, width: "auto", cursor: "pointer" }}
              onFocus={focus}
              onBlur={blur}
            >
              <option value="" style={optStyle}>Search all documents</option>
              {docs.map(d => (
                <option key={d.name} value={d.name} style={optStyle}>
                  {d.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={loading || !question.trim()}
              style={{
                background: loading ? "rgba(249,115,22,0.4)" : "linear-gradient(135deg, #f97316, #ea580c)",
                border: "none", borderRadius: 10, padding: "12px 20px", color: "#fff", fontSize: 14, fontWeight: 600,
                cursor: loading ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", gap: 8, flexShrink: 0,
                boxShadow: loading ? "none" : "0 4px 14px rgba(249,115,22,0.3)",
              }}
            >
              <Send size={14} /> Ask
            </button>
          </div>
        </form>
      </div>

      {loading && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", padding: "48px 0", color: t.spinColor }}>
          <div style={{ width: 20, height: 20, border: "2px solid #f97316", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          Retrieving + generating answer…
        </div>
      )}

      {error && (
        <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 10, padding: "12px 16px", color: isDark ? "#fca5a5" : "#dc2626", fontSize: 13, marginBottom: 16, display: "flex", gap: 8 }}>
          <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
          {error}
        </div>
      )}

      {result && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: t.cardBg, border: `1px solid ${t.cardBorder}`, borderRadius: 14, padding: 24 }}>
            <p style={{ color: t.answerLabel, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 14px" }}>Answer</p>
            <p style={{ color: t.answerText, lineHeight: 1.7, margin: 0, whiteSpace: "pre-wrap", fontSize: 15 }}>{result.answer}</p>
          </div>
          {result.sources?.length > 0 && (
            <div>
              <p style={{ color: t.srcLabel, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 12px" }}>
                Sources ({result.sources.length} chunks)
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {result.sources.map(c => <ChunkCard key={c.id} chunk={c} isDark={isDark} />)}
              </div>
            </div>
          )}
        </div>
      )}

      {!result && !loading && (
        <div style={{ background: t.emptyBg, border: `1px solid ${t.emptyBorder}`, borderRadius: 12, padding: "48px 24px", textAlign: "center" }}>
          <p style={{ color: t.emptyText, margin: 0, fontSize: 14 }}>Ask anything about your documents</p>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
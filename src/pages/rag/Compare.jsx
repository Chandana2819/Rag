import React, { useState, useEffect } from "react";
import { GitCompare, X } from "lucide-react";
import { api } from "../../lib/api";
import { useTheme } from "../../components/layout/Themecontext";

function ChunkCard({ chunk, isDark }) {
  const pct = Math.min(100, Math.round((chunk.score || 0) * 100));
  const color = pct >= 75
    ? { bg: "rgba(34,197,94,0.1)",  text: isDark ? "#86efac" : "#16a34a" }
    : pct >= 55
    ? { bg: "rgba(234,179,8,0.1)",  text: isDark ? "#fde047" : "#ca8a04" }
    : { bg: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)", text: isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)" };

  const cardBg     = isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)";
  const cardBorder = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";
  const pageBg     = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)";
  const pageColor  = isDark ? "rgba(255,255,255,0.4)"  : "rgba(0,0,0,0.45)";
  const bodyText   = isDark ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.6)";

  return (
    <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 8, padding: "12px 14px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ background: pageBg, color: pageColor, padding: "1px 7px", borderRadius: 20, fontSize: 10 }}>p. {chunk.page}</span>
        {chunk.score != null && (
          <span style={{ background: color.bg, color: color.text, padding: "1px 7px", borderRadius: 20, fontSize: 10, fontWeight: 600 }}>
            {pct}%
          </span>
        )}
      </div>
      <p style={{ color: bodyText, fontSize: 12, lineHeight: 1.6, margin: 0, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
        {chunk.text}
      </p>
    </div>
  );
}

export default function RagCompare() {
  const { isDark } = useTheme();
  const [docs,     setDocs]     = useState([]);
  const [query,    setQuery]    = useState("");
  const [selected, setSelected] = useState([]);
  const [result,   setResult]   = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);

  const t = {
    color:        isDark ? "#fff"                    : "#111",
    cardBg:       isDark ? "rgba(255,255,255,0.03)"  : "rgba(0,0,0,0.02)",
    cardBorder:   isDark ? "rgba(255,255,255,0.07)"  : "rgba(0,0,0,0.08)",
    inputBg:      isDark ? "rgba(255,255,255,0.05)"  : "rgba(0,0,0,0.04)",
    inputBorder:  isDark ? "rgba(255,255,255,0.1)"   : "rgba(0,0,0,0.15)",
    inputFocus:   "rgba(249,115,22,0.5)",
    inputColor:   isDark ? "#fff"                    : "#111",
    selectBg:     isDark ? "rgba(255,255,255,0.05)"  : "rgba(0,0,0,0.04)",
    selectBorder: isDark ? "rgba(255,255,255,0.1)"   : "rgba(0,0,0,0.12)",
    selectColor:  isDark ? "rgba(255,255,255,0.5)"   : "rgba(0,0,0,0.5)",
    hintColor:    isDark ? "rgba(255,255,255,0.25)"  : "rgba(0,0,0,0.3)",
    metaColor:    isDark ? "rgba(255,255,255,0.3)"   : "rgba(0,0,0,0.4)",
    docTitle:     isDark ? "#fff"                    : "#111",
    docCount:     isDark ? "rgba(255,255,255,0.3)"   : "rgba(0,0,0,0.4)",
    emptyBg:      isDark ? "rgba(255,255,255,0.02)"  : "rgba(0,0,0,0.02)",
    emptyBorder:  isDark ? "rgba(255,255,255,0.06)"  : "rgba(0,0,0,0.07)",
    emptyText:    isDark ? "rgba(255,255,255,0.25)"  : "rgba(0,0,0,0.3)",
    noContentBg:  isDark ? "rgba(255,255,255,0.02)"  : "rgba(0,0,0,0.02)",
    noContentBorder: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.07)",
    noContentText:   isDark ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.3)",
    spinColor:    isDark ? "rgba(255,255,255,0.3)"   : "rgba(0,0,0,0.35)",
  };

  useEffect(() => {
    api.listDocs().then(d => setDocs(Array.isArray(d) ? d : (d?.docs ?? []))).catch(() => {});
  }, []);

  const addDoc    = name => { if (!name || selected.includes(name)) return; setSelected([...selected, name]); };
  const removeDoc = name => setSelected(selected.filter(s => s !== name));
  const available = docs.filter(d => !selected.includes(d.name));

  const run = async (e) => {
    e.preventDefault();
    if (!query.trim() || selected.length < 2) return;
    setLoading(true); setError(null); setResult(null);
    try { setResult(await api.compare(query, selected)); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 1000, color: t.color, fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ background: t.cardBg, border: `1px solid ${t.cardBorder}`, borderRadius: 16, padding: 24, marginBottom: 24 }}>
        <form onSubmit={run} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <input
            value={query} onChange={e => setQuery(e.target.value)}
            placeholder='e.g. "What are the conclusions?" or "Pricing details"'
            style={{ width: "100%", background: t.inputBg, border: `1px solid ${t.inputBorder}`, borderRadius: 10, padding: "12px 16px", color: t.inputColor, fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "'DM Sans', sans-serif", transition: "border-color 0.2s" }}
            onFocus={e => e.target.style.borderColor = t.inputFocus}
            onBlur={e => e.target.style.borderColor = t.inputBorder}
          />

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            {selected.map(name => (
              <div key={name} style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.25)", borderRadius: 20, padding: "5px 12px", fontSize: 12, color: "#ea580c" }}>
                📄 {name}
                <button type="button" onClick={() => removeDoc(name)} style={{ background: "none", border: "none", cursor: "pointer", color: "#ea580c", padding: 0, display: "flex" }}>
                  <X size={11} />
                </button>
              </div>
            ))}
            {available.length > 0 && (
              <select onChange={e => { addDoc(e.target.value); e.target.value = ""; }}
                style={{ background: t.selectBg, border: `1px solid ${t.selectBorder}`, borderRadius: 20, padding: "5px 14px", color: t.selectColor, fontSize: 12, outline: "none", cursor: "pointer" }}>
                <option value="">+ Add document</option>
                {available.map(d => <option key={d.name}>{d.name}</option>)}
              </select>
            )}
          </div>

          {selected.length < 2 && (
            <p style={{ color: t.hintColor, fontSize: 12, margin: 0 }}>Select at least 2 documents to compare.</p>
          )}

          <button type="submit" disabled={loading || !query.trim() || selected.length < 2} style={{
            background: (loading || selected.length < 2) ? "rgba(249,115,22,0.3)" : "linear-gradient(135deg, #f97316, #ea580c)",
            border: "none", borderRadius: 10, padding: "12px 20px", color: "#fff", fontSize: 14, fontWeight: 600,
            cursor: (loading || selected.length < 2) ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", gap: 8, width: "fit-content",
          }}>
            <GitCompare size={15} /> Compare
          </button>
        </form>
      </div>

      {loading && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", padding: "48px 0", color: t.spinColor }}>
          <div style={{ width: 20, height: 20, border: "2px solid #f97316", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          Comparing documents…
        </div>
      )}

      {error && (
        <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 10, padding: "12px 16px", color: isDark ? "#fca5a5" : "#dc2626", fontSize: 13, marginBottom: 16 }}>
          {error}
        </div>
      )}

      {result?.comparison && (
        <div>
          <p style={{ color: t.metaColor, fontSize: 12, marginBottom: 16 }}>
            Results for "{result.query}" across {selected.length} documents
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
            {selected.map(src => {
              const chunks = result.comparison.find(c => c.source === src)?.chunks || [];
              return (
                <div key={src}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#f97316", boxShadow: "0 0 6px #f97316" }} />
                    <h3 style={{ color: t.docTitle, fontSize: 13, fontWeight: 600, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{src}</h3>
                    <span style={{ color: t.docCount, fontSize: 11, flexShrink: 0 }}>({chunks.length})</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {chunks.length === 0
                      ? <div style={{ background: t.noContentBg, border: `1px solid ${t.noContentBorder}`, borderRadius: 8, padding: "20px", textAlign: "center", color: t.noContentText, fontSize: 12 }}>No relevant content found</div>
                      : chunks.map(c => <ChunkCard key={c.id} chunk={c} isDark={isDark} />)
                    }
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!result && !loading && (
        <div style={{ background: t.emptyBg, border: `1px solid ${t.emptyBorder}`, borderRadius: 12, padding: "48px 24px", textAlign: "center" }}>
          <p style={{ color: t.emptyText, margin: 0 }}>Select documents and enter a query to compare</p>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
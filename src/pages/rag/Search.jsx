import React, { useState, useEffect } from "react";
import { Search as SearchIcon, Shuffle } from "lucide-react";
import { api } from "../../lib/api";
import { useTheme } from "../../components/layout/Themecontext";

const MODES = [
  { id: "all",        label: "All Docs",        desc: "Search everything" },
  { id: "single",     label: "Single Doc",      desc: "One PDF only" },
  { id: "confident",  label: "High Confidence", desc: "Above 60% match" },
  { id: "grouped",    label: "Grouped",         desc: "Max 3 per doc" },
  { id: "multistage", label: "Multi-stage",     desc: "Wide then rerank" },
  { id: "orderby",    label: "Order by Page",   desc: "Reading order" },
  { id: "random",     label: "Random",          desc: "Random sample" },
];

const OPTION_STYLE = { color: "#fff", background: "#1e293b" };

function ChunkCard({ chunk, isDark }) {
  const pct = Math.min(100, Math.round((chunk.score || 0) * 100));
  const color = pct >= 75
    ? { bg: "rgba(34,197,94,0.1)",  border: "rgba(34,197,94,0.2)",  text: isDark ? "#86efac" : "#16a34a" }
    : pct >= 55
    ? { bg: "rgba(234,179,8,0.1)",  border: "rgba(234,179,8,0.2)",  text: isDark ? "#fde047" : "#ca8a04" }
    : { bg: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
        border: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
        text: isDark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)" };

  const cardBg     = isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)";
  const cardBorder = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";
  const pageBg     = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
  const pageBorder = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)";
  const pageColor  = isDark ? "rgba(255,255,255,0.4)"  : "rgba(0,0,0,0.45)";
  const bodyText   = isDark ? "rgba(255,255,255,0.6)"  : "rgba(0,0,0,0.6)";

  return (
    <div style={{ background: cardBg, border: `1px solid ${cardBorder}`, borderRadius: 10, padding: "14px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8, flexWrap: "wrap", gap: 6 }}>
        <div style={{ display: "flex", gap: 6 }}>
          <span style={{ background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.2)", color: "#ea580c", padding: "2px 8px", borderRadius: 20, fontSize: 11 }}>📄 {chunk.source}</span>
          <span style={{ background: pageBg, border: `1px solid ${pageBorder}`, color: pageColor, padding: "2px 8px", borderRadius: 20, fontSize: 11 }}>p. {chunk.page}</span>
        </div>
        {chunk.score != null && (
          <span style={{ background: color.bg, border: `1px solid ${color.border}`, color: color.text, padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>
            {pct}% match
          </span>
        )}
      </div>
      <p style={{ color: bodyText, fontSize: 13, lineHeight: 1.6, margin: 0, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
        {chunk.text}
      </p>
    </div>
  );
}

export default function RagSearch() {
  const { isDark } = useTheme();
  const [docs,    setDocs]    = useState([]);
  const [query,   setQuery]   = useState("");
  const [mode,    setMode]    = useState("all");
  const [source,  setSource]  = useState("");
  const [field,   setField]   = useState("page");
  const [dir,     setDir]     = useState("asc");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const t = {
    color:        isDark ? "#fff"                    : "#111",
    subText:      isDark ? "rgba(255,255,255,0.3)"   : "rgba(0,0,0,0.4)",
    subText2:     isDark ? "rgba(255,255,255,0.25)"  : "rgba(0,0,0,0.35)",
    cardBg:       isDark ? "rgba(255,255,255,0.03)"  : "rgba(0,0,0,0.02)",
    cardBorder:   isDark ? "rgba(255,255,255,0.07)"  : "rgba(0,0,0,0.08)",
    inputBg:      isDark ? "rgba(255,255,255,0.05)"  : "rgba(0,0,0,0.04)",
    inputBorder:  isDark ? "rgba(255,255,255,0.1)"   : "rgba(0,0,0,0.15)",
    inputFocus:   "rgba(249,115,22,0.5)",
    inputColor:   isDark ? "#fff"                    : "#111",
    modeBg:       isDark ? "rgba(255,255,255,0.03)"  : "rgba(0,0,0,0.02)",
    modeBorder:   isDark ? "rgba(255,255,255,0.08)"  : "rgba(0,0,0,0.08)",
    modeText:     isDark ? "#fff"                    : "#111",
    modeDesc:     isDark ? "rgba(255,255,255,0.3)"   : "rgba(0,0,0,0.4)",
    emptyBg:      isDark ? "rgba(255,255,255,0.02)"  : "rgba(0,0,0,0.02)",
    emptyBorder:  isDark ? "rgba(255,255,255,0.05)"  : "rgba(0,0,0,0.06)",
    emptyText:    isDark ? "rgba(255,255,255,0.25)"  : "rgba(0,0,0,0.3)",
    resultsMeta:  isDark ? "rgba(255,255,255,0.3)"   : "rgba(0,0,0,0.4)",
    groupLabel:   isDark ? "rgba(255,255,255,0.35)"  : "rgba(0,0,0,0.45)",
    spinColor:    isDark ? "rgba(255,255,255,0.3)"   : "rgba(0,0,0,0.35)",
    optionBg:     isDark ? "#1e293b"                 : "#fff",
    optionColor:  isDark ? "#fff"                    : "#111",
  };

  const inputStyle = {
    width: "100%",
    background: t.inputBg,
    border: `1px solid ${t.inputBorder}`,
    borderRadius: 10,
    padding: "11px 16px",
    color: t.inputColor,
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "'DM Sans', sans-serif",
    transition: "border-color 0.2s",
  };

  const optStyle = { color: t.optionColor, background: t.optionBg };

  const focus = e => e.target.style.borderColor = t.inputFocus;
  const blur  = e => e.target.style.borderColor = t.inputBorder;

  useEffect(() => {
    api.listDocs().then(d => setDocs(Array.isArray(d) ? d : (d?.docs ?? []))).catch(() => {});
  }, []);

  const needsQuery  = !["orderby", "random"].includes(mode);
  const needsSource = ["single", "orderby", "random"].includes(mode);

  const run = async (e) => {
    e && e.preventDefault();
    if (needsQuery && !query.trim()) return;
    setLoading(true); setError(null); setResults(null);
    try {
      let data;
      if      (mode === "all")        data = await api.search(query);
      else if (mode === "single")     data = await api.search(query, source || null);
      else if (mode === "confident")  data = await api.searchConfident(query, 0.6);
      else if (mode === "grouped")    data = await api.searchGrouped(query);
      else if (mode === "multistage") data = await api.searchMultiStage(query, 5);
      else if (mode === "orderby")    data = await api.searchOrderBy(field, dir, source || null);
      else if (mode === "random")     data = await api.searchRandom(5, source || null);
      setResults(data);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 800, color: t.color, fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ background: t.cardBg, border: `1px solid ${t.cardBorder}`, borderRadius: 16, padding: 24, marginBottom: 24 }}>
        <form onSubmit={run} style={{ display: "flex", flexDirection: "column", gap: 14 }}>

          {/* Mode selector */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
            {MODES.map(m => (
              <button key={m.id} type="button" onClick={() => setMode(m.id)} style={{
                textAlign: "left", padding: "10px 12px", borderRadius: 10, border: "1px solid", cursor: "pointer", transition: "all 0.15s",
                background: mode === m.id ? "rgba(249,115,22,0.15)" : t.modeBg,
                borderColor: mode === m.id ? "rgba(249,115,22,0.35)" : t.modeBorder,
              }}>
                <div style={{ color: mode === m.id ? "#f97316" : t.modeText, fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{m.label}</div>
                <div style={{ color: mode === m.id ? "rgba(249,115,22,0.7)" : t.modeDesc, fontSize: 11 }}>{m.desc}</div>
              </button>
            ))}
          </div>

          {needsQuery && (
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder='e.g. "what is RAG" or "refund policy"'
              style={inputStyle} onFocus={focus} onBlur={blur} />
          )}

          {needsSource && (
            <select value={source} onChange={e => setSource(e.target.value)}
              style={{ ...inputStyle, cursor: "pointer" }} onFocus={focus} onBlur={blur}>
              <option value="" style={optStyle}>
                {mode === "orderby" || mode === "random" ? "All documents" : "Select document"}
              </option>
              {docs.map(d => (
                <option key={d.name} value={d.name} style={optStyle}>
                  {d.name}
                </option>
              ))}
            </select>
          )}

          {mode === "orderby" && (
            <div style={{ display: "flex", gap: 10 }}>
              <select value={field} onChange={e => setField(e.target.value)}
                style={{ ...inputStyle, flex: 1 }} onFocus={focus} onBlur={blur}>
                <option value="page"       style={optStyle}>Sort by page</option>
                <option value="wordCount"  style={optStyle}>Sort by word count</option>
                <option value="chunkIndex" style={optStyle}>Sort by chunk index</option>
                <option value="ingestedAt" style={optStyle}>Sort by date ingested</option>
              </select>
              <select value={dir} onChange={e => setDir(e.target.value)}
                style={{ ...inputStyle, width: "auto" }} onFocus={focus} onBlur={blur}>
                <option value="asc"  style={optStyle}>Ascending</option>
                <option value="desc" style={optStyle}>Descending</option>
              </select>
            </div>
          )}

          <button type="submit" disabled={loading || (needsQuery && !query.trim())} style={{
            background: loading ? "rgba(249,115,22,0.4)" : "linear-gradient(135deg, #f97316, #ea580c)",
            border: "none", borderRadius: 10, padding: "12px 20px", color: "#fff", fontSize: 14, fontWeight: 600,
            cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 8, width: "fit-content",
            boxShadow: loading ? "none" : "0 4px 14px rgba(249,115,22,0.3)",
          }}>
            {mode === "random" ? <><Shuffle size={14} /> Sample</> : <><SearchIcon size={14} /> Search</>}
          </button>
        </form>
      </div>

      {loading && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", padding: "48px 0", color: t.spinColor }}>
          <div style={{ width: 20, height: 20, border: "2px solid #f97316", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          Searching…
        </div>
      )}

      {error && (
        <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 10, padding: "12px 16px", color: isDark ? "#fca5a5" : "#dc2626", fontSize: 13, marginBottom: 16 }}>
          {error}
        </div>
      )}

      {results?.groups && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {results.groups.map(g => (
            <div key={g.source}>
              <p style={{ color: t.groupLabel, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 10px" }}>📄 {g.source}</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {g.hits.map(h => <ChunkCard key={h.id} chunk={h} isDark={isDark} />)}
              </div>
            </div>
          ))}
        </div>
      )}

      {results?.points && (
        <div>
          <p style={{ color: t.resultsMeta, fontSize: 12, marginBottom: 12 }}>
            {results.points.length} chunks{mode === "random" && " — random sample"}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {results.points.map(r => <ChunkCard key={r.id} chunk={r} isDark={isDark} />)}
          </div>
        </div>
      )}

      {results?.results && (
        <div>
          <p style={{ color: t.resultsMeta, fontSize: 12, marginBottom: 12 }}>
            {results.count} results{query && ` for "${query}"`}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {results.results.map(r => <ChunkCard key={r.id} chunk={r} isDark={isDark} />)}
          </div>
        </div>
      )}

      {!results && !loading && (
        <div style={{ background: t.emptyBg, border: `1px solid ${t.emptyBorder}`, borderRadius: 12, padding: "48px 24px", textAlign: "center" }}>
          <p style={{ color: t.emptyText, margin: 0 }}>Select a mode and search</p>
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
import React, { useEffect, useState } from "react";
import { FileText, Database, Activity } from "lucide-react";
import { api } from "../../lib/api";
import { useTheme } from "../../components/layout/Themecontext";

export default function RagStats() {
  const [data,    setData]    = useState(null);
  const [docs,    setDocs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const { isDark } = useTheme();

  const t = {
    color:       isDark ? "#fff"                    : "#111",
    subText:     isDark ? "rgba(255,255,255,0.35)"  : "rgba(0,0,0,0.45)",
    subText2:    isDark ? "rgba(255,255,255,0.3)"   : "rgba(0,0,0,0.4)",
    cardBg:      isDark ? "rgba(255,255,255,0.03)"  : "rgba(0,0,0,0.02)",
    cardBorder:  isDark ? "rgba(255,255,255,0.07)"  : "rgba(0,0,0,0.08)",
    barBg:       isDark ? "rgba(255,255,255,0.06)"  : "rgba(0,0,0,0.08)",
    docName:     isDark ? "#fff"                    : "#111",
    chunkCount:  isDark ? "rgba(255,255,255,0.35)"  : "rgba(0,0,0,0.45)",
    spinColor:   isDark ? "rgba(255,255,255,0.3)"   : "rgba(0,0,0,0.35)",
  };

  const card = {
    background: t.cardBg,
    border: `1px solid ${t.cardBorder}`,
    borderRadius: 14,
  };

  useEffect(() => {
    Promise.all([
      api.stats(),
      api.listDocs().then(d => Array.isArray(d) ? d : (d?.docs ?? [])),
    ])
      .then(([statsData, docsData]) => { setData(statsData); setDocs(docsData); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const totalChunks = data?.totalChunks ?? data?.points_count ?? 0;
  const status      = data?.status ?? "—";

  return (
    <div style={{ maxWidth: 720, color: t.color, fontFamily: "'DM Sans', sans-serif" }}>
      {loading && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", padding: "64px 0", color: t.spinColor }}>
          <div style={{ width: 20, height: 20, border: "2px solid #f97316", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          Loading stats...
        </div>
      )}

      {error && (
        <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 10, padding: "12px 16px", color: isDark ? "#fca5a5" : "#dc2626", fontSize: 13 }}>
          {error}
        </div>
      )}

      {!loading && data && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Summary cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
            {[
              { icon: FileText, label: "Documents",    value: docs.length,                    color: "#f97316" },
              { icon: Database, label: "Total Chunks", value: totalChunks.toLocaleString(),   color: "#3b82f6" },
              { icon: Activity, label: "Status",       value: status,                         color: "#22c55e" },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} style={{ ...card, padding: "24px 20px", textAlign: "center" }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: `${color}18`, border: `1px solid ${color}30`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
                  <Icon size={18} color={color} />
                </div>
                <p style={{ fontSize: 28, fontWeight: 700, color, margin: "0 0 4px", letterSpacing: "-1px" }}>{value}</p>
                <p style={{ color: t.subText, fontSize: 12, margin: 0 }}>{label}</p>
              </div>
            ))}
          </div>

          {/* Per document breakdown */}
          {docs.length > 0 && (
            <div style={{ ...card, padding: "24px" }}>
              <p style={{ color: t.subText, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 20px" }}>
                Per Document
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {docs.map((d) => {
                  const pct = totalChunks ? Math.round((d.chunks / totalChunks) * 100) : 0;
                  return (
                    <div key={d.name}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13 }}>
                        <span style={{ color: t.docName, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "60%" }}>
                          {d.name}
                        </span>
                        <span style={{ color: t.chunkCount, flexShrink: 0 }}>
                          {d.chunks?.toLocaleString()} chunks ({pct}%)
                        </span>
                      </div>
                      <div style={{ height: 4, background: t.barBg, borderRadius: 4, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: "linear-gradient(90deg, #f97316, #ea580c)", borderRadius: 4, transition: "width 0.6s ease" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
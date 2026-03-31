import React, { useEffect, useState } from "react";
import { useTheme } from "../components/layout/Themecontext";

const EVENT_COLORS = {
  contact_form_submitted:  { bg: "rgba(59,130,246,0.12)",  border: "rgba(59,130,246,0.25)",  text: "#2563eb",   darkText: "#93c5fd", dot: "#3b82f6" },
  partner_form_submitted:  { bg: "rgba(168,85,247,0.12)",  border: "rgba(168,85,247,0.25)",  text: "#7c3aed",   darkText: "#c4b5fd", dot: "#a855f7" },
  sponsorship_submitted:   { bg: "rgba(249,115,22,0.12)",  border: "rgba(249,115,22,0.25)",  text: "#ea580c",   darkText: "#fdba74", dot: "#f97316" },
  document_ingested:       { bg: "rgba(34,197,94,0.12)",   border: "rgba(34,197,94,0.25)",   text: "#16a34a",   darkText: "#86efac", dot: "#22c55e" },
  search_performed:        { bg: "rgba(20,184,166,0.12)",  border: "rgba(20,184,166,0.25)",  text: "#0d9488",   darkText: "#5eead4", dot: "#14b8a6" },
};

const DEFAULT_COLOR = {
  bg: "rgba(0,0,0,0.03)",
  darkBg: "rgba(255,255,255,0.04)",
  border: "rgba(0,0,0,0.1)",
  darkBorder: "rgba(255,255,255,0.1)",
  text: "rgba(0,0,0,0.5)",
  darkText: "rgba(255,255,255,0.5)",
  dot: "rgba(0,0,0,0.3)",
  darkDot: "rgba(255,255,255,0.3)",
};

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function Events() {
  const { isDark } = useTheme();
  const [events,  setEvents]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState("all");

  // Theme-aware base colors
  const t = {
    color:        isDark ? "#fff"                        : "#111",
    subtext:      isDark ? "rgba(255,255,255,0.35)"      : "rgba(0,0,0,0.45)",
    subtext2:     isDark ? "rgba(255,255,255,0.25)"      : "rgba(0,0,0,0.35)",
    cardBg:       isDark ? "rgba(255,255,255,0.03)"      : "rgba(0,0,0,0.02)",
    cardBorder:   isDark ? "rgba(255,255,255,0.07)"      : "rgba(0,0,0,0.08)",
    tabBg:        isDark ? "rgba(255,255,255,0.04)"      : "rgba(0,0,0,0.04)",
    tabBorder:    isDark ? "rgba(255,255,255,0.08)"      : "rgba(0,0,0,0.08)",
    tabColor:     isDark ? "rgba(255,255,255,0.35)"      : "rgba(0,0,0,0.4)",
    spinBorder:   isDark ? "2px solid #f97316"           : "2px solid #f97316",
    emptyIcon:    isDark ? "rgba(255,255,255,0.4)"       : "rgba(0,0,0,0.3)",
    metaBg:       isDark ? "rgba(255,255,255,0.05)"      : "rgba(0,0,0,0.04)",
    metaBorder:   isDark ? "rgba(255,255,255,0.08)"      : "rgba(0,0,0,0.08)",
    metaColor:    isDark ? "rgba(255,255,255,0.4)"       : "rgba(0,0,0,0.45)",
    sourceMono:   isDark ? "rgba(255,255,255,0.3)"       : "rgba(0,0,0,0.35)",
    durationColor:isDark ? "rgba(255,255,255,0.3)"       : "rgba(0,0,0,0.35)",
    timeColor:    isDark ? "rgba(255,255,255,0.2)"       : "rgba(0,0,0,0.3)",
  };

  useEffect(() => {
    fetch("/api/events")
      .then(r => r.json())
      .then(data => { setEvents(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const eventTypes = ["all", ...new Set(events.map(e => e.event))];
  const filtered   = filter === "all" ? events : events.filter(e => e.event === filter);
  const counts     = events.reduce((acc, e) => { acc[e.event] = (acc[e.event] || 0) + 1; return acc; }, {});

  const statColors = ["#f97316", "#3b82f6", "#a855f7", "#22c55e"];
  const stats = [
    { label: "Total Events",  value: events.length },
    { label: "Form Submits",  value: events.filter(e => e.event?.includes("form")).length },
    { label: "Sponsorships",  value: events.filter(e => e.event?.includes("sponsor")).length },
    { label: "Avg Duration",  value: events.length ? Math.round(events.reduce((s, e) => s + (e.metrics?.durationMs || 0), 0) / events.length) + "ms" : "—" },
  ];

  return (
    <div style={{ maxWidth: 900, color: t.color, fontFamily: "'DM Sans', sans-serif" }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: "0 0 4px", letterSpacing: "-0.5px", color: t.color }}>Event Stream</h1>
        <p style={{ color: t.subtext, fontSize: 13, margin: 0 }}>
          Real-time activity log across all platform services
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
        {stats.map(({ label, value }, i) => (
          <div key={label} style={{
            background: t.cardBg, border: `1px solid ${t.cardBorder}`,
            borderRadius: 12, padding: "16px 20px",
          }}>
            <div style={{ fontSize: 26, fontWeight: 700, color: statColors[i], letterSpacing: "-1px" }}>{value}</div>
            <div style={{ color: t.subtext, fontSize: 12, marginTop: 4 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {eventTypes.map(type => {
          const c = EVENT_COLORS[type];
          const active = filter === type;
          const activeText  = c ? (isDark ? c.darkText : c.text) : (isDark ? DEFAULT_COLOR.darkText : DEFAULT_COLOR.text);
          const activeBg    = c ? c.bg    : (isDark ? DEFAULT_COLOR.darkBg    : DEFAULT_COLOR.bg);
          const activeBorder= c ? c.border: (isDark ? DEFAULT_COLOR.darkBorder: DEFAULT_COLOR.border);
          return (
            <button key={type} onClick={() => setFilter(type)} style={{
              padding: "5px 14px", borderRadius: 20, fontSize: 11, fontWeight: 500, cursor: "pointer",
              background: active ? activeBg   : t.tabBg,
              border:     active ? `1px solid ${activeBorder}` : `1px solid ${t.tabBorder}`,
              color:      active ? activeText : t.tabColor,
              transition: "all 0.15s",
            }}>
              {type === "all" ? `All (${events.length})` : `${type} (${counts[type] || 0})`}
            </button>
          );
        })}
      </div>

      {/* Event list */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "64px 0", color: t.subtext }}>
          <div style={{ width: 28, height: 28, border: "2px solid #f97316", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
          Loading events...
        </div>
      ) : filtered.length === 0 ? (
        <div style={{
          background: t.cardBg, border: `1px solid ${t.cardBorder}`,
          borderRadius: 12, padding: "48px 24px", textAlign: "center",
        }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>◉</div>
          <p style={{ color: t.emptyIcon, margin: 0 }}>No events found</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filtered.map((event, i) => {
            const c = EVENT_COLORS[event.event];
            const rowBg     = c ? c.bg     : (isDark ? DEFAULT_COLOR.darkBg     : DEFAULT_COLOR.bg);
            const rowBorder = c ? c.border : (isDark ? DEFAULT_COLOR.darkBorder  : DEFAULT_COLOR.border);
            const dotColor  = c ? c.dot    : (isDark ? DEFAULT_COLOR.darkDot     : DEFAULT_COLOR.dot);
            const labelText = c ? (isDark ? c.darkText : c.text) : (isDark ? DEFAULT_COLOR.darkText : DEFAULT_COLOR.text);

            return (
              <div key={event._id || i} style={{
                background: rowBg, border: `1px solid ${rowBorder}`,
                borderRadius: 12, padding: "16px 20px",
                display: "flex", alignItems: "flex-start", gap: 16,
              }}>
                {/* Dot */}
                <div style={{ paddingTop: 4, flexShrink: 0 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: dotColor, boxShadow: `0 0 8px ${dotColor}` }} />
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6, gap: 12 }}>
                    <span style={{ color: labelText, fontSize: 13, fontWeight: 600, fontFamily: "monospace" }}>
                      {event.event}
                    </span>
                    <span style={{ color: t.subtext2, fontSize: 11, flexShrink: 0 }}>
                      {timeAgo(event.createdAt)}
                    </span>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px" }}>
                    {event.payload?.email && (
                      <span style={{ color: t.metaColor, fontSize: 12 }}>
                        ✉ {event.payload.email}
                      </span>
                    )}
                    {event.metadata?.source && (
                      <span style={{ color: t.sourceMono, fontSize: 12, fontFamily: "monospace" }}>
                        {event.metadata.source}
                      </span>
                    )}
                    {event.metrics?.durationMs != null && (
                      <span style={{ color: t.durationColor, fontSize: 12 }}>
                        ⚡ {event.metrics.durationMs}ms
                      </span>
                    )}
                  </div>
                </div>

                {/* Timestamp */}
                <div style={{ color: t.timeColor, fontSize: 11, flexShrink: 0, paddingTop: 2 }}>
                  {new Date(event.createdAt).toLocaleTimeString()}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
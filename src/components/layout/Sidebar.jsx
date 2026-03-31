import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "./Themecontext";

const NAV = [
  { section: "Forms", icon: "✦", links: [
    { to: "/contact-form",     label: "Contact",      icon: "◈" },
    { to: "/partner-form",     label: "Partner",      icon: "◈" },
    { to: "/sponsorship-form", label: "Sponsorship",  icon: "◈" },
  ]},
  { section: "Webhooks", icon: "⟳", links: [
    { to: "/events",       label: "Event Stream",    icon: "◉" },
  ]},
  { section: "RAG Intelligence", icon: "◆", collapsible: true, links: [
    { to: "/rag/documents", label: "Documents", icon: "▪" },
    { to: "/rag/search",    label: "Search",    icon: "▪" },
    { to: "/rag/ask",       label: "Ask AI",    icon: "▪" },
    { to: "/rag/chat",      label: "Chat",      icon: "▪" },
    { to: "/rag/compare",   label: "Compare",   icon: "▪" },
    { to: "/rag/stats",     label: "Stats",     icon: "▪" },
  ]},
];

export default function Sidebar() {
  const { isDark } = useTheme();
  const location = useLocation();
  const [ragOpen, setRagOpen] = useState(true);
  const isActive = to => location.pathname === to;

  const bg       = isDark ? "#0a0a0f"                      : "#ffffff";
  const border   = isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #e2e8f0";
  const titleClr = isDark ? "#fff"                         : "#111827";
  const subClr   = isDark ? "rgba(255,255,255,0.3)"        : "rgba(0,0,0,0.45)";
  const secClr   = isDark ? "rgba(255,255,255,0.3)"        : "rgba(0,0,0,0.45)";
  const linkClr  = isDark ? "rgba(255,255,255,0.6)"        : "rgba(0,0,0,0.65)";
  const hoverBg  = isDark ? "rgba(255,255,255,0.04)"       : "rgba(0,0,0,0.04)";
  const statusClr= isDark ? "rgba(255,255,255,0.5)"        : "rgba(0,0,0,0.55)";

  return (
    <aside style={{
      width: 224, minWidth: 224, background: bg, borderRight: border,
      display: "flex", flexDirection: "column",
      minHeight: "100vh", position: "sticky", top: 0, height: "100vh",
    }}>
      {/* Logo */}
      <div style={{ padding: "20px 16px 16px", borderBottom: border }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: "linear-gradient(135deg, #f97316, #dc2626)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14, fontWeight: 800, color: "#fff",
            boxShadow: "0 4px 12px rgba(249,115,22,0.35)",
          }}>I</div>
          <div>
            <div style={{ color: titleClr, fontSize: 13, fontWeight: 700 }}>IGE</div>
            <div style={{ color: subClr, fontSize: 10 }}>Indian Global Expo</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: "auto", padding: "12px 8px" }}>
        {NAV.map(({ section, icon, links, collapsible }) => {
          const isOpen = section === "RAG Intelligence" ? ragOpen : true;
          return (
            <div key={section} style={{ marginBottom: 20 }}>
              <button onClick={() => collapsible && setRagOpen(!ragOpen)} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                width: "100%", padding: "4px 8px", marginBottom: 4,
                background: "none", border: "none", cursor: collapsible ? "pointer" : "default",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ color: "rgba(249,115,22,0.7)", fontSize: 10 }}>{icon}</span>
                  <span style={{ color: secClr, fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>{section}</span>
                </div>
                {collapsible && <span style={{ color: secClr, fontSize: 10, transition: "transform 0.2s", transform: isOpen ? "rotate(0deg)" : "rotate(-90deg)" }}>▾</span>}
              </button>

              {isOpen && (
                <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  {links.map(({ to, label, icon: li }) => {
                    const active = isActive(to);
                    return (
                      <Link key={to} to={to} style={{
                        display: "flex", alignItems: "center", gap: 8,
                        padding: "7px 10px", borderRadius: 8, textDecoration: "none",
                        background: active ? "rgba(249,115,22,0.12)" : "transparent",
                        border: active ? "1px solid rgba(249,115,22,0.25)" : "1px solid transparent",
                        position: "relative", transition: "all 0.15s",
                      }}
                        onMouseEnter={e => { if (!active) e.currentTarget.style.background = hoverBg; }}
                        onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}
                      >
                        {active && <div style={{ position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)", width: 3, height: 16, borderRadius: "0 2px 2px 0", background: "linear-gradient(180deg,#f97316,#ea580c)" }} />}
                        <span style={{ color: active ? "#f97316" : isDark ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.35)", fontSize: 9 }}>{li}</span>
                        <span style={{ color: active ? (isDark ? "#fff" : "#111") : linkClr, fontSize: 13, fontWeight: active ? 500 : 400 }}>{label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: "12px 16px", borderTop: border }}>
        <div style={{ padding: "10px 12px", borderRadius: 10, background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.18)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 6px #22c55e" }} />
            <span style={{ color: statusClr, fontSize: 11 }}>All systems operational</span>
          </div>
          <div style={{ color: isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.3)", fontSize: 10 }}>RAG · Webhooks · Events</div>
        </div>
      </div>
    </aside>
  );
}
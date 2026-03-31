import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "./Themecontext";

const PAGE_TITLES = {
  "/contact-form":     { title: "Contact Form",        sub: "Receive and manage contact inquiries" },
  "/partner-form":     { title: "Partner Form",         sub: "Onboard new business partners" },
  "/sponsorship-form": { title: "Sponsorship Form",     sub: "Manage sponsorship applications" },
  "/events":           { title: "Event Stream",         sub: "Real-time activity across all services" },
  "/rag/documents":    { title: "Document Vault",       sub: "Manage your AI knowledge base" },
  "/rag/search":       { title: "Semantic Search",      sub: "Query documents with vector intelligence" },
  "/rag/ask":          { title: "Ask AI",               sub: "Get answers grounded in your documents" },
  "/rag/chat":         { title: "Document Chat",        sub: "Conversational AI over your knowledge base" },
  "/rag/compare":      { title: "Compare Documents",    sub: "Side-by-side document analysis" },
  "/rag/stats":        { title: "Knowledge Base Stats", sub: "Insights into your vector store" },
};

export default function Header() {
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [time, setTime] = useState(new Date());
  const [open, setOpen] = useState(false);
  const dropRef = useRef();

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const handler = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = () => { localStorage.removeItem("isLoggedIn"); navigate("/"); };
  const page = PAGE_TITLES[location.pathname] || { title: "Dashboard", sub: "AI-powered operations hub" };

  const bg       = isDark ? "rgba(15,15,23,0.95)"      : "rgba(255,255,255,0.95)";
  const border   = isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #e2e8f0";
  const titleClr = isDark ? "#fff"                      : "#111827";
  const subClr   = isDark ? "rgba(255,255,255,0.35)"    : "rgba(0,0,0,0.5)";
  const timeClr  = isDark ? "rgba(255,255,255,0.4)"     : "rgba(0,0,0,0.5)";
  const dropBg   = isDark ? "#141420"                   : "#ffffff";
  const dropBdr  = isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid #e2e8f0";
  const menuClr  = isDark ? "rgba(255,255,255,0.6)"     : "rgba(0,0,0,0.65)";
  const menuHov  = isDark ? "rgba(255,255,255,0.05)"    : "#f8fafc";
  const toggleBg = isDark ? "rgba(255,255,255,0.07)"    : "#f1f5f9";
  const toggleBd = isDark ? "rgba(255,255,255,0.12)"    : "#e2e8f0";
  const toggleClr= isDark ? "#fff"                      : "#374151";

  return (
    <header style={{
      background: bg, borderBottom: border, backdropFilter: "blur(12px)",
      padding: "0 24px", height: "64px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      position: "sticky", top: 0, zIndex: 10,
    }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <h1 style={{ color: titleClr, fontSize: 18, fontWeight: 600, margin: 0, letterSpacing: "-0.3px" }}>{page.title}</h1>
        <p style={{ color: subClr, fontSize: 12, margin: 0 }}>{page.sub}</p>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {/* Theme toggle */}
        <button onClick={toggleTheme} style={{
          display: "flex", alignItems: "center", gap: 6,
          padding: "6px 12px", borderRadius: 8, cursor: "pointer",
          background: toggleBg, border: `1px solid ${toggleBd}`,
          color: toggleClr, fontSize: 12, fontWeight: 500,
          transition: "all 0.2s",
        }}>
          <span style={{ fontSize: 14 }}>{isDark ? "☀️" : "🌙"}</span>
          {isDark ? "Light" : "Dark"}
        </button>

        {/* Live clock */}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 8px #22c55e", animation: "pulse 2s infinite" }} />
          <span style={{ color: timeClr, fontSize: 11, fontFamily: "monospace" }}>{time.toLocaleTimeString()}</span>
        </div>

        {/* Avatar dropdown */}
        <div ref={dropRef} style={{ position: "relative" }}>
          <button onClick={() => setOpen(!open)} style={{
            width: 36, height: 36, borderRadius: "50%",
            background: "linear-gradient(135deg, #f97316, #ea580c)",
            border: open ? "2px solid rgba(249,115,22,0.6)" : "2px solid rgba(249,115,22,0.3)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, fontWeight: 700, color: "#fff", cursor: "pointer",
          }}>A</button>

          {open && (
            <div style={{
              position: "absolute", right: 0, top: "calc(100% + 10px)",
              background: dropBg, border: dropBdr, borderRadius: 12,
              padding: 8, minWidth: 200, boxShadow: "0 16px 40px rgba(0,0,0,0.15)", zIndex: 100,
            }}>
              <div style={{ padding: "10px 12px 12px", borderBottom: dropBdr, marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#f97316,#ea580c)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#fff" }}>A</div>
                  <div>
                    <p style={{ color: titleClr, fontSize: 13, fontWeight: 600, margin: 0 }}>Admin</p>
                    <p style={{ color: subClr, fontSize: 11, margin: 0 }}>admin@gmail.com</p>
                  </div>
                </div>
              </div>

              {[
                { label: "IGE Dashboard",   icon: "◈", to: "/contact-form" },
                { label: "RAG Documents",   icon: "▪", to: "/rag/documents" },
              ].map(({ label, icon, to }) => (
                <button key={label} onClick={() => { navigate(to); setOpen(false); }} style={{
                  display: "flex", alignItems: "center", gap: 10, width: "100%",
                  padding: "9px 12px", borderRadius: 8, border: "none",
                  background: "none", color: menuClr, fontSize: 13, cursor: "pointer", textAlign: "left",
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = menuHov; e.currentTarget.style.color = titleClr; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = menuClr; }}
                >
                  <span style={{ color: "#f97316", fontSize: 10 }}>{icon}</span>
                  {label}
                </button>
              ))}

              <div style={{ borderTop: dropBdr, marginTop: 6, paddingTop: 6 }}>
                <button onClick={handleLogout} style={{
                  display: "flex", alignItems: "center", gap: 10, width: "100%",
                  padding: "9px 12px", borderRadius: 8, border: "none",
                  background: "none", color: "#ef4444", fontSize: 13, cursor: "pointer", textAlign: "left",
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(239,68,68,0.08)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "none"; }}
                >
                  <span>⎋</span> Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
    </header>
  );
}
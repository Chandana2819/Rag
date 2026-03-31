import React, { useState, useRef } from "react";
import { api } from "../lib/api";
import { useTheme } from "../components/layout/Themecontext";

const TYPES = ["Gold", "Silver", "Bronze", "Event", "Media", "Other"];

export default function SponsorshipForm() {
  const { isDark } = useTheme();
  const [name,         setName]         = useState("");
  const [email,        setEmail]        = useState("");
  const [organization, setOrganization] = useState("");
  const [type,         setType]         = useState("");
  const [message,      setMessage]      = useState("");
  const [loading,      setLoading]      = useState(false);
  const [success,      setSuccess]      = useState(false);
  const [error,        setError]        = useState("");
  const submittedEmail = useRef("");

  const c = {
    card:    isDark ? "rgba(255,255,255,0.03)" : "#ffffff",
    border:  isDark ? "rgba(255,255,255,0.07)" : "#e2e8f0",
    text:    isDark ? "#ffffff"                : "#111827",
    muted:   isDark ? "rgba(255,255,255,0.45)": "rgba(0,0,0,0.55)",
    inputBg: isDark ? "rgba(255,255,255,0.05)": "#f8fafc",
    inputBd: isDark ? "rgba(255,255,255,0.1)" : "#d1d5db",
    label:   isDark ? "rgba(255,255,255,0.45)": "rgba(0,0,0,0.6)",
    pillBg:  isDark ? "rgba(255,255,255,0.05)": "#f1f5f9",
    pillBd:  isDark ? "rgba(255,255,255,0.1)" : "#d1d5db",
    pillClr: isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)",
  };
  const inputStyle = {
    width: "100%", background: c.inputBg, border: `1px solid ${c.inputBd}`,
    borderRadius: 10, padding: "12px 16px", color: c.text, fontSize: 14,
    outline: "none", boxSizing: "border-box", fontFamily: "'DM Sans', sans-serif", transition: "border-color 0.2s",
  };
  const labelStyle = { color: c.label, fontSize: 11, fontWeight: 600, display: "block", marginBottom: 8, letterSpacing: "0.06em", textTransform: "uppercase" };
  const focus = e => e.target.style.borderColor = "rgba(249,115,22,0.5)";
  const blur  = e => e.target.style.borderColor = c.inputBd;

  const handleSubmit = async (e) => {
    e.preventDefault(); setError("");
    if (!name || !email || !organization || !type || !message) { setError("Please fill in all fields."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("Please enter a valid email address."); return; }
    try {
      setLoading(true);
      const data = await api.submitSponsorship({ name, email, organization, type, message });
      if (data.success) { submittedEmail.current = email; setSuccess(true); setName(""); setEmail(""); setOrganization(""); setType(""); setMessage(""); }
      else setError("Something went wrong.");
    } catch (err) { setError(err.message || "Server error."); }
    finally { setLoading(false); }
  };

  if (success) return (
    <div style={{ maxWidth: 600, color: c.text, fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 16, padding: "48px 32px", textAlign: "center" }}>
        <div style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 22, color: "#22c55e" }}>✓</div>
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 12px" }}>Request received!</h2>
        <p style={{ color: c.muted, fontSize: 14, margin: "0 0 24px", lineHeight: 1.6 }}>
          We'll respond at <span style={{ color: c.text, fontWeight: 500 }}>{submittedEmail.current}</span> within 5 business days.
        </p>
        <button onClick={() => setSuccess(false)} style={{ background: "none", border: "1px solid rgba(249,115,22,0.3)", borderRadius: 8, padding: "8px 20px", color: "#f97316", fontSize: 13, cursor: "pointer" }}>
          Submit another request
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 600, color: c.text, fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ background: c.card, border: `1px solid ${c.border}`, borderRadius: 16, padding: 32 }}>
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(249,115,22,0.12)", border: "1px solid rgba(249,115,22,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>◈</div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Sponsorship Request</h2>
          </div>
          <p style={{ color: c.muted, fontSize: 13, margin: 0 }}>We'll review your request and respond within 5 business days.</p>
        </div>
        {error && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, padding: "10px 14px", color: "#fca5a5", fontSize: 13, marginBottom: 20 }}>⚠ {error}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18 }}>
            <div>
              <label style={labelStyle}>Name</label>
              <input type="text" value={name} onChange={e => { setName(e.target.value); setError(""); }} placeholder="Your full name" style={inputStyle} onFocus={focus} onBlur={blur} />
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <input type="email" value={email} onChange={e => { setEmail(e.target.value); setError(""); }} placeholder="you@company.com" style={inputStyle} onFocus={focus} onBlur={blur} />
            </div>
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={labelStyle}>Organization</label>
            <input type="text" value={organization} onChange={e => { setOrganization(e.target.value); setError(""); }} placeholder="Your organization name" style={inputStyle} onFocus={focus} onBlur={blur} />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={labelStyle}>Sponsorship Type</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {TYPES.map(t => (
                <button key={t} type="button" onClick={() => { setType(t); setError(""); }} style={{
                  padding: "8px 16px", borderRadius: 8, fontSize: 13, cursor: "pointer", fontWeight: 500, transition: "all 0.15s",
                  background: type === t ? "rgba(249,115,22,0.15)" : c.pillBg,
                  border: type === t ? "1px solid rgba(249,115,22,0.4)" : `1px solid ${c.pillBd}`,
                  color: type === t ? "#f97316" : c.pillClr,
                }}>{t}</button>
              ))}
            </div>
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={labelStyle}>Message</label>
            <textarea value={message} onChange={e => { setMessage(e.target.value); setError(""); }} placeholder="Tell us about your sponsorship goals..." rows={4} style={{ ...inputStyle, resize: "none", lineHeight: 1.6 }} onFocus={focus} onBlur={blur} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button type="submit" disabled={loading} style={{
              background: loading ? "rgba(249,115,22,0.5)" : "linear-gradient(135deg,#f97316,#ea580c)",
              border: "none", borderRadius: 10, padding: "12px 24px", color: "#fff",
              fontSize: 14, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer",
              boxShadow: loading ? "none" : "0 4px 14px rgba(249,115,22,0.3)",
              display: "flex", alignItems: "center", gap: 8,
            }}>
              {loading ? <><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Submitting...</> : "Submit request →"}
            </button>
            <span style={{ color: c.muted, fontSize: 12 }}>We reply within 5 business days.</span>
          </div>
        </form>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
import React, { useState, useRef, useEffect } from "react";
import { Upload, Trash2, FileText, CheckCircle, AlertCircle } from "lucide-react";
import { api } from "../../lib/api";
import { useTheme } from "../../components/layout/Themecontext";

const unwrap = (data) => Array.isArray(data) ? data : (data?.docs ?? data?.documents ?? []);

export default function RagDocuments() {
  const [docs,      setDocs]      = useState([]);
  const [uploading, setUploading] = useState(false);
  const [result,    setResult]    = useState(null);
  const [deleting,  setDeleting]  = useState(null);
  const inputRef = useRef();
  const { isDark } = useTheme();

  const t = {
    color:         isDark ? "#fff"                    : "#111",
    subText:       isDark ? "rgba(255,255,255,0.3)"   : "rgba(0,0,0,0.4)",
    subText2:      isDark ? "rgba(255,255,255,0.35)"  : "rgba(0,0,0,0.45)",
    cardBg:        isDark ? "rgba(255,255,255,0.03)"  : "rgba(0,0,0,0.02)",
    cardBorder:    isDark ? "rgba(255,255,255,0.07)"  : "rgba(0,0,0,0.08)",
    hoverBorder:   isDark ? "rgba(255,255,255,0.12)"  : "rgba(0,0,0,0.15)",
    emptyBg:       isDark ? "rgba(255,255,255,0.02)"  : "rgba(0,0,0,0.02)",
    emptyBorder:   isDark ? "rgba(255,255,255,0.06)"  : "rgba(0,0,0,0.07)",
    uploadBg:      isDark ? "rgba(249,115,22,0.03)"   : "rgba(249,115,22,0.04)",
    uploadDash:    isDark ? "rgba(249,115,22,0.3)"    : "rgba(249,115,22,0.4)",
    uploadHoverBg: isDark ? "rgba(249,115,22,0.06)"   : "rgba(249,115,22,0.08)",
    uploadTitle:   isDark ? "#fff"                    : "#111",
    uploadSub:     isDark ? "rgba(255,255,255,0.3)"   : "rgba(0,0,0,0.4)",
    spinColor:     isDark ? "rgba(255,255,255,0.5)"   : "rgba(0,0,0,0.5)",
    chunkColor:    isDark ? "rgba(255,255,255,0.3)"   : "rgba(0,0,0,0.4)",
    totalColor:    isDark ? "rgba(255,255,255,0.2)"   : "rgba(0,0,0,0.35)",
    docName:       isDark ? "#fff"                    : "#111",
    trashColor:    isDark ? "rgba(255,255,255,0.25)"  : "rgba(0,0,0,0.25)",
  };

  useEffect(() => {
    api.listDocs().then(d => setDocs(unwrap(d))).catch(() => setDocs([]));
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true); setResult(null);
    try {
      const data = await api.uploadPDF(file);
      setResult({ ok: true, msg: `"${data.filename}" ingested — ${data.chunks} chunks stored.` });
      api.listDocs().then(d => setDocs(unwrap(d)));
    } catch (err) {
      if (err.message === "duplicate") setResult({ ok: false, duplicate: true, msg: `"${file.name}" is already ingested.` });
      else if (err.message?.includes("warming up") || err.message?.includes("not_ready")) setResult({ ok: false, msg: "⏳ Embedding model warming up. Try again in 10s." });
      else setResult({ ok: false, msg: err.message });
    } finally { setUploading(false); e.target.value = ""; }
  };

  const handleDelete = async (name) => {
    if (!confirm(`Delete "${name}"?`)) return;
    setDeleting(name);
    try { await api.deleteDoc(name); api.listDocs().then(d => setDocs(unwrap(d))); }
    catch (err) { alert(err.message); }
    finally { setDeleting(null); }
  };

  return (
    <div style={{ maxWidth: 720, color: t.color, fontFamily: "'DM Sans', sans-serif" }}>

      {/* Upload zone */}
      <div style={{ background: t.cardBg, border: `1px solid ${t.cardBorder}`, borderRadius: 16, padding: 24, marginBottom: 24 }}>
        <div
          onClick={() => !uploading && inputRef.current.click()}
          style={{
            border: `1.5px dashed ${t.uploadDash}`, borderRadius: 12, padding: "40px 24px",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 12,
            cursor: uploading ? "not-allowed" : "pointer", transition: "all 0.2s",
            background: t.uploadBg,
          }}
          onMouseEnter={e => {
            if (!uploading) e.currentTarget.style.borderColor = isDark ? "rgba(249,115,22,0.6)" : "rgba(249,115,22,0.7)";
            e.currentTarget.style.background = t.uploadHoverBg;
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = t.uploadDash;
            e.currentTarget.style.background = t.uploadBg;
          }}
        >
          <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Upload size={22} color="#f97316" />
          </div>
          <div style={{ textAlign: "center" }}>
            <p style={{ color: t.uploadTitle, fontWeight: 600, margin: "0 0 4px", fontSize: 15 }}>Click to upload a PDF</p>
            <p style={{ color: t.uploadSub, fontSize: 12, margin: 0 }}>Up to 50 MB · Automatically chunked & embedded</p>
          </div>
          <input ref={inputRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={handleUpload} />
        </div>

        {uploading && (
          <div style={{ marginTop: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, color: t.spinColor, fontSize: 13 }}>
            <div style={{ width: 16, height: 16, border: "2px solid #f97316", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            Ingesting — extracting, chunking, embedding…
          </div>
        )}

        {result && (
          <div style={{
            marginTop: 16, display: "flex", alignItems: "flex-start", gap: 10, padding: "12px 16px", borderRadius: 10, fontSize: 13,
            background: result.ok ? "rgba(34,197,94,0.08)" : result.duplicate ? "rgba(234,179,8,0.08)" : "rgba(239,68,68,0.08)",
            border: `1px solid ${result.ok ? "rgba(34,197,94,0.2)" : result.duplicate ? "rgba(234,179,8,0.2)" : "rgba(239,68,68,0.2)"}`,
            color: result.ok
              ? (isDark ? "#86efac" : "#16a34a")
              : result.duplicate
              ? (isDark ? "#fde047" : "#ca8a04")
              : (isDark ? "#fca5a5" : "#dc2626"),
          }}>
            {result.ok ? <CheckCircle size={15} style={{ marginTop: 1, flexShrink: 0 }} /> : <AlertCircle size={15} style={{ marginTop: 1, flexShrink: 0 }} />}
            <div>
              <p style={{ margin: 0 }}>{result.msg}</p>
              {result.duplicate && <p style={{ margin: "4px 0 0", fontSize: 11, opacity: 0.7 }}>Delete the document first to re-upload.</p>}
            </div>
          </div>
        )}
      </div>

      {/* Doc list header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <p style={{ color: t.subText2, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", margin: 0 }}>
          Ingested Documents ({docs.length})
        </p>
        {docs.length > 0 && (
          <span style={{ color: t.totalColor, fontSize: 11 }}>
            {docs.reduce((s, d) => s + (d.chunks || 0), 0).toLocaleString()} total chunks
          </span>
        )}
      </div>

      {docs.length === 0 ? (
        <div style={{ background: t.emptyBg, border: `1px solid ${t.emptyBorder}`, borderRadius: 12, padding: "40px 24px", textAlign: "center" }}>
          <p style={{ color: t.subText, margin: 0, fontSize: 14 }}>No documents yet. Upload a PDF above.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {docs.map((d) => (
            <div key={d.name} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              background: t.cardBg, border: `1px solid ${t.cardBorder}`,
              borderRadius: 12, padding: "14px 18px", transition: "border-color 0.2s",
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = t.hoverBorder}
              onMouseLeave={e => e.currentTarget.style.borderColor = t.cardBorder}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <FileText size={16} color="#f97316" />
                </div>
                <div>
                  <p style={{ color: t.docName, fontSize: 14, fontWeight: 500, margin: "0 0 2px", maxWidth: 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.name}</p>
                  <p style={{ color: t.chunkColor, fontSize: 12, margin: 0 }}>{d.chunks?.toLocaleString()} chunks</p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(d.name)}
                disabled={deleting === d.name}
                style={{ background: "none", border: "none", cursor: deleting === d.name ? "not-allowed" : "pointer", color: t.trashColor, padding: 6, borderRadius: 6, transition: "all 0.15s", opacity: deleting === d.name ? 0.4 : 1 }}
                onMouseEnter={e => e.currentTarget.style.color = isDark ? "#ef4444" : "#dc2626"}
                onMouseLeave={e => e.currentTarget.style.color = t.trashColor}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
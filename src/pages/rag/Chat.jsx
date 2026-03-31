import React, { useState, useRef, useEffect } from "react";
import { Send, Bot, User, RotateCcw } from "lucide-react";
import { api } from "../../lib/api";
import { useTheme } from "../../components/layout/Themecontext";

export default function RagChat() {
  const { isDark } = useTheme();

  const t = {
    bg: isDark ? "rgba(255,255,255,0.02)" : "#ffffff",
    border: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)",
    text: isDark ? "#fff" : "#111",
    subText: isDark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.6)",
    faint: isDark ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.35)",
    inputBg: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
    inputBorder: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.15)",
    assistantBg: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
    assistantBorder: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
    headerBg: isDark ? "rgba(0,0,0,0.2)" : "rgba(0,0,0,0.03)",
  };

  const [docs, setDocs] = useState([]);
  const [source, setSource] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  useEffect(() => {
    api.listDocs()
      .then(d => setDocs(Array.isArray(d) ? d : (d?.docs ?? [])))
      .catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (e) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: "user", content: text };
    const newMsgs = [...messages, userMsg];

    setMessages(newMsgs);
    setInput("");
    setLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const data = await api.chat(text, source || null, history);

      setMessages([
        ...newMsgs,
        { role: "assistant", content: data.answer, sources: data.sources }
      ]);
    } catch (err) {
      setMessages([
        ...newMsgs,
        { role: "assistant", content: `Error: ${err.message}`, sources: [] }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "calc(100vh - 120px)",
        background: t.bg,
        border: `1px solid ${t.border}`,
        borderRadius: 16,
        overflow: "hidden",
        fontFamily: "'DM Sans', sans-serif",
        color: t.text,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "14px 20px",
          borderBottom: `1px solid ${t.border}`,
          background: t.headerBg,
        }}
      >
        <span style={{ fontWeight: 600 }}>Document Chat</span>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ marginBottom: 12 }}>
            <div
              style={{
                background:
                  m.role === "user"
                    ? "linear-gradient(135deg,#f97316,#ea580c)"
                    : t.assistantBg,
                border:
                  m.role === "assistant"
                    ? `1px solid ${t.assistantBorder}`
                    : "none",
                padding: 12,
                borderRadius: 12,
                color: m.role === "user" ? "#fff" : t.text,
              }}
            >
              {m.content}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={sendMessage}
        style={{
          display: "flex",
          gap: 10,
          padding: 16,
          borderTop: `1px solid ${t.border}`,
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask something..."
          style={{
            flex: 1,
            background: t.inputBg,
            border: `1px solid ${t.inputBorder}`,
            borderRadius: 10,
            padding: 10,
            color: t.text,
          }}
        />

        <button
          type="submit"
          style={{
            background: "linear-gradient(135deg,#f97316,#ea580c)",
            border: "none",
            borderRadius: 10,
            padding: "10px 14px",
            color: "#fff",
          }}
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
}
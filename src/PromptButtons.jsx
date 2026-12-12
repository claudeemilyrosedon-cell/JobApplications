import { useState } from "react";
import { PROMPTS } from "./rolePrompts.js";

// The three "Copy for Claude" buttons (resume, scorecard, LinkedIn outreach).
// Used on each city's Top 5 cards and on the homepage's Today's Top 5.
export default function PromptButtons({ role, cityKey = "la", color = "#111", bg = "#f5f5f5", compact = false }) {
  const [copied, setCopied] = useState(null);
  const copy = async (p) => {
    const text = p.build(role, cityKey);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard blocked: fall back to a hidden textarea.
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch { /* ignore */ }
      ta.remove();
    }
    setCopied(p.key);
    setTimeout(() => setCopied((k) => (k === p.key ? null : k)), 1500);
  };
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={compact
        ? { display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginTop: 8 }
        : { display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginTop: 10, paddingTop: 10, borderTop: "1px dashed #eee" }}
    >
      <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "#999", marginRight: 2 }}>Copy for Claude</span>
      {PROMPTS.map((p, i) => (
        <button key={p.key} onClick={() => copy(p)} title={`Copy the ${p.label.toLowerCase()} for ${role.company}`}
          style={{ fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 999, cursor: "pointer",
            border: `1px solid ${copied === p.key ? color : "#ddd"}`, background: copied === p.key ? bg : "white", color: copied === p.key ? color : "#333" }}>
          {copied === p.key ? "✓ Copied" : `${i + 1}. ${p.label}`}
        </button>
      ))}
    </div>
  );
}

import { Shield } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({ children }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "var(--bg)" }}>
      {/* Left decorative panel */}
      <div style={{ width: 400, flexShrink: 0, background: "var(--bg2)", borderRight: "1px solid var(--border)", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 40, position: "relative", overflow: "hidden" }}
        className="hidden lg:flex">
        {/* Scan line animation */}
        <div className="scan-line" />
        {/* Teal glow */}
        <div style={{ position: "absolute", bottom: -60, left: -60, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(45,212,191,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield size={17} color="var(--teal)" />
          </div>
          <span style={{ fontWeight: 800, fontSize: "1.05rem", color: "var(--text)" }}>DigitalWill</span>
        </Link>

        <div>
          <p style={{ fontSize: "1.1rem", fontWeight: 300, color: "var(--text-muted)", lineHeight: 1.7, marginBottom: 32 }}>
            "600 million Indians have a digital life.<br />Almost none have a plan for it."
          </p>
          <div className="s-divider" />
          <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              "AES-256 encrypted vault",
              "Multi-layer human verification",
              "120-day staged execution window",
              "Emergency abort at any time",
            ].map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "0.83rem", color: "var(--text-muted)" }}>
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--teal)", flexShrink: 0 }} />
                {item}
              </div>
            ))}
          </div>
        </div>

        <p style={{ fontSize: "0.72rem", color: "var(--text-dim)" }}>Invertis University · Bareilly · 2026</p>
      </div>

      {/* Right form panel */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "20px 24px" }} className="lg:hidden">
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
            <div style={{ width: 30, height: 30, borderRadius: 7, background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Shield size={14} color="var(--teal)" />
            </div>
            <span style={{ fontWeight: 800, color: "var(--text)" }}>DigitalWill</span>
          </Link>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 24px" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

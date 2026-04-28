"use client";
import Link from "next/link";
import { Shield, Lock, Bell, Users, Zap, FileText, ArrowRight, CheckCircle, Key } from "lucide-react";

const FEATURES = [
  { icon: Lock,     title: "AES-256 Encrypted Vault",  desc: "Military-grade encryption for letters, passwords, and private documents. Zero-knowledge — we can't read it." },
  { icon: Bell,     title: "Dead Man's Switch",         desc: "Adaptive pings every 3, 6, or 12 months. Triggers only after verified, multi-layer inactivity." },
  { icon: Users,    title: "Nominee Voting",            desc: "Trusted contacts must confirm before anything executes. One 'No' pauses execution for 60 days." },
  { icon: Zap,      title: "Rule Builder",              desc: "Define what happens to each account — delete, transfer, memorialize, or archive." },
  { icon: FileText, title: "AI Letter Writer",          desc: "Generate heartfelt farewell letters from your personal notes using GPT-4." },
  { icon: Key,      title: "Emergency Abort",           desc: "Cancel everything instantly with your personal abort code from any device, anywhere." },
];

const TIMELINE = [
  { day: "Day 1",   action: "Farewell letters delivered to recipients" },
  { day: "Day 7",   action: "Passwords & credentials shared with nominees" },
  { day: "Day 30",  action: "Cloud data archived and sent to trusted contacts" },
  { day: "Day 60",  action: "Social media accounts memorialized or deleted" },
  { day: "Day 120", action: "Final execution complete — all rules applied" },
];

export default function LandingPage() {
  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>

      {/* Nav */}
      <nav style={{ position: "fixed", top: 0, width: "100%", zIndex: 50, background: "rgba(11,17,32,0.85)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: "rgba(45,212,191,0.12)", border: "1px solid rgba(45,212,191,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Shield size={16} color="var(--teal)" />
            </div>
            <span style={{ fontWeight: 800, fontSize: "1.05rem", color: "var(--text)", letterSpacing: "-0.02em" }}>DigitalWill</span>
            <span className="badge" style={{ marginLeft: 4 }}>Secure</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Link href="/login" style={{ fontSize: "0.85rem", color: "var(--text-muted)", textDecoration: "none", fontWeight: 500 }}>Sign In</Link>
            <Link href="/register" className="btn-teal" style={{ padding: "8px 18px", fontSize: "0.82rem" }}>Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ paddingTop: 140, paddingBottom: 100, paddingLeft: 24, paddingRight: 24, textAlign: "center", position: "relative", overflow: "hidden" }}>
        {/* Glow blob */}
        <div style={{ position: "absolute", top: 60, left: "50%", transform: "translateX(-50%)", width: 500, height: 300, background: "radial-gradient(ellipse, rgba(45,212,191,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div style={{ maxWidth: 720, margin: "0 auto", position: "relative" }}>
          <div className="badge" style={{ marginBottom: 20 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--teal)", display: "inline-block" }} className="ping-dot" />
            India's First Digital Legacy Platform
          </div>

          <h1 style={{ fontSize: "clamp(2.4rem, 6vw, 4rem)", fontWeight: 900, lineHeight: 1.1, letterSpacing: "-0.03em", color: "var(--text)", marginBottom: 20 }}>
            Your digital life<br />
            <span className="teal-text">deserves a plan.</span>
          </h1>

          <p style={{ fontSize: "1.05rem", color: "var(--text-muted)", lineHeight: 1.7, maxWidth: 520, margin: "0 auto 36px" }}>
            600 million Indians have a digital life. Almost none have a plan for it.
            DigitalWill secures your accounts, assets, and memories — and delivers them to the right people, at the right time.
          </p>

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/register" className="btn-teal" style={{ padding: "13px 28px", fontSize: "0.95rem" }}>
              Create Your Digital Will <ArrowRight size={16} />
            </Link>
            <Link href="/login" className="btn-ghost" style={{ padding: "13px 28px", fontSize: "0.95rem" }}>
              Sign In
            </Link>
          </div>
          <p style={{ marginTop: 16, fontSize: "0.75rem", color: "var(--text-dim)" }}>Free to start · No credit card · AES-256 encrypted</p>
        </div>
      </section>

      {/* Stats */}
      <section style={{ borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", background: "var(--bg2)", padding: "32px 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24, textAlign: "center" }}>
          {[
            { val: "600M+",   label: "Indians with no digital plan" },
            { val: "AES-256", label: "Military-grade encryption" },
            { val: "120 days",label: "Minimum safety window" },
            { val: "0",       label: "False triggers with our system" },
          ].map((s, i) => (
            <div key={i}>
              <div className="teal-text" style={{ fontSize: "1.6rem", fontWeight: 900, marginBottom: 4 }}>{s.val}</div>
              <div style={{ fontSize: "0.72rem", color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <div className="badge" style={{ marginBottom: 14 }}>Platform Features</div>
            <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--text)", letterSpacing: "-0.02em" }}>Built for security.<br />Designed for peace of mind.</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="s-card-hover" style={{ padding: 24 }}>
                  <div style={{ width: 38, height: 38, borderRadius: 8, background: "rgba(45,212,191,0.08)", border: "1px solid rgba(45,212,191,0.15)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                    <Icon size={17} color="var(--teal)" />
                  </div>
                  <h3 style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text)", marginBottom: 8 }}>{f.title}</h3>
                  <p style={{ fontSize: "0.83rem", color: "var(--text-muted)", lineHeight: 1.6 }}>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: "80px 24px", background: "var(--bg2)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <div className="badge" style={{ marginBottom: 14 }}>How It Works</div>
            <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--text)", letterSpacing: "-0.02em" }}>Three steps to secure your legacy</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 32 }}>
            {[
              { n: "01", title: "Set Up Your Will",      desc: "Add digital assets, define rules, and upload vault content in minutes." },
              { n: "02", title: "Add Trusted Contacts",  desc: "Designate nominees who confirm your inactivity before anything executes." },
              { n: "03", title: "Stay Active",           desc: "Respond to periodic pings. If you don't, your will executes in a staged timeline." },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div className="teal-text" style={{ fontSize: "2.5rem", fontWeight: 900, opacity: 0.3, marginBottom: 12 }}>{s.n}</div>
                <div className="s-divider" />
                <h3 style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text)", margin: "12px 0 8px" }}>{s.title}</h3>
                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", lineHeight: 1.6 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div className="badge" style={{ marginBottom: 14 }}>Staged Execution</div>
            <h2 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--text)", letterSpacing: "-0.02em" }}>Nothing happens instantly.</h2>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 8 }}>Every step is deliberate, staged, and reversible with your abort code.</p>
          </div>
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: 19, top: 0, bottom: 0, width: 1, background: "linear-gradient(to bottom, rgba(45,212,191,0.4), rgba(45,212,191,0.05))" }} />
            {TIMELINE.map((item, i) => (
              <div key={i} style={{ display: "flex", gap: 20, marginBottom: 20, position: "relative" }}>
                <div style={{ width: 38, height: 38, borderRadius: "50%", background: "var(--surface)", border: "1px solid rgba(45,212,191,0.3)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, zIndex: 1 }}>
                  <CheckCircle size={15} color="var(--teal)" />
                </div>
                <div className="s-card" style={{ flex: 1, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                  <span className="badge" style={{ flexShrink: 0 }}>{item.day}</span>
                  <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{item.action}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "80px 24px", textAlign: "center", background: "var(--bg2)", borderTop: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 480, margin: "0 auto" }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.25)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <Shield size={24} color="var(--teal)" />
          </div>
          <h2 style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--text)", marginBottom: 12, letterSpacing: "-0.02em" }}>Start today. It takes 5 minutes.</h2>
          <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: 28 }}>Your family deserves to know your wishes.</p>
          <Link href="/register" className="btn-teal" style={{ padding: "14px 32px", fontSize: "1rem" }}>
            Create Your Digital Will <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: "24px", textAlign: "center", borderTop: "1px solid var(--border)", fontSize: "0.75rem", color: "var(--text-dim)" }}>
        <p>DigitalWill · Securing India's digital legacy</p>
        <p style={{ marginTop: 4 }}>Built by Bhumi, Rohan, Vansh, Shraddha & Palaksh · Invertis University, Bareilly · 2026</p>
      </footer>
    </div>
  );
}

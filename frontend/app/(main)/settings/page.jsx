"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { getWillStatus, updateWillSettings, emergencyAbort } from "@/lib/api";
import { toast } from "sonner";
import { Bell, Shield, AlertTriangle, Copy, Check } from "lucide-react";

const FREQ_OPTIONS = [
  { value: "3_months",  label: "Every 3 Months",  desc: "More frequent — recommended for high-risk profiles" },
  { value: "6_months",  label: "Every 6 Months",  desc: "Balanced — recommended for most users" },
  { value: "12_months", label: "Every 12 Months", desc: "Annual — minimal interruption" },
];

export default function SettingsPage() {
  const { user } = useAuth();
  const [willData, setWillData] = useState(null);
  const [freq, setFreq] = useState("6_months");
  const [abortCode, setAbortCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [aborting, setAborting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getWillStatus().then(r => { setWillData(r.data); setFreq(r.data.ping_frequency || "6_months"); });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try { await updateWillSettings(freq); toast.success("Schedule updated"); const r = await getWillStatus(); setWillData(r.data); }
    catch { toast.error("Failed"); } finally { setSaving(false); }
  };

  const handleAbort = async () => {
    if (!abortCode.trim()) return toast.error("Enter your abort code");
    if (!confirm("Abort all will execution?")) return;
    setAborting(true);
    try { await emergencyAbort(abortCode); toast.success("Execution aborted"); }
    catch { toast.error("Invalid abort code"); } finally { setAborting(false); }
  };

  const copyCode = () => {
    if (willData?.abort_code) { navigator.clipboard.writeText(willData.abort_code); setCopied(true); setTimeout(() => setCopied(false), 2000); }
  };

  return (
    <div style={{ padding: 32, maxWidth: 640 }}>
      <div style={{ marginBottom: 28 }}>
        <span className="badge" style={{ marginBottom: 10 }}>Settings</span>
        <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text)", letterSpacing: "-0.02em" }}>Will Configuration</h1>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 4 }}>Manage your ping schedule and emergency controls.</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Ping Schedule */}
        <div className="s-card" style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <Bell size={15} color="var(--teal)" />
            <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text)" }}>Ping Schedule</span>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 18 }}>How often should we check if you're active?</p>
          <div className="s-divider" />
          <div style={{ display: "flex", flexDirection: "column", gap: 8, margin: "16px 0" }}>
            {FREQ_OPTIONS.map(opt => (
              <label key={opt.value} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 14px", borderRadius: 8, cursor: "pointer", border: `1px solid ${freq === opt.value ? "rgba(45,212,191,0.35)" : "var(--border)"}`, background: freq === opt.value ? "rgba(45,212,191,0.06)" : "transparent", transition: "all 0.15s" }}>
                <input type="radio" name="freq" value={opt.value} checked={freq === opt.value} onChange={() => setFreq(opt.value)} style={{ marginTop: 2, accentColor: "var(--teal)" }} />
                <div>
                  <p style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--text)" }}>{opt.label}</p>
                  <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 2 }}>{opt.desc}</p>
                </div>
              </label>
            ))}
          </div>
          {willData?.next_ping_at && (
            <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: 14 }}>
              Next ping: <span style={{ color: "var(--teal)" }}>{new Date(willData.next_ping_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
            </p>
          )}
          <button onClick={handleSave} disabled={saving} className="btn-teal" style={{ padding: "9px 20px" }}>
            {saving ? "Saving..." : "Save Schedule"}
          </button>
        </div>

        {/* Abort Code */}
        <div className="s-card" style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <Shield size={15} color="var(--teal)" />
            <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text)" }}>Your Abort Code</span>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 18 }}>Use this to instantly cancel will execution from any device.</p>
          <div className="s-divider" />
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderRadius: 8, background: "var(--bg2)", border: "1px solid rgba(45,212,191,0.15)", margin: "16px 0" }}>
            <code style={{ flex: 1, fontSize: "1.5rem", fontWeight: 900, letterSpacing: "0.3em", color: "var(--teal)" }}>
              {willData?.abort_code || "——————"}
            </code>
            <button onClick={copyCode} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex" }}>
              {copied ? <Check size={16} color="var(--green)" /> : <Copy size={16} />}
            </button>
          </div>
          <p style={{ fontSize: "0.75rem", color: "var(--yellow)", display: "flex", alignItems: "center", gap: 6 }}>
            <AlertTriangle size={12} /> Store this somewhere safe — it's your emergency override.
          </p>
        </div>

        {/* Emergency Abort */}
        <div style={{ padding: 24, borderRadius: 10, background: "rgba(248,113,113,0.04)", border: "1px solid rgba(248,113,113,0.15)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <AlertTriangle size={15} color="var(--red)" />
            <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--red)" }}>Emergency Abort</span>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 16 }}>Enter your abort code to stop all execution immediately.</p>
          <div style={{ display: "flex", gap: 10 }}>
            <input value={abortCode} onChange={e => setAbortCode(e.target.value.toUpperCase())}
              className="s-input" style={{ flex: 1, fontFamily: "monospace", letterSpacing: "0.2em", textAlign: "center", borderColor: "rgba(248,113,113,0.25)" }}
              placeholder="ABORT CODE" maxLength={8} />
            <button onClick={handleAbort} disabled={aborting} className="btn-danger">
              {aborting ? "Aborting..." : "Abort Now"}
            </button>
          </div>
        </div>

        {/* Account */}
        <div className="s-card" style={{ padding: 24 }}>
          <p style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text)", marginBottom: 16 }}>Account Information</p>
          <div className="s-divider" style={{ margin: "0 0 16px" }} />
          {[
            { label: "Name",           val: user?.full_name },
            { label: "Email",          val: user?.email },
            { label: "Will Status",    val: user?.will_status?.replace(/_/g, " "), teal: true },
            { label: "Ping Frequency", val: freq.replace(/_/g, " "), teal: true },
          ].map((row, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--border)", fontSize: "0.85rem" }}>
              <span style={{ color: "var(--text-muted)" }}>{row.label}</span>
              <span style={{ color: row.teal ? "var(--teal)" : "var(--text)", fontWeight: row.teal ? 600 : 400, textTransform: "capitalize" }}>{row.val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

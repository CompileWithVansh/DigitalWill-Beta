"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { getWillStatus, getAssets, getVaultItems, getContacts, respondToPing } from "@/lib/api";
import { Archive, Lock, Users, Clock, CheckCircle, AlertTriangle, Zap, Shield } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

const STATUS = {
  idle:      { label: "Active & Secure",            color: "var(--green)",  bg: "rgba(74,222,128,0.06)",  border: "rgba(74,222,128,0.18)" },
  ping_sent: { label: "Ping Sent — Please Respond", color: "var(--yellow)", bg: "rgba(251,191,36,0.06)",  border: "rgba(251,191,36,0.18)" },
  alert_sent:{ label: "Alert Sent to Contacts",     color: "#fb923c",       bg: "rgba(251,146,60,0.06)",  border: "rgba(251,146,60,0.18)" },
  voting:    { label: "Nominee Voting in Progress", color: "#fb923c",       bg: "rgba(251,146,60,0.06)",  border: "rgba(251,146,60,0.18)" },
  executing: { label: "Will Executing",             color: "var(--red)",    bg: "rgba(248,113,113,0.06)", border: "rgba(248,113,113,0.18)" },
  aborted:   { label: "Execution Aborted",          color: "var(--text-muted)", bg: "rgba(100,116,139,0.06)", border: "rgba(100,116,139,0.18)" },
  completed: { label: "Will Executed",              color: "var(--teal)",   bg: "var(--teal-glow)",       border: "var(--border2)" },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [willData, setWillData] = useState(null);
  const [counts, setCounts] = useState({ assets: 0, vault: 0, contacts: 0 });
  const [loading, setLoading] = useState(true);

  const load = () => {
    Promise.all([getWillStatus(), getAssets(), getVaultItems(), getContacts()])
      .then(([w, a, v, c]) => {
        setWillData(w.data);
        setCounts({ assets: a.data.length, vault: v.data.length, contacts: c.data.length });
      })
      .catch(() => toast.error("Failed to load"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handlePingRespond = async () => {
    try { await respondToPing(); toast.success("Activity confirmed!"); load(); }
    catch { toast.error("Failed"); }
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
      <div style={{ width: 24, height: 24, border: "2px solid rgba(45,212,191,0.2)", borderTopColor: "var(--teal)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const st = STATUS[willData?.will_status] || STATUS.idle;

  return (
    <div style={{ padding: 32, maxWidth: 960 }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <span className="badge" style={{ marginBottom: 10 }}>Dashboard</span>
        <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text)", letterSpacing: "-0.02em" }}>
          Welcome back, {user?.full_name?.split(" ")[0]}
        </h1>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 4 }}>Your digital legacy is protected.</p>
      </div>

      {/* Status banner */}
      <div className="s-card" style={{ padding: "16px 20px", marginBottom: 20, background: st.bg, borderColor: st.border, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: `${st.color}18`, border: `1px solid ${st.color}35`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield size={16} color={st.color} />
          </div>
          <div>
            <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 2 }}>Will Status</p>
            <p style={{ fontWeight: 700, color: st.color, fontSize: "0.95rem" }}>{st.label}</p>
          </div>
        </div>
        {willData?.will_status === "ping_sent" && (
          <button onClick={handlePingRespond} className="btn-teal" style={{ padding: "9px 18px" }}>
            <CheckCircle size={14} /> I'm Okay
          </button>
        )}
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 20 }}>
        {[
          { icon: Archive, label: "Digital Assets",    val: counts.assets,   href: "/assets",   color: "#60a5fa" },
          { icon: Lock,    label: "Vault Items",        val: counts.vault,    href: "/vault",    color: "var(--teal)" },
          { icon: Users,   label: "Trusted Contacts",  val: counts.contacts, href: "/contacts", color: "var(--green)" },
          { icon: Clock,   label: "Days to Next Ping", val: willData?.days_until_next_ping ?? "—", href: "/settings", color: "var(--yellow)" },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <Link key={i} href={s.href} className="s-card-hover" style={{ padding: 20, display: "block", textDecoration: "none" }}>
              <Icon size={16} color={s.color} style={{ marginBottom: 12 }} />
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--text)", lineHeight: 1, marginBottom: 6 }}>{s.val}</div>
              <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{s.label}</div>
            </Link>
          );
        })}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        {/* Ping history */}
        <div className="s-card" style={{ padding: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <Zap size={14} color="var(--teal)" />
            <span style={{ fontWeight: 700, fontSize: "0.88rem", color: "var(--text)" }}>Recent Pings</span>
          </div>
          <div className="s-divider" style={{ margin: "0 0 14px" }} />
          {!willData?.recent_pings?.length ? (
            <p style={{ fontSize: "0.82rem", color: "var(--text-dim)" }}>No pings sent yet. Your first ping will be sent based on your schedule.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {willData.recent_pings.map((p, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.82rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: p.responded ? "var(--green)" : "var(--yellow)" }} />
                    <span style={{ color: "var(--text-muted)", textTransform: "capitalize" }}>{p.channel}</span>
                    <span style={{ color: "var(--text-dim)" }}>{new Date(p.sent_at).toLocaleDateString()}</span>
                  </div>
                  <span style={{ fontSize: "0.75rem", fontWeight: 600, color: p.responded ? "var(--green)" : "var(--yellow)" }}>
                    {p.responded ? "Responded" : "Pending"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Timeline */}
        <div className="s-card" style={{ padding: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <AlertTriangle size={14} color="var(--teal)" />
            <span style={{ fontWeight: 700, fontSize: "0.88rem", color: "var(--text)" }}>Execution Timeline</span>
          </div>
          <div className="s-divider" style={{ margin: "0 0 14px" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {willData?.execution_timeline?.map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: "0.82rem" }}>
                <span className="badge" style={{ flexShrink: 0, fontSize: "0.65rem" }}>{item.day}</span>
                <span style={{ color: "var(--text-muted)" }}>{item.action}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="s-card" style={{ padding: 22 }}>
        <p style={{ fontWeight: 700, fontSize: "0.88rem", color: "var(--text)", marginBottom: 14 }}>Quick Actions</p>
        <div className="s-divider" style={{ margin: "0 0 14px" }} />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {[
            { href: "/assets",    label: "Add Digital Asset" },
            { href: "/vault",     label: "Add to Vault" },
            { href: "/contacts",  label: "Add Trusted Contact" },
            { href: "/rules",     label: "Create Rule" },
            { href: "/ai-writer", label: "Write Farewell Letter" },
          ].map((a, i) => (
            <Link key={i} href={a.href} className="chip-btn active" style={{ textDecoration: "none", fontSize: "0.78rem" }}>
              + {a.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

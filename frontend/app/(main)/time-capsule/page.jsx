"use client";
import { useEffect, useState } from "react";
import { getTimeCapsules, createTimeCapsule, openTimeCapsule, deleteTimeCapsule } from "@/lib/api";
import { toast } from "sonner";
import { Clock, Plus, Trash2, Lock, Unlock, CalendarDays, Gift, Eye } from "lucide-react";

export default function TimeCapsulePage() {
  const [capsules, setCapsules] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [viewCapsule, setViewCapsule] = useState(null);
  const [form, setForm] = useState({ title: "", content: "", open_date: "" });
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const load = () => {
    setPageLoading(true);
    getTimeCapsules()
      .then(r => setCapsules(r.data))
      .catch(() => toast.error("Failed to load capsules"))
      .finally(() => setPageLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content || !form.open_date) return toast.error("Fill all fields");
    setLoading(true);
    try {
      await createTimeCapsule(form);
      toast.success("Time capsule sealed! 🔒");
      setShowForm(false);
      setForm({ title: "", content: "", open_date: "" });
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create capsule");
    } finally { setLoading(false); }
  };

  const handleOpen = async (id) => {
    try {
      const res = await openTimeCapsule(id);
      setViewCapsule(res.data);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Cannot open yet");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this time capsule forever?")) return;
    try { await deleteTimeCapsule(id); toast.success("Deleted"); load(); }
    catch { toast.error("Failed"); }
  };

  // Set minimum date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  return (
    <div style={{ padding: 32, maxWidth: 900 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <span className="badge" style={{ marginBottom: 10 }}>Time Capsule</span>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text)", letterSpacing: "-0.02em" }}>Letters to Future You</h1>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 4 }}>Write promises, goals, or messages to your future self. They unlock on the date you choose.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-teal" style={{ padding: "10px 18px" }}>
          <Plus size={15} /> New Capsule
        </button>
      </div>

      {/* Info banner */}
      <div className="s-card" style={{ padding: "14px 18px", marginBottom: 20, background: "rgba(45,212,191,0.04)", borderColor: "rgba(45,212,191,0.2)", display: "flex", alignItems: "center", gap: 12 }}>
        <Gift size={16} color="var(--teal)" />
        <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
          Time capsules are encrypted and sealed until the open date. When the date arrives we automatically email the message to your registered address — so you don't have to remember it — and you can also unlock and read it here.
        </p>
      </div>

      {/* Create Form Modal */}
      {showForm && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div className="s-card" style={{ padding: 32, width: "100%", maxWidth: 500 }}>
            <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--text)", marginBottom: 24 }}>Seal a Time Capsule</h2>
            <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div>
                <label className="s-label">Title</label>
                <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                  className="s-input" placeholder="e.g. My goals for 2027" />
              </div>
              <div>
                <label className="s-label">Your Message to Future You</label>
                <textarea required value={form.content} onChange={e => setForm({...form, content: e.target.value})}
                  className="s-input" style={{ minHeight: 150, resize: "vertical" }}
                  placeholder="Dear future me, I hope you've achieved..." />
              </div>
              <div>
                <label className="s-label">Open Date (when should this reach you?)</label>
                <input type="date" required min={minDate} value={form.open_date}
                  onChange={e => setForm({...form, open_date: e.target.value})}
                  className="s-input" />
                <p style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginTop: 6 }}>
                  On this date, the message is automatically emailed to your registered address.
                </p>
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button type="submit" disabled={loading} className="btn-teal" style={{ flex: 1, padding: 12 }}>
                  {loading ? "Sealing..." : "🔒 Seal Capsule"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost" style={{ flex: 1, padding: 12 }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Capsule Modal */}
      {viewCapsule && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div className="s-card" style={{ padding: 32, width: "100%", maxWidth: 550 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <div style={{ width: 36, height: 36, borderRadius: 9, background: "rgba(74,222,128,0.1)", border: "1px solid rgba(74,222,128,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Unlock size={16} color="var(--green)" />
              </div>
              <div>
                <h2 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--text)" }}>{viewCapsule.title}</h2>
                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Written on {new Date(viewCapsule.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
              </div>
            </div>
            <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 10, padding: 20, marginBottom: 20 }}>
              <pre style={{ color: "var(--text)", fontSize: "0.88rem", whiteSpace: "pre-wrap", fontFamily: "inherit", lineHeight: 1.7 }}>{viewCapsule.content}</pre>
            </div>
            <button onClick={() => setViewCapsule(null)} className="btn-ghost" style={{ width: "100%", padding: 12 }}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* Capsules Grid */}
      {pageLoading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "80px 0" }}>
          <div style={{ width: 24, height: 24, border: "2px solid rgba(45,212,191,0.2)", borderTopColor: "var(--teal)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : capsules.length === 0 ? (
        <div className="s-card" style={{ padding: "60px 20px", textAlign: "center" }}>
          <Clock size={48} color="var(--text-dim)" style={{ margin: "0 auto 16px" }} />
          <p style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: 6 }}>No time capsules yet</p>
          <p style={{ fontSize: "0.85rem", color: "var(--text-dim)" }}>Write a letter to your future self — set goals, make promises, or just say hi.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
          {capsules.map(capsule => {
            const canOpen = capsule.can_open;
            return (
              <div key={capsule.id} className="s-card-hover" style={{ padding: 20 }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: canOpen ? "rgba(74,222,128,0.08)" : "rgba(45,212,191,0.08)", border: `1px solid ${canOpen ? "rgba(74,222,128,0.2)" : "rgba(45,212,191,0.15)"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {canOpen ? <Unlock size={16} color="var(--green)" /> : <Lock size={16} color="var(--teal)" />}
                  </div>
                  <button onClick={() => handleDelete(capsule.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-dim)", opacity: 0.5, transition: "opacity 0.2s" }}
                    onMouseEnter={e => e.currentTarget.style.opacity = 1}
                    onMouseLeave={e => e.currentTarget.style.opacity = 0.5}>
                    <Trash2 size={14} />
                  </button>
                </div>
                <h3 style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--text)", marginBottom: 6 }}>{capsule.title}</h3>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: 12 }}>
                  <CalendarDays size={12} />
                  {canOpen ? (
                    <span style={{ color: "var(--green)" }}>Ready to open!</span>
                  ) : (
                    <span>{capsule.days_remaining} days remaining</span>
                  )}
                </div>
                <p style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginBottom: 14 }}>
                  Opens: {new Date(capsule.open_date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </p>
                {canOpen ? (
                  <button onClick={() => handleOpen(capsule.id)} className="btn-teal" style={{ width: "100%", padding: "9px 16px", fontSize: "0.82rem" }}>
                    <Eye size={14} /> Open Capsule
                  </button>
                ) : (
                  <div style={{ padding: "9px 16px", borderRadius: 8, background: "rgba(45,212,191,0.04)", border: "1px solid var(--border)", textAlign: "center", fontSize: "0.78rem", color: "var(--text-dim)" }}>
                    🔒 Sealed until open date
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { getMemories, createMemory, getMemory, deleteMemory, searchMemories, aiRecall } from "@/lib/api";
import { toast } from "sonner";
import { Brain, Plus, Trash2, Search, Key, StickyNote, Target, Lightbulb, MessageCircle, Send, Eye, X } from "lucide-react";

const CATEGORIES = [
  { value: "password", label: "Password", icon: Key, color: "#f87171" },
  { value: "reminder", label: "Reminder", icon: StickyNote, color: "#fbbf24" },
  { value: "goal", label: "Goal", icon: Target, color: "#4ade80" },
  { value: "idea", label: "Idea", icon: Lightbulb, color: "#60a5fa" },
  { value: "note", label: "Note", icon: StickyNote, color: "var(--teal)" },
];

const getCategoryInfo = (cat) => CATEGORIES.find(c => c.value === cat) || CATEGORIES[4];

export default function MemoriesPage() {
  const [notes, setNotes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [viewNote, setViewNote] = useState(null);
  const [filter, setFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [form, setForm] = useState({ title: "", category: "note", content: "", tags: "" });
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const load = () => {
    setPageLoading(true);
    getMemories(filter || undefined)
      .then(r => setNotes(r.data))
      .catch(() => toast.error("Failed to load notes"))
      .finally(() => setPageLoading(false));
  };
  useEffect(() => { load(); }, [filter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title || !form.content) return toast.error("Title and content required");
    setLoading(true);
    try {
      await createMemory(form);
      toast.success("Memory saved securely! 🧠");
      setShowForm(false);
      setForm({ title: "", category: "note", content: "", tags: "" });
      load();
    } catch { toast.error("Failed to save"); }
    finally { setLoading(false); }
  };

  const handleView = async (id) => {
    try {
      const res = await getMemory(id);
      setViewNote(res.data);
    } catch { toast.error("Failed to decrypt"); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this note?")) return;
    try { await deleteMemory(id); toast.success("Deleted"); setViewNote(null); load(); }
    catch { toast.error("Failed"); }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    try {
      const res = await searchMemories(searchQuery);
      setSearchResults(res.data);
      if (res.data.length === 0) toast.info("No results found");
    } catch { toast.error("Search failed"); }
  };

  const handleAiRecall = async () => {
    if (!aiQuestion.trim()) return;
    setAiLoading(true);
    setAiAnswer("");
    try {
      const res = await aiRecall(aiQuestion);
      setAiAnswer(res.data.answer);
    } catch { toast.error("AI recall failed"); }
    finally { setAiLoading(false); }
  };

  return (
    <div style={{ padding: 32, maxWidth: 1000 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <span className="badge" style={{ marginBottom: 10 }}>Personal Vault</span>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--text)", letterSpacing: "-0.02em" }}>Memory Vault</h1>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 4 }}>Your encrypted personal notepad. Store passwords, ideas, goals — search with AI.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-teal" style={{ padding: "10px 18px" }}>
          <Plus size={15} /> Add Memory
        </button>
      </div>

      {/* AI Chat Section */}
      <div className="s-card" style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <Brain size={16} color="var(--teal)" />
          <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text)" }}>Ask Your Memory</span>
          <span className="badge" style={{ fontSize: "0.6rem" }}>AI Powered</span>
        </div>
        <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 14 }}>
          Ask anything — "What's my Netflix password?", "What were my new year goals?", "Remind me about that idea I had"
        </p>
        <div style={{ display: "flex", gap: 10 }}>
          <input
            value={aiQuestion}
            onChange={e => setAiQuestion(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleAiRecall()}
            className="s-input"
            style={{ flex: 1 }}
            placeholder="Ask me anything about your stored memories..."
          />
          <button onClick={handleAiRecall} disabled={aiLoading} className="btn-teal" style={{ padding: "10px 18px", flexShrink: 0 }}>
            {aiLoading ? <div style={{ width: 16, height: 16, border: "2px solid rgba(0,0,0,0.2)", borderTopColor: "#0b1120", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} /> : <Send size={15} />}
          </button>
        </div>
        {aiAnswer && (
          <div style={{ marginTop: 14, padding: 16, borderRadius: 8, background: "var(--bg2)", border: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
              <MessageCircle size={12} color="var(--teal)" />
              <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--teal)", textTransform: "uppercase", letterSpacing: "0.05em" }}>AI Response</span>
            </div>
            <pre style={{ fontSize: "0.85rem", color: "var(--text)", whiteSpace: "pre-wrap", fontFamily: "inherit", lineHeight: 1.6 }}>{aiAnswer}</pre>
          </div>
        )}
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>

      {/* Search + Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-dim)" }} />
          <input
            value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); if (!e.target.value) setSearchResults(null); }}
            onKeyDown={e => e.key === "Enter" && handleSearch()}
            className="s-input"
            style={{ paddingLeft: 34 }}
            placeholder="Search notes by title, tags, or content..."
          />
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={() => setFilter("")} className={`chip-btn ${!filter ? "active" : ""}`}>All</button>
          {CATEGORIES.map(c => (
            <button key={c.value} onClick={() => setFilter(c.value)} className={`chip-btn ${filter === c.value ? "active" : ""}`}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search Results */}
      {searchResults !== null && (
        <div className="s-card" style={{ padding: 18, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text)" }}>Search Results ({searchResults.length})</span>
            <button onClick={() => { setSearchResults(null); setSearchQuery(""); }} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-dim)" }}>
              <X size={14} />
            </button>
          </div>
          {searchResults.length === 0 ? (
            <p style={{ fontSize: "0.82rem", color: "var(--text-dim)" }}>No matches found. Try different keywords.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {searchResults.map(r => (
                <div key={r.id} onClick={() => handleView(r.id)} style={{ padding: "10px 14px", borderRadius: 8, background: "var(--bg2)", border: "1px solid var(--border)", cursor: "pointer", transition: "border-color 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(45,212,191,0.3)"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="badge" style={{ fontSize: "0.6rem" }}>{r.category}</span>
                    <span style={{ fontWeight: 600, fontSize: "0.85rem", color: "var(--text)" }}>{r.title}</span>
                  </div>
                  {r.snippet && <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 4 }}>{r.snippet}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create Form Modal */}
      {showForm && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div className="s-card" style={{ padding: 32, width: "100%", maxWidth: 500 }}>
            <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--text)", marginBottom: 24 }}>Add a Memory</h2>
            <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label className="s-label">Title</label>
                <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                  className="s-input" placeholder="e.g. Netflix Password, New Year Goals" />
              </div>
              <div>
                <label className="s-label">Category</label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {CATEGORIES.map(c => (
                    <button key={c.value} type="button" onClick={() => setForm({...form, category: c.value})}
                      className={`chip-btn ${form.category === c.value ? "active" : ""}`}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="s-label">Content (will be encrypted)</label>
                <textarea required value={form.content} onChange={e => setForm({...form, content: e.target.value})}
                  className="s-input" style={{ minHeight: 120, resize: "vertical" }}
                  placeholder="Type your note, password, idea, or goal here..." />
              </div>
              <div>
                <label className="s-label">Tags (comma separated, for search)</label>
                <input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})}
                  className="s-input" placeholder="e.g. streaming, entertainment, password" />
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button type="submit" disabled={loading} className="btn-teal" style={{ flex: 1, padding: 12 }}>
                  {loading ? "Encrypting..." : "🔐 Save Memory"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost" style={{ flex: 1, padding: 12 }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Note Modal */}
      {viewNote && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div className="s-card" style={{ padding: 32, width: "100%", maxWidth: 550 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <span className="badge" style={{ fontSize: "0.6rem" }}>{viewNote.category}</span>
                  {viewNote.tags && <span style={{ fontSize: "0.7rem", color: "var(--text-dim)" }}>{viewNote.tags}</span>}
                </div>
                <h2 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--text)" }}>{viewNote.title}</h2>
              </div>
              <button onClick={() => handleDelete(viewNote.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--red)" }}>
                <Trash2 size={16} />
              </button>
            </div>
            <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 10, padding: 20, marginBottom: 20 }}>
              <pre style={{ color: "var(--text)", fontSize: "0.88rem", whiteSpace: "pre-wrap", fontFamily: "inherit", lineHeight: 1.7 }}>{viewNote.content}</pre>
            </div>
            <p style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginBottom: 16 }}>
              Saved: {viewNote.created_at ? new Date(viewNote.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "—"}
            </p>
            <button onClick={() => setViewNote(null)} className="btn-ghost" style={{ width: "100%", padding: 12 }}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* Notes Grid */}
      {pageLoading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "80px 0" }}>
          <div style={{ width: 24, height: 24, border: "2px solid rgba(45,212,191,0.2)", borderTopColor: "var(--teal)", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
        </div>
      ) : notes.length === 0 ? (
        <div className="s-card" style={{ padding: "60px 20px", textAlign: "center" }}>
          <Brain size={48} color="var(--text-dim)" style={{ margin: "0 auto 16px" }} />
          <p style={{ fontSize: "1rem", fontWeight: 600, color: "var(--text-muted)", marginBottom: 6 }}>No memories stored yet</p>
          <p style={{ fontSize: "0.85rem", color: "var(--text-dim)" }}>Save passwords, ideas, goals, reminders — then find them instantly with AI search.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
          {notes.map(note => {
            const catInfo = getCategoryInfo(note.category);
            const Icon = catInfo.icon;
            return (
              <div key={note.id} className="s-card-hover" style={{ padding: 20, cursor: "pointer" }} onClick={() => handleView(note.id)}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 8, background: `${catInfo.color}12`, border: `1px solid ${catInfo.color}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon size={15} color={catInfo.color} />
                  </div>
                  <span className="badge" style={{ fontSize: "0.6rem" }}>{note.category}</span>
                </div>
                <h3 style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--text)", marginBottom: 6 }}>{note.title}</h3>
                {note.tags && <p style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginBottom: 8 }}>🏷️ {note.tags}</p>}
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.72rem", color: "var(--text-dim)" }}>
                  <Key size={10} /> Encrypted · Click to view
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { getVaultItems, getVaultItem, createVaultItem, deleteVaultItem } from "@/lib/api";
import { toast } from "sonner";
import { Lock, Plus, Trash2, Eye, EyeOff, FileText, Key, File, StickyNote } from "lucide-react";

const VAULT_TYPES = [
  { value: "farewell_letter", label: "Farewell Letter", icon: FileText },
  { value: "password", label: "Password / Credential", icon: Key },
  { value: "document", label: "Document", icon: File },
  { value: "note", label: "Private Note", icon: StickyNote },
];

const TYPE_ICONS = Object.fromEntries(VAULT_TYPES.map(t => [t.value, t.icon]));

export default function VaultPage() {
  const [items, setItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [viewItem, setViewItem] = useState(null);
  const [form, setForm] = useState({ title: "", item_type: "farewell_letter", content: "", delivery_day: 1 });
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const load = () => {
    setPageLoading(true);
    getVaultItems()
      .then(r => setItems(r.data))
      .catch(() => toast.error("Failed to load vault"))
      .finally(() => setPageLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createVaultItem(form);
      toast.success("Stored securely in vault!");
      setShowForm(false);
      setForm({ title: "", item_type: "farewell_letter", content: "", delivery_day: 1 });
      load();
    } catch { toast.error("Failed to save"); }
    finally { setLoading(false); }
  };

  const handleView = async (id) => {
    try {
      const res = await getVaultItem(id);
      setViewItem(res.data);
    } catch { toast.error("Failed to decrypt item"); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Permanently delete this vault item?")) return;
    try { await deleteVaultItem(id); toast.success("Deleted"); load(); }
    catch { toast.error("Failed"); }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white mb-1">Encrypted Vault</h1>
          <p className="text-gray-400">AES-256 encrypted. Only you can read this.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 transition-colors">
          <Plus className="w-4 h-4" /> Add to Vault
        </button>
      </div>

      {/* Security Notice */}
      <div className="rounded-lg p-4 mb-6 flex items-center gap-3" style={{ background: "rgba(45,212,191,0.06)", border: "1px solid rgba(45,212,191,0.2)" }}>
        <Lock className="w-4 h-4 shrink-0" style={{ color: "var(--teal)" }} />
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>All vault content is encrypted with AES-256-GCM before storage. Even server administrators cannot read your data.</p>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="gradient-border rounded-2xl p-8 w-full max-w-lg">
            <h2 className="text-xl font-black text-white mb-6">Add to Vault</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider mb-1.5 block">Title</label>
                <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                  className="w-full bg-[#1a1a2e] border border-purple-900/50 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600"
                  placeholder="Letter to Mom" />
              </div>
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider mb-1.5 block">Type</label>
                <div className="flex flex-wrap gap-2">
                  {VAULT_TYPES.map(t => (
                    <button key={t.value} type="button"
                      onClick={() => setForm({...form, item_type: t.value})}
                      className={`text-sm px-4 py-2 rounded-lg border font-medium transition-colors ${form.item_type === t.value ? "bg-purple-600 border-purple-600 text-white" : "border-purple-900/50 text-gray-400 hover:border-purple-600 hover:text-white"}`}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider mb-1.5 block">Content (will be encrypted)</label>
                <textarea required value={form.content} onChange={e => setForm({...form, content: e.target.value})}
                  className="w-full bg-[#1a1a2e] border border-purple-900/50 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600 resize-none"
                  rows={5} placeholder="Write your content here..." />
              </div>
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider mb-1.5 block">Deliver on Day</label>
                <input type="number" min={1} max={120} value={form.delivery_day} onChange={e => setForm({...form, delivery_day: parseInt(e.target.value)})}
                  className="w-full bg-[#1a1a2e] border border-purple-900/50 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-600" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={loading} className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition-colors">
                  {loading ? "Encrypting..." : "Save to Vault"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold py-3 rounded-lg transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Item Modal */}
      {viewItem && (
        <div className="fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="gradient-border rounded-2xl p-8 w-full max-w-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-black text-white">{viewItem.title}</h2>
              <span className="text-xs bg-purple-900/30 text-purple-400 border border-purple-800/50 px-2 py-0.5 rounded-full capitalize">
                {viewItem.item_type?.replace("_", " ")}
              </span>
            </div>
            <div className="bg-[#1a1a2e] rounded-xl p-4 mb-6">
              <pre className="text-gray-300 text-sm whitespace-pre-wrap font-mono">{viewItem.content}</pre>
            </div>
            <button onClick={() => setViewItem(null)} className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold py-3 rounded-lg transition-colors">
              Close
            </button>
          </div>
        </div>
      )}

      {/* Items Grid */}
      {pageLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="gradient-border rounded-xl p-16 text-center">
          <Lock className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg font-medium mb-2">Vault is empty</p>
          <p className="text-gray-600 text-sm">Store farewell letters, passwords, and private documents securely.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(item => {
            const Icon = TYPE_ICONS[item.item_type] || FileText;
            return (
              <div key={item.id} className="gradient-border rounded-xl p-5 hover:glow-purple-sm transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-900/50 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-purple-400" />
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => handleView(item.id)} className="text-gray-500 hover:text-purple-400">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="text-gray-500 hover:text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <h3 className="font-bold text-white mb-1">{item.title}</h3>
                <p className="text-gray-600 text-xs mb-3">Deliver on Day {item.delivery_day}</p>
                <div className="flex items-center gap-1 text-xs text-gray-600">
                  <Lock className="w-3 h-3" /> AES-256 Encrypted
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { getRules, createRule, deleteRule, getAssets, getContacts } from "@/lib/api";
import { toast } from "sonner";
import { Sliders, Plus, Trash2, Zap } from "lucide-react";

const ACTIONS = [
  { value: "delete", label: "Delete Account", desc: "Permanently delete this account" },
  { value: "transfer", label: "Transfer to Nominee", desc: "Transfer ownership to a trusted contact" },
  { value: "memorialize", label: "Memorialize", desc: "Convert to memorial/tribute page" },
  { value: "archive", label: "Archive Data", desc: "Download and send data to nominee" },
  { value: "notify", label: "Notify Platform", desc: "Send death notification to platform" },
];

const ACTION_COLORS = {
  delete: "text-red-400 bg-red-950/30 border-red-800/50",
  transfer: "text-blue-400 bg-blue-950/30 border-blue-800/50",
  memorialize: " bg-purple-950/30 border-purple-800/50",
  archive: "text-yellow-400 bg-yellow-950/30 border-yellow-800/50",
  notify: "text-green-400 bg-green-950/30 border-green-800/50",
};

export default function RulesPage() {
  const [rules, setRules] = useState([]);
  const [assets, setAssets] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", action: "delete", asset_id: "", nominee_contact_id: "", execution_day: 1 });
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const load = () => {
    setPageLoading(true);
    Promise.all([getRules(), getAssets(), getContacts()])
      .then(([r, a, c]) => { setRules(r.data); setAssets(a.data); setContacts(c.data); })
      .catch(() => toast.error("Failed to load rules"))
      .finally(() => setPageLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      ...form,
      asset_id: form.asset_id ? parseInt(form.asset_id) : null,
      nominee_contact_id: form.nominee_contact_id ? parseInt(form.nominee_contact_id) : null,
    };
    try {
      await createRule(payload);
      toast.success("Rule created!");
      setShowForm(false);
      setForm({ title: "", description: "", action: "delete", asset_id: "", nominee_contact_id: "", execution_day: 1 });
      load();
    } catch { toast.error("Failed to create rule"); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this rule?")) return;
    try { await deleteRule(id); toast.success("Deleted"); load(); }
    catch { toast.error("Failed"); }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white mb-1">Rule Builder</h1>
          <p className="text-muted-foreground">Define what happens to each digital asset.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-purple-600 hover: text-white font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 transition-colors">
          <Plus className="w-4 h-4" /> Create Rule
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="s-card p-8 w-full max-w-lg">
            <h2 className="text-xl font-black text-white mb-6">Create Rule</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Rule Title</label>
                <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                  className="w-full   rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600"
                  placeholder="Delete my Instagram account" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Action</label>
                <div className="flex flex-wrap gap-2">
                  {ACTIONS.map(a => (
                    <button key={a.value} type="button"
                      onClick={() => setForm({...form, action: a.value})}
                      className={`text-sm px-4 py-2 rounded-lg border font-medium transition-colors ${form.action === a.value ? "bg-purple-600 border-purple-600 text-white" : "border-purple-900/50 text-muted-foreground hover:border-purple-600 hover:text-white"}`}>
                      {a.label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{ACTIONS.find(a => a.value === form.action)?.desc}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Asset (optional)</label>
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                    <button type="button" onClick={() => setForm({...form, asset_id: ""})}
                      className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${!form.asset_id ? "bg-purple-600 border-purple-600 text-white" : "border-purple-900/50 text-muted-foreground hover:border-purple-600 hover:text-white"}`}>
                      None
                    </button>
                    {assets.map(a => (
                      <button key={a.id} type="button" onClick={() => setForm({...form, asset_id: a.id})}
                        className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${form.asset_id === a.id ? "bg-purple-600 border-purple-600 text-white" : "border-purple-900/50 text-muted-foreground hover:border-purple-600 hover:text-white"}`}>
                        {a.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Nominee (optional)</label>
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                    <button type="button" onClick={() => setForm({...form, nominee_contact_id: ""})}
                      className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${!form.nominee_contact_id ? "bg-purple-600 border-purple-600 text-white" : "border-purple-900/50 text-muted-foreground hover:border-purple-600 hover:text-white"}`}>
                      None
                    </button>
                    {contacts.map(c => (
                      <button key={c.id} type="button" onClick={() => setForm({...form, nominee_contact_id: c.id})}
                        className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${form.nominee_contact_id === c.id ? "bg-purple-600 border-purple-600 text-white" : "border-purple-900/50 text-muted-foreground hover:border-purple-600 hover:text-white"}`}>
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Execute on Day</label>
                <input type="number" min={1} max={120} value={form.execution_day} onChange={e => setForm({...form, execution_day: parseInt(e.target.value)})}
                  className="w-full   rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-600" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Description</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  className="w-full   rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600 resize-none"
                  rows={2} placeholder="Additional instructions..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={loading} className="flex-1 bg-purple-600 hover: disabled:opacity-50 text-white font-bold py-3 rounded-lg transition-colors">
                  {loading ? "Creating..." : "Create Rule"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 btn-ghost font-bold py-3 rounded-lg transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rules List */}
      {pageLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : rules.length === 0 ? (
        <div className="s-card p-16 text-center">
          <Sliders className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground text-lg font-medium mb-2">No rules yet</p>
          <p className="text-muted-foreground text-sm">Define what happens to each of your digital assets.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {rules.map(rule => (
            <div key={rule.id} className="s-card p-5 flex items-center justify-between hover: transition-all group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg  flex items-center justify-center">
                  <Zap className="w-5 h-5" style={{color:"var(--teal)"}} />
                </div>
                <div>
                  <h3 className="font-bold text-white">{rule.title}</h3>
                  {rule.description && <p className="text-muted-foreground text-sm">{rule.description}</p>}
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${ACTION_COLORS[rule.action] || "text-muted-foreground bg-gray-900/30 border-gray-700/50"}`}>
                      {rule.action}
                    </span>
                    <span className="text-xs text-muted-foreground">Day {rule.execution_day}</span>
                  </div>
                </div>
              </div>
              <button onClick={() => handleDelete(rule.id)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-400 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { getAssets, createAsset, deleteAsset } from "@/lib/api";
import { toast } from "sonner";
import { Archive, Plus, Trash2, Globe, Mail, Bitcoin, Wallet, Cloud, CreditCard, MoreHorizontal } from "lucide-react";

const ASSET_TYPE_ICONS = {
  social_media: Globe,
  email: Mail,
  crypto_wallet: Bitcoin,
  digital_wallet: Wallet,
  cloud_storage: Cloud,
  subscription: CreditCard,
};

// Plain English suggestions shown as chips — user can type anything
const PLATFORM_SUGGESTIONS = [
  "Instagram", "Facebook", "Twitter / X", "LinkedIn", "YouTube",
  "Gmail", "Outlook", "Yahoo Mail",
  "Bitcoin Wallet", "Ethereum Wallet", "Coinbase", "Binance",
  "Paytm", "PhonePe", "Google Pay",
  "Google Drive", "iCloud", "Dropbox",
  "Netflix", "Spotify", "Amazon Prime",
];

const TYPE_SUGGESTIONS = [
  { value: "social_media", label: "Social Media" },
  { value: "email", label: "Email Account" },
  { value: "crypto_wallet", label: "Crypto Wallet" },
  { value: "digital_wallet", label: "Digital Wallet" },
  { value: "cloud_storage", label: "Cloud Storage" },
  { value: "subscription", label: "Subscription" },
  { value: "other", label: "Other" },
];

export default function AssetsPage() {
  const [assets, setAssets] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", platform: "", asset_type: "social_media", username: "", notes: "" });
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const load = () => {
    setPageLoading(true);
    getAssets()
      .then(r => setAssets(r.data))
      .catch(() => toast.error("Failed to load assets"))
      .finally(() => setPageLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createAsset(form);
      toast.success("Asset added!");
      setShowForm(false);
      setForm({ name: "", platform: "", asset_type: "social_media", username: "", notes: "" });
      load();
    } catch { toast.error("Failed to add asset"); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this asset?")) return;
    try { await deleteAsset(id); toast.success("Removed"); load(); }
    catch { toast.error("Failed"); }
  };

  const getIcon = (type) => {
    const Icon = ASSET_TYPE_ICONS[type] || MoreHorizontal;
    return Icon;
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white mb-1">Digital Assets</h1>
          <p className="text-muted-foreground">All your digital accounts and holdings in one place.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-purple-600 hover: text-white font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 transition-colors">
          <Plus className="w-4 h-4" /> Add Asset
        </button>
      </div>

      {/* Add Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="s-card p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-black text-white mb-6">Add Digital Asset</h2>
            <form onSubmit={handleCreate} className="space-y-5">

              {/* Asset Name */}
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Asset Name</label>
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full   rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600"
                  placeholder="e.g. My Instagram Account" />
              </div>

              {/* Platform — text input with quick-pick chips */}
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Platform</label>
                <input required value={form.platform} onChange={e => setForm({...form, platform: e.target.value})}
                  className="w-full   rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600 mb-2"
                  placeholder="Type platform name, e.g. Instagram" />
                <div className="flex flex-wrap gap-1.5">
                  {PLATFORM_SUGGESTIONS.map(p => (
                    <button key={p} type="button"
                      onClick={() => setForm({...form, platform: p})}
                      className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${form.platform === p ? "bg-purple-600 border-purple-600 text-white" : "border-purple-900/50 text-muted-foreground hover:border-purple-600 hover:text-white"}`}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Asset Type — clickable chips instead of dropdown */}
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Asset Type</label>
                <div className="flex flex-wrap gap-2">
                  {TYPE_SUGGESTIONS.map(t => (
                    <button key={t.value} type="button"
                      onClick={() => setForm({...form, asset_type: t.value})}
                      className={`text-sm px-4 py-2 rounded-lg border font-medium transition-colors ${form.asset_type === t.value ? "bg-purple-600 border-purple-600 text-white" : "border-purple-900/50 text-muted-foreground hover:border-purple-600 hover:text-white"}`}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Username */}
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Username / Handle / Address</label>
                <input value={form.username} onChange={e => setForm({...form, username: e.target.value})}
                  className="w-full   rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600"
                  placeholder="@username or wallet address" />
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Notes (optional)</label>
                <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
                  className="w-full   rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600 resize-none"
                  rows={2} placeholder="Any additional info about this asset..." />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={loading} className="flex-1 bg-purple-600 hover: disabled:opacity-50 text-white font-bold py-3 rounded-lg transition-colors">
                  {loading ? "Adding..." : "Add Asset"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 btn-ghost font-bold py-3 rounded-lg transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assets Grid */}
      {pageLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : assets.length === 0 ? (
        <div className="s-card p-16 text-center">
          <Archive className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground text-lg font-medium mb-2">No assets yet</p>
          <p className="text-muted-foreground text-sm mb-6">Add your social media, wallets, email accounts, and more.</p>
          <button onClick={() => setShowForm(true)} className="bg-purple-600 hover: text-white font-bold px-6 py-3 rounded-lg transition-colors">
            + Add Your First Asset
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map(asset => {
            const Icon = getIcon(asset.asset_type);
            return (
              <div key={asset.id} className="s-card p-5 hover: transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg  flex items-center justify-center">
                    <Icon className="w-5 h-5" style={{color:"var(--teal)"}} />
                  </div>
                  <button onClick={() => handleDelete(asset.id)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-400 transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-bold text-white mb-1">{asset.name}</h3>
                <p className="text-muted-foreground text-sm mb-1">{asset.platform}</p>
                {asset.username && <p className="text-muted-foreground text-xs mb-2">{asset.username}</p>}
                {asset.notes && <p className="text-muted-foreground text-xs italic mb-2">{asset.notes}</p>}
                <span className="inline-block mt-1 text-xs bg-purple-900/30  border border-purple-800/50 px-2 py-0.5 rounded-full capitalize">
                  {asset.asset_type.replace(/_/g, " ")}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

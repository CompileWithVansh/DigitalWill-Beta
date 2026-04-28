"use client";
import { useEffect, useState } from "react";
import { getContacts, addContact, removeContact } from "@/lib/api";
import { toast } from "sonner";
import { Users, Plus, Trash2, CheckCircle, Clock, Mail } from "lucide-react";

export default function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", relationship: "" });
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const load = () => {
    setPageLoading(true);
    getContacts()
      .then(r => setContacts(r.data))
      .catch(() => toast.error("Failed to load contacts"))
      .finally(() => setPageLoading(false));
  };
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addContact(form);
      toast.success("Contact added! Consent email sent.");
      setShowForm(false);
      setForm({ name: "", email: "", phone: "", relationship: "" });
      load();
    } catch { toast.error("Failed to add contact"); }
    finally { setLoading(false); }
  };

  const handleRemove = async (id) => {
    if (!confirm("Remove this trusted contact?")) return;
    try { await removeContact(id); toast.success("Removed"); load(); }
    catch { toast.error("Failed"); }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white mb-1">Trusted Contacts</h1>
          <p className="text-muted-foreground">Nominees who will confirm your inactivity before execution.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-purple-600 hover: text-white font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 transition-colors">
          <Plus className="w-4 h-4" /> Add Contact
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-950/30 border border-blue-800/50 rounded-xl p-4 mb-6">
        <p className="text-sm text-gray-300">
          <span className="text-blue-400 font-bold">How it works:</span> When your will is triggered, all trusted contacts receive a voting request. One "No" vote pauses execution for 60 days. All contacts must confirm before execution proceeds.
        </p>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="s-card p-8 w-full max-w-lg">
            <h2 className="text-xl font-black text-white mb-6">Add Trusted Contact</h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Full Name</label>
                  <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                    className="w-full   rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600"
                    placeholder="Priya Sharma" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Relationship</label>
                  <input value={form.relationship} onChange={e => setForm({...form, relationship: e.target.value})}
                    className="w-full   rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600"
                    placeholder="Sister" />
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Email</label>
                <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                  className="w-full   rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600"
                  placeholder="priya@example.com" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Phone (optional)</label>
                <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                  className="w-full   rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600"
                  placeholder="+91 98765 43210" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={loading} className="flex-1 bg-purple-600 hover: disabled:opacity-50 text-white font-bold py-3 rounded-lg transition-colors">
                  {loading ? "Adding..." : "Add & Send Consent Email"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 btn-ghost font-bold py-3 rounded-lg transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contacts List */}
      {pageLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : contacts.length === 0 ? (
        <div className="s-card p-16 text-center">
          <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground text-lg font-medium mb-2">No trusted contacts yet</p>
          <p className="text-muted-foreground text-sm">Add family members or close friends who will verify your inactivity.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {contacts.map(c => (
            <div key={c.id} className="s-card p-5 hover: transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-full  flex items-center justify-center text-sm font-bold text-white">
                  {c.name[0].toUpperCase()}
                </div>
                <button onClick={() => handleRemove(c.id)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-400 transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <h3 className="font-bold text-white mb-0.5">{c.name}</h3>
              {c.relationship && <p className="text-muted-foreground text-xs mb-2">{c.relationship}</p>}
              <div className="flex items-center gap-1 text-muted-foreground text-xs mb-1">
                <Mail className="w-3 h-3" /> {c.email}
              </div>
              <div className="flex items-center gap-2 mt-3">
                {c.consent_given ? (
                  <span className="flex items-center gap-1 text-xs text-green-400 bg-green-950/30 border border-green-800/50 px-2 py-0.5 rounded-full">
                    <CheckCircle className="w-3 h-3" /> Consent Given
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs text-yellow-400 bg-yellow-950/30 border border-yellow-800/50 px-2 py-0.5 rounded-full">
                    <Clock className="w-3 h-3" /> Awaiting Consent
                  </span>
                )}
                {c.vote && (
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${c.vote === "confirm" ? "text-green-400 bg-green-950/30 border-green-800/50" : "text-red-400 bg-red-950/30 border-red-800/50"}`}>
                    Voted: {c.vote}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

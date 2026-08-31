"use client";
import { useState, useEffect } from "react";
import { generateLetter, createVaultItem, saveLetter, getContacts } from "@/lib/api";
import { toast } from "sonner";
import { FileText, Plus, Trash2, Sparkles, Copy, Check, Save, Edit3, Eye, Send } from "lucide-react";

export default function AIWriterPage() {
  const [recipientName, setRecipientName] = useState("");
  const [bullets, setBullets] = useState([""]);
  const [letter, setLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [linking, setLinking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [recipientContactId, setRecipientContactId] = useState("");

  useEffect(() => {
    getContacts()
      .then(r => setContacts(r.data || []))
      .catch(() => {});
  }, []);

  const addBullet = () => setBullets([...bullets, ""]);
  const removeBullet = (i) => setBullets(bullets.filter((_, idx) => idx !== i));
  const updateBullet = (i, val) => setBullets(bullets.map((b, idx) => idx === i ? val : b));

  const handleGenerate = async () => {
    const validBullets = bullets.filter(b => b.trim());
    if (!recipientName.trim()) return toast.error("Enter recipient name");
    if (validBullets.length === 0) return toast.error("Add at least one bullet point");
    setLoading(true);
    try {
      const res = await generateLetter({ recipient_name: recipientName, bullet_points: validBullets });
      setLetter(res.data.letter);
      setEditing(false);
      toast.success("Letter generated!");
    } catch { toast.error("Failed to generate letter"); }
    finally { setLoading(false); }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveToVault = async () => {
    if (!letter.trim()) return toast.error("No letter to save");
    setSaving(true);
    try {
      const title = `Farewell Letter to ${recipientName || "Loved One"}`;
      await createVaultItem({
        title,
        item_type: "farewell_letter",
        content: letter,
        delivery_day: 1,
      });
      toast.success("Letter saved to your encrypted vault!");
    } catch {
      toast.error("Failed to save to vault");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndLink = async () => {
    if (!letter.trim()) return toast.error("No letter to save");
    if (!recipientContactId) return toast.error("Choose a recipient contact so the letter can be delivered");
    setLinking(true);
    try {
      const title = `Farewell Letter to ${recipientName || "Loved One"}`;
      await saveLetter({
        title,
        content: letter,
        recipient_contact_id: Number(recipientContactId),
        delivery_day: 1,
      });
      toast.success("Letter saved and linked — it will be delivered to your contact on execution.");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to save and link letter");
    } finally {
      setLinking(false);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white mb-1">AI Letter Writer</h1>
        <p className="text-muted-foreground">Generate a heartfelt farewell letter powered by AI.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Panel */}
        <div className="s-card p-6">
          <h2 className="font-bold text-white mb-6 flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{color:"var(--teal)"}} /> Your Inputs
          </h2>

          <div className="mb-5">
            <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Recipient Name</label>
            <input
              value={recipientName}
              onChange={e => setRecipientName(e.target.value)}
              className="w-full rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600"
              style={{ background: "var(--bg2)", border: "1px solid rgba(45,212,191,0.15)" }}
              placeholder="Mom, Dad, Priya..."
            />
          </div>

          <div className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-muted-foreground uppercase tracking-wider">Personal Notes</label>
              <button onClick={addBullet} className="hover:text-purple-300 text-xs flex items-center gap-1" style={{ color: "var(--teal)" }}>
                <Plus className="w-3 h-3" /> Add point
              </button>
            </div>
            <div className="space-y-2">
              {bullets.map((b, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    value={b}
                    onChange={e => updateBullet(i, e.target.value)}
                    className="flex-1 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600 text-sm"
                    style={{ background: "var(--bg2)", border: "1px solid rgba(45,212,191,0.15)" }}
                    placeholder={`e.g. Thank you for always believing in me`}
                  />
                  {bullets.length > 1 && (
                    <button onClick={() => removeBullet(i)} className="text-muted-foreground hover:text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="btn-teal w-full"
            style={{ padding: "13px 22px" }}
          >
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</>
            ) : (
              <><Sparkles className="w-4 h-4" /> Generate Letter</>
            )}
          </button>

          <p className="text-xs text-muted-foreground mt-3 text-center">
            Powered by GPT-4o-mini · You can edit the letter after generation
          </p>
        </div>

        {/* Output Panel */}
        <div className="s-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4" style={{color:"var(--teal)"}} /> Generated Letter
            </h2>
            {letter && (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setEditing(!editing)}
                  className="flex items-center gap-1.5 text-xs transition-colors"
                  style={{ color: editing ? "var(--teal)" : "var(--text-muted)" }}
                >
                  {editing ? <Eye className="w-3 h-3" /> : <Edit3 className="w-3 h-3" />}
                  {editing ? "Preview" : "Edit"}
                </button>
                <button onClick={handleCopy} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-white transition-colors">
                  {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            )}
          </div>

          {letter ? (
            <>
              {editing ? (
                <textarea
                  value={letter}
                  onChange={e => setLetter(e.target.value)}
                  className="w-full rounded-xl p-5 text-sm leading-relaxed resize-none"
                  style={{
                    background: "var(--bg2)",
                    border: "1px solid rgba(45,212,191,0.25)",
                    color: "var(--text)",
                    minHeight: 300,
                    fontFamily: "inherit",
                    outline: "none",
                  }}
                />
              ) : (
                <div className="rounded-xl p-5" style={{ background: "var(--bg2)", border: "1px solid var(--border)" }}>
                  <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed" style={{ color: "var(--text)" }}>{letter}</pre>
                </div>
              )}

              {/* Recipient picker — links the letter to a contact for delivery */}
              <div className="mt-5">
                <label htmlFor="recipient-contact" className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">
                  Deliver to (trusted contact)
                </label>
                <select
                  id="recipient-contact"
                  value={recipientContactId}
                  onChange={e => setRecipientContactId(e.target.value)}
                  className="w-full rounded-lg px-4 py-3 text-white focus:outline-none text-sm"
                  style={{ background: "var(--bg2)", border: "1px solid rgba(45,212,191,0.15)" }}
                >
                  <option value="">— Select a contact —</option>
                  {contacts.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.email}){c.consent_given ? "" : " — consent pending"}
                    </option>
                  ))}
                </select>
                {contacts.length === 0 && (
                  <p className="text-xs mt-1.5" style={{ color: "var(--text-dim)" }}>
                    No contacts yet. Add a trusted contact first, then link this letter to them.
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleSaveAndLink}
                  disabled={linking}
                  className="btn-teal flex-1"
                  style={{ padding: "12px 20px" }}
                >
                  {linking ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
                  ) : (
                    <><Send className="w-4 h-4" /> Save &amp; Link to Recipient</>
                  )}
                </button>
                <button
                  onClick={handleSaveToVault}
                  disabled={saving}
                  className="btn-ghost"
                  style={{ padding: "12px 20px" }}
                >
                  {saving ? "Saving..." : <><Save className="w-4 h-4" /> Vault only</>}
                </button>
                <button
                  onClick={handleCopy}
                  className="btn-ghost"
                  style={{ padding: "12px 20px" }}
                >
                  <Copy className="w-4 h-4" /> Copy
                </button>
              </div>

              <p className="text-xs mt-3 text-center" style={{ color: "var(--text-dim)" }}>
                {recipientContactId
                  ? "This letter will be encrypted and delivered to the selected contact when the will executes."
                  : "Link a recipient to enable delivery, or save to the vault without a recipient."}
              </p>
            </>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <FileText className="w-12 h-12 mb-3" style={{ color: "var(--text-dim)" }} />
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Your letter will appear here.</p>
              <p className="text-xs mt-1" style={{ color: "var(--text-dim)" }}>Fill in the inputs and click Generate.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

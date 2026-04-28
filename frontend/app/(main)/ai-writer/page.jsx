"use client";
import { useState } from "react";
import { generateLetter } from "@/lib/api";
import { toast } from "sonner";
import { FileText, Plus, Trash2, Sparkles, Copy, Check } from "lucide-react";

export default function AIWriterPage() {
  const [recipientName, setRecipientName] = useState("");
  const [bullets, setBullets] = useState([""]);
  const [letter, setLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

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
      toast.success("Letter generated!");
    } catch { toast.error("Failed to generate letter"); }
    finally { setLoading(false); }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
              className="w-full   rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600"
              placeholder="Mom, Dad, Priya..."
            />
          </div>

          <div className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-muted-foreground uppercase tracking-wider">Personal Notes</label>
              <button onClick={addBullet} className=" hover:text-purple-300 text-xs flex items-center gap-1">
                <Plus className="w-3 h-3" /> Add point
              </button>
            </div>
            <div className="space-y-2">
              {bullets.map((b, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    value={b}
                    onChange={e => updateBullet(i, e.target.value)}
                    className="flex-1   rounded-lg px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-purple-600 text-sm"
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
            className="w-full bg-purple-600 hover: disabled:opacity-50 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</>
            ) : (
              <><Sparkles className="w-4 h-4" /> Generate Letter</>
            )}
          </button>

          <p className="text-xs text-muted-foreground mt-3 text-center">
            {process.env.NEXT_PUBLIC_API_URL ? "Powered by GPT-4o-mini" : "Template mode — add OpenAI key for AI generation"}
          </p>
        </div>

        {/* Output Panel */}
        <div className="s-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4" style={{color:"var(--teal)"}} /> Generated Letter
            </h2>
            {letter && (
              <button onClick={handleCopy} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-white transition-colors">
                {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                {copied ? "Copied!" : "Copy"}
              </button>
            )}
          </div>

          {letter ? (
            <div className=" rounded-xl p-5">
              <pre className="text-gray-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">{letter}</pre>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <FileText className="w-12 h-12 text-gray-700 mb-3" />
              <p className="text-muted-foreground text-sm">Your letter will appear here.</p>
              <p className="text-gray-700 text-xs mt-1">Fill in the inputs and click Generate.</p>
            </div>
          )}

          {letter && (
            <p className="text-xs text-muted-foreground mt-4 text-center">
              You can save this letter to your vault after reviewing it.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

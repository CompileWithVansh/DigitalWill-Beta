"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { login, getMe } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { Eye, EyeOff, Shield } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(form.email, form.password);
      localStorage.setItem("dw_token", res.data.access_token);
      const me = await getMe();
      setUser(me.data);
      toast.success("Welcome back");
      router.push("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: "100%", maxWidth: 420 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield size={15} color="var(--teal)" />
          </div>
          <span className="badge">Secure Login</span>
        </div>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text)", letterSpacing: "-0.02em", marginBottom: 6 }}>Welcome back</h1>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Access your digital legacy dashboard.</p>
      </div>

      <div className="s-card" style={{ padding: 28 }}>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div>
            <label className="s-label">Email Address</label>
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              className="s-input" placeholder="you@example.com" required />
          </div>

          <div>
            <label className="s-label">Password</label>
            <div style={{ position: "relative" }}>
              <input type={showPass ? "text" : "password"} value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="s-input" style={{ paddingRight: 44 }}
                placeholder="Your password" required />
              <button type="button" onClick={() => setShowPass(!showPass)}
                style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-dim)", display: "flex" }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="s-divider" style={{ margin: "4px 0" }} />

          <button type="submit" disabled={loading} className="btn-teal" style={{ width: "100%", padding: "12px" }}>
            {loading ? "Signing in..." : "Sign In to Dashboard"}
          </button>
        </form>
      </div>

      <p style={{ textAlign: "center", fontSize: "0.83rem", color: "var(--text-dim)", marginTop: 20 }}>
        Don't have an account?{" "}
        <Link href="/register" style={{ color: "var(--teal)", fontWeight: 600, textDecoration: "none" }}>Create one free</Link>
      </p>
    </div>
  );
}

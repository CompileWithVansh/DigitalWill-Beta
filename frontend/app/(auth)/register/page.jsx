"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { register } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { Eye, EyeOff, Shield } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ full_name: "", email: "", password: "", phone: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await register(form);
      localStorage.setItem("dw_token", res.data.access_token);
      setUser(res.data.user);
      toast.success("Account created successfully");
      router.push("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const field = (label, key, type = "text", placeholder = "") => (
    <div>
      <label className="s-label">{label}</label>
      <input
        type={type} value={form[key]} placeholder={placeholder}
        onChange={e => setForm({ ...form, [key]: e.target.value })}
        className="s-input"
        required={key !== "phone"}
      />
    </div>
  );

  return (
    <div style={{ width: "100%", maxWidth: 420 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield size={15} color="var(--teal)" />
          </div>
          <span className="badge">New Account</span>
        </div>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text)", letterSpacing: "-0.02em", marginBottom: 6 }}>Create your account</h1>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Secure your digital legacy in under 5 minutes.</p>
      </div>

      <div className="s-card" style={{ padding: 28 }}>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {field("Full Name", "full_name", "text", "John Doe")}
          {field("Email Address", "email", "email", "you@example.com")}
          {field("Phone", "phone", "tel", "+91 98765 43210")}

          <div>
            <label className="s-label">Password</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPass ? "text" : "password"}
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="s-input" style={{ paddingRight: 44 }}
                placeholder="Minimum 8 characters"
                required
              />
              <button type="button" onClick={() => setShowPass(!showPass)}
                style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-dim)", display: "flex" }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="s-divider" style={{ margin: "4px 0" }} />

          <button type="submit" disabled={loading} className="btn-teal" style={{ width: "100%", padding: "12px" }}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>
      </div>

      <p style={{ textAlign: "center", fontSize: "0.83rem", color: "var(--text-dim)", marginTop: 20 }}>
        Already have an account?{" "}
        <Link href="/login" style={{ color: "var(--teal)", fontWeight: 600, textDecoration: "none" }}>Sign in</Link>
      </p>
    </div>
  );
}

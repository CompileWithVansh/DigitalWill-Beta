"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Shield, CheckCircle, AlertTriangle } from "lucide-react";
import { respondToPing } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

function PingRespondContent() {
  const params = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const [status, setStatus] = useState("idle");

  const handleConfirm = async () => {
    setStatus("loading");
    try {
      await respondToPing();
      setStatus("confirmed");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="vault-card rounded-lg p-10 max-w-md w-full text-center">
        <div className="w-14 h-14 rounded-xl  flex items-center justify-center mx-auto mb-6">
          <Shield className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-black text-white mb-2">DigitalWill</h1>
        <p className="text-muted-foreground text-sm mb-8">Are you okay? Please confirm your activity.</p>

        {status === "idle" && (
          <>
            {user ? (
              <button onClick={handleConfirm} className="w-full btn-gold flex items-center justify-center gap-2 w-full py-4">
                <CheckCircle className="w-5 h-5" /> Yes, I'm Okay
              </button>
            ) : (
              <div>
                <p className="text-yellow-400 text-sm mb-4">Please sign in to confirm your activity.</p>
                <button onClick={() => router.push("/login")} className="w-full  hover: text-white font-bold py-4 rounded-xl transition-colors">
                  Sign In to Confirm
                </button>
              </div>
            )}
          </>
        )}

        {status === "loading" && (
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <div className="w-5 h-5 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
            Confirming...
          </div>
        )}

        {status === "confirmed" && (
          <>
            <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-green-400 mb-2">Activity Confirmed!</h2>
            <p className="text-muted-foreground text-sm">Your will execution has been reset. Next ping scheduled.</p>
            <button onClick={() => router.push("/dashboard")} className="mt-6  hover: text-white font-bold px-6 py-3 rounded-lg transition-colors">
              Go to Dashboard
            </button>
          </>
        )}

        {status === "error" && (
          <>
            <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-red-400 mb-2">Something went wrong</h2>
            <p className="text-muted-foreground text-sm">Please sign in and try again from your dashboard.</p>
          </>
        )}
      </div>
    </div>
  );
}

export default function PingRespondPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" /></div>}>
      <PingRespondContent />
    </Suspense>
  );
}

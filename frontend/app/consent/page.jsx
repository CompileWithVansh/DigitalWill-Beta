"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Shield, CheckCircle, XCircle } from "lucide-react";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function ConsentContent() {
  const params = useSearchParams();
  const token = params.get("token");
  const action = params.get("action");
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (!token || !action) { setStatus("error"); return; }
    axios.get(`${API_URL}/contacts/consent?token=${token}&action=${action}`)
      .then(() => setStatus(action === "accept" ? "accepted" : "declined"))
      .catch(() => setStatus("error"));
  }, [token, action]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="vault-card rounded-lg p-10 max-w-md w-full text-center">
        <div className="w-14 h-14 rounded-xl  flex items-center justify-center mx-auto mb-6">
          <Shield className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-black text-white mb-2">DigitalWill</h1>

        {status === "loading" && <p className="text-muted-foreground">Processing your response...</p>}

        {status === "accepted" && (
          <>
            <CheckCircle className="w-12 h-12 text-green-400 mx-auto my-4" />
            <h2 className="text-xl font-bold text-green-400 mb-2">Consent Accepted</h2>
            <p className="text-muted-foreground text-sm">Thank you. You'll be notified if the account owner becomes inactive for an extended period.</p>
          </>
        )}

        {status === "declined" && (
          <>
            <XCircle className="w-12 h-12 text-red-400 mx-auto my-4" />
            <h2 className="text-xl font-bold text-red-400 mb-2">Consent Declined</h2>
            <p className="text-muted-foreground text-sm">You've declined. You won't receive any notifications from DigitalWill.</p>
          </>
        )}

        {status === "error" && (
          <>
            <XCircle className="w-12 h-12 text-yellow-400 mx-auto my-4" />
            <h2 className="text-xl font-bold text-yellow-400 mb-2">Invalid Link</h2>
            <p className="text-muted-foreground text-sm">This consent link is invalid or has already been used.</p>
          </>
        )}
      </div>
    </div>
  );
}

export default function ConsentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" /></div>}>
      <ConsentContent />
    </Suspense>
  );
}

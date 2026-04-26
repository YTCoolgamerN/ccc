import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Shield, Loader2, ExternalLink, CheckCircle2, ArrowLeft, AlertCircle } from "lucide-react";

const POLL_INTERVAL_MS = 5000;

export default function Check() {
  const navigate = useNavigate();
  const [step, setStep] = useState("idle");
  const [verificationUri, setVerificationUri] = useState(null);
  const [displayName, setDisplayName] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const pollRef = useRef(null);

  const stopPolling = () => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
  };
  useEffect(() => () => stopPolling(), []);

  const startAuth = async () => {
    setStep("loading_device");
    setErrorMsg(null);
    const res = await base44.functions.invoke("fortniteAuth", { action: "start" });
    const data = res.data;
    if (data.error) { setErrorMsg(data.error); setStep("error"); return; }
    setVerificationUri(data.verification_uri);
    setStep("waiting");
    window.open(data.verification_uri, "_blank");

    pollRef.current = setInterval(async () => {
      const pollRes = await base44.functions.invoke("fortniteAuth", { action: "poll", device_code: data.device_code });
      const pollData = pollRes.data;
      if (pollData.status === "complete") {
        stopPolling();
        setDisplayName(pollData.display_name);
        fetchLocker(pollData.access_token, pollData.account_id, pollData.display_name);
      } else if (pollData.status === "error") {
        stopPolling();
        setErrorMsg(pollData.error || "Authentication failed");
        setStep("error");
      }
    }, POLL_INTERVAL_MS);
  };

  const fetchLocker = async (token, accId, name) => {
    setStep("fetching");
    const res = await base44.functions.invoke("fortniteAuth", { action: "get_locker", access_token: token, account_id: accId });
    const data = res.data;
    if (data.error) { setErrorMsg(data.error); setStep("error"); return; }
    
    navigate("/results", { state: { cosmetics: data.cosmetics, displayName: name, access_token: token, account_id: accId } });
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "linear-gradient(160deg, #080d1a 0%, #0c1220 50%, #080d18 100%)" }}>
      {/* Ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-5%] left-[30%] w-[400px] h-[400px] rounded-full opacity-15" style={{ background: "radial-gradient(circle, #4f46e5 0%, transparent 70%)" }} />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center gap-4 px-6 md:px-12 py-5 border-b border-white/5">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex items-center gap-2 ml-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Shield className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-semibold text-white text-sm">Night Checker</span>
        </div>
      </nav>

      {/* Card */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <AnimatePresence mode="wait">

            {step === "idle" && (
              <motion.div key="idle" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}
                className="rounded-2xl border border-white/8 p-8 flex flex-col gap-6"
                style={{ background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)" }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div>
                    <h1 className="text-white font-bold text-lg">Connect your account</h1>
                    <p className="text-slate-500 text-xs">Via Epic Games — we never see your password</p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {["Click the button below", "Log in on the Epic Games page that opens", "Your locker loads automatically"].map((s, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 text-xs font-bold shrink-0">{i + 1}</div>
                      <span className="text-slate-400 text-sm">{s}</span>
                    </div>
                  ))}
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={startAuth}
                  className="w-full py-3.5 rounded-xl text-white font-semibold text-sm transition-all"
                  style={{ background: "linear-gradient(135deg, #4f46e5, #7c3aed)", boxShadow: "0 0 24px rgba(99,102,241,0.25)" }}
                >
                  Login with Epic Games
                </motion.button>

                <p className="text-slate-600 text-xs text-center">Not affiliated with Epic Games or Fortnite</p>
              </motion.div>
            )}

            {step === "loading_device" && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
                className="flex flex-col items-center gap-4 text-center py-16"
              >
                <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
                <p className="text-white font-medium">Connecting to Epic Games...</p>
              </motion.div>
            )}

            {step === "waiting" && (
              <motion.div key="waiting" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}
                className="rounded-2xl border border-white/8 p-8 flex flex-col items-center gap-6 text-center"
                style={{ background: "rgba(255,255,255,0.03)", backdropFilter: "blur(12px)" }}
              >
                <div className="w-16 h-16 rounded-full border-2 border-indigo-500/30 flex items-center justify-center relative">
                  <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
                  <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-indigo-500 animate-spin" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-xl mb-1">Waiting for login</h2>
                  <p className="text-slate-400 text-sm leading-relaxed">Complete the login in the Epic Games tab that just opened. This page will update automatically.</p>
                </div>
                {verificationUri && (
                  <a href={verificationUri} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 text-sm transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" /> Open Epic Games login page
                  </a>
                )}
                <div className="flex items-center gap-2 text-slate-600 text-xs">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  Listening for authentication...
                </div>
              </motion.div>
            )}

            {step === "fetching" && (
              <motion.div key="fetching" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
                className="flex flex-col items-center gap-5 text-center py-16"
              >
                <CheckCircle2 className="w-14 h-14 text-green-400" />
                <div>
                  <h2 className="text-white font-bold text-xl mb-1">
                    {displayName ? `Welcome, ${displayName}!` : "Logged in!"}
                  </h2>
                  <p className="text-slate-400 text-sm">Loading your Fortnite locker...</p>
                </div>
                <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
              </motion.div>
            )}

            {step === "error" && (
              <motion.div key="error" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
                className="rounded-2xl border border-red-900/40 p-8 flex flex-col items-center gap-5 text-center"
                style={{ background: "rgba(255,255,255,0.02)" }}
              >
                <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg mb-1">Something went wrong</h2>
                  <p className="text-red-400 text-sm">{errorMsg}</p>
                </div>
                <button onClick={() => setStep("idle")}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-colors"
                >
                  Try again
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
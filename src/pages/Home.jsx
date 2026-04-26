import { useNavigate } from "react-router-dom";
import { Shield, Zap, Star, ChevronRight, Lock, Eye, Layers, Check, Power } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: <Lock className="w-5 h-5" />,
    title: "Connect via Epic Games",
    desc: "Click the button and an official Epic Games login page opens in a new tab. We never touch your credentials.",
  },
  {
    step: "02",
    icon: <Eye className="w-5 h-5" />,
    title: "We fetch your locker",
    desc: "Once you approve, your real locker data is pulled directly from Epic's servers in seconds.",
  },
  {
    step: "03",
    icon: <Layers className="w-5 h-5" />,
    title: "Browse everything",
    desc: "Every outfit, emote, pickaxe, glider and more — sorted by rarity and fully searchable.",
  },
];

const TRUST_ITEMS = [
  "We never store your password",
  "Login handled by Epic Games",
  "No account info saved",
];

export default function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [botStarting, setBotStarting] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (err) {
        console.error("Failed to get user:", err);
      }
    };
    getUser();
  }, []);

  const handleStartBot = async () => {
    setBotStarting(true);
    try {
      await base44.functions.invoke("registerDiscordBot", {});
      alert("Discord bot registered successfully!");
    } catch (err) {
      console.error("Failed to start bot:", err);
      alert("Error: " + err.message);
    }
    setBotStarting(false);
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "linear-gradient(160deg, #080d1a 0%, #0c1220 50%, #080d18 100%)" }}>
      {/* Subtle ambient glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] rounded-full opacity-20" style={{ background: "radial-gradient(circle, #4f46e5 0%, transparent 70%)" }} />
        <div className="absolute bottom-[10%] right-[15%] w-[400px] h-[400px] rounded-full opacity-10" style={{ background: "radial-gradient(circle, #7c3aed 0%, transparent 70%)" }} />
        {/* Stars */}
        {[...Array(60)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              width: Math.random() > 0.8 ? "2px" : "1px",
              height: Math.random() > 0.8 ? "2px" : "1px",
              top: `${Math.random() * 70}%`,
              left: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.5 + 0.1,
            }}
          />
        ))}
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-white text-sm tracking-wide">Night Checker</span>
        </div>
        <div className="flex items-center gap-3">
          {user?.email === 'antoniobaker1277@gmail.com' && (
            <button
              onClick={handleStartBot}
              disabled={botStarting}
              className="text-sm px-4 py-2 rounded-lg bg-green-600/20 hover:bg-green-600/30 text-green-400 border border-green-600/50 transition-all font-medium disabled:opacity-50"
            >
              <Power className="w-3.5 h-3.5 inline mr-1.5" />
              {botStarting ? 'Starting...' : 'Start Bot'}
            </button>
          )}
          <button
            onClick={() => navigate("/check")}
            className="text-sm text-slate-400 hover:text-white transition-colors font-medium"
          >
            Check My Locker →
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center text-center px-6 pt-24 pb-20 md:pt-32">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 text-xs text-indigo-300 bg-indigo-950/60 border border-indigo-800/50 rounded-full px-4 py-1.5 mb-8"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Live data · powered by Epic Games
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="text-4xl sm:text-6xl md:text-7xl font-bold text-white leading-tight tracking-tight mb-5"
          style={{ fontFamily: "system-ui, sans-serif" }}
        >
          Check your real<br />
          <span className="text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(90deg, #818cf8, #a78bfa, #60a5fa)" }}>
            Fortnite locker
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-slate-400 text-lg max-w-xl mb-10 leading-relaxed"
        >
          Every skin, emote, pickaxe, glider and more — organized by rarity.
          Secure login directly through Epic Games.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-3 items-center"
        >
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate("/check")}
            className="flex items-center gap-2 px-7 py-3.5 rounded-xl text-white font-semibold text-sm transition-all duration-200 shadow-lg"
            style={{ background: "linear-gradient(135deg, #4f46e5, #7c3aed)", boxShadow: "0 0 30px rgba(99,102,241,0.3)" }}
          >
            Check My Locker
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        </motion.div>

        {/* Trust badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          className="flex flex-wrap gap-4 justify-center mt-10"
        >
          {TRUST_ITEMS.map((t) => (
            <div key={t} className="flex items-center gap-1.5 text-slate-500 text-xs">
              <Check className="w-3.5 h-3.5 text-green-500" />
              {t}
            </div>
          ))}
        </motion.div>
      </section>

      {/* How it works */}
      <section className="relative z-10 px-6 md:px-12 pb-24 max-w-5xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="mb-12 text-center"
        >
          <p className="text-indigo-400 text-xs uppercase tracking-widest font-medium mb-3">How it works</p>
          <h2 className="text-2xl md:text-3xl font-bold text-white">Simple, fast, and secure</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="rounded-2xl p-6 border border-white/6 hover:border-indigo-500/30 transition-colors duration-300"
              style={{ background: "rgba(255,255,255,0.03)" }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  {item.icon}
                </div>
                <span className="text-slate-700 font-bold text-2xl leading-none">{item.step}</span>
              </div>
              <h3 className="text-white font-semibold text-base mb-2">{item.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-6 px-6 text-center">
        <p className="text-slate-600 text-xs">Not affiliated with Epic Games or Fortnite · Built for players, by players</p>
      </footer>
    </div>
  );
}
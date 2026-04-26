import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, ArrowLeft, Search, Shield, DollarSign } from "lucide-react";
import CategorySection from "@/components/checker/CategorySection";
import ItemDetailModal, { getRarityPrice } from "@/components/checker/ItemDetailModal";

const FORTNITE_API = "https://fortnite-api.com/v2/cosmetics/br";

function getTypeFromTemplateId(templateId) {
  const lower = templateId.toLowerCase();
  if (lower.startsWith("athenacharacter:")) return "outfit";
  if (lower.startsWith("athenabackpack:")) return "backpack";
  if (lower.startsWith("athenafishingrode:") || lower.startsWith("athenafishingrod:") || lower.startsWith("athenapickaxe:")) return "pickaxe";
  if (lower.startsWith("athenaglider:")) return "glider";
  if (lower.startsWith("athenaDance:") || lower.startsWith("athenadance:")) return "emote";
  if (lower.startsWith("athenaspray:")) return "spray";
  if (lower.startsWith("athenatoy:")) return "toy";
  if (lower.startsWith("athenaitempwrap:")) return "wrap";
  if (lower.startsWith("athenaloadingscreen:")) return "loadingscreen";
  if (lower.startsWith("athenamusicpack:")) return "music";
  if (lower.startsWith("athenacontrail:") || lower.startsWith("athenaskystreak:")) return "contrail";
  if (lower.startsWith("banner:")) return "banner";
  if (lower.startsWith("athenacharm:")) return "charm";
  if (lower.startsWith("athenaemoji:")) return "emoji";
  if (lower.startsWith("athenapet:")) return "pet";
  return null;
}

function extractIdFromTemplateId(templateId) {
  const parts = templateId.split(":");
  return parts.length > 1 ? parts[1].toLowerCase() : templateId.toLowerCase();
}

const CATEGORY_LABELS = {
  outfit: "Outfits", backpack: "Back Blings", pickaxe: "Harvesting Tools",
  glider: "Gliders", emote: "Emotes", spray: "Sprays", toy: "Toys",
  wrap: "Wraps", loadingscreen: "Loading Screens", music: "Music Packs",
  contrail: "Contrails", charm: "Charms", banner: "Banners", emoji: "Emojis", pet: "Pets",
};

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cosmetics: rawCosmetics, displayName } = location.state || {};

  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [groupedCosmetics, setGroupedCosmetics] = useState({});
  const [totalCount, setTotalCount] = useState(0);
  const [accountValue, setAccountValue] = useState(0);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [allCosmetics, setAllCosmetics] = useState({});
  const [errorMsg, setErrorMsg] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    if (!rawCosmetics || rawCosmetics.length === 0) { navigate("/check"); return; }
    loadCosmeticsData();
  }, []);

  const loadCosmeticsData = async () => {
    setLoading(true);
    setProgress(0);
    setErrorMsg(null);

    setProgress(10);
    const res = await fetch(FORTNITE_API);
    setProgress(40);
    const json = await res.json();
    setProgress(60);
    if (json.status !== 200) { setErrorMsg("Failed to load cosmetic data."); setLoading(false); return; }

    const cosmeticMap = {};
    for (const c of json.data) cosmeticMap[c.id.toLowerCase()] = c;

    const owned = {};
    let count = 0;
    let totalValue = 0;

    for (const templateId of rawCosmetics) {
      const type = getTypeFromTemplateId(templateId);
      if (!type) continue;
      const itemId = extractIdFromTemplateId(templateId);
      const cosmetic = cosmeticMap[itemId];
      if (cosmetic) {
        const key = cosmetic.type?.value || type;
        if (!owned[key]) owned[key] = [];
        owned[key].push(cosmetic);
        totalValue += getRarityPrice(cosmetic);
        count++;
      } else {
        if (!owned[type]) owned[type] = [];
        const fallback = { id: itemId, name: itemId.replace(/_/g, " "), rarity: { value: "common", displayValue: "Common" }, images: {}, type: { value: type } };
        owned[type].push(fallback);
        totalValue += getRarityPrice(fallback);
        count++;
      }
    }

    setProgress(90);
    setAllCosmetics(owned);
    setGroupedCosmetics(owned);
    setTotalCount(count);
    setAccountValue(totalValue);
    setProgress(100);
    setTimeout(() => setLoading(false), 300);
  };

  useEffect(() => {
    if (!allCosmetics) return;
    const filtered = {};
    for (const [type, items] of Object.entries(allCosmetics)) {
      if (activeFilter !== "all" && type !== activeFilter) continue;
      const searched = search.trim() ? items.filter((i) => i.name?.toLowerCase().includes(search.toLowerCase())) : items;
      if (searched.length > 0) filtered[type] = searched;
    }
    setGroupedCosmetics(filtered);
  }, [search, activeFilter, allCosmetics]);

  const categoryTypes = Object.keys(allCosmetics);

  if (!rawCosmetics) return (
    <div className="min-h-screen flex items-center justify-center bg-[#0e1117]">
      <p className="text-slate-400 text-sm">Redirecting...</p>
    </div>
  );

  // Approx USD value (1000 V-Bucks = $7.99)
  const usdValue = ((accountValue / 1000) * 7.99).toFixed(2);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#0a0d14" }}>

      {/* Top bar */}
      <div className="bg-[#0d1117] border-b-2 border-indigo-700/60">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between">
          <button onClick={() => navigate("/")} className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors text-xs font-semibold uppercase tracking-wide">
            <ArrowLeft className="w-3.5 h-3.5" /> Home
          </button>
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-indigo-300 font-bold text-xs uppercase tracking-widest">Night Checker</span>
          </div>
        </div>
      </div>

      {/* Header banner */}
      <div className="bg-[#111827] border-b border-white/10">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
          <div>
            <h1 className="text-white font-bold text-2xl leading-tight">
              {displayName ? `${displayName}'s Locker` : "Your Locker"}
            </h1>
            {!loading && (
              <p className="text-slate-400 text-sm mt-0.5">{totalCount.toLocaleString()} cosmetics collected</p>
            )}
          </div>

          {/* Account Value */}
          {!loading && accountValue > 0 && (
            <div className="sm:ml-auto flex flex-col sm:flex-row gap-3">
              <div className="border border-yellow-500/40 bg-yellow-500/5 px-4 py-2.5 rounded-sm">
                <p className="text-yellow-400 text-[10px] font-bold uppercase tracking-widest mb-0.5">Est. Account Value</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-white font-bold text-xl">{accountValue.toLocaleString()}</span>
                  <span className="text-yellow-400 font-bold text-sm">V-Bucks</span>
                </div>
                <p className="text-slate-500 text-[10px] mt-0.5">≈ ${usdValue} USD</p>
              </div>
            </div>
          )}
        </div>

        {/* Search + filters */}
        {!loading && (
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 pb-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search cosmetics..."
                className="pl-9 pr-4 py-1.5 text-sm w-full sm:w-56 bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 rounded-none"
              />
            </div>
            <div className="flex gap-0 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
              {["all", ...categoryTypes].map((t) => (
                <button
                  key={t}
                  onClick={() => setActiveFilter(t)}
                  className="shrink-0 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border-b-2 transition-all duration-150 whitespace-nowrap"
                  style={activeFilter === t
                    ? { borderColor: "#6366f1", color: "#818cf8", background: "rgba(99,102,241,0.08)" }
                    : { borderColor: "transparent", color: "#475569", background: "transparent" }
                  }
                >
                  {t === "all" ? "All" : (CATEGORY_LABELS[t] || t.charAt(0).toUpperCase() + t.slice(1))}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6 w-full">
        {loading && (
          <div className="flex flex-col items-center justify-center py-40 gap-6">
            <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
            <div className="flex flex-col items-center gap-2 w-full max-w-sm">
              <div className="flex justify-between w-full text-xs text-slate-400 font-medium">
                <span>Loading your locker...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-indigo-500"
                  initial={{ width: "0%" }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </div>
              <p className="text-slate-500 text-xs">
                {progress < 40 ? "Connecting to Fortnite API..." : progress < 70 ? "Fetching cosmetic data..." : "Organizing your items..."}
              </p>
            </div>
          </div>
        )}

        {errorMsg && !loading && (
          <div className="flex flex-col items-center justify-center py-40 gap-4">
            <p className="text-red-400 text-sm">{errorMsg}</p>
            <button onClick={() => navigate("/check")} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition-colors uppercase tracking-wide">
              Try Again
            </button>
          </div>
        )}

        {!loading && !errorMsg && Object.keys(groupedCosmetics).length === 0 && (
          <div className="flex flex-col items-center justify-center py-40 gap-2">
            <p className="text-white font-medium">No cosmetics found</p>
            <p className="text-slate-500 text-sm">Try adjusting your search or filter.</p>
          </div>
        )}

        {!loading && !errorMsg && Object.keys(groupedCosmetics).length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <CategorySection
              groupedCosmetics={groupedCosmetics}
              displayName={displayName}
              onItemClick={setSelectedItem}
            />
          </motion.div>
        )}
      </div>

      {/* Item detail modal */}
      {selectedItem && (
        <ItemDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </div>
  );
}
import { X, Tag, Hash, Star } from "lucide-react";

// Standard Fortnite V-Buck prices by rarity
const RARITY_PRICE = {
  legendary: 2000,
  epic: 1500,
  rare: 1200,
  uncommon: 800,
  common: 500,
  marvel: 1500,
  icon: 1500,
  dc: 1500,
  gaminglegends: 1500,
  starwars: 1500,
  shadow: 1200,
  slurp: 1200,
  lavinagold: 2000,
  frosted: 1200,
};

const RARITY_BORDER = {
  legendary: "#c77d10",
  epic:      "#7b2fbf",
  rare:      "#2563eb",
  uncommon:  "#16a34a",
  common:    "#475569",
  marvel:    "#dc2626",
  icon:      "#0891b2",
  dc:        "#1d4ed8",
  gaminglegends: "#7c3aed",
};

export function getRarityPrice(item) {
  const rarityKey = (item.series?.backendValue?.replace("Series", "")?.toLowerCase()) || item.rarity?.value?.toLowerCase() || "common";
  return RARITY_PRICE[rarityKey] || 500;
}

export default function ItemDetailModal({ item, onClose }) {
  if (!item) return null;

  const rarityKey = (item.series?.backendValue?.replace("Series", "")?.toLowerCase()) || item.rarity?.value?.toLowerCase() || "common";
  const border = RARITY_BORDER[rarityKey] || RARITY_BORDER.common;
  const price = getRarityPrice(item);
  const image = item.images?.featured || item.images?.icon || item.images?.smallIcon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.85)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-none border-2 overflow-hidden"
        style={{ borderColor: border, background: "#0e1117" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top color bar */}
        <div className="h-1 w-full" style={{ background: border }} />

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10" style={{ background: "#141720" }}>
          <span className="text-white font-bold text-sm uppercase tracking-wider">Item Details</span>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Image */}
        <div className="relative flex justify-center items-center p-6" style={{ background: `linear-gradient(180deg, ${border}22 0%, #0e1117 100%)` }}>
          {image ? (
            <img src={image} alt={item.name} className="w-48 h-48 object-contain drop-shadow-2xl" />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center bg-white/5 border border-white/10">
              <span className="text-slate-500 text-sm">No Image</span>
            </div>
          )}
          <div className="absolute bottom-2 right-3 text-[10px] font-bold px-2 py-0.5 rounded-sm" style={{ background: border, color: "#000" }}>
            {item.rarity?.displayValue || "Common"}
          </div>
        </div>

        {/* Info */}
        <div className="px-5 pb-5 space-y-4">
          <div>
            <h2 className="text-white text-xl font-bold leading-tight">{item.name || "Unknown"}</h2>
            {item.description && (
              <p className="text-slate-400 text-sm mt-1 leading-relaxed">{item.description}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/5 border border-white/10 px-3 py-2.5 rounded-sm">
              <div className="flex items-center gap-1.5 mb-1">
                <Hash className="w-3 h-3 text-slate-500" />
                <span className="text-slate-500 text-[10px] uppercase tracking-wider font-semibold">Item ID</span>
              </div>
              <p className="text-slate-300 text-xs font-mono break-all">{item.id || "N/A"}</p>
            </div>

            <div className="bg-white/5 border border-white/10 px-3 py-2.5 rounded-sm">
              <div className="flex items-center gap-1.5 mb-1">
                <Tag className="w-3 h-3 text-slate-500" />
                <span className="text-slate-500 text-[10px] uppercase tracking-wider font-semibold">Type</span>
              </div>
              <p className="text-slate-300 text-xs capitalize">{item.type?.displayValue || item.type?.value || "Unknown"}</p>
            </div>
          </div>

          {/* Price */}
          <div className="border border-yellow-500/40 bg-yellow-500/5 px-4 py-3 rounded-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-400" />
              <span className="text-yellow-300 text-sm font-bold uppercase tracking-wide">Est. Value</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-white font-bold text-lg">{price.toLocaleString()}</span>
              <span className="text-yellow-400 font-bold text-sm">V-Bucks</span>
            </div>
          </div>

          {item.set?.value && (
            <p className="text-slate-500 text-xs">Set: <span className="text-slate-300">{item.set.value}</span></p>
          )}
        </div>
      </div>
    </div>
  );
}
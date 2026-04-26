import { motion } from "framer-motion";

const RARITY_BG = {
  legendary: "linear-gradient(160deg, #5c3a00 0%, #2a1a00 100%)",
  epic:      "linear-gradient(160deg, #3b1f5c 0%, #1a0b2e 100%)",
  rare:      "linear-gradient(160deg, #0f2a5c 0%, #061226 100%)",
  uncommon:  "linear-gradient(160deg, #0e3322 0%, #041510 100%)",
  common:    "linear-gradient(160deg, #252535 0%, #111118 100%)",
  marvel:    "linear-gradient(160deg, #5c0a0a 0%, #280303 100%)",
  icon:      "linear-gradient(160deg, #003a4a 0%, #001520 100%)",
  dc:        "linear-gradient(160deg, #0d1a3a 0%, #040a18 100%)",
  gaminglegends: "linear-gradient(160deg, #2a0a4a 0%, #100320 100%)",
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

export default function CosmeticCard({ item, index, onClick }) {
  const rarityKey = (item.series?.backendValue?.replace("Series", "")?.toLowerCase()) || item.rarity?.value?.toLowerCase() || "common";
  const bg = RARITY_BG[rarityKey] || RARITY_BG.common;
  const border = RARITY_BORDER[rarityKey] || RARITY_BORDER.common;
  const image = item.images?.icon || item.images?.smallIcon;

  const hasOGStyle = item.variants?.some(
    (v) => v.options?.some(
      (o) =>
        o.name?.toLowerCase().includes("og") ||
        o.tag?.toLowerCase().includes("og") ||
        o.name?.toLowerCase().includes("original") ||
        o.name?.toLowerCase().includes("chapter 1") ||
        o.name?.toLowerCase().includes("classic")
    )
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: Math.min(index * 0.01, 0.4), duration: 0.2 }}
      onClick={() => onClick && onClick(item)}
      className="relative flex flex-col overflow-hidden cursor-pointer group"
      style={{ background: bg, border: `2px solid ${border}55` }}
      title={item.name}
    >
      {/* Rarity top bar */}
      <div className="h-1 w-full" style={{ background: border }} />

      {/* Image area */}
      <div className="relative aspect-square overflow-hidden">
        {image ? (
          <img
            src={image}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-white/5">
            <span className="text-slate-600 text-xs">No image</span>
          </div>
        )}

        {hasOGStyle && (
          <div className="absolute top-1 right-1 bg-yellow-400 text-black text-[9px] font-black px-1 py-0.5 leading-none">
            OG
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-200 flex items-center justify-center">
          <span className="text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/60 px-2 py-1">
            VIEW
          </span>
        </div>
      </div>

      {/* Name + rarity */}
      <div className="px-1.5 py-1.5 bg-black/50">
        <p className="text-white text-[11px] font-semibold leading-tight line-clamp-1">{item.name || "Unknown"}</p>
        <p className="text-[10px] mt-0.5" style={{ color: border }}>{item.rarity?.displayValue || "Common"}</p>
      </div>
    </motion.div>
  );
}
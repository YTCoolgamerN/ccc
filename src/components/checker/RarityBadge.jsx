export const RARITY_CONFIG = {
  legendary: {
    label: "Legendary",
    border: "border-yellow-400",
    bg: "bg-yellow-400/20",
    text: "text-yellow-400",
    glow: "shadow-yellow-500/30",
    gradient: "from-yellow-600/30 to-yellow-800/10",
  },
  epic: {
    label: "Epic",
    border: "border-purple-500",
    bg: "bg-purple-500/20",
    text: "text-purple-400",
    glow: "shadow-purple-500/30",
    gradient: "from-purple-600/30 to-purple-800/10",
  },
  rare: {
    label: "Rare",
    border: "border-blue-400",
    bg: "bg-blue-400/20",
    text: "text-blue-400",
    glow: "shadow-blue-500/30",
    gradient: "from-blue-600/30 to-blue-800/10",
  },
  uncommon: {
    label: "Uncommon",
    border: "border-green-400",
    bg: "bg-green-400/20",
    text: "text-green-400",
    glow: "shadow-green-500/30",
    gradient: "from-green-600/30 to-green-800/10",
  },
  common: {
    label: "Common",
    border: "border-gray-400",
    bg: "bg-gray-400/20",
    text: "text-gray-400",
    glow: "shadow-gray-500/30",
    gradient: "from-gray-600/20 to-gray-800/10",
  },
  marvel: {
    label: "Marvel Series",
    border: "border-orange-400",
    bg: "bg-orange-400/20",
    text: "text-orange-400",
    glow: "shadow-orange-500/30",
    gradient: "from-orange-600/30 to-orange-800/10",
  },
  dc: {
    label: "DC Series",
    border: "border-blue-400",
    bg: "bg-blue-400/20",
    text: "text-blue-400",
    glow: "shadow-blue-500/30",
    gradient: "from-blue-600/30 to-blue-800/10",
  },
  icon: {
    label: "Icon Series",
    border: "border-cyan-400",
    bg: "bg-cyan-400/20",
    text: "text-cyan-400",
    glow: "shadow-cyan-500/30",
    gradient: "from-cyan-600/30 to-cyan-800/10",
  },
  gaminglegends: {
    label: "Gaming Legends",
    border: "border-purple-500",
    bg: "bg-purple-500/20",
    text: "text-purple-400",
    glow: "shadow-purple-500/30",
    gradient: "from-purple-600/30 to-purple-800/10",
  },
  starwars: {
    label: "Star Wars",
    border: "border-yellow-400",
    bg: "bg-yellow-400/20",
    text: "text-yellow-400",
    glow: "shadow-yellow-500/30",
    gradient: "from-yellow-600/30 to-yellow-800/10",
  },
  shadow: {
    label: "Shadow Series",
    border: "border-gray-400",
    bg: "bg-gray-400/20",
    text: "text-gray-400",
    glow: "shadow-gray-500/30",
    gradient: "from-gray-600/20 to-gray-800/10",
  },
  slurp: {
    label: "Slurp Series",
    border: "border-cyan-400",
    bg: "bg-cyan-400/20",
    text: "text-cyan-400",
    glow: "shadow-cyan-500/30",
    gradient: "from-cyan-600/30 to-cyan-800/10",
  },
  lavinagold: {
    label: "Lava Series",
    border: "border-orange-400",
    bg: "bg-orange-400/20",
    text: "text-orange-400",
    glow: "shadow-orange-500/30",
    gradient: "from-orange-600/30 to-orange-800/10",
  },
  frosted: {
    label: "Frozen Series",
    border: "border-cyan-400",
    bg: "bg-cyan-400/20",
    text: "text-cyan-400",
    glow: "shadow-cyan-500/30",
    gradient: "from-cyan-600/30 to-cyan-800/10",
  },
};

export function getRarityConfig(rarityValue) {
  return RARITY_CONFIG[rarityValue?.toLowerCase()] || RARITY_CONFIG.common;
}

export default function RarityBadge({ rarity }) {
  const cfg = getRarityConfig(rarity);
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded text-xs font-bold font-orbitron border ${cfg.border} ${cfg.bg} ${cfg.text}`}
    >
      {cfg.label}
    </span>
  );
}
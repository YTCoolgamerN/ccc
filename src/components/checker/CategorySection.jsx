import CosmeticCard from "./CosmeticCard";
import DownloadCollageButton from "./DownloadCollageButton";

const CATEGORY_LABELS = {
  outfit: "Outfits",
  backpack: "Back Blings",
  pickaxe: "Harvesting Tools",
  glider: "Gliders",
  emote: "Emotes",
  spray: "Sprays",
  toy: "Toys",
  wrap: "Wraps",
  loadingscreen: "Loading Screens",
  music: "Music Packs",
  pet: "Pets",
  contrail: "Contrails",
  banner: "Banners",
  charm: "Charms",
  emoji: "Emojis",
  item: "Items",
};

const CATEGORY_ORDER = [
  "outfit", "backpack", "pickaxe", "glider", "emote", "wrap",
  "spray", "toy", "contrail", "loadingscreen", "music", "charm",
  "banner", "emoji", "pet", "item",
];

const RARITY_ORDER = [
  "legendary", "epic", "rare", "uncommon", "common",
  "marvel", "dc", "icon", "gaminglegends", "starwars",
  "shadow", "slurp", "lavinagold", "frosted",
];

function sortByRarity(items) {
  return [...items].sort((a, b) => {
    const aRarity = a.rarity?.value?.toLowerCase() || "common";
    const bRarity = b.rarity?.value?.toLowerCase() || "common";
    const aOrder = RARITY_ORDER.indexOf(aRarity);
    const bOrder = RARITY_ORDER.indexOf(bRarity);
    return (aOrder === -1 ? 99 : aOrder) - (bOrder === -1 ? 99 : bOrder);
  });
}

export default function CategorySection({ groupedCosmetics, displayName, onItemClick }) {
  const orderedTypes = [
    ...CATEGORY_ORDER.filter((t) => groupedCosmetics[t]),
    ...Object.keys(groupedCosmetics).filter((t) => !CATEGORY_ORDER.includes(t)),
  ];

  return (
    <div className="space-y-10">
      {orderedTypes.map((type) => {
        const items = sortByRarity(groupedCosmetics[type]);
        const label = CATEGORY_LABELS[type] || type.charAt(0).toUpperCase() + type.slice(1);
        return (
          <section key={type}>
            <div className="flex items-center gap-3 mb-3">
              <h2 className="font-bold text-white text-sm uppercase tracking-widest border-l-4 border-indigo-500 pl-3">{label}</h2>
              <span className="text-slate-500 text-xs">({items.length})</span>
              <div className="flex-1 h-px bg-white/8" />
              <DownloadCollageButton items={items} categoryLabel={label} displayName={displayName} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 2xl:grid-cols-9 gap-2">
              {items.map((item, idx) => (
                <CosmeticCard key={item.id} item={item} index={idx} onClick={onItemClick} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
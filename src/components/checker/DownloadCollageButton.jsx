import { useState } from "react";
import { Download, Loader2 } from "lucide-react";

const ITEM_SIZE = 160;
const COLS = 8;
const PADDING = 16;
const LABEL_HEIGHT = 36;
const HEADER_HEIGHT = 56;
const BG_COLOR = "#0c1220";
const CARD_COLOR = "#141c2e";

export default function DownloadCollageButton({ items, categoryLabel, displayName }) {
  const [generating, setGenerating] = useState(false);

  const handleDownload = async () => {
    setGenerating(true);

    // Filter items that have images
    const itemsWithImages = items.filter((i) => i.images?.icon || i.images?.smallIcon);
    if (itemsWithImages.length === 0) { setGenerating(false); return; }

    const cols = Math.min(COLS, itemsWithImages.length);
    const rows = Math.ceil(itemsWithImages.length / cols);
    const canvasW = cols * (ITEM_SIZE + PADDING) + PADDING;
    const canvasH = HEADER_HEIGHT + rows * (ITEM_SIZE + LABEL_HEIGHT + PADDING) + PADDING;

    const canvas = document.createElement("canvas");
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext("2d");

    // Background
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Header
    ctx.fillStyle = "#818cf8";
    ctx.font = "bold 22px system-ui, sans-serif";
    ctx.fillText(`${displayName ? displayName + "'s " : ""}${categoryLabel}`, PADDING, 36);
    ctx.fillStyle = "#475569";
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillText(`${itemsWithImages.length} items · nightchecker.app`, canvasW - 220, 36);

    // Load and draw each item
    await Promise.all(
      itemsWithImages.map((item, idx) => {
        return new Promise((resolve) => {
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          const x = PADDING + col * (ITEM_SIZE + PADDING);
          const y = HEADER_HEIGHT + row * (ITEM_SIZE + LABEL_HEIGHT + PADDING);

          // Card background
          ctx.fillStyle = CARD_COLOR;
          roundRect(ctx, x, y, ITEM_SIZE, ITEM_SIZE + LABEL_HEIGHT, 10);

          const imgUrl = item.images?.icon || item.images?.smallIcon;
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => {
            // Draw image centered
            const padding = 8;
            ctx.drawImage(img, x + padding, y + padding, ITEM_SIZE - padding * 2, ITEM_SIZE - padding * 2);

            // Label
            ctx.fillStyle = "#e2e8f0";
            ctx.font = "bold 11px system-ui, sans-serif";
            const name = item.name || "";
            const maxW = ITEM_SIZE - 8;
            const truncated = truncateText(ctx, name, maxW);
            ctx.fillText(truncated, x + 4, y + ITEM_SIZE + 18);

            // Rarity dot
            const rarityColor = getRarityColor(item.rarity?.value);
            ctx.fillStyle = rarityColor;
            ctx.beginPath();
            ctx.arc(x + 6, y + ITEM_SIZE + 30, 3, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#64748b";
            ctx.font = "10px system-ui, sans-serif";
            ctx.fillText(item.rarity?.displayValue || "Common", x + 14, y + ITEM_SIZE + 33);

            resolve();
          };
          img.onerror = () => {
            ctx.fillStyle = "#1e293b";
            ctx.fillText("?", x + ITEM_SIZE / 2 - 4, y + ITEM_SIZE / 2);
            resolve();
          };
          img.src = imgUrl;
        });
      })
    );

    // Download
    const link = document.createElement("a");
    link.download = `${categoryLabel.toLowerCase().replace(/\s+/g, "-")}-locker.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setGenerating(false);
  };

  return (
    <button
      onClick={handleDownload}
      disabled={generating}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 disabled:opacity-50"
      style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", color: "#818cf8" }}
      title={`Download ${categoryLabel} as image`}
    >
      {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
      {generating ? "Generating..." : "Download"}
    </button>
  );
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
}

function truncateText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let truncated = text;
  while (ctx.measureText(truncated + "…").width > maxWidth && truncated.length > 0) {
    truncated = truncated.slice(0, -1);
  }
  return truncated + "…";
}

function getRarityColor(rarity) {
  const map = {
    legendary: "#f59e0b", epic: "#a855f7", rare: "#3b82f6",
    uncommon: "#22c55e", common: "#94a3b8", marvel: "#ef4444",
    icon: "#06b6d4", dc: "#3b82f6", gaminglegends: "#a855f7",
  };
  return map[rarity?.toLowerCase()] || "#94a3b8";
}
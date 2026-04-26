import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const DISCORD_TOKEN = Deno.env.get('DISCORD_BOT_TOKEN');
const FORTNITE_API = "https://fortnite-api.com/v2/cosmetics/br";

const ITEM_SIZE = 160;
const COLS = 8;
const PADDING = 16;
const LABEL_HEIGHT = 36;
const HEADER_HEIGHT = 56;
const BG_COLOR = "#0c1220";
const CARD_COLOR = "#141c2e";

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

function getRarityColor(rarity) {
  const map = {
    legendary: "#f59e0b", epic: "#a855f7", rare: "#3b82f6",
    uncommon: "#22c55e", common: "#94a3b8", marvel: "#ef4444",
    icon: "#06b6d4", dc: "#3b82f6", gaminglegends: "#a855f7",
  };
  return map[rarity?.toLowerCase()] || "#94a3b8";
}

function truncateText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let truncated = text;
  while (ctx.measureText(truncated + "…").width > maxWidth && truncated.length > 0) {
    truncated = truncated.slice(0, -1);
  }
  return truncated + "…";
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

async function generateCollage(items, categoryLabel, displayName) {
  const itemsWithImages = items.filter((i) => i.images?.icon || i.images?.smallIcon);
  if (itemsWithImages.length === 0) return null;

  const cols = Math.min(COLS, itemsWithImages.length);
  const rows = Math.ceil(itemsWithImages.length / cols);
  const canvasW = cols * (ITEM_SIZE + PADDING) + PADDING;
  const canvasH = HEADER_HEIGHT + rows * (ITEM_SIZE + LABEL_HEIGHT + PADDING) + PADDING;

  const canvas = new OffscreenCanvas(canvasW, canvasH);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = BG_COLOR;
  ctx.fillRect(0, 0, canvasW, canvasH);

  ctx.fillStyle = "#818cf8";
  ctx.font = "bold 22px system-ui, sans-serif";
  ctx.fillText(`${displayName ? displayName + "'s " : ""}${categoryLabel}`, PADDING, 36);
  ctx.fillStyle = "#475569";
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText(`${itemsWithImages.length} items · nightchecker.app`, canvasW - 220, 36);

  await Promise.all(
    itemsWithImages.map((item, idx) => {
      return new Promise((resolve) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = PADDING + col * (ITEM_SIZE + PADDING);
        const y = HEADER_HEIGHT + row * (ITEM_SIZE + LABEL_HEIGHT + PADDING);

        ctx.fillStyle = CARD_COLOR;
        roundRect(ctx, x, y, ITEM_SIZE, ITEM_SIZE + LABEL_HEIGHT, 10);

        const imgUrl = item.images?.icon || item.images?.smallIcon;
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          const padding = 8;
          ctx.drawImage(img, x + padding, y + padding, ITEM_SIZE - padding * 2, ITEM_SIZE - padding * 2);

          ctx.fillStyle = "#e2e8f0";
          ctx.font = "bold 11px system-ui, sans-serif";
          const name = item.name || "";
          const maxW = ITEM_SIZE - 8;
          const truncated = truncateText(ctx, name, maxW);
          ctx.fillText(truncated, x + 4, y + ITEM_SIZE + 18);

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
        img.onerror = () => resolve();
        img.src = imgUrl;
      });
    })
  );

  return canvas.convertToBlob();
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { session_id, display_name, grouped_cosmetics } = await req.json();

    // Get Discord session
    const sessions = await base44.asServiceRole.entities.DiscordSession.filter({ session_id });
    if (!sessions || sessions.length === 0) {
      return Response.json({ error: "Session not found" }, { status: 404 });
    }

    const session = sessions[0];
    const discordUserId = session.discord_user_id;

    // Update session status
    await base44.asServiceRole.entities.DiscordSession.update(session.id, {
      status: "completed",
      fortnite_display_name: display_name
    });

    // Create DM channel
    const dmRes = await fetch(`https://discord.com/api/v10/users/${discordUserId}/channels`, {
      method: "POST",
      headers: { "Authorization": `Bot ${DISCORD_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({})
    });

    const dmData = await dmRes.json();
    const channelId = dmData.id;

    // Send thank you message
    await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
      method: "POST",
      headers: { "Authorization": `Bot ${DISCORD_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        content: `🎉 **Thanks for logging in, ${display_name}!**\n\nYour Fortnite locker is being processed. Here are your cosmetics organized by category:`
      })
    });

    // Generate and send collages for each category
    if (grouped_cosmetics) {
      const CATEGORY_ORDER = [
        "outfit", "backpack", "pickaxe", "glider", "emote", "wrap",
        "spray", "toy", "contrail", "loadingscreen", "music", "charm",
        "banner", "emoji", "pet", "item",
      ];

      const CATEGORY_LABELS = {
        outfit: "Outfits", backpack: "Back Blings", pickaxe: "Harvesting Tools",
        glider: "Gliders", emote: "Emotes", spray: "Sprays", toy: "Toys",
        wrap: "Wraps", loadingscreen: "Loading Screens", music: "Music Packs",
        contrail: "Contrails", charm: "Charms", banner: "Banners", emoji: "Emojis", pet: "Pets",
      };

      const orderedTypes = [
        ...CATEGORY_ORDER.filter((t) => grouped_cosmetics[t]),
        ...Object.keys(grouped_cosmetics).filter((t) => !CATEGORY_ORDER.includes(t)),
      ];

      for (const type of orderedTypes) {
        const items = grouped_cosmetics[type];
        const label = CATEGORY_LABELS[type] || type.charAt(0).toUpperCase() + type.slice(1);
        
        if (items && items.length > 0) {
          try {
            const blob = await generateCollage(items, label, display_name);
            if (blob) {
              const buffer = await blob.arrayBuffer();
              const formData = new FormData();
              formData.append("file", new File([buffer], `${type}-collage.png`, { type: "image/png" }));
              formData.append("payload_json", JSON.stringify({
                content: `**${label}** (${items.length} items)`
              }));

              await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
                method: "POST",
                headers: { "Authorization": `Bot ${DISCORD_TOKEN}` },
                body: formData
              });
            }
          } catch (err) {
            console.error(`Failed to generate collage for ${type}:`, err);
          }
        }
      }
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
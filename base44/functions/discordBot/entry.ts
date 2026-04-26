import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { RESTPostAPIApplicationCommandsJSONBody } from 'npm:discord-api-types@0.37.88';

const DISCORD_TOKEN = Deno.env.get('DISCORD_BOT_TOKEN');
const APP_URL = Deno.env.get('APP_URL') || 'https://night-vault-view.base44.app';
const DISCORD_PUBLIC_KEY = Deno.env.get('DISCORD_PUBLIC_KEY');

async function registerCommands(botToken, appId) {
  const response = await fetch(`https://discord.com/api/v10/applications/${appId}/commands`, {
    method: 'POST',
    headers: { 'Authorization': `Bot ${botToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'check',
      description: 'Check your Fortnite locker',
      options: [
        {
          type: 1,
          name: 'locker',
          description: 'View your Fortnite cosmetics collection'
        }
      ]
    })
  });
  return response.json();
}

async function verifyDiscordSignature(req, body) {
  const signature = req.headers.get('x-signature-ed25519');
  const timestamp = req.headers.get('x-signature-timestamp');

  if (!signature || !timestamp || !DISCORD_PUBLIC_KEY) return false;

  try {
    const encoder = new TextEncoder();
    const message = encoder.encode(timestamp + body);
    const publicKeyBytes = new Uint8Array(DISCORD_PUBLIC_KEY.match(/[a-f0-9]{2}/gi).map(x => parseInt(x, 16)));
    const signatureBytes = new Uint8Array(signature.match(/[a-f0-9]{2}/gi).map(x => parseInt(x, 16)));

    const publicKey = await crypto.subtle.importKey(
      'raw',
      publicKeyBytes,
      { name: 'Ed25519' },
      false,
      ['verify']
    );

    return await crypto.subtle.verify('Ed25519', publicKey, signatureBytes, message);
  } catch {
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const body = await req.text();
    const bodyData = JSON.parse(body);

    // Handle ping verification from Discord FIRST (immediate response)
    if (bodyData.type === 1) {
      return Response.json({ type: 1 });
    }

    // Verify Discord signature
    const isValid = await verifyDiscordSignature(req, body);
    if (!isValid) {
      return Response.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const base44 = createClientFromRequest(req);

    // Handle slash command
    if (bodyData.type === 2 && bodyData.data?.name === 'check' && bodyData.data?.options?.[0]?.name === 'locker') {
      const userId = bodyData.member?.user?.id;
      const sessionId = crypto.randomUUID();
      const loginUrl = `${APP_URL}/check?discord_session=${sessionId}`;

      // Respond to Discord immediately
      const response = Response.json({
        type: 4,
        data: {
          content: `🔗 **Click below to log in with Epic Games:**\n${loginUrl}\n\nOnce you authenticate, your locker will be sent here automatically!`,
          flags: 64 // Ephemeral (only visible to you)
        }
      });

      // Store session in background (don't wait)
      base44.asServiceRole.entities.DiscordSession.create({
        discord_user_id: userId,
        session_id: sessionId,
        status: 'pending'
      });

      return response;
    }

    return Response.json({ error: 'Unknown command' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
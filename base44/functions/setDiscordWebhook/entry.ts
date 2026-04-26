import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const DISCORD_TOKEN = Deno.env.get('DISCORD_BOT_TOKEN');
const APP_URL = 'https://night-vault-view.base44.app';
const CLIENT_ID = '1496551166400794725';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.email !== 'antoniobaker1277@gmail.com') {
      return Response.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const webhookUrl = `${APP_URL}/api/functions/discordBot`;

    const updateRes = await fetch(`https://discord.com/api/v10/applications/${CLIENT_ID}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bot ${DISCORD_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        interactions_endpoint_url: webhookUrl,
      }),
    });

    const data = await updateRes.json();

    if (!updateRes.ok) {
      return Response.json({ error: 'Failed to set webhook URL', details: data }, { status: 500 });
    }

    return Response.json({
      success: true,
      message: 'Interactions endpoint URL set successfully',
      webhookUrl: webhookUrl,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
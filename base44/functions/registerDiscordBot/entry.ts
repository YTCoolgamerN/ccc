import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const DISCORD_TOKEN = Deno.env.get('DISCORD_BOT_TOKEN');

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    // Only allow admin email
    if (user?.email !== 'antoniobaker1277@gmail.com') {
      return Response.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Get bot info from Discord to get the application ID
    const botUserRes = await fetch('https://discord.com/api/v10/oauth2/applications/@me', {
      headers: {
        'Authorization': `Bot ${DISCORD_TOKEN}`,
      },
    });

    const botUser = await botUserRes.json();
    if (!botUserRes.ok) {
      return Response.json({ error: 'Failed to get bot info', details: botUser }, { status: 500 });
    }

    const botId = botUser.id;

    // Register the slash command
    const discordRes = await fetch(`https://discord.com/api/v10/applications/${botId}/commands`, {
      method: 'POST',
      headers: {
        'Authorization': `Bot ${DISCORD_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'check',
        description: 'Check your Fortnite locker',
        options: [
          {
            type: 1,
            name: 'locker',
            description: 'View your Fortnite cosmetics collection',
          },
        ],
      }),
    });

    const commandData = await discordRes.json();

    if (!discordRes.ok) {
      return Response.json({ error: 'Failed to register command', details: commandData }, { status: 500 });
    }

    return Response.json({
      success: true,
      message: 'Discord slash command registered successfully',
      commandId: commandData.id,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
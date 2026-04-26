// Epic Games Device Code OAuth flow for Fortnite locker checker
// Uses the Switch client token (public, widely used in open source Fortnite tools)
const SWITCH_TOKEN = "OThmN2U0MmMyZTNhNGY4NmE3NGViNDNmYmI0MWVkMzk6MGEyNDQ5YTItMDAxYS00NTFlLWFmZWMtM2U4MTI5MDFjNGQ3";

Deno.serve(async (req) => {
  try {
    const { action, device_code, access_token, account_id } = await req.json();

    if (action === "start") {
      // Step 1: Get client credentials access token
      const tokenRes = await fetch(
        "https://account-public-service-prod.ol.epicgames.com/account/api/oauth/token",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `basic ${SWITCH_TOKEN}`,
          },
          body: "grant_type=client_credentials",
        }
      );
      const tokenData = await tokenRes.json();
      if (!tokenData.access_token) {
        return Response.json({ error: "Failed to get client token", details: tokenData }, { status: 500 });
      }

      // Step 2: Create device code
      const deviceRes = await fetch(
        "https://account-public-service-prod03.ol.epicgames.com/account/api/oauth/deviceAuthorization",
        {
          method: "POST",
          headers: {
            Authorization: `bearer ${tokenData.access_token}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );
      const deviceData = await deviceRes.json();
      if (!deviceData.device_code) {
        return Response.json({ error: "Failed to create device code", details: deviceData }, { status: 500 });
      }

      return Response.json({
        device_code: deviceData.device_code,
        verification_uri: deviceData.verification_uri_complete,
        expires_in: deviceData.expires_in,
        interval: deviceData.interval || 5,
      });
    }

    if (action === "poll") {
      // Step 3: Poll for completion
      const pollRes = await fetch(
        "https://account-public-service-prod03.ol.epicgames.com/account/api/oauth/token",
        {
          method: "POST",
          headers: {
            Authorization: `basic ${SWITCH_TOKEN}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: `grant_type=device_code&device_code=${encodeURIComponent(device_code)}`,
        }
      );

      if (pollRes.status === 200) {
        const authData = await pollRes.json();
        return Response.json({
          status: "complete",
          access_token: authData.access_token,
          account_id: authData.account_id,
          display_name: authData.displayName,
        });
      } else {
        const errData = await pollRes.json();
        // "authorization_pending" is normal while waiting
        if (errData.errorCode === "errors.com.epicgames.account.oauth.authorization_pending") {
          return Response.json({ status: "pending" });
        }
        return Response.json({ status: "error", error: errData.errorCode || "unknown error" });
      }
    }

    if (action === "get_locker") {
      // Step 4: Query Athena profile (actual locker)
      const profileRes = await fetch(
        `https://fngw-mcp-gc-livefn.ol.epicgames.com/fortnite/api/game/v2/profile/${account_id}/client/QueryProfile?profileId=athena&rvn=-1`,
        {
          method: "POST",
          headers: {
            Authorization: `bearer ${access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
        }
      );

      if (profileRes.status !== 200) {
        const err = await profileRes.json();
        return Response.json({ error: "Failed to get profile", details: err }, { status: 500 });
      }

      const profileData = await profileRes.json();
      const items = profileData?.profileChanges?.[0]?.profile?.items || {};

      // Extract all cosmetic templateIds
      const cosmetics = Object.values(items).map((item) => item.templateId);

      return Response.json({ status: "ok", cosmetics });
    }

    return Response.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
# Viber Channel Plugin for OpenClaw

Connect your OpenClaw agent to Viber via the Bot API.

## Features

- ✅ **Send messages** (text, images, video, files)
- ✅ **Receive messages** via webhook (fixed version)
- ✅ **Inline keyboard buttons**
- ✅ **Webhook signature verification** (HMAC-SHA256)
- ✅ **Allowlist-based access control**
- ✅ **Conversation started handling**

## What Was Fixed

The original plugin from [patrickrkahn/openclaw-channel-viber](https://github.com/patrickrkahn/openclaw-channel-viber) had the following issues:

### 1. Missing `defineBundledChannelEntry` (Entry Point Contract)
The original `index.ts` exported the plugin object directly. OpenClaw's channel plugin system requires the entry point to use `defineBundledChannelEntry()` from `openclaw/plugin-sdk/channel-entry-contract`.

**Fix:** Wrapped the plugin with `defineBundledChannelEntry()`.

### 2. Missing `registerFull` for HTTP Route Registration
The original plugin had no HTTP handler for the Viber webhook endpoint (`/webhooks/viber`). Incoming Viber messages had nowhere to go.

**Fix:** Added `registerFull(api)` callback with `api.registerHttpRoute()` to register the webhook handler.

### 3. Use `message.body` instead of `message.text` for Inbound Context
The original `index.js` attempted to pass the message text via `message.text` in `buildChannelInboundEventContext`. But the function reads from `message.body` or `message.rawBody`.

**Fix:** Pass `body`, `rawBody`, and `bodyForAgent` fields instead of just `text`.

### 4. Missing `channelConfigs` in Plugin Manifest
The `openclaw.plugin.json` was missing `channelConfigs` metadata.

**Fix:** Added `channelConfigs` section to the plugin manifest.

### 5. Webhook Registration Status Check
The Viber API returns `status: 1` on success, but the original code only checked for `status === 0`.

**Fix:** Added `status === 1` as an additional success condition.

## Prerequisites

1. Create a Viber Bot at [Viber Partners](https://partners.viber.com/)
2. Get your bot authentication token
3. OpenClaw installed and running
4. A public HTTPS URL (for the webhook) — e.g., using nginx reverse proxy

## Installation

```bash
# From GitHub (recommended - includes all fixes)
openclaw plugins install https://github.com/patrickrkahn/openclaw-channel-viber

# Or clone and build locally
git clone https://github.com/patrickrkahn/openclaw-channel-viber
cd openclaw-channel-viber
npm install
npm run build
openclaw plugins install .
```

## Configuration

Add to your OpenClaw config:

```yaml
channels:
  viber:
    accounts:
      - token: "YOUR_VIBER_BOT_TOKEN"
        webhookUrl: "https://your-domain.com/webhooks/viber"
        name: "My Bot"
        avatar: "https://example.com/avatar.jpg"
        allowList:
          - "viber-user-id-1"
```

Or via the CLI:

```bash
openclaw config set channels.viber.accounts[0].token "YOUR_TOKEN"
openclaw config set channels.viber.accounts[0].webhookUrl "https://your-domain.com/webhooks/viber"
openclaw config set channels.viber.accounts[0].name "Rook"
openclaw config set channels.viber.enabled true
```

### Setting Up the Webhook

The Viber API requires a `set_webhook` call (done automatically on startup). If needed manually:

```bash
curl -X POST https://chatapi.viber.com/pa/set_webhook \
  -H "Content-Type: application/json" \
  -H "X-Viber-Auth-Token: YOUR_BOT_TOKEN" \
  -d '{
    "url": "https://your-domain.com/webhooks/viber",
    "send_name": true,
    "event_types": ["delivered", "seen", "failed", "subscribed", "unsubscribed", "conversation_started"]
  }'
```

## How It Works

1. **Webhook Registration**: On startup, the plugin registers your webhook URL with the Viber API
2. **HTTP Route**: The fixed version registers `POST /webhooks/viber` on the OpenClaw gateway
3. **Incoming Messages**: Viber sends webhook events → gateway verifies signature → builds inbound context → dispatches to agent
4. **Outgoing Messages**: Agent replies are sent via the Viber Bot API via the outbound adapter

## License

MIT

// Gateway adapter for Viber channel

import type {
  ChannelGatewayAdapter,
  ChannelGatewayContext,
} from "openclaw/plugin-sdk";
import type { ResolvedViberAccount } from "./types.js";
import { setWebhook } from "./api.js";
import { verifySignature, parseWebhookEvent, isMessageEvent, isConversationStarted, extractMessageText } from "./webhook.js";

export const gatewayAdapter: ChannelGatewayAdapter<ResolvedViberAccount> = {
  async startAccount(ctx: ChannelGatewayContext<ResolvedViberAccount>): Promise<void> {
    const { account, log, abortSignal, setStatus, getStatus, cfg, channelRuntime } = ctx;

    if (!account.token) {
      log?.error?.("Viber bot token is not configured");
      return;
    }

    // Register webhook if URL is configured
    if (account.webhookUrl) {
      try {
        const result = await setWebhook(
          account.token,
          account.webhookUrl,
          ["message", "subscribed", "unsubscribed", "conversation_started"],
          abortSignal,
        );
        if (result.status === 0) {
          log?.info?.(`Viber webhook registered: ${account.webhookUrl}`);
        } else {
          log?.error?.(`Failed to register Viber webhook: ${result.status_message}`);
        }
      } catch (err) {
        log?.error?.(`Failed to register Viber webhook: ${err}`);
      }
    }

    // Update status
    const snapshot = getStatus();
    setStatus({
      ...snapshot,
      running: true,
      connected: true,
      lastStartAt: Date.now(),
    });

    // Register webhook HTTP handler if channelRuntime is available
    // The actual HTTP handler registration depends on OpenClaw's plugin HTTP system
    // External plugins use registerPluginHttpRoute or registerWebhookTarget

    // Keep alive until abort
    await new Promise<void>((resolve) => {
      abortSignal.addEventListener("abort", () => resolve(), { once: true });
    });
  },

  async stopAccount(ctx: ChannelGatewayContext<ResolvedViberAccount>): Promise<void> {
    const { account, log, setStatus, getStatus } = ctx;

    // Remove webhook
    if (account.token) {
      try {
        const { removeWebhook } = await import("./api.js");
        await removeWebhook(account.token);
        log?.info?.("Viber webhook removed");
      } catch (err) {
        log?.warn?.(`Failed to remove Viber webhook: ${err}`);
      }
    }

    const snapshot = getStatus();
    setStatus({
      ...snapshot,
      running: false,
      connected: false,
      lastStopAt: Date.now(),
    });
  },
};

/**
 * Handle an incoming Viber webhook request.
 * This is intended to be called from the HTTP handler registered with OpenClaw.
 */
export async function handleWebhookRequest(params: {
  body: string;
  signature: string;
  token: string;
  allowList?: string[];
}): Promise<{
  ok: boolean;
  senderId?: string;
  senderName?: string;
  text?: string;
  event?: string;
  mediaUrl?: string;
  mediaType?: string;
}> {
  const { body, signature, token, allowList } = params;

  // Verify signature
  if (!verifySignature(body, token, signature)) {
    return { ok: false };
  }

  // Parse event
  const event = parseWebhookEvent(body);
  if (!event) {
    return { ok: false };
  }

  // Handle message events
  if (isMessageEvent(event)) {
    const senderId = event.sender!.id;

    // Check allowlist
    if (allowList && allowList.length > 0 && !allowList.includes(senderId)) {
      return { ok: false };
    }

    const text = extractMessageText(event);
    const mediaUrl = event.message?.media;
    const mediaType = event.message?.type;

    return {
      ok: true,
      senderId,
      senderName: event.sender!.name,
      text,
      event: "message",
      mediaUrl,
      mediaType,
    };
  }

  // Handle conversation_started
  if (isConversationStarted(event)) {
    return {
      ok: true,
      senderId: event.user!.id,
      senderName: event.user!.name,
      text: "",
      event: "conversation_started",
    };
  }

  // Other events (delivered, seen, etc.) — acknowledge but don't process
  return { ok: true, event: event.event };
}

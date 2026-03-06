// Outbound adapter for Viber channel

import type {
  ChannelOutboundAdapter,
  ChannelOutboundContext,
} from "openclaw/plugin-sdk";
import { sendMessage } from "./api.js";
import { markdownToViber } from "./markdown.js";
import { buildMediaMessage } from "./media.js";
import { configAdapter } from "./config.js";

const VIBER_MAX_TEXT_LENGTH = 7000;

function chunkText(text: string, limit: number): string[] {
  if (text.length <= limit) return [text];
  const chunks: string[] = [];
  let remaining = text;
  while (remaining.length > 0) {
    if (remaining.length <= limit) {
      chunks.push(remaining);
      break;
    }
    let splitIdx = remaining.lastIndexOf("\n", limit);
    if (splitIdx <= 0) splitIdx = remaining.lastIndexOf(" ", limit);
    if (splitIdx <= 0) splitIdx = limit;
    chunks.push(remaining.slice(0, splitIdx));
    remaining = remaining.slice(splitIdx).trimStart();
  }
  return chunks;
}

export const outboundAdapter: ChannelOutboundAdapter = {
  deliveryMode: "direct",
  textChunkLimit: VIBER_MAX_TEXT_LENGTH,
  chunker: chunkText,
  chunkerMode: "text",

  async sendText(ctx: ChannelOutboundContext) {
    const account = configAdapter.resolveAccount(ctx.cfg, ctx.accountId);
    const text = markdownToViber(ctx.text);

    const chunks = chunkText(text, VIBER_MAX_TEXT_LENGTH);
    let lastToken: number | undefined;

    for (const chunk of chunks) {
      const result = await sendMessage(account.token, {
        receiver: ctx.to,
        type: "text",
        text: chunk,
        sender: account.name ? { name: account.name, avatar: account.avatar } : undefined,
      });
      lastToken = result.message_token;
    }

    return {
      messageId: lastToken ? String(lastToken) : undefined,
    } as never;
  },

  async sendMedia(ctx: ChannelOutboundContext) {
    const account = configAdapter.resolveAccount(ctx.cfg, ctx.accountId);

    if (!ctx.mediaUrl) {
      return { messageId: undefined } as never;
    }

    const msg = buildMediaMessage(
      ctx.to,
      ctx.mediaUrl,
      ctx.text,
      account.name,
      account.avatar,
    );

    const result = await sendMessage(account.token, msg);

    return {
      messageId: result.message_token ? String(result.message_token) : undefined,
    } as never;
  },
};

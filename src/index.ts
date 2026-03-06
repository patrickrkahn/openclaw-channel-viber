// Main entry point — exports the ChannelPlugin

export { viberPlugin } from "./plugin.js";
export { viberPlugin as default } from "./plugin.js";

// Re-export types for consumers
export type {
  ViberAccountConfig,
  ViberChannelConfig,
  ResolvedViberAccount,
  ViberWebhookEvent,
  ViberMessage,
  ViberUser,
  ViberKeyboard,
  ViberKeyboardButton,
} from "./types.js";

// Re-export utilities
export { sendMessage, getAccountInfo, setWebhook, removeWebhook } from "./api.js";
export { verifySignature, parseWebhookEvent } from "./webhook.js";
export { handleWebhookRequest } from "./gateway.js";
export { markdownToViber } from "./markdown.js";
export { resolveMediaType, buildMediaMessage } from "./media.js";

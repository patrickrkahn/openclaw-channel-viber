// Media upload/download handling for Viber

import type { ViberSendMessageParams } from "./types.js";

/**
 * Viber doesn't have a media upload API — media is sent as URLs.
 * The bot must provide publicly accessible URLs for media.
 */

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp"];
const VIDEO_EXTENSIONS = [".mp4", ".mov", ".avi", ".mkv", ".webm"];

/**
 * Determine the Viber message type based on the media URL.
 */
export function resolveMediaType(url: string): "picture" | "video" | "file" {
  const lower = url.toLowerCase().split("?")[0] ?? "";
  if (IMAGE_EXTENSIONS.some((ext) => lower.endsWith(ext))) return "picture";
  if (VIDEO_EXTENSIONS.some((ext) => lower.endsWith(ext))) return "video";
  return "file";
}

/**
 * Build a Viber send_message payload for a media URL.
 */
export function buildMediaMessage(
  receiver: string,
  mediaUrl: string,
  text?: string,
  senderName?: string,
  senderAvatar?: string,
): ViberSendMessageParams {
  const type = resolveMediaType(mediaUrl);

  const base: ViberSendMessageParams = {
    receiver,
    type,
    sender: senderName ? { name: senderName, avatar: senderAvatar } : undefined,
  };

  switch (type) {
    case "picture":
      return { ...base, media: mediaUrl, text: text ?? "" };
    case "video":
      return { ...base, media: mediaUrl, size: 0, text: text ?? "" };
    case "file":
      return {
        ...base,
        media: mediaUrl,
        size: 0,
        file_name: extractFileName(mediaUrl),
        text: undefined,
      };
  }
}

function extractFileName(url: string): string {
  const path = new URL(url).pathname;
  const segments = path.split("/");
  return segments[segments.length - 1] ?? "file";
}

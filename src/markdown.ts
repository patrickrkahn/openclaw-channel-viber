// Markdown to Viber-compatible text conversion
// Viber supports limited formatting — mostly plain text.

/**
 * Convert OpenClaw markdown to Viber-friendly plain text.
 * Viber doesn't support markdown in messages, so we strip/convert formatting.
 */
export function markdownToViber(text: string): string {
  let result = text;

  // Convert bold **text** or __text__ to *text*
  result = result.replace(/\*\*(.+?)\*\*/g, "*$1*");
  result = result.replace(/__(.+?)__/g, "*$1*");

  // Convert italic *text* (single) — leave as-is, Viber doesn't render it
  // but it's readable

  // Convert strikethrough ~~text~~ to ~text~
  result = result.replace(/~~(.+?)~~/g, "~$1~");

  // Convert inline code `text` — leave backticks for readability
  // Convert code blocks ```text``` — leave as-is

  // Convert headers # to text with emphasis
  result = result.replace(/^#{1,6}\s+(.+)$/gm, "*$1*");

  // Convert links [text](url) to "text (url)"
  result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)");

  // Convert images ![alt](url) to "[Image: alt] url"
  result = result.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, "[Image: $1] $2");

  // Convert horizontal rules
  result = result.replace(/^[-*_]{3,}$/gm, "————————");

  // Convert blockquotes > text to "| text"
  result = result.replace(/^>\s?(.+)$/gm, "│ $1");

  // Convert unordered lists - item to • item
  result = result.replace(/^[-*+]\s+/gm, "• ");

  return result;
}

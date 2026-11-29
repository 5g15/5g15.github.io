const ALLOWED_SCHEMES = new Set(["https:", "http:", "mailto:"]);
const SAFE_HASH_PATTERN = /^#[A-Za-z0-9_-]*$/;

/**
 * Fail-closed URL sanitizer for anchor href sinks.
 * Permits only safe in-page hashes, root-relative paths (not protocol-relative //),
 * and explicit http:, https:, or mailto: URLs. Rejects javascript:, data:, vbscript:,
 * control characters, and malformed URLs.
 */
export function safeHref(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "#";

  // Reject ASCII control characters that can smuggle schemes in legacy parsers.
  for (let i = 0; i < trimmed.length; i++) {
    const code = trimmed.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return "#";
  }

  if (SAFE_HASH_PATTERN.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (ALLOWED_SCHEMES.has(parsed.protocol)) {
      return parsed.href;
    }
  } catch {
    // Malformed URL — fail closed
  }

  return "#";
}

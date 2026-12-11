export interface ResolvedPaymentLink {
  href: string;
  displayUrl: string;
  label: string;
}

const DISPLAY_MAX_LENGTH = 64;

function normalizePaymentUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;

  let candidate = trimmed;
  if (candidate.startsWith("//")) {
    candidate = `https:${candidate}`;
  } else if (!hasExplicitScheme(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname || !(url.hostname.includes(".") || url.hostname === "localhost")) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

function hasExplicitScheme(value: string): boolean {
  if (value.includes("://")) return true;
  // e.g. "javascript:..." or "http:example.com" — a scheme-like prefix
  // with no dot before the colon. "pay.example.com:8080" is host:port, not a scheme.
  const match = value.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
  return Boolean(match && !match[1].includes("."));
}

export function getPaymentLinkError(rawUrl: string): string | null {
  if (!rawUrl.trim()) return null;
  return normalizePaymentUrl(rawUrl)
    ? null
    : "Enter a valid payment link starting with https:// (or leave empty).";
}

export function truncateUrlForDisplay(url: string): string {
  if (url.length <= DISPLAY_MAX_LENGTH) return url;
  return `${url.slice(0, DISPLAY_MAX_LENGTH - 1)}…`;
}

export function resolvePaymentLink(
  rawUrl: string,
  rawLabel: string
): ResolvedPaymentLink | null {
  const href = normalizePaymentUrl(rawUrl);
  if (!href) return null;
  return {
    href,
    displayUrl: truncateUrlForDisplay(href),
    label: rawLabel.trim() || "Pay Online",
  };
}

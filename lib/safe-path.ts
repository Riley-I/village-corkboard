const BASE = "http://internal.invalid";

// Only allows paths within this site, so a crafted link can't send
// someone to another website after they sign in.
export function safePath(value: unknown, fallback = "/"): string {
  if (typeof value !== "string" || !value.startsWith("/")) {
    return fallback;
  }

  try {
    const url = new URL(value, BASE);
    const path = url.pathname + url.search;

    return url.origin === BASE && !path.startsWith("//") ? path : fallback;
  } catch {
    return fallback;
  }
}

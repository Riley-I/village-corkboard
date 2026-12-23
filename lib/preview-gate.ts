import { NextResponse, type NextRequest } from "next/server";

/**
 * Open to everyone while the rest of the site is password protected:
 * the homepage and privacy page, plus the files browsers and search
 * engines ask for.
 */
const PUBLIC_PATHS = new Set([
  "/",
  "/privacy",
  "/robots.txt",
  "/manifest.webmanifest",
]);

/**
 * A simple password prompt for the site while it's in development.
 * It is on only when PREVIEW_PASSWORD is set; remove that variable to
 * open the site to everyone. Any username is accepted.
 */
export function previewGate(request: NextRequest): NextResponse | null {
  const password = process.env.PREVIEW_PASSWORD;

  if (!password) {
    return null;
  }

  // Only reading is public. Forms and actions still need the password.
  const isRead = request.method === "GET" || request.method === "HEAD";

  if (isRead && PUBLIC_PATHS.has(request.nextUrl.pathname)) {
    return null;
  }

  const header = request.headers.get("authorization") ?? "";

  if (header.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      const given = decoded.slice(decoded.indexOf(":") + 1);

      if (constantTimeEqual(given, password)) {
        return null;
      }
    } catch {
      // A malformed header is treated like a wrong password.
    }
  }

  // Links on the homepage load other pages in the background. Those
  // requests get a plain refusal, so visitors only see the password
  // prompt when they actually open a protected page.
  // Browsers say what each request is for; only opening a page counts.
  const dest = request.headers.get("sec-fetch-dest");
  const isBackground = dest !== null && dest !== "document";

  return new NextResponse("This site is in development.", {
    status: 401,
    headers: {
      ...(isBackground
        ? {}
        : { "WWW-Authenticate": 'Basic realm="Village Corkboard preview", charset="UTF-8"' }),
      "Cache-Control": "no-store",
    },
  });
}

// Compares every character, so the time taken doesn't reveal how much matched.
function constantTimeEqual(a: string, b: string) {
  const length = Math.max(a.length, b.length);
  let difference = a.length ^ b.length;

  for (let i = 0; i < length; i++) {
    difference |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }

  return difference === 0;
}

import type { NextConfig } from "next";

const allowIndexing = process.env.ALLOW_INDEXING === "true";

const securityHeaders = [
  // Stop other sites from showing this one in a frame (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  // Don't let browsers guess file types.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Send only the site name, not full addresses, to other sites.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Always use HTTPS. Subdomains are left out so cPanel and mail hosts keep working.
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  // Until launch, ask search engines not to list anything, images included.
  ...(allowIndexing ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    serverActions: {
      // Four photos, already shrunk in the browser. Vercel allows 4.5 MB.
      bodySizeLimit: "4mb",
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;

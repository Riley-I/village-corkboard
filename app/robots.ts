import type { MetadataRoute } from "next";

/**
 * Crawling is always allowed, even before launch: search engines have to
 * open a page to see its noindex. That is set in app/layout.tsx and
 * next.config.ts, and stays on until ALLOW_INDEXING=true.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" } };
}

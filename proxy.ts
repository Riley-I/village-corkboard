import type { NextRequest } from "next/server";

import { previewGate } from "@/lib/preview-gate";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return previewGate(request) ?? updateSession(request);
}

export const config = {
  // Every page, including robots.txt and the manifest. Only built scripts,
  // styles and images are skipped.
  matcher: [
    "/((?!_next/static|_next/image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};

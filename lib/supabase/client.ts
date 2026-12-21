import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "@/types/database";

// Sessions live in HttpOnly cookies, so this client always acts as a
// signed-out visitor. Use the server client for anything personal.
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}
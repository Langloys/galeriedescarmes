import { createBrowserClient } from "@supabase/ssr";

// Client utilisé dans les composants "use client" (formulaires, upload, etc.)
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

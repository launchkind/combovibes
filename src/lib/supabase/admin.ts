import { createClient } from "@supabase/supabase-js";

// Service role client — SERVER ONLY. Never expose to browser.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      global: {
        // Next.js 14 saves fetch results for up to a year by default, which would
        // serve old prices, stock and payment statuses. Always ask the database.
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
      },
    }
  );
}

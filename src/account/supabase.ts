import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * The keys come from the build (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). Without them the whole
 * feature does not exist: no client, no button, no request – and the library is never even fetched,
 * because it is imported only inside the function below (ADR-009).
 */
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Whether this build can sign anyone in at all. */
export const CAN_SIGN_IN = Boolean(url && key);

let client: SupabaseClient | null = null;

/** The one client of this build, fetched and made when it is first needed. `null` without keys. */
export async function supabase(): Promise<SupabaseClient | null> {
  if (!url || !key) {
    return null;
  }
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js');
    client ??= createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } });
  }
  return client;
}

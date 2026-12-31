import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * The keys come from the build (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). Without them the whole
 * feature does not exist: no client, no button, no request. That is the default – a checkout, the Docker
 * image and the apps run exactly as they did before accounts (ADR-009).
 */
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Whether this build can sign anyone in at all. */
export const CAN_SIGN_IN = Boolean(url && key);

let client: SupabaseClient | null = null;

/** The one client of this build, made when it is first needed. `null` when the build has no keys. */
export function supabase(): SupabaseClient | null {
  if (!url || !key) {
    return null;
  }
  client ??= createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } });
  return client;
}

/// <reference types="vite/client" />

/** The keys of the build. Both missing means the app has no accounts at all (ADR-009). */
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

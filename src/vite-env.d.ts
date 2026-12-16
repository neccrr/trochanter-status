/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ENABLE_LIVE_PROBES?: string;
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_BLACKWALL_PING_URL?: string;
  readonly VITE_AI_CHAT_HEALTH_URL?: string;
  readonly VITE_MATERI_SYNC_STATUS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

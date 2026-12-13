import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const envMeta = (import.meta.env ?? {}) as Record<string, string | undefined>;

const rawViteUrl = (envMeta.VITE_SUPABASE_URL ?? '').trim();
const rawViteKey = (
  envMeta.VITE_SUPABASE_ANON_KEY ??
  envMeta.VITE_SUPABASE_PUBLISHABLE_KEY ??
  envMeta.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY ??
  ''
).trim();

function isValidSupabaseUrl(value: string): boolean {
  if (!value || value.includes('YOUR_PROJECT_REF')) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidPublicKey(value: string): boolean {
  if (!value || value.includes('YOUR_SUPABASE_ANON_KEY')) return false;
  if (/^sb_secret_/i.test(value)) return false;
  return value.length >= 20;
}

const DEFAULT_UNCONFIGURED_MESSAGE =
  'Supabase credentials were not found in the active runtime environment. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or SUPABASE_URL and SUPABASE_ANON_KEY / SUPABASE_PUBLISHABLE_KEY) in Settings > Secrets, then reload.';

function buildClient(url: string, key: string): SupabaseClient {
  return createClient(url.replace(/\/+$/, ''), key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
  });
}

let clientInstance: SupabaseClient | null =
  isValidSupabaseUrl(rawViteUrl) && isValidPublicKey(rawViteKey)
    ? buildClient(rawViteUrl, rawViteKey)
    : null;

let runtimeConfigMessage: string | null = clientInstance ? null : DEFAULT_UNCONFIGURED_MESSAGE;
let bootstrapPromise: Promise<SupabaseClient | null> | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  return clientInstance;
}

export function getIsSupabaseConfigured(): boolean {
  return clientInstance !== null;
}

export function getSupabaseConfigMessage(): string | null {
  return clientInstance ? null : runtimeConfigMessage;
}

export async function ensureSupabaseClient(): Promise<{
  client: SupabaseClient | null;
  configured: boolean;
  configMessage: string | null;
}> {
  if (clientInstance) {
    return { client: clientInstance, configured: true, configMessage: null };
  }

  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      try {
        const res = await fetch('/api/supabase/config', { cache: 'no-store' });
        if (!res.ok) {
          return null;
        }
        const payload = (await res.json()) as {
          configured?: boolean;
          url?: string | null;
          anonKey?: string | null;
        };

        if (
          payload.configured &&
          typeof payload.url === 'string' &&
          typeof payload.anonKey === 'string' &&
          isValidSupabaseUrl(payload.url) &&
          isValidPublicKey(payload.anonKey)
        ) {
          clientInstance = buildClient(payload.url, payload.anonKey);
          runtimeConfigMessage = null;
          return clientInstance;
        }
      } catch {
        // Leave client null and surface clear configuration guidance
      }
      return null;
    })();
  }

  const resolved = await bootstrapPromise;
  return {
    client: resolved,
    configured: resolved !== null,
    configMessage: resolved ? null : runtimeConfigMessage,
  };
}

/**
 * Only allow safe HTTP/HTTPS avatar URLs to prevent unsafe scheme injection.
 */
export function sanitizeAvatarUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

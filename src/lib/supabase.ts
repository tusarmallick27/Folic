import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawViteUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const rawViteKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY ??
  ''
).trim();

function isServiceRoleOrSecretKey(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/^sb_secret_/i.test(trimmed)) return true;
  const parts = trimmed.split('.');
  if (parts.length === 3) {
    try {
      const payloadJson = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
      const payload = JSON.parse(payloadJson) as { role?: unknown };
      return payload.role === 'service_role';
    } catch {
      return false;
    }
  }
  return false;
}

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
  if (isServiceRoleOrSecretKey(value)) return false;
  return value.length >= 20;
}

const DEFAULT_UNCONFIGURED_MESSAGE =
  'Supabase configuration is missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (frontend) or SUPABASE_URL and SUPABASE_ANON_KEY / SUPABASE_PUBLISHABLE_KEY (backend), then redeploy.';

function computeStaticDiagnostic(): string | null {
  const urlValid = isValidSupabaseUrl(rawViteUrl);
  const keyValid = isValidPublicKey(rawViteKey);
  if (urlValid && keyValid) return null;

  if (rawViteKey && isServiceRoleOrSecretKey(rawViteKey)) {
    return 'A secret/service_role key was placed in VITE_SUPABASE_ANON_KEY. Replace it with your public anon or publishable key.';
  }
  if (rawViteUrl && !urlValid && !rawViteUrl.includes('YOUR_PROJECT_REF')) {
    return 'VITE_SUPABASE_URL is not a valid https://<project-ref>.supabase.co URL.';
  }
  return DEFAULT_UNCONFIGURED_MESSAGE;
}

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

let runtimeConfigMessage: string | null = clientInstance ? null : computeStaticDiagnostic();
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
          runtimeConfigMessage =
            'Supabase frontend variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) were not bundled and /api/supabase/config returned HTTP ' +
            res.status +
            '. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel Environment Variables and redeploy.';
          return null;
        }

        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          runtimeConfigMessage =
            'Supabase frontend variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are not configured in this build. Add them in Vercel Environment Variables and redeploy.';
          return null;
        }

        const payload = (await res.json()) as {
          configured?: boolean;
          diagnosticMessage?: string | null;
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

        runtimeConfigMessage = payload.diagnosticMessage || DEFAULT_UNCONFIGURED_MESSAGE;
      } catch {
        runtimeConfigMessage =
          'Could not reach /api/supabase/config and VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not present in this build.';
      }
      return null;
    })();
  }

  const resolved = await bootstrapPromise;
  if (!resolved) {
    // Allow future retries when modal reopens or network recovers
    bootstrapPromise = null;
  }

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

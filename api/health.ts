import type { IncomingMessage, ServerResponse } from 'http';
import { resolveServerSupabaseConfig, sendJson } from '../server/folicBackend';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const cfg = resolveServerSupabaseConfig();
  sendJson(res, 200, { ok: true, supabaseConfigured: cfg.isConfigured }, true);
}

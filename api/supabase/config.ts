import type { IncomingMessage, ServerResponse } from 'http';
import { resolveServerSupabaseConfig, sendJson } from '../../server/folicBackend';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const cfg = resolveServerSupabaseConfig();
  sendJson(
    res,
    200,
    {
      configured: cfg.isConfigured,
      hasUrl: cfg.hasUrl,
      hasKey: cfg.hasKey,
      diagnosticMessage: cfg.diagnosticMessage,
      url: cfg.isConfigured ? cfg.url : null,
      anonKey: cfg.isConfigured ? cfg.anonKey : null,
      urlSource: cfg.urlSource,
      keySource: cfg.keySource,
      detectedEnvNames: cfg.detectedEnvNames,
    },
    true
  );
}

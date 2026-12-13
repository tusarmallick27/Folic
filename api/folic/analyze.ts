import type { IncomingMessage, ServerResponse } from 'http';
import {
  mapGeminiError,
  readIncomingJsonBody,
  runFolicAnalyze,
  sendJson,
  verifySupabaseBearerToken,
} from '../../server/folicBackend';

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const auth = await verifySupabaseBearerToken(req.headers.authorization);
  if (!auth.ok) {
    sendJson(res, auth.status, { error: auth.error });
    return;
  }

  try {
    const body = await readIncomingJsonBody(req);
    const result = await runFolicAnalyze(body);
    sendJson(res, 200, result);
  } catch (error) {
    const mapped = mapGeminiError(error);
    sendJson(res, mapped.status, { error: mapped.message });
  }
}

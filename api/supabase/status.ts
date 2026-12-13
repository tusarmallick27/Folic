import type { IncomingMessage, ServerResponse } from 'http';
import { getSupabaseStatusReport, sendJson } from '../../server/folicBackend';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }
  const status = await getSupabaseStatusReport();
  sendJson(res, 200, status, true);
}

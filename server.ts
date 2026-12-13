import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  getSupabaseStatusReport,
  mapGeminiError,
  resolveServerSupabaseConfig,
  runFolicAction,
  runFolicAnalyze,
  runFolicChat,
  verifySupabaseBearerToken,
} from './server/folicBackend.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function verifySupabaseRequestAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const result = await verifySupabaseBearerToken(req.headers.authorization);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  next();
}

async function createAppServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    const cfg = resolveServerSupabaseConfig();
    res.json({
      ok: true,
      supabaseConfigured: cfg.isConfigured,
    });
  });

  // Public Supabase client bootstrap (only ever exposes public URL and anon/publishable key)
  app.get('/api/supabase/config', (_req, res) => {
    const cfg = resolveServerSupabaseConfig();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      configured: cfg.isConfigured,
      hasUrl: cfg.hasUrl,
      hasKey: cfg.hasKey,
      diagnosticMessage: cfg.diagnosticMessage,
      url: cfg.isConfigured ? cfg.url : null,
      anonKey: cfg.isConfigured ? cfg.anonKey : null,
      urlSource: cfg.urlSource,
      keySource: cfg.keySource,
      detectedEnvNames: cfg.detectedEnvNames,
    });
  });

  // Live Supabase project readiness check (auth health, Google OAuth provider flag, tables, bucket)
  app.get('/api/supabase/status', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const report = await getSupabaseStatusReport();
    res.json(report);
  });

  app.use('/api/folic', verifySupabaseRequestAuth);

  // 1. Analyze uploaded PDF: brief overview + 4 grounded suggested questions
  app.post('/api/folic/analyze', async (req, res) => {
    try {
      const result = await runFolicAnalyze(req.body);
      res.json(result);
    } catch (error) {
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 2. Grounded Document Chat with page citations
  app.post('/api/folic/chat', async (req, res) => {
    try {
      const result = await runFolicChat(req.body);
      res.json(result);
    } catch (error) {
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 3. Quick Actions: summarize | quiz | flashcards | keypoints | explain_simply
  app.post('/api/folic/action', async (req, res) => {
    try {
      const result = await runFolicAction(req.body);
      res.json(result);
    } catch (error) {
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`FOLIC server listening on http://0.0.0.0:${port}`);
  });
}

createAppServer().catch((err) => {
  console.error('Failed to start FOLIC server:', err);
  process.exit(1);
});

import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fetchTtsAudioBuffer } from './server/ttsHelper.js';

function parseRequestTarget(rawUrl: string): {
  pathname: string;
  params: Record<string, string>;
} {
  const qIndex = rawUrl.indexOf('?');
  const pathname = qIndex >= 0 ? rawUrl.slice(0, qIndex) : rawUrl;
  const params: Record<string, string> = {};
  if (qIndex >= 0) {
    const query = rawUrl.slice(qIndex + 1);
    for (const part of query.split('&')) {
      if (!part) continue;
      const eq = part.indexOf('=');
      const key = eq >= 0 ? part.slice(0, eq) : part;
      const val = eq >= 0 ? part.slice(eq + 1) : '';
      try {
        params[decodeURIComponent(key)] = decodeURIComponent(val.replace(/\+/g, ' '));
      } catch {
        params[key] = val;
      }
    }
  }
  return { pathname, params };
}

function kisanhisabDevBackendPlugin(): Plugin {
  return {
    name: 'kisanhisab-dev-backend',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawReq = req as { url?: string; method?: string };
        const rawUrl = rawReq.url || '';
        if (!rawUrl.startsWith('/api/')) {
          next();
          return;
        }

        const { pathname, params } = parseRequestTarget(rawUrl);

        if (pathname === '/api/health' && rawReq.method === 'GET') {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ status: 'ok', mode: 'vite-dev-middleware' }));
          return;
        }

        if (pathname === '/api/tts' && rawReq.method === 'GET') {
          const lang = params.lang || 'hi';
          const text = (params.text || '').trim();
          if (!text) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'Missing required "text" query parameter.' }));
            return;
          }

          try {
            const audioBuffer = await fetchTtsAudioBuffer(text, lang);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'audio/mpeg');
            res.setHeader('Content-Length', String(audioBuffer.length));
            res.setHeader('Cache-Control', 'public, max-age=86400');
            res.end(audioBuffer);
          } catch (err) {
            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(
              JSON.stringify({
                error: 'TTS synthesis failed upstream.',
                detail: err instanceof Error ? err.message : 'Unknown error',
              })
            );
          }
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), kisanhisabDevBackendPlugin()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
  },
});

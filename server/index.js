import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateIndianMobile } from './phoneValidation.js';
import { fetchTtsAudioBuffer } from './ttsHelper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const SALES_FILE = path.join(DATA_DIR, 'sales.json');
const PORT = Number(process.env.PORT) || 3000;
const MAX_BODY_BYTES = 2 * 1024 * 1024;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

let writeQueue = Promise.resolve();

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

async function ensureDataStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(SALES_FILE);
  } catch {
    await fs.writeFile(SALES_FILE, '{}', 'utf8');
  }
}

async function readSalesMap() {
  await ensureDataStore();
  try {
    const raw = await fs.readFile(SALES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

async function writePhoneSales(phoneDigits, salesArray) {
  const task = writeQueue.then(async () => {
    const current = await readSalesMap();
    current[phoneDigits] = salesArray;
    const tempFile = `${SALES_FILE}.tmp`;
    await fs.writeFile(tempFile, JSON.stringify(current, null, 2), 'utf8');
    await fs.rename(tempFile, SALES_FILE);
  });
  writeQueue = task.catch(() => {});
  return task;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8').trim();
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

async function handleApi(req, res, requestUrl) {
  const { pathname, searchParams } = requestUrl;

  if (pathname === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, { status: 'ok', mode: 'docker-node-backend' });
    return;
  }

  if (pathname === '/api/tts' && req.method === 'GET') {
    const lang = searchParams.get('lang') || 'hi';
    const text = (searchParams.get('text') || '').trim();
    if (!text) {
      sendJson(res, 400, { error: 'Missing required "text" query parameter.' });
      return;
    }

    try {
      const audioBuffer = await fetchTtsAudioBuffer(text, lang);
      res.writeHead(200, {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(audioBuffer.length),
        'Cache-Control': 'public, max-age=86400',
      });
      res.end(audioBuffer);
    } catch (err) {
      sendJson(res, 502, {
        error: 'TTS synthesis failed upstream.',
        detail: err instanceof Error ? err.message : 'Unknown error',
      });
    }
    return;
  }

  if (pathname === '/api/sales') {
    const phoneParam = searchParams.get('phone') || '';
    const validation = validateIndianMobile(phoneParam);
    if (!validation.valid) {
      sendJson(res, 400, {
        error: validation.reason,
        code: validation.code,
      });
      return;
    }

    if (req.method === 'GET') {
      const map = await readSalesMap();
      const sales = Array.isArray(map[validation.digits]) ? map[validation.digits] : [];
      sendJson(res, 200, { phone: validation.digits, sales });
      return;
    }

    if (req.method === 'PUT') {
      try {
        const body = await readJsonBody(req);
        const list = Array.isArray(body)
          ? body
          : Array.isArray(body?.sales)
          ? body.sales
          : null;

        if (!list) {
          sendJson(res, 400, { error: 'Expected JSON array or { sales: [...] } body.' });
          return;
        }

        await writePhoneSales(validation.digits, list);
        sendJson(res, 200, { ok: true, phone: validation.digits, count: list.length });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Invalid request body';
        const status = message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
        sendJson(res, status, { error: message });
      }
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  sendJson(res, 404, { error: 'API route not found.' });
}

async function serveStatic(req, res, pathname) {
  let decodedPath = '/';
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }

  const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const resolvedPath = path.resolve(DIST_DIR, relativePath);

  // Prevent path traversal outside dist/
  if (!resolvedPath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  let fileToServe = resolvedPath;
  try {
    const stat = await fs.stat(fileToServe);
    if (stat.isDirectory()) {
      fileToServe = path.join(fileToServe, 'index.html');
    }
    await fs.access(fileToServe);
  } catch {
    // SPA fallback to dist/index.html
    fileToServe = path.join(DIST_DIR, 'index.html');
  }

  try {
    const data = await fs.readFile(fileToServe);
    const ext = path.extname(fileToServe).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const isHashedAsset =
      fileToServe.includes(`${path.sep}assets${path.sep}`) && ext !== '.html';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': String(data.length),
      'Cache-Control': isHashedAsset
        ? 'public, max-age=31536000, immutable'
        : 'no-cache',
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Build output not found. Run npm run build first.');
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const host = req.headers.host || `localhost:${PORT}`;
    const requestUrl = new URL(req.url || '/', `http://${host}`);

    if (requestUrl.pathname.startsWith('/api/')) {
      await handleApi(req, res, requestUrl);
      return;
    }

    await serveStatic(req, res, requestUrl.pathname);
  } catch (err) {
    sendJson(res, 500, {
      error: 'Internal server error',
      detail: err instanceof Error ? err.message : 'Unknown error',
    });
  }
});

ensureDataStore()
  .catch(() => {})
  .finally(() => {
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`KisanHisab server listening on http://0.0.0.0:${PORT}`);
    });
  });

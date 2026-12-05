import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
import fs from 'fs';
import type { IncomingMessage, ServerResponse } from 'http';

const CACHED_DIR = path.resolve(__dirname, 'src/demo/cached');
const CACHE_KEY = /^[a-z0-9][a-z0-9.-]{0,79}$/;
const MAX_CACHE_BODY = 1_000_000;
/** Browser identity headers that must not reach Anthropic. */
const STRIPPED_HEADERS = ['origin', 'referer', 'cookie', 'authorization'];

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

/** A page on another origin must not be able to spend the key or write files through the dev server. */
function isCrossOrigin(req: IncomingMessage): boolean {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    return new URL(origin).host !== req.headers.host;
  } catch {
    return true;
  }
}

function readBody(req: IncomingMessage, limit: number): Promise<string> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

/**
 * Dev-server side of the Claude gateway:
 * - GET  /api/claude/status  -> { configured } so the UI can skip a call that cannot succeed
 * - POST /api/claude         -> guarded here, then forwarded by the proxy rule below
 * - POST /api/demo-cache     -> saves a live answer as the fallback file for its key
 */
function claudeGateway(apiKey: string): Plugin {
  return {
    name: 'claude-gateway',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url ?? '').split('?')[0];

        if (url === '/api/claude/status') {
          return sendJson(res, 200, { configured: apiKey !== '' });
        }

        if (url === '/api/claude') {
          if (isCrossOrigin(req)) return sendJson(res, 403, { error: 'cross-origin request refused' });
          if (apiKey === '') return sendJson(res, 503, { error: 'ANTHROPIC_API_KEY is not set in frontend/.env.local' });
          return next();
        }

        if (url === '/api/demo-cache') {
          if (req.method !== 'POST') return sendJson(res, 405, { error: 'POST only' });
          if (isCrossOrigin(req)) return sendJson(res, 403, { error: 'cross-origin request refused' });
          readBody(req, MAX_CACHE_BODY)
            .then((raw) => {
              const body = JSON.parse(raw) as { key?: unknown; answer?: unknown };
              if (typeof body.key !== 'string' || !CACHE_KEY.test(body.key)) {
                return sendJson(res, 400, { error: 'key must match [a-z0-9.-]' });
              }
              if (body.answer === undefined || body.answer === null) {
                return sendJson(res, 400, { error: 'answer is required' });
              }
              fs.mkdirSync(CACHED_DIR, { recursive: true });
              fs.writeFileSync(path.join(CACHED_DIR, `${body.key}.json`), JSON.stringify(body.answer, null, 2) + '\n');
              return sendJson(res, 200, { saved: `src/demo/cached/${body.key}.json` });
            })
            .catch(() => sendJson(res, 400, { error: 'invalid request body' }));
          return;
        }

        next();
      });
    },
    // Saving a fallback must not reload the page that is showing the live answer.
    handleHotUpdate({ file }) {
      if (path.normalize(file).startsWith(CACHED_DIR + path.sep)) return [];
    },
  };
}

export default defineConfig(({ mode }) => {
  // Third argument '' loads variables without the VITE_ prefix. They stay in this
  // Node process: only VITE_-prefixed variables are ever exposed to browser code.
  const env = loadEnv(mode, __dirname, '');
  const apiKey = (env.ANTHROPIC_API_KEY ?? '').trim();
  const anthropicBase = (env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com').replace(/\/+$/, '');
  const anthropicVersion = env.ANTHROPIC_VERSION || '2023-06-01';

  return {
    plugins: [
      react(),
      claudeGateway(apiKey),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
        manifest: {
          name: 'Coffee Quality Management',
          short_name: 'CoffeeQM',
          description: 'ระบบจัดการคุณภาพกาแฟ - Coffee Quality Management Platform',
          theme_color: '#6B4423',
          background_color: '#FDF8F3',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          icons: [
            { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
            { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
          ]
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/api\./i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'api-cache',
                expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 }
              }
            }
          ]
        }
      })
    ],
    resolve: {
      alias: { '@': path.resolve(__dirname, './src') }
    },
    server: {
      proxy: {
        // Must come before the general '/api' rule. Exact path only.
        '^/api/claude(\\?.*)?$': {
          target: anthropicBase,
          changeOrigin: true,
          rewrite: () => '/v1/messages',
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              for (const header of STRIPPED_HEADERS) proxyReq.removeHeader(header);
              proxyReq.setHeader('x-api-key', apiKey);
              proxyReq.setHeader('anthropic-version', anthropicVersion);
            });
          }
        },
        '/api': { target: 'http://localhost:3000', changeOrigin: true }
      }
    }
  };
});

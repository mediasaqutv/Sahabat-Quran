import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { fetchYouTubeMetadata } from './api/youtube-meta.js';
import {
  generateFormContent,
  getGeminiConnectionStatus,
} from './api/ai-generate.js';

function readRequestBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function localApiDevPlugin(geminiApiKey) {
  return {
    name: 'saqu-local-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/youtube-meta', async (req, res) => {
        try {
          const urlObj = new URL(req.url || '', 'http://localhost');
          const input =
            urlObj.searchParams.get('url') ||
            urlObj.searchParams.get('id') ||
            '';
          const meta = await fetchYouTubeMetadata(input);
          res.statusCode = meta.error ? meta.status || 400 : 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(meta));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: err?.message || 'Gagal mengambil durasi YouTube.',
            })
          );
        }
      });

      server.middlewares.use('/api/ai-generate', async (req, res) => {
        if (req.method === 'GET') {
          try {
            const urlObj = new URL(req.url || '', 'http://localhost');
            const runLiveTest = urlObj.searchParams.get('test') === '1';
            const status = await getGeminiConnectionStatus(
              { runLiveTest },
              geminiApiKey
            );
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(status));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                configured: false,
                connected: false,
                message: err?.message || 'Gagal mengecek status Gemini API.',
              })
            );
          }
          return;
        }

        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }
        try {
          const payload = await readRequestBody(req);
          const result = await generateFormContent(payload, geminiApiKey);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(result));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: err?.message || 'Gagal melakukan auto generate.',
            })
          );
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      localApiDevPlugin(env.GEMINI_API_KEY || ''),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  };
});

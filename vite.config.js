import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { fetchYouTubeMetadata } from './api/youtube-meta.js';

function youtubeMetaDevPlugin() {
  return {
    name: 'youtube-meta-dev-api',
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
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), youtubeMetaDevPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});

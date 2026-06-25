import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  // Exclude packages that use Web Workers / WASM from the dep optimizer.
  optimizeDeps: {
    exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util', '@xenova/transformers', 'onnxruntime-web'],
  },
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'credentialless',
    },
    proxy: {
      // TikTok TTS Proxy
      '/api/tiktok': {
        target: 'https://tiktok-tts.weilnet.workers.dev',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/tiktok/, '/api/generation')
      },
      // TTS proxy → Google Translate (free, no key)
      '/api/tts': {
        target: 'https://translate.google.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/tts/, '/translate_tts'),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.setHeader('Referer', 'https://translate.google.com/');
          });
        },
      },
      // Gemini AI proxy → Google Generative Language API
      '/api/gemini': {
        target: 'https://generativelanguage.googleapis.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/gemini/, ''),
      },
    },
  },
});

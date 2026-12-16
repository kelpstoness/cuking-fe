import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          // Ikon ikut halaman yang memakainya, bukan chunk react yang dimuat semua orang.
          if (id.includes('@phosphor-icons')) return undefined;
          // Editor artikel hanya dipakai di panel admin. Dicek sebelum 'react' karena
          // @tiptap/react juga memuat kata itu.
          if (
            /[\\/](@tiptap|prosemirror-[^\\/]+|orderedmap|rope-sequence|w3c-keyname|linkifyjs|use-sync-external-store|fast-equals)[\\/]/.test(
              id,
            )
          ) {
            return 'editor';
          }
          if (id.includes('react-router')) return 'router';
          if (id.includes('@tanstack')) return 'query';
          if (id.includes('zod') || id.includes('react-hook-form') || id.includes('@hookform')) {
            return 'forms';
          }
          if (id.includes('react')) return 'react';
          return 'vendor';
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      // Dipakai saat VITE_API_MODE=live tanpa CORS: /api diteruskan ke BE lokal.
      '/api': {
        target: process.env.VITE_PROXY_TARGET ?? 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});

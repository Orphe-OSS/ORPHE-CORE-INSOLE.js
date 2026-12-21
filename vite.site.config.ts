import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Independent IIFE for pages that do not load the SDK or a toolkit.
export default defineConfig(({ mode }) => ({
  build: {
    outDir: 'dist/browser', emptyOutDir: false, minify: mode === 'min',
    lib: {
      entry: fileURLToPath(new URL('src/toolkit/site-entry.ts', import.meta.url)),
      name: 'OrpheSiteModule', formats: ['iife'],
      fileName: () => mode === 'min' ? 'orphe-core-insole-site.min.js' : 'orphe-core-insole-site.js',
    },
  },
}));

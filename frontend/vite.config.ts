import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

import localPortfolio from './server/localPortfolio.mjs';

export default defineConfig({
  plugins: [vue(), localPortfolio()],
  preview: {
    allowedHosts: ['fafa.uno'],
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});

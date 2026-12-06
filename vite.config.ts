import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { designTokensPlugin } from './tooling/design-tokens-plugin.ts'

export default defineConfig({
  // designTokensPlugin is dev-server only: it lets the board's Setup tab save tokens.
  plugins: [vue(), designTokensPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})

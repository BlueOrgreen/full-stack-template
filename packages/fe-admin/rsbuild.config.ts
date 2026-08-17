import { defineConfig } from '@rsbuild/core'
import { pluginReact } from '@rsbuild/plugin-react'

export default defineConfig({
  html: { title: 'full-stack-ai 管理后台' },
  plugins: [pluginReact()],
  resolve: {
    alias: { '@': './src' },
  },
  server: {
    port: 10_001,
    proxy: {
      '/api': 'http://localhost:8101',
    },
  },
})

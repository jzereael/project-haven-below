import { defineConfig } from 'vite'
import { version, base } from './scripts/settings.js'
export default defineConfig({
  base,
  plugins: [
    {
      name: 'haven-version',
      transformIndexHtml(html) {
        return html.replace('__HAVEN_VERSION__', version)
      },
    },
  ],
  build: {
    target: ['chrome110', 'safari16', 'firefox115'],
    rolldownOptions: {
      output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]/ }] } },
    },
  },
})

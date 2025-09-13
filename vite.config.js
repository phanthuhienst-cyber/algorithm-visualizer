
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import legacy from '@vitejs/plugin-legacy'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      // If you need extra Babel plugins, you can add them here:
      // babel: { plugins: [] }
    }),
    legacy({
      targets: ['>0.5%, not dead'],
      additionalLegacyPolyfills: ['regenerator-runtime/runtime']
    })
  ]
})

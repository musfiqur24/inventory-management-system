import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'

// A virtual entry keeps Tailwind's build directives out of application CSS files.
const tailwindEntry = fileURLToPath(new URL('./tailwind.virtual.css', import.meta.url)).replaceAll('\\', '/')

export default defineConfig(({ mode }) => {
  const envDir = fileURLToPath(new URL('../', import.meta.url))
  const envMode = mode === 'production' ? 'production' : 'development'
  const urlPrefix = process.env.URL_PREFIX ?? loadEnv(envMode, envDir, 'URL_PREFIX').URL_PREFIX ?? ''
  if (!/^(?:\/[A-Za-z0-9_-]+)*$/.test(urlPrefix)) throw new Error('URL_PREFIX must be empty or a path without a trailing slash')
  return {
    base: `${urlPrefix}/`,
    plugins: [
      {
        name: 'tailwind-entry',
        resolveId(id) { if (id === 'virtual:tailwind.css') return tailwindEntry },
        load(id) {
          if (id === tailwindEntry) return `
            @import "tailwindcss";
            @layer base {
              ::selection { background: #dcedb8; color: #0d3b2e; }
              html { scroll-behavior: smooth; }
              @media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; } }
            }
            @theme {
              @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
              @keyframes slide-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
            }
          `
        },
      },
      tailwindcss(),
      react(),
    ],
    server: {
      port: 5173,
      proxy: {
        [`${urlPrefix}/api`]: {
          target: 'http://localhost:4000',
          changeOrigin: true,
          rewrite: path => path.slice(urlPrefix.length),
        },
      },
    },
  }
})

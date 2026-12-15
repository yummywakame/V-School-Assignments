import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// VITE_BASE_PATH is the subpath the app is served from, with a trailing slash:
// "/" locally (.env.development) and "/demos/attache/" live (.env.production).
// It must match the server's APP_BASE (the same path without the trailing slash).
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '')
    return {
        base: env.VITE_BASE_PATH || '/',
        plugins: [react()],
        build: { outDir: 'build' },
        server: {
            port: 3000,
            proxy: {
                '/auth': 'http://localhost:7000',
                '/api': 'http://localhost:7000',
                '/public': 'http://localhost:7000',
                // The demo's photos live in demo/images and are served by the server
                '/images/demo': 'http://localhost:7000'
            }
        }
    }
})

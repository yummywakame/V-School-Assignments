import { defineConfig, transformWithEsbuild } from "vite"
import react from "@vitejs/plugin-react-swc"

export default defineConfig({
  // The key-hiding script in public/api needs PHP: run "npm run preview" beside "npm start"
  server: {
    proxy: { "/api": "http://127.0.0.1:8090" }
  },
  plugins: [
    {
      name: "treat-js-files-as-jsx",
      async transform(code, id) {
        if (!/src\/.*\.js$/.test(id)) return null
        return transformWithEsbuild(code, id, {
          loader: "jsx",
          jsx: "automatic"
        })
      }
    },
    react()
  ],
  optimizeDeps: {
    esbuildOptions: {
      loader: {
        ".js": "jsx"
      }
    }
  }
})

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { componentTagger } from "lovable-tagger";

// SPA fallback middleware
const spaFallback = () => ({
  name: 'spa-fallback',
  apply: 'serve',
  enforce: 'post',
  configureServer(server) {
    return () => {
      server.middlewares.use((req, res, next) => {
        // Serve index.html for all non-file SPA routes
        if (req.method === 'GET' && !req.url.includes('.') && !req.url.startsWith('/api')) {
          req.url = '/index.html';
        }
        next();
      });
    };
  },
});

// Copy .htaccess during build
const copyHtaccess = () => ({
  name: 'copy-htaccess',
  apply: 'build',
  enforce: 'post',
  generateBundle() {
    const htaccessPath = path.resolve(__dirname, 'public/.htaccess');
    if (fs.existsSync(htaccessPath)) {
      const htaccessContent = fs.readFileSync(htaccessPath, 'utf-8');
      this.emitFile({
        type: 'asset',
        fileName: '.htaccess',
        source: htaccessContent,
      });
    }
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:4000",
        changeOrigin: true,
      },
    },
  },
  plugins: [
    react(),
    mode === 'development' && spaFallback(),
    mode === 'development' && componentTagger(),
    copyHtaccess(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));

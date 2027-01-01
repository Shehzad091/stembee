// Build for learn.thestembee.com. Same code base and components as the main
// site; its own entry page (learn/index.html) and a small public folder.
//   npm run dev:learn    -> http://localhost:8081
//   npm run build:learn  -> dist-learn/
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";

export default defineConfig({
  root: path.resolve(__dirname, "learn"),
  publicDir: path.resolve(__dirname, "learn/public"),
  envDir: __dirname,
  server: { host: "127.0.0.1", port: 8081, fs: { allow: [__dirname] } },
  plugins: [
    react(),
    {
      // Vite skips dotfiles when copying public/, so emit the SPA rewrite rules explicitly.
      name: "copy-htaccess",
      apply: "build",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: ".htaccess",
          source: fs.readFileSync(path.resolve(__dirname, "learn/public/.htaccess"), "utf-8"),
        });
      },
    },
  ],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
    // The app code sits outside this build's root; make sure there is only one React.
    dedupe: ["react", "react-dom", "react-router-dom", "@tanstack/react-query"],
  },
  optimizeDeps: {
    entries: [path.resolve(__dirname, "learn/index.html")],
    include: ["react", "react-dom", "react-dom/client", "react/jsx-runtime", "react-router-dom", "@tanstack/react-query"],
  },
  css: { postcss: path.resolve(__dirname, "postcss.config.js") },
  build: { outDir: path.resolve(__dirname, "dist-learn"), emptyOutDir: true },
});

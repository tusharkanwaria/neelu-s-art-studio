import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import type { Plugin } from "vite";

// Security policy as a <meta> tag in production builds, for hosts that can't send
// headers (GitHub Pages). Vercel/Netlify also send it as a header (vercel.json, public/_headers).
const csp = (): Plugin => ({
  name: "csp-meta",
  apply: "build",
  transformIndexHtml: (html) =>
    html.replace(
      "<head>",
      `<head>\n    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://*.supabase.co https://*.cdninstagram.com https://*.fbcdn.net; connect-src 'self' https://*.supabase.co; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests" />\n    <meta name="referrer" content="strict-origin-when-cross-origin" />`,
    ),
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  // "/" normally; "/<repo>/" when served from GitHub Pages (set by npm run build:pages).
  base: process.env.VITE_BASE || "/",
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  // Production: minified, no source maps, no console output, no comments.
  build: {
    sourcemap: false,
    minify: "esbuild",
  },
  esbuild: mode === "production" ? { drop: ["console", "debugger"], legalComments: "none" } : undefined,
  plugins: [react(), csp()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
}));

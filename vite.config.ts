// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

process.env["LOVABLE_PREVIEW_HOST"] = "5f5288a1-f6cb-46b2-ac33-85d0a2cc472a.lovableproject.com";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  nitro: {
    preset: process.env["NITRO_PRESET"] || (process.env["CF_PAGES"] ? "cloudflare-module" : "vercel"),
    routeRules: {
      "/l5e/assets-v1/**": {
        headers: { "cache-control": "public, max-age=31536000, immutable" },
      },
      "/events/**": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
      "/partners/**": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
      "/favicon.png": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
      "/logo.jpg": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
      "/vybe-driven.png": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
      "/vybe-driven.webp": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
      "/vybe-driven@2x.webp": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
      "/vybe-driven-lossless.webp": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
      "/partner-n8n.png": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
      "/partner-n8n-clean.webp": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
      "/partner-thadomal.png": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
      "/partner-thakur.png": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
      "/partner-xie.png": {
        headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
      },
    },
  },
});

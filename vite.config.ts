/// <reference types="vitest/config" />
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
// Offline support: lists every built file and the Raven art for public/raven-sw.js.
import { ravenPrecache } from "./build/raven-precache.js"

export default defineConfig({
  plugins: [react(), ravenPrecache()],
  build: {
    rollupOptions: {
      // dock.html is the stand-in village for boarding The Raven.
      input: { main: "index.html", dock: "dock.html" },
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
  },
})

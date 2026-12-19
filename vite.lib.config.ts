import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

/** Library build so other apps (the Swarm Space Brain) can install The Raven. */
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist-lib",
    lib: { entry: "src/index.ts", formats: ["es"], fileName: "raven" },
    rollupOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, /^three($|\/)/, /^@react-three\//, /^react-router/],
    },
  },
})

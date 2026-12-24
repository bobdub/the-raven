/// <reference types="vite/client" />
import { asset } from "./asset"

/**
 * Registers The Raven's offline service worker in production builds, so the
 * ship log and the dock open with no network after one online visit. Never in
 * development or tests. In Swarm Space, the host app's own offline shell
 * replaces this.
 */
export function registerOffline(): void {
  if (!import.meta.env.PROD || typeof navigator === "undefined" || !("serviceWorker" in navigator)) return
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(asset("raven-sw.js")).catch(() => {
      // Offline support is a bonus; the game works online without it.
    })
  })
}

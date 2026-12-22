/// <reference types="vite/client" />
import { lazy, Suspense } from "react"
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom"

import { ravenEnabled } from "./lib/raven/feature"
import { DWMW_CHANNEL } from "./lib/raven/screenings"

/**
 * Reversible feature switch (src/lib/raven/feature.ts). `VITE_RAVEN=off` at
 * build time, or `?raven=off` in this browser, removes /raven and the dock.
 * Saves are untouched, so switching back on restores every star.
 */
export const RAVEN_LOG_ENABLED = ravenEnabled()

// Lazy so the log never pulls in a scene, canvas or peer code from the rest of the app.
const RavenLog = lazy(() => import("./pages/RavenLog"))

/**
 * Temporary home so the project builds and runs. The cabin (task 4) replaces
 * this with the stand-in scene; keep a link to the log from its failure screen.
 */
function Home() {
  const link = { color: "#ffd166", fontWeight: 600 } as const
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: 24, minHeight: "100vh", boxSizing: "border-box", background: "#120e0b", color: "#f6ecd9" }}>
      <div style={{ maxWidth: "40rem", margin: "0 auto" }}>
        <img src="/raven/scenes/raven-hull.webp" alt="The Raven, a dark battleship with a hooked prow and an amber eye, among the stars." style={{ width: "100%", borderRadius: 12 }} />
        <h1 style={{ color: "#e9a94c", marginBottom: 4 }}>The Raven</h1>
        <p style={{ marginTop: 0, color: "#d2bf9f" }}>The ship that carries us. Voyage 1 · Dude, Where’s My Other Slipper?</p>
        {RAVEN_LOG_ENABLED ? (
          <ul style={{ lineHeight: 2, paddingLeft: "1.25rem" }}>
            <li>
              <a href="/dock.html" style={link}>
                Walk through the village and board The Raven (3D)
              </a>
            </li>
            <li>
              <Link to="/raven" style={link}>
                Open the ship log (works without 3D and offline)
              </Link>
            </li>
            <li>
              <a href={DWMW_CHANNEL.url} target="_blank" rel="noopener noreferrer" style={link}>
                Watch {DWMW_CHANNEL.name} on YouTube
              </a>
            </li>
          </ul>
        ) : (
          <p>The Raven is switched off in this browser. Add ?raven=on to the address to switch it back on. Your saved stars are untouched.</p>
        )}
        <p style={{ color: "#d2bf9f", fontSize: 14 }}>Playtest build. Rewards are simulated and your goals never leave this device.</p>
      </div>
    </main>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route
        path="/raven"
        element={
          RAVEN_LOG_ENABLED ? (
            <Suspense fallback={<p style={{ padding: 24 }}>Opening the ship log…</p>}>
              <RavenLog />
            </Suspense>
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

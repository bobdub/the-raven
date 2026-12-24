/// <reference types="vite/client" />
import { lazy, Suspense } from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"

import { ravenEnabled } from "./lib/raven/feature"

/**
 * Reversible feature switch (src/lib/raven/feature.ts). `VITE_RAVEN=off` at
 * build time, or `?raven=off` in this browser, removes /raven and the dock.
 * Saves are untouched, so switching back on restores every star.
 */
export const RAVEN_LOG_ENABLED = ravenEnabled()

// Lazy so the log never pulls in a scene, canvas or peer code from the rest of the app.
const RavenLog = lazy(() => import("./pages/RavenLog"))
const RavenApp = lazy(() => import("./pages/RavenApp"))

/** Shown at "/" only while the feature switch is off. */
function SwitchedOff() {
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: 24, minHeight: "100vh", boxSizing: "border-box", background: "#120e0b", color: "#f6ecd9" }}>
      <h1 style={{ color: "#e9a94c" }}>The Raven</h1>
      <p>The Raven is switched off in this browser. Add ?raven=on to the address to switch it back on. Your saved stars are untouched.</p>
    </main>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          RAVEN_LOG_ENABLED ? (
            <Suspense fallback={<p style={{ padding: 24 }}>Opening The Raven…</p>}>
              <RavenApp />
            </Suspense>
          ) : (
            <SwitchedOff />
          )
        }
      />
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
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppRoutes />
    </BrowserRouter>
  )
}

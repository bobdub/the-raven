/// <reference types="vite/client" />
import { lazy, Suspense } from "react"
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom"

/**
 * Reversible feature switch for the ship log route. Set VITE_RAVEN_LOG=off
 * at build time to remove /raven (it then redirects home).
 */
export const RAVEN_LOG_ENABLED = import.meta.env.VITE_RAVEN_LOG !== "off"

// Lazy so the log never pulls in a scene, canvas or peer code from the rest of the app.
const RavenLog = lazy(() => import("./pages/RavenLog"))

/**
 * Temporary home so the project builds and runs. The cabin (task 4) replaces
 * this with the stand-in scene; keep a link to the log from its failure screen.
 */
function Home() {
  return (
    <main style={{ fontFamily: "system-ui", padding: 24 }}>
      <h1>The Raven</h1>
      {RAVEN_LOG_ENABLED && (
        <p>
          <Link to="/raven">Open the ship log</Link>
        </p>
      )}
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

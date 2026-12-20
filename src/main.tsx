import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./App"
import { registerOffline } from "./lib/raven/offline"

registerOffline()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

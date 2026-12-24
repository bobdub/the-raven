/**
 * Entry for the task 4 stand-in village (dock.html). Kept apart from the main
 * app so the ship log never imports the 3D scene.
 */
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { AdultGate } from "./components/brain/raven/AdultGate"
import { RavenStandInScene } from "./components/brain/raven/RavenStandInScene"
import { registerOffline } from "./lib/raven/offline"

registerOffline()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AdultGate>
      <RavenStandInScene />
    </AdultGate>
  </StrictMode>,
)

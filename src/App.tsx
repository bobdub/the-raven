import { useReducer } from "react"
import { applyAction, labelFor, localDay, nextGoal, startVoyage } from "./lib/raven/voyage"

/**
 * Temporary shell so the project builds and runs. The ship log (task 5) and
 * the cabin (task 4) replace this with RavenPanel and RavenCabin.
 */
export function App() {
  const [voyage, dispatch] = useReducer(applyAction, localDay(new Date()), startVoyage)
  const next = nextGoal(voyage)
  const goal = voyage.goals.find((g) => g.id === next)
  return (
    <main style={{ fontFamily: "system-ui", padding: 24 }}>
      <h1>The Raven</h1>
      <p>{voyage.intention}</p>
      {goal ? (
        <button onClick={() => dispatch({ type: "finish", id: goal.id })}>{labelFor(goal)}</button>
      ) : (
        <p>That’s the morning logged.</p>
      )}
      <p>{voyage.stars.length} stars</p>
    </main>
  )
}

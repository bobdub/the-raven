/** The Raven · choosing how the ship looks. In Settings, and it changes straight away. */
import { usePrefs } from "../../../lib/raven/prefs"
import { SKINS } from "../../../lib/raven/skins"

export function RavenSkinPicker() {
  const [prefs, setPrefs] = usePrefs()
  return (
    <div className="raven-skins" role="group" aria-labelledby="raven-skins">
      <h4 id="raven-skins">How the ship looks</h4>
      <div className="raven-skins__choices">
        {SKINS.map((s) => (
          <button key={s.id} type="button" aria-pressed={prefs.skin === s.id} onClick={() => setPrefs({ skin: s.id })}>
            {/* A little of the sky, a beam, the wall and the floor */}
            <span className="raven-skins__swatch" aria-hidden="true" style={{ background: `linear-gradient(${s.sky.roof[0][1]}, ${s.sky.roof[1][1]} 45%, ${s.ship.rib} 45% 53%, ${s.ship.panel} 53% 80%, ${s.ship.floor} 80%)` }} />
            <span>
              <strong>{s.name}</strong>
              <span className="raven-panel__giver">{s.about}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * The Raven · Ember's picture once she has started to grow, drawn from numbers
 * so that she can be any of five ages in any of five colourings, offline and
 * at any size. The hatchling keeps her own picture (`crew/ember/1.webp`), and
 * this follows it: blue scales, amber eyes, cream belly, the red cushion and
 * the round window. She stays blue. Her nature shows in her crest, the skin of
 * her wings and the glow around her.
 */
import { useId } from "react"
import { STAGES, type Growth, type Nature } from "../../../lib/raven/ember"
import { NATURE } from "../../../lib/raven/emberLines"

export const NATURE_COLOUR: Record<Nature, string> = { steady: "#e8b64c", calm: "#b9a9f5", lively: "#f4714a", friendly: "#f28bb5", curious: "#45d1b4" }
/** Before she has taken after anybody, the hatchling's own orange. */
export const PLAIN_COLOUR = "#f2a94c"

/** Her blues at each age, light to dark. They deepen as she grows. */
export const BLUES: readonly (readonly [string, string, string])[] = [
  ["#6fb7f5", "#3f8fe0", "#2a5fb5"],
  ["#66aef0", "#3a86d8", "#2656a6"],
  ["#589fe6", "#3077c9", "#1f4892"],
  ["#4a8fda", "#2766b6", "#193b7d"],
  ["#3f7fcc", "#1f56a2", "#132f69"],
  ["#3a74c2", "#1a488e", "#0e2456"],
]

interface Build {
  /** Ground line, body half-width and height, neck length, neck half-width. */
  ground: number
  bw: number
  bh: number
  neck: number
  nw: number
  /** Head half-width and height, and how far the baby face has turned into a long one, 0 to 1. */
  hw: number
  hh: number
  long: number
  /** Horn length, wing reach and rise, eye size. */
  horn: number
  reach: number
  rise: number
  eye: number
}

const BUILDS: readonly Build[] = [
  { ground: 292, bw: 62, bh: 108, neck: 6, nw: 38, hw: 66, hh: 64, long: 0.1, horn: 42, reach: 168, rise: 82, eye: 20 },
  { ground: 298, bw: 63, bh: 116, neck: 26, nw: 30, hw: 53, hh: 58, long: 0.34, horn: 48, reach: 200, rise: 112, eye: 15 },
  { ground: 304, bw: 64, bh: 118, neck: 48, nw: 26, hw: 44, hh: 53, long: 0.6, horn: 52, reach: 236, rise: 142, eye: 11.5 },
  { ground: 312, bw: 72, bh: 126, neck: 66, nw: 26, hw: 40, hh: 51, long: 0.8, horn: 56, reach: 266, rise: 164, eye: 10 },
  { ground: 324, bw: 84, bh: 134, neck: 68, nw: 30, hw: 39, hh: 52, long: 0.95, horn: 60, reach: 300, rise: 184, eye: 9.5 },
]

const CX = 320
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const f = (n: number) => n.toFixed(1)

function Wing({ b, side, blue, skin }: { b: Build; side: 1 | -1; blue: readonly string[]; skin: string }) {
  const x = (n: number) => CX + side * n
  const shoulder = b.ground - b.bh * 0.86
  const top = shoulder - b.rise
  // The wrist, then the tips of four fingers, going down.
  const wrist = [b.reach * 0.42, top] as const
  const tips = [
    [b.reach, top + b.rise * 0.34],
    [b.reach * 0.93, shoulder + b.bh * 0.06],
    [b.reach * 0.7, shoulder + b.bh * 0.34],
    [b.reach * 0.42, shoulder + b.bh * 0.46],
  ] as const
  const root = [b.bw * 0.5, shoulder + b.bh * 0.4] as const
  const edge = tips.slice(1).map(([tx, ty], i) => {
    const [px, py] = tips[i]
    return `Q${f(x((px + tx) / 2 - b.reach * 0.1))} ${f((py + ty) / 2 - 4)} ${f(x(tx))} ${f(ty)}`
  })
  const sail = `M${f(x(b.bw * 0.35))} ${f(shoulder)} Q${f(x(b.reach * 0.2))} ${f(top + b.rise * 0.25)} ${f(x(wrist[0]))} ${f(wrist[1])} Q${f(x(b.reach * 0.8))} ${f(top + 2)} ${f(x(tips[0][0]))} ${f(tips[0][1])} ${edge.join(" ")} Q${f(x(b.reach * 0.3))} ${f(shoulder + b.bh * 0.34)} ${f(x(root[0]))} ${f(root[1])} Z`
  return (
    <g>
      <path d={sail} fill={blue[2]} />
      <path d={sail} fill={skin} opacity={0.42} />
      {tips.map(([tx, ty], i) => (
        <path key={i} d={`M${f(x(wrist[0]))} ${f(wrist[1])} Q${f(x(mix(wrist[0], tx, 0.6)))} ${f(mix(wrist[1], ty, 0.35))} ${f(x(tx))} ${f(ty)}`} fill="none" stroke={blue[1]} strokeWidth={mix(5, 3, i / 3)} strokeLinecap="round" />
      ))}
      <path d={`M${f(x(b.bw * 0.35))} ${f(shoulder + 4)} Q${f(x(b.reach * 0.2))} ${f(top + b.rise * 0.3)} ${f(x(wrist[0]))} ${f(wrist[1])}`} fill="none" stroke={blue[1]} strokeWidth={mix(9, 13, b.long)} strokeLinecap="round" />
      <path d={`M${f(x(wrist[0] - 5))} ${f(wrist[1] + 3)} L${f(x(wrist[0] + 2))} ${f(wrist[1] - 15)} L${f(x(wrist[0] + 7))} ${f(wrist[1] + 3)} Z`} fill="#ffe3ad" />
    </g>
  )
}

function Head({ b, blue, tint, id }: { b: Build; blue: readonly string[]; tint: string; id: string }) {
  const y = b.ground - b.bh - b.neck - b.hh * 0.42
  const { hw, hh, long } = b
  const muzzle = mix(hw * 0.62, hw * 0.44, long)
  const chin = y + mix(hh * 0.86, hh * 1.12, long)
  const cheek = y + mix(hh * 0.25, hh * 0.1, long)
  const eyeX = mix(hw * 0.46, hw * 0.55, long)
  const eyeY = y + mix(hh * 0.02, -hh * 0.02, long)
  const e = b.eye
  const nose = chin - mix(hh * 0.46, hh * 0.34, long)
  return (
    <g>
      {([1, -1] as const).map((s) => {
        const x = (n: number) => f(CX + s * n)
        return (
          <g key={s}>
            {/* Horns sweep back and out as they lengthen */}
            <path
              d={`M${x(hw * 0.28)} ${f(y - hh * 0.62)} Q${x(hw * 0.5)} ${f(y - hh * 0.8 - b.horn * 0.7)} ${x(hw * mix(0.72, 1.25, long))} ${f(y - hh * 0.7 - b.horn)} Q${x(hw * mix(0.9, 1.1, long))} ${f(y - hh * 0.6 - b.horn * 0.4)} ${x(hw * 0.76)} ${f(y - hh * 0.4)} Z`}
              fill={`url(#${id}horn)`}
            />
            {/* Ear fins */}
            <path d={`M${x(hw * 0.8)} ${f(y - hh * 0.22)} L${x(hw * mix(1.62, 1.95, long))} ${f(y - hh * 0.36)} L${x(hw * 1.36)} ${f(y - hh * 0.02)} L${x(hw * mix(1.45, 1.6, long))} ${f(y + hh * 0.18)} L${x(hw * 0.82)} ${f(y + hh * 0.2)} Z`} fill={blue[2]} />
            <path d={`M${x(hw * 0.9)} ${f(y - hh * 0.14)} L${x(hw * mix(1.42, 1.7, long))} ${f(y - hh * 0.27)} L${x(hw * 1.2)} ${f(y)} Z`} fill={tint} opacity={0.75} />
          </g>
        )
      })}
      {/* Crest between the horns */}
      {[-1, 0, 1].map((i) => (
        <path key={i} d={`M${f(CX + i * hw * 0.27 - 8)} ${f(y - hh * 0.72 + Math.abs(i) * 5)} L${f(CX + i * hw * 0.33)} ${f(y - hh * (i ? 1 : 1.18) - b.long * 8)} L${f(CX + i * hw * 0.27 + 8)} ${f(y - hh * 0.72 + Math.abs(i) * 5)} Z`} fill={tint} />
      ))}
      <path
        d={`M${CX} ${f(y - hh * 0.86)} C${f(CX + hw * 0.8)} ${f(y - hh * 0.86)} ${f(CX + hw * 1.08)} ${f(y - hh * 0.35)} ${f(CX + hw)} ${f(cheek)} C${f(CX + hw * 0.92)} ${f(cheek + hh * 0.38)} ${f(CX + muzzle * 1.15)} ${f(chin - hh * 0.38)} ${f(CX + muzzle)} ${f(chin - hh * 0.2)} Q${f(CX + muzzle * 0.8)} ${f(chin)} ${CX} ${f(chin)} Q${f(CX - muzzle * 0.8)} ${f(chin)} ${f(CX - muzzle)} ${f(chin - hh * 0.2)} C${f(CX - muzzle * 1.15)} ${f(chin - hh * 0.38)} ${f(CX - hw * 0.92)} ${f(cheek + hh * 0.38)} ${f(CX - hw)} ${f(cheek)} C${f(CX - hw * 1.08)} ${f(y - hh * 0.35)} ${f(CX - hw * 0.8)} ${f(y - hh * 0.86)} ${CX} ${f(y - hh * 0.86)} Z`}
        fill={`url(#${id}scale)`}
      />
      {/* The lighter muzzle, running up between the eyes when she is older */}
      <path d={`M${CX} ${f(mix(nose - hh * 0.12, y - hh * 0.3, long))} Q${f(CX + muzzle * mix(1.2, 0.7, long))} ${f(nose - 4)} ${f(CX + muzzle * 0.92)} ${f(chin - hh * 0.2)} Q${f(CX + muzzle * 0.7)} ${f(chin - 1)} ${CX} ${f(chin - 1)} Q${f(CX - muzzle * 0.7)} ${f(chin - 1)} ${f(CX - muzzle * 0.92)} ${f(chin - hh * 0.2)} Q${f(CX - muzzle * mix(1.2, 0.7, long))} ${f(nose - 4)} ${CX} ${f(mix(nose - hh * 0.12, y - hh * 0.3, long))} Z`} fill={blue[0]} opacity={0.75} />
      {([1, -1] as const).map((s) => {
        const x = (n: number) => f(CX + s * n)
        return (
          <g key={s}>
            {/* Round eyes to begin with, then almond ones under a brow */}
            <path d={`M${x(eyeX - e * 1.25)} ${f(eyeY + e * mix(0, 0.3, long))} Q${x(eyeX - e * 0.3)} ${f(eyeY - e * mix(1.9, 1.45, long))} ${x(eyeX + e * 1.25)} ${f(eyeY - e * mix(0, 0.35, long))} Q${x(eyeX + e * 0.4)} ${f(eyeY + e * mix(1.9, 1.35, long))} ${x(eyeX - e * 1.25)} ${f(eyeY + e * mix(0, 0.3, long))} Z`} fill={`url(#${id}eye)`} stroke={blue[2]} strokeWidth={1.5} />
            <ellipse cx={x(eyeX)} cy={f(eyeY)} rx={f(e * mix(0.5, 0.2, long))} ry={f(e * mix(0.72, 0.68, long))} fill="#1b130c" />
            <circle cx={x(eyeX - s * e * 0.3)} cy={f(eyeY - e * 0.32)} r={f(Math.max(1.4, e * 0.2))} fill="#fff" />
            <path d={`M${x(eyeX - e * 1.5)} ${f(eyeY - e * mix(1.5, 1.2, long))} Q${x(eyeX)} ${f(eyeY - e * mix(2.1, 2, long))} ${x(eyeX + e * 1.6)} ${f(eyeY - e * mix(0.7, 0.6, long))}`} fill="none" stroke={blue[2]} strokeWidth={mix(1.5, 3, long)} strokeLinecap="round" />
            <ellipse cx={x(muzzle * 0.38)} cy={f(nose + hh * 0.06)} rx={2.6} ry={1.8} fill={blue[2]} />
          </g>
        )
      })}
      <path d={`M${f(CX - muzzle * 0.8)} ${f(chin - hh * 0.3)} Q${f(CX - muzzle * 0.45)} ${f(chin - hh * 0.08)} ${CX} ${f(chin - hh * 0.13)} Q${f(CX + muzzle * 0.45)} ${f(chin - hh * 0.08)} ${f(CX + muzzle * 0.8)} ${f(chin - hh * 0.3)}`} fill="none" stroke={blue[2]} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  )
}

/** Places on her chest and shoulders for the scales that come in after she is grown, nearest the middle first. */
const SCALE_AT = Array.from({ length: 14 }, (_, i) => [(i % 2 ? 1 : -1) * (55 + (Math.floor(i / 2) % 2) * 8), 216 + Math.floor(i / 2) * 11] as const)

const alt = (stage: number, nature?: Nature) =>
  `Ember, a blue dragon with amber eyes, ${["", "with small wings and a round face", "with a longer neck and wings as wide as she is tall", "half-grown, with a long face and wide wings", "nearly grown, tall and long-necked, too big for her red cushion", "full-grown and deep blue, her wings filling the cabin and the red cushion tiny beneath her"][stage]}.${nature ? ` Her crest and wings are touched with ${NATURE[nature].colour}.` : ""}`

/** Ember from Fledgling (1) to Full-grown (5). */
export function EmberPicture({ stage, nature, scales = [] }: { stage: number; nature?: Nature; scales?: readonly Growth[] }) {
  const id = `ember${useId().replace(/\W/g, "")}`
  const at = Math.min(Math.max(stage, 1), STAGES.length - 1)
  const b = BUILDS[at - 1]
  const blue = BLUES[at]
  const tint = nature ? NATURE_COLOUR[nature] : PLAIN_COLOUR
  const top = b.ground - b.bh
  const neckTop = top - b.neck
  const plates = 4 + at
  const x = (s: number, n: number) => f(CX + s * n)
  return (
    <svg viewBox="0 0 640 360" role="img" aria-label={alt(at, nature)} data-stage={at} data-nature={nature}>
      <defs>
        <linearGradient id={`${id}scale`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={blue[0]} />
          <stop offset="0.55" stopColor={blue[1]} />
          <stop offset="1" stopColor={blue[2]} />
        </linearGradient>
        <linearGradient id={`${id}belly`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff0cf" />
          <stop offset="1" stopColor="#e9b975" />
        </linearGradient>
        <linearGradient id={`${id}horn`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#d9a866" />
          <stop offset="1" stopColor="#fff0cf" />
        </linearGradient>
        <radialGradient id={`${id}eye`}>
          <stop offset="0" stopColor="#ffd56b" />
          <stop offset="1" stopColor="#c9781c" />
        </radialGradient>
        <radialGradient id={`${id}glow`}>
          <stop offset="0" stopColor={tint} stopOpacity="0.5" />
          <stop offset="1" stopColor={tint} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill="#17121f" />
      <rect y="318" width="640" height="42" fill="#2b1c14" />
      <circle cx="105" cy="92" r="58" fill="#0c1030" stroke="#7a5635" strokeWidth="9" />
      {[[82, 78], [112, 64], [128, 104], [96, 116], [70, 104]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={i % 2 ? 1.6 : 2.2} fill="#fff" />
      ))}
      <ellipse cx={CX} cy="200" rx={210 + at * 18} ry={150 + at * 6} fill={`url(#${id}glow)`} />
      <ellipse cx={CX} cy={b.ground + 14} rx={170 + at * 14} ry="22" fill="#000" opacity="0.35" />
      {/* The cushion stays the size it always was */}
      <ellipse cx={CX} cy={b.ground + 3} rx="148" ry="25" fill="#7a2f3a" />
      <path d={`M186 ${b.ground - 2} Q320 ${b.ground + 26} 454 ${b.ground - 2}`} fill="none" stroke="#c9727b" strokeWidth="2" opacity="0.7" />
      <Wing b={b} side={-1} blue={blue} skin={tint} />
      <Wing b={b} side={1} blue={blue} skin={tint} />
      {/* Her tail comes round the front as it gets longer */}
      <path
        d={`M${f(CX + b.bw * 0.7)} ${f(b.ground - 30)} C${f(CX + b.bw + 40 + at * 14)} ${f(b.ground - 26)} ${f(CX + b.bw + 60 + at * 22)} ${f(b.ground + 14)} ${f(CX + b.bw + 34 + at * 26)} ${f(b.ground + 10 - at * 7)} L${f(CX + b.bw + 40 + at * 26)} ${f(b.ground - 4 - at * 7)} C${f(CX + b.bw + 90 + at * 26)} ${f(b.ground + 12)} ${f(CX + b.bw + 40 + at * 14)} ${f(b.ground + 26)} ${f(CX + b.bw * 0.4)} ${f(b.ground + 4)} Z`}
        fill={blue[1]}
      />
      <path d={`M${f(CX + b.bw + 28 + at * 26)} ${f(b.ground + 4 - at * 7)} l${f(-4)} -24 l20 8 l14 -14 l-4 26 z`} fill={tint} />
      {/* Body and neck in one piece */}
      <path
        d={`M${x(-1, b.nw * 0.8)} ${f(neckTop)} C${x(-1, b.nw)} ${f(mix(neckTop, top, 0.7))} ${x(-1, b.bw * 0.95)} ${f(top + 4)} ${x(-1, b.bw)} ${f(b.ground - b.bh * 0.45)} C${x(-1, b.bw * 1.12)} ${f(b.ground - 8)} ${x(-1, b.bw * 0.7)} ${f(b.ground + 4)} ${CX} ${f(b.ground + 4)} C${x(1, b.bw * 0.7)} ${f(b.ground + 4)} ${x(1, b.bw * 1.12)} ${f(b.ground - 8)} ${x(1, b.bw)} ${f(b.ground - b.bh * 0.45)} C${x(1, b.bw * 0.95)} ${f(top + 4)} ${x(1, b.nw)} ${f(mix(neckTop, top, 0.7))} ${x(1, b.nw * 0.8)} ${f(neckTop)} Z`}
        fill={`url(#${id}scale)`}
      />
      <path
        d={`M${x(-1, b.nw * 0.42)} ${f(neckTop)} C${x(-1, b.nw * 0.5)} ${f(top)} ${x(-1, b.bw * 0.62)} ${f(top + 14)} ${x(-1, b.bw * 0.62)} ${f(b.ground - b.bh * 0.4)} C${x(-1, b.bw * 0.62)} ${f(b.ground - 6)} ${x(1, b.bw * 0.62)} ${f(b.ground - 6)} ${x(1, b.bw * 0.62)} ${f(b.ground - b.bh * 0.4)} C${x(1, b.bw * 0.62)} ${f(top + 14)} ${x(1, b.nw * 0.5)} ${f(top)} ${x(1, b.nw * 0.42)} ${f(neckTop)} Z`}
        fill={`url(#${id}belly)`}
      />
      {Array.from({ length: plates }, (_, i) => {
        const y = mix(neckTop + 18, b.ground - 26, i / (plates - 1))
        const w = y < top + 12 ? b.nw * 0.44 : b.bw * 0.56
        return <path key={i} d={`M${x(-1, w)} ${f(y)} Q${CX} ${f(y + 9)} ${x(1, w)} ${f(y)}`} fill="none" stroke="#b98647" strokeWidth="2" opacity="0.6" />
      })}
      {([1, -1] as const).map((s) => (
        <g key={s}>
          {/* Haunch, foreleg and feet */}
          <ellipse cx={x(s, b.bw * 0.98)} cy={f(b.ground - b.bh * 0.2)} rx={f(b.bw * 0.42)} ry={f(b.bh * 0.25)} fill={blue[1]} />
          <path d={`M${x(s, b.bw * 0.86)} ${f(b.ground - b.bh * 0.66)} C${x(s, b.bw * 1.12)} ${f(b.ground - b.bh * 0.4)} ${x(s, b.bw * 0.78)} ${f(b.ground - 20)} ${x(s, b.bw * 0.74)} ${f(b.ground)} L${x(s, b.bw * 0.34)} ${f(b.ground)} C${x(s, b.bw * 0.42)} ${f(b.ground - b.bh * 0.3)} ${x(s, b.bw * 0.5)} ${f(b.ground - b.bh * 0.5)} ${x(s, b.bw * 0.86)} ${f(b.ground - b.bh * 0.66)} Z`} fill={`url(#${id}scale)`} />
          {[0.56, 1.18].map((at, foot) => (
            <g key={foot}>
              <ellipse cx={x(s, b.bw * at)} cy={f(b.ground + 1)} rx={f(b.bw * 0.31)} ry="10" fill={foot ? blue[1] : blue[0]} />
              {[-1, 0, 1].map((t) => (
                <path key={t} d={`M${x(s, b.bw * (at + t * 0.17) - 4)} ${f(b.ground + 3)} l4 9 l4 -9 z`} fill="#fff0cf" />
              ))}
            </g>
          ))}
        </g>
      ))}
      <Head b={b} blue={blue} tint={tint} id={id} />
      {scales.slice(-SCALE_AT.length).map((g, i) => {
        const [sx, sy] = SCALE_AT[i]
        return <path key={i} d={`M${CX + sx} ${sy - 7} q8 1 7 7 q-1 7 -7 9 q-6 -2 -7 -9 q-1 -6 7 -7 z`} fill={g.nature ? NATURE_COLOUR[g.nature] : PLAIN_COLOUR} stroke="#fff6dd" strokeWidth="1" />
      })}
    </svg>
  )
}

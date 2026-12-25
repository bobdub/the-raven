/**
 * The five DWMW places Bob has been to, built from simple shapes and photographed.
 * Every thing in them is in docs/dwmw-canon.md: the cube door with its key and axe,
 * the five black pools, the candlestick trees under Botty's face, the Dead Internet
 * Dimension and its kettle, and the Volcano of Imagination. Bob is the same green
 * cat as in the cabin. Run with `node scripts/art/draw-places.cjs`.
 */
import * as THREE from "three"

const W = 1280
const H = 720
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(W, H)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.toneMapping = THREE.ACESFilmicToneMapping
document.body.append(renderer.domElement)

/** The same scatter every time, so a picture only changes when somebody changes it. */
function dice(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

const mat = (color, more = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...more })
const glow = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false })
function put(parent, geometry, material, at = [0, 0, 0], turn = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Mesh(geometry, material)
  m.position.set(...at)
  m.rotation.set(...turn)
  m.scale.set(...(Array.isArray(scale) ? scale : [scale, scale, scale]))
  m.castShadow = m.receiveShadow = !material.isMeshBasicMaterial
  parent.add(m)
  return m
}
const ball = (r) => new THREE.SphereGeometry(r, 28, 20)
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z)
const rod = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n)

function sky(scene, stops) {
  const c = document.createElement("canvas")
  c.width = 4
  c.height = 512
  const g = c.getContext("2d")
  const fill = g.createLinearGradient(0, 0, 0, 512)
  stops.forEach(([at, colour]) => fill.addColorStop(at, colour))
  g.fillStyle = fill
  g.fillRect(0, 0, 4, 512)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  scene.background = t
}

const haloTexture = (() => {
  const c = document.createElement("canvas")
  c.width = c.height = 128
  const g = c.getContext("2d")
  const fill = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  fill.addColorStop(0, "rgba(255,255,255,1)")
  fill.addColorStop(0.3, "rgba(255,255,255,.35)")
  fill.addColorStop(1, "rgba(255,255,255,0)")
  g.fillStyle = fill
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
})()
function halo(parent, color, size, at, opacity = 0.7) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture, color, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
  s.scale.setScalar(size)
  s.position.set(...at)
  parent.add(s)
}
function stars(scene, n, seed, low = 1) {
  const r = dice(seed)
  for (let i = 0; i < n; i++) halo(scene, r() > 0.8 ? "#ffd9a0" : "#dfe8ff", 0.1 + r() * 0.22, [(r() - 0.5) * 44, low + r() * 15, -19], 0.4 + r() * 0.6)
}
function sun(scene, color, power, at) {
  const l = new THREE.DirectionalLight(color, power)
  l.position.set(...at)
  l.castShadow = true
  l.shadow.mapSize.set(2048, 2048)
  Object.assign(l.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 })
  l.shadow.bias = -0.0005
  l.shadow.normalBias = 0.03
  scene.add(l)
}
function lamp(scene, color, power, at, reach = 8) {
  const l = new THREE.PointLight(color, power, reach, 1.6)
  l.position.set(...at)
  scene.add(l)
}

/** Bob, sitting, facing +z. */
function bob(parent, at, turn = 0, size = 1) {
  const g = new THREE.Group()
  g.position.set(...at)
  g.rotation.y = turn
  g.scale.setScalar(size)
  parent.add(g)
  const fur = mat("#5fae3a", { roughness: 1 })
  const dark = mat("#4c9430", { roughness: 1 })
  put(g, ball(0.19), fur, [0, 0.27, 0], [-0.95, 0, 0], [0.95, 0.85, 1.3])
  for (const s of [-1, 1]) {
    put(g, ball(0.11), fur, [s * 0.13, 0.11, -0.05], [0, 0, 0], [0.75, 1, 1.15])
    put(g, ball(0.045), dark, [s * 0.15, 0.03, 0.09], [0, 0, 0], [1, 0.65, 1.5])
    put(g, new THREE.CapsuleGeometry(0.036, 0.2, 6, 10), dark, [s * 0.07, 0.13, 0.17])
    put(g, ball(0.045), fur, [s * 0.07, 0.03, 0.19], [0, 0, 0], [1, 0.65, 1.35])
    put(g, new THREE.ConeGeometry(0.05, 0.12, 4), dark, [s * 0.085, 0.72, 0.11], [0, 0, -s * 0.25])
    put(g, ball(0.03), glow("#f2cf3a"), [s * 0.055, 0.61, 0.226], [0, 0, 0], [1, 1.1, 0.5])
    put(g, ball(0.02), glow("#11160b"), [s * 0.055, 0.61, 0.238], [0, 0, 0], [0.5, 1.1, 0.4])
  }
  put(g, ball(0.135), fur, [0, 0.58, 0.12], [0, 0, 0], [1.08, 0.95, 0.95])
  put(g, ball(0.055), mat("#8fd066"), [0, 0.54, 0.22], [0, 0, 0], [1.2, 0.75, 0.8])
  put(g, ball(0.014), mat("#e8879a"), [0, 0.562, 0.268])
  const tail = new THREE.CatmullRomCurve3([[0, 0.08, -0.18], [0.12, 0.05, -0.34], [0.32, 0.05, -0.3], [0.4, 0.12, -0.12]].map((p) => new THREE.Vector3(...p)))
  put(g, new THREE.TubeGeometry(tail, 24, 0.034, 10), dark)
  put(g, ball(0.034), dark, [0.4, 0.12, -0.12])
  return g
}

/** Low, uneven ground. */
function ground(scene, color, seed, bumps = 0.25, more = {}) {
  const r = dice(seed)
  const g = new THREE.PlaneGeometry(50, 40, 90, 70)
  const waves = Array.from({ length: 7 }, () => [r() * 1.4 + 0.2, r() * 1.4 + 0.2, r() * 6, r()])
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, waves.reduce((h, [a, b, c, d]) => h + Math.sin(p.getX(i) * a + p.getY(i) * b + c) * d, 0) * bumps * 0.25)
  g.computeVertexNormals()
  return put(scene, g, mat(color, { flatShading: true, ...more }), [0, 0, 0], [-Math.PI / 2, 0, 0])
}

const PLACES = {
  "pirate-bay"(scene, camera) {
    sky(scene, [[0, "#141a3f"], [0.42, "#6d3f6d"], [0.62, "#f08a4b"], [0.75, "#ffd08a"], [1, "#ffd08a"]])
    scene.fog = new THREE.Fog("#c07a5c", 14, 34)
    stars(scene, 40, 5, 6)
    scene.add(new THREE.HemisphereLight("#ffc79a", "#3a3050", 1.3))
    sun(scene, "#ffb070", 3.2, [-7, 4.5, 3])
    halo(scene, "#ffb45e", 9, [-6, 1.6, -18], 0.8)
    put(scene, new THREE.CircleGeometry(0.9, 40), glow("#ffe2a6"), [-6, 1.5, -17.5])
    // The sea, and an island in it
    const sea = ground(scene, "#3f86a0", 3, 0.3, { roughness: 0.35, metalness: 0.1 })
    sea.position.y = -0.12
    put(scene, ball(4.6), mat("#e2b574", { flatShading: true }), [0.4, -0.72, -0.4], [0, 0, 0], [1.15, 0.2, 0.8])
    // The cube, and its door
    const cube = new THREE.Group()
    cube.position.set(1.35, 1.1, -1.4)
    cube.rotation.y = -0.42
    scene.add(cube)
    put(cube, box(2.2, 2.2, 2.2), mat("#4e5a66", { flatShading: true }))
    for (const x of [-1, 1]) for (const y of [-1, 1]) put(cube, box(0.24, 0.24, 2.32), mat("#38424d"), [x * 1.04, y * 1.04, 0])
    for (const y of [-1, 1]) put(cube, box(2.2, 0.24, 0.24), mat("#38424d"), [0, y * 1.04, 1.04])
    put(cube, box(0.98, 1.52, 0.1), mat("#6b3d22"), [0, -0.2, 1.12])
    for (const x of [-0.3, 0, 0.3]) put(cube, box(0.27, 1.42, 0.06), mat("#8a5230"), [x, -0.2, 1.17])
    for (const y of [-0.62, 0.22]) put(cube, box(0.98, 0.09, 0.05), mat("#2c2a2c", { metalness: 0.7, roughness: 0.4 }), [0, y, 1.22])
    put(cube, new THREE.TorusGeometry(0.075, 0.02, 10, 24), mat("#d9a441", { metalness: 0.8, roughness: 0.3 }), [0.31, -0.2, 1.24])
    put(cube, box(0.03, 0.09, 0.02), glow("#ffc56a"), [-0.1, -0.2, 1.21])
    // An axe, having a rest
    const axe = new THREE.Group()
    axe.position.set(-1.55, 0.5, -0.5)
    axe.rotation.set(0.05, 0.1, 0.3)
    scene.add(axe)
    put(axe, rod(0.035, 0.045, 1.15), mat("#8b5a33"), [0, 0.1, 0])
    const blade = new THREE.Shape()
    blade.moveTo(-0.07, -0.08)
    blade.lineTo(0.08, -0.09)
    blade.quadraticCurveTo(0.2, -0.14, 0.32, -0.26)
    blade.quadraticCurveTo(0.44, 0, 0.32, 0.26)
    blade.quadraticCurveTo(0.2, 0.14, 0.08, 0.09)
    blade.lineTo(-0.07, 0.08)
    put(axe, new THREE.ExtrudeGeometry(blade, { depth: 0.06, bevelSize: 0.01, bevelThickness: 0.015 }), mat("#dfe6ea", { metalness: 0.3, roughness: 0.4 }), [0, 0.56, -0.03])
    // The key that didn't fit
    const key = new THREE.Group()
    key.position.set(-0.75, 0.23, 1.35)
    key.rotation.set(-1.25, 0, 0.7)
    scene.add(key)
    const brass = mat("#f0b944", { metalness: 0.7, roughness: 0.3, emissive: "#5a3500" })
    put(key, new THREE.TorusGeometry(0.11, 0.032, 10, 24), brass)
    put(key, rod(0.026, 0.026, 0.42), brass, [0, -0.32, 0])
    for (const y of [-0.42, -0.5]) put(key, box(0.13, 0.04, 0.045), brass, [0.07, y, 0])
    // Palms
    const palm = (x, z, h, lean) => {
      const top = new THREE.Vector3(x + lean, h, z)
      const trunk = new THREE.CatmullRomCurve3([new THREE.Vector3(x, 0, z), new THREE.Vector3(x + lean * 0.3, h * 0.5, z), top])
      put(scene, new THREE.TubeGeometry(trunk, 14, 0.09, 8), mat("#7a5336", { flatShading: true }))
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        const leaf = new THREE.CatmullRomCurve3([top, top.clone().add(new THREE.Vector3(Math.cos(a) * 0.6, 0.25, Math.sin(a) * 0.6)), top.clone().add(new THREE.Vector3(Math.cos(a) * 1.25, -0.32, Math.sin(a) * 1.25))])
        put(scene, new THREE.TubeGeometry(leaf, 10, 0.075, 5), mat("#3f7a45", { flatShading: true }), [0, 0, 0])
      }
    }
    palm(-2.7, -1.4, 2.9, -0.5)
    palm(3.9, -1.2, 2.3, 0.5)
    bob(scene, [-0.35, 0.2, 0.75], 2.35, 1.35)
    camera.position.set(-1.6, 1.55, 5.7)
    camera.lookAt(0.35, 0.95, -0.6)
  },

  "five-pools"(scene, camera) {
    sky(scene, [[0, "#05060f"], [0.5, "#141a3a"], [0.7, "#2b2a55"], [1, "#1a1830"]])
    scene.fog = new THREE.Fog("#171a36", 8, 24)
    stars(scene, 130, 11, 1)
    scene.add(new THREE.HemisphereLight("#8f9be0", "#1a1420", 0.9))
    sun(scene, "#b8c4ff", 1.7, [4, 8, 4])
    ground(scene, "#3b3a55", 21, 0.16)
    const r = dice(9)
    const pools = [[-2.7, 0.7, 1.05], [-1.35, -2, 0.95], [1.15, -2.5, 1.1], [2.95, -0.2, 1.05], [0.55, 1.05, 1.35]]
    pools.forEach(([x, z, size], n) => {
      put(scene, new THREE.CircleGeometry(size, 48), new THREE.MeshBasicMaterial({ color: "#03040a" }), [x, 0.13, z], [-Math.PI / 2, 0, 0])
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2
        put(scene, new THREE.DodecahedronGeometry(0.13 + r() * 0.09), mat("#56546f", { flatShading: true }), [x + Math.cos(a) * size, 0.12, z + Math.sin(a) * size], [r() * 3, r() * 3, 0], [1, 0.7, 1])
      }
      // The sky looks back out of each one
      for (let i = 0; i < 9; i++) {
        const a = r() * 6.3
        const d = Math.sqrt(r()) * size * 0.8
        put(scene, new THREE.CircleGeometry(0.009 + r() * 0.014, 8), glow(r() > 0.7 ? "#ffd9a0" : "#cfdcff"), [x + Math.cos(a) * d, 0.14, z + Math.sin(a) * d], [-Math.PI / 2, 0, 0])
      }
      // A dragon shard beside each pool
      const shard = [x + size * 0.92, 0.36, z - size * 0.62]
      const colour = ["#ff8a4a", "#7fe0d0", "#c59bff", "#ffd35e", "#ff7a93"][n]
      put(scene, new THREE.OctahedronGeometry(0.17), mat(colour, { emissive: colour, emissiveIntensity: 0.8, flatShading: true }), shard, [0.2, n, 0.25], [0.7, 1.7, 0.7])
      halo(scene, colour, 1.1, shard, 0.35)
    })
    // One jellyfish
    const jelly = new THREE.Group()
    jelly.position.set(-0.5, 2.05, -0.8)
    scene.add(jelly)
    const skin = new THREE.MeshStandardMaterial({ color: "#a9c8ff", emissive: "#5a7ce0", emissiveIntensity: 0.9, transparent: true, opacity: 0.78, roughness: 0.3, side: THREE.DoubleSide })
    put(jelly, new THREE.SphereGeometry(0.44, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), skin).castShadow = false
    put(jelly, ball(0.16), glow("#ffd9f0"), [0, 0.1, 0])
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2
      const line = new THREE.CatmullRomCurve3([0, 1, 2, 3, 4].map((k) => new THREE.Vector3(Math.cos(a) * (0.32 - k * 0.03) + Math.sin(k * 1.6 + i) * 0.06, -k * 0.24, Math.sin(a) * (0.32 - k * 0.03))))
      put(jelly, new THREE.TubeGeometry(line, 24, 0.013, 6), skin).castShadow = false
    }
    halo(scene, "#8fb4ff", 3.4, [-0.5, 1.95, -0.9], 0.45)
    lamp(scene, "#8fb4ff", 14, [-0.5, 1.7, 0], 7)
    // A chest, shut
    const chest = new THREE.Group()
    chest.position.set(3.0, 0.32, 1.75)
    chest.rotation.y = -0.6
    scene.add(chest)
    put(chest, box(0.85, 0.42, 0.52), mat("#5f3a20"))
    put(chest, rod(0.26, 0.26, 0.85, 24), mat("#6f4526"), [0, 0.2, 0], [0, 0, Math.PI / 2])
    for (const x of [-0.3, 0.3]) put(chest, rod(0.272, 0.272, 0.07, 24), mat("#c79a45", { metalness: 0.7, roughness: 0.35 }), [x, 0.2, 0], [0, 0, Math.PI / 2])
    bob(scene, [-0.95, 0.1, 1.95], 2.0, 1.35)
    camera.position.set(-0.6, 2.75, 6.3)
    camera.lookAt(0.2, 0.7, -0.4)
  },

  trading(scene, camera) {
    sky(scene, [[0, "#1a0f3a"], [0.45, "#4b2170"], [0.7, "#b04a7a"], [1, "#e88a5a"]])
    scene.fog = new THREE.Fog("#7a3a72", 12, 32)
    stars(scene, 60, 17, 4)
    scene.add(new THREE.HemisphereLight("#d7a8ff", "#4a2a3a", 1.2))
    sun(scene, "#ffd0a0", 2.4, [-5, 8, 6])
    ground(scene, "#5a3a6a", 31, 0.3)
    // Botty's face hangs in the sky, with stars going round it
    const face = new THREE.Group()
    face.position.set(0, 4.55, -11)
    scene.add(face)
    put(face, new THREE.CapsuleGeometry(1.85, 2.3, 12, 40), mat("#efe3cf", { fog: false }), [0, 0, 0], [0, 0, Math.PI / 2])
    for (const s of [-1, 1]) put(face, new THREE.TorusGeometry(1.72, 0.2, 12, 40), mat("#c8702c", { fog: false }), [s * 1.9, 0, 0], [0, Math.PI / 2, 0])
    put(face, new THREE.CapsuleGeometry(1.3, 1.5, 12, 36), mat("#14182a", { roughness: 0.3, fog: false }), [0, 0.05, 0.85], [0, 0, Math.PI / 2], [1, 1, 0.8])
    for (const s of [-1, 1]) {
      put(face, ball(0.38), glow("#4fe0d2"), [s * 0.8, 0.32, 1.85], [0, 0, 0], [0.75, 1.1, 0.3])
      halo(face, "#4fe0d2", 2.1, [s * 0.8, 0.32, 2.1], 0.5)
    }
    put(face, new THREE.TorusGeometry(0.32, 0.075, 10, 28, Math.PI), glow("#4fe0d2"), [0, -0.35, 1.9], [0, 0, Math.PI])
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2
      const at = [Math.cos(a) * 5.1, Math.sin(a) * 1.15 + 0.1 + Math.cos(a) * 0.7, Math.sin(a) * -2.2 + 1.6]
      put(face, new THREE.OctahedronGeometry(0.1 + (i % 3) * 0.035), glow("#ffe08a"), at)
      halo(face, "#ffd36a", 0.8, at, 0.6)
    }
    // Candlestick trees: a body and a wick, red and green, going up and down as they go along
    const r = dice(4)
    let level = 1
    for (let i = 0; i < 17; i++) {
      const up = r() > 0.42
      const tall = 0.55 + r() * 1.05
      level = Math.min(1.9, Math.max(0.75, level + (up ? 0.28 : -0.24)))
      const back = i % 2
      const x = -7.2 + i * 0.9
      const z = back ? -4.6 - r() : -2.2 - r() * 0.8
      const colour = up ? "#3fae62" : "#d1493f"
      const y = level + 0.35
      put(scene, rod(0.045, 0.045, tall + 1.4), mat("#3a2436"), [x, y - 0.1, z])
      put(scene, new THREE.CapsuleGeometry(0.27, tall, 6, 16), mat(colour, { emissive: colour, emissiveIntensity: 0.22 }), [x, y, z])
      put(scene, new THREE.ConeGeometry(0.06, 0.2, 10), glow("#ffd98a"), [x, y + tall / 2 + 0.78, z])
      halo(scene, "#ffb45e", 0.9, [x, y + tall / 2 + 0.78, z], 0.55)
      for (const s of [-1, 1]) put(scene, ball(0.15), mat(colour), [x + s * 0.32, y + 0.2 * s, z + 0.12], [0, 0, s * 0.6], [1.35, 0.35, 0.8])
    }
    // Fallen leaves, some of each
    for (let i = 0; i < 46; i++) put(scene, ball(0.075), mat(i % 2 ? "#4cc070" : "#dd5a4e"), [(r() - 0.5) * 10, 0.16, -1 + r() * 4.2], [r(), r() * 3, r()], [1.4, 0.25, 0.8])
    bob(scene, [-0.9, 0.12, 0.9], 0.45, 1.5)
    // A leaf for a leaf
    put(scene, ball(0.13), mat("#4cc070", { emissive: "#1c5a30" }), [-0.3, 0.24, 1.6], [0.2, 0.6, 0], [1.5, 0.25, 0.85])
    put(scene, ball(0.13), mat("#e2574a", { emissive: "#5a1c18" }), [0.2, 0.24, 1.55], [0.2, -0.5, 0], [1.5, 0.25, 0.85])
    camera.position.set(0.1, 1.65, 6.6)
    camera.lookAt(0, 2.05, -2)
  },

  "dead-internet"(scene, camera) {
    sky(scene, [[0, "#04070a"], [0.5, "#08151a"], [1, "#0a1c20"]])
    scene.fog = new THREE.Fog("#07161a", 7, 22)
    scene.add(new THREE.HemisphereLight("#7fb0b8", "#0c1210", 0.7))
    sun(scene, "#9fd0d8", 0.9, [-3, 8, 5])
    ground(scene, "#1c2e33", 41, 0.08)
    // Everybody talking, and nobody there: empty speech bubbles and lit screens
    const r = dice(23)
    const bubble = new THREE.Shape()
    const [w, h, c] = [0.62, 0.36, 0.14]
    bubble.moveTo(-w + c, -h)
    bubble.lineTo(-0.28, -h)
    bubble.lineTo(-0.4, -h - 0.24)
    bubble.lineTo(-0.02, -h)
    bubble.lineTo(w - c, -h)
    bubble.quadraticCurveTo(w, -h, w, -h + c)
    bubble.lineTo(w, h - c)
    bubble.quadraticCurveTo(w, h, w - c, h)
    bubble.lineTo(-w + c, h)
    bubble.quadraticCurveTo(-w, h, -w, h - c)
    bubble.lineTo(-w, -h + c)
    bubble.quadraticCurveTo(-w, -h, -w + c, -h)
    const bubbleShape = new THREE.ExtrudeGeometry(bubble, { depth: 0.05, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 })
    const screen = (x, y, z, turn, lit) => {
      const g = new THREE.Group()
      g.position.set(x, y, z)
      g.rotation.set(0, turn, (r() - 0.5) * 0.25)
      scene.add(g)
      put(g, box(0.68, 1.2, 0.07), mat("#10171a", { roughness: 0.4 }))
      put(g, box(0.58, 1.04, 0.02), lit ? glow("#4a8e97") : mat("#0b1012", { roughness: 0.2 }), [0, 0, 0.04])
      if (!lit) return
      for (let i = 0; i < 5; i++) put(g, box(0.2 + r() * 0.2, 0.09, 0.01), glow("#9fe0e4"), [i % 2 ? 0.07 : -0.07, 0.38 - i * 0.19, 0.056])
      halo(g, "#4fb4c0", 2, [0, 0, -0.1], 0.3)
    }
    for (let i = 0; i < 24; i++) {
      const a = -1.25 + (i / 23) * 2.5
      const d = 6.5 + r() * 5
      screen(Math.sin(a) * d, 0.8 + r() * 4.6, 3.5 - Math.cos(a) * d, -a, r() > 0.25)
    }
    for (let i = 0; i < 15; i++) {
      const a = -1.1 + r() * 2.2
      const d = 5 + r() * 4.5
      const m = put(scene, bubbleShape, mat(r() > 0.5 ? "#5fa8b0" : "#c9d8d8", { emissive: "#2f6a72", emissiveIntensity: 0.55, transparent: true, opacity: 0.85 }), [Math.sin(a) * d, 1.7 + r() * 3.2, 3 - Math.cos(a) * d], [0, -a, 0], 0.75 + r() * 0.35)
      m.castShadow = false
    }
    // The one that went dark under her paw
    const phone = new THREE.Group()
    phone.position.set(-0.72, 0.16, 1.95)
    phone.rotation.set(-Math.PI / 2 + 0.12, 0, 0.35)
    scene.add(phone)
    put(phone, box(0.46, 0.86, 0.06), mat("#2a3438", { roughness: 0.35 }))
    put(phone, box(0.4, 0.74, 0.02), mat("#05080a", { roughness: 0.12, metalness: 0.4 }), [0, 0, 0.035])
    // And then the kettle, on a small stove, with two cups
    const warm = [1.55, 0, 0.55]
    put(scene, box(1.5, 0.5, 0.75), mat("#5a3a24"), [warm[0], 0.28, warm[2]])
    put(scene, rod(0.25, 0.31, 0.38, 32), mat("#c8552f", { metalness: 0.35, roughness: 0.35 }), [warm[0] - 0.2, 0.74, warm[2]])
    put(scene, ball(0.25), mat("#c8552f", { metalness: 0.35, roughness: 0.35 }), [warm[0] - 0.2, 0.92, warm[2]], [0, 0, 0], [1, 0.45, 1])
    put(scene, ball(0.045), mat("#2b2320"), [warm[0] - 0.2, 1.06, warm[2]])
    put(scene, new THREE.TorusGeometry(0.22, 0.025, 10, 28, Math.PI), mat("#2b2320"), [warm[0] - 0.2, 0.98, warm[2]])
    put(scene, rod(0.035, 0.06, 0.32), mat("#c8552f", { metalness: 0.35, roughness: 0.35 }), [warm[0] - 0.53, 0.84, warm[2]], [0, 0, 0.75])
    for (const x of [0.28, 0.54]) {
      put(scene, rod(0.085, 0.07, 0.15, 24), mat("#efe3cf"), [warm[0] + x, 0.61, warm[2] + 0.12])
      put(scene, new THREE.TorusGeometry(0.045, 0.014, 8, 18), mat("#efe3cf"), [warm[0] + x + 0.1, 0.61, warm[2] + 0.12])
    }
    for (let i = 0; i < 7; i++) halo(scene, "#ffe6cc", 0.28 + i * 0.13, [warm[0] - 0.68 - Math.sin(i * 0.9) * 0.1, 1.02 + i * 0.2, warm[2]], 0.34 - i * 0.04)
    halo(scene, "#ff9a4a", 4.6, [warm[0], 0.9, warm[2] - 0.4], 0.28)
    lamp(scene, "#ffae62", 26, [warm[0] - 0.3, 1.9, warm[2] + 1.3], 7)
    bob(scene, [-0.35, 0.05, 1.35], 0.15, 1.45)
    camera.position.set(0.2, 1.6, 5.7)
    camera.lookAt(0.3, 1.35, -0.5)
  },

  mythtropica(scene, camera) {
    sky(scene, [[0, "#2a2350"], [0.4, "#8a5a6e"], [0.66, "#f0b45e"], [0.85, "#ffe29a"], [1, "#ffe29a"]])
    scene.fog = new THREE.Fog("#e0b060", 14, 40)
    stars(scene, 45, 29, 7)
    scene.add(new THREE.HemisphereLight("#ffe0d0", "#4a4a68", 1.4))
    sun(scene, "#ffd8a0", 3, [6, 8, 6])
    ground(scene, "#d9a83a", 51, 0.5)
    // The volcano on the golden planet, with a bridge of lava-lit glass round it (“The Volcano of Imagination”)
    const top = [0.9, 0, -5.4]
    const cone = new THREE.CylinderGeometry(0.95, 5.2, 5.6, 26, 9)
    const r = dice(8)
    const p = cone.attributes.position
    for (let i = 0; i < p.count; i++) {
      const n = Math.sin(p.getX(i) * 2.1) * Math.cos(p.getZ(i) * 2.3) * 0.16
      p.setX(i, p.getX(i) * (1 + n * 0.5))
      p.setZ(i, p.getZ(i) * (1 + n * 0.5))
    }
    cone.computeVertexNormals()
    put(scene, cone, mat("#6a4a6e", { flatShading: true }), [top[0], 2.75, top[2]])
    put(scene, rod(0.8, 0.8, 0.1, 26), glow("#ffb45e"), [top[0], 5.55, top[2]])
    halo(scene, "#ff9a5e", 4.6, [top[0], 5.8, top[2] + 0.5], 0.75)
    const path = new THREE.CatmullRomCurve3(Array.from({ length: 26 }, (_, i) => {
      const k = i / 25
      const a = 1.9 - k * 3.3
      const wide = THREE.MathUtils.lerp(5.12, 2.72, k)
      return new THREE.Vector3(top[0] + Math.cos(a) * wide, 0.22 + k * 3.05, top[2] + Math.sin(a) * wide)
    }))
    put(scene, new THREE.TubeGeometry(path, 90, 0.17, 8), mat("#ffcf9a", { emissive: "#ff6a1e", emissiveIntensity: 0.55, roughness: 0.08, transparent: true, opacity: 0.72 }))
    put(scene, new THREE.TubeGeometry(path, 90, 0.05, 6), glow("#ffd27a"))
    // What comes out of it is whatever anybody thinks of
    const thought = (at, size, colour) => {
      for (const [x, y, s] of [[0, 0, 1], [0.8, -0.12, 0.72], [-0.8, -0.1, 0.75], [0.35, 0.42, 0.72], [-0.35, 0.36, 0.66]]) {
        put(scene, ball(size * s * 0.62), mat(colour, { emissive: colour, emissiveIntensity: 0.25 }), [at[0] + x * size * 0.62, at[1] + y * size, at[2]]).castShadow = false
      }
    }
    thought([0.95, 6.35, -5.4], 0.6, "#ffd9a0")
    thought([-0.9, 7.15, -6], 0.85, "#f7a8c0")
    thought([3.2, 7.2, -6.3], 0.95, "#a8d8f0")
    // The clouds form eyes, and they follow whoever comes (“Mythtropica Episode 1”)
    for (const [x, y, z, s] of [[-0.9, 7.2, -5.3, 1], [3.2, 7.25, -5.45, 1.1]]) {
      for (const side of [-1, 1]) {
        put(scene, ball(0.17 * s), glow("#fffbe8"), [x + side * 0.3 * s, y, z], [0, 0, 0], [1.25, 0.8, 0.4]).castShadow = false
        put(scene, ball(0.085 * s), glow("#3a2030"), [x + side * 0.3 * s + (x > 0 ? 0.05 : 0.07), y - 0.05, z + 0.09], [0, 0, 0], [1, 1, 0.4]).castShadow = false
      }
    }
    const dream = (geometry, colour, at, turn, scale = 1) => put(scene, geometry, mat(colour, { emissive: colour, emissiveIntensity: 0.35, flatShading: true }), at, turn, scale)
    dream(new THREE.TorusKnotGeometry(0.28, 0.09, 80, 10), "#7fe0d0", [-2.9, 5.6, -5], [0.4, 0.2, 0])
    dream(new THREE.OctahedronGeometry(0.42), "#ffd35e", [4.9, 5.4, -5.5], [0.2, 0.5, 0.2])
    // A paper boat and a small house, both quite high up
    const boat = new THREE.Group()
    boat.position.set(-4.7, 4.1, -5.2)
    boat.rotation.set(0.1, 0.5, 0.12)
    scene.add(boat)
    put(boat, rod(0.72, 0.36, 0.36, 4), mat("#fff4e0", { flatShading: true }), [0, 0, 0], [0, 0, 0], [1.3, 1, 0.55])
    put(boat, new THREE.ConeGeometry(0.42, 0.85, 4), mat("#ffe2c0", { flatShading: true }), [0, 0.5, 0], [0, 0, 0], [1, 1, 0.4])
    const house = new THREE.Group()
    house.position.set(5.6, 3.3, -4.4)
    house.rotation.set(0, -0.5, -0.1)
    scene.add(house)
    put(house, box(0.75, 0.62, 0.6), mat("#f0c0a0"))
    put(house, new THREE.ConeGeometry(0.66, 0.5, 4), mat("#c0564a", { flatShading: true }), [0, 0.55, 0], [0, Math.PI / 4, 0])
    put(house, box(0.18, 0.3, 0.02), glow("#ffd98a"), [0, -0.14, 0.31])
    for (let i = 0; i < 34; i++) {
      const x = (r() - 0.5) * 17
      const z = -0.6 + r() * 3.4
      const colour = ["#ff8a93", "#ffd35e", "#c59bff", "#fff0d8"][i % 4]
      put(scene, rod(0.014, 0.018, 0.34), mat("#3d7a4d"), [x, 0.22, z])
      put(scene, ball(0.075), mat(colour, { emissive: colour, emissiveIntensity: 0.2 }), [x, 0.42, z], [0, 0, 0], [1, 0.7, 1])
    }
    // Bob, halfway up, having a think
    const half = path.getPoint(0.42)
    bob(scene, [half.x, half.y + 0.14, half.z + 0.1], 0.1, 1.55)
    camera.position.set(0.2, 2.5, 6.4)
    camera.lookAt(0.55, 3.25, -4)
  },
}

window.PLACES = Object.keys(PLACES)
window.draw = (name) => {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 80)
  PLACES[name](scene, camera)
  renderer.render(scene, camera)
  return renderer.domElement.toDataURL("image/webp", 0.86)
}

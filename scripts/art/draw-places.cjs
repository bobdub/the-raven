/**
 * Draws the pictures of the five places into public/raven/places.
 * Usage: node scripts/art/draw-places.cjs [output folder]
 */
const fs = require("fs")
const path = require("path")
const { chromium } = require("playwright")
const ROOT = path.join(__dirname, "../..")
const OUT = path.resolve(process.argv[2] || path.join(ROOT, "public/raven/places"))
const PAGE = `<!doctype html><style>body{margin:0}</style><script type="importmap">{"imports":{"three":"/three/three.module.js"}}</script><script type="module" src="/places.js"></script>`
;(async () => {
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.on("pageerror", (e) => console.error(e.message))
  page.on("console", (m) => m.type() === "error" && console.error(m.text()))
  await page.route("http://art.local/**", (route) => {
    const { pathname } = new URL(route.request().url())
    if (pathname === "/") return route.fulfill({ contentType: "text/html", body: PAGE })
    const file = pathname.startsWith("/three/") ? path.join(ROOT, "node_modules/three/build", path.basename(pathname)) : path.join(__dirname, path.basename(pathname))
    return fs.existsSync(file) ? route.fulfill({ contentType: "text/javascript", body: fs.readFileSync(file) }) : route.fulfill({ status: 404 })
  })
  await page.goto("http://art.local/")
  await page.waitForFunction(() => window.PLACES)
  fs.mkdirSync(OUT, { recursive: true })
  for (const name of await page.evaluate(() => window.PLACES)) {
    const data = await page.evaluate((n) => window.draw(n), name)
    const image = Buffer.from(data.split(",")[1], "base64")
    fs.writeFileSync(path.join(OUT, `${name}.webp`), image)
    console.log(name, `${Math.round(image.length / 1024)} KB`)
  }
  await browser.close()
})().catch((e) => {
  console.error(e)
  process.exit(1)
})

/**
 * Builds swarm-page/the-raven.html, the one-file page for Swarm Browser.
 * A Swarm Space site has no network, so every picture goes inside it, and it
 * must stay under 256 KB. Run after changing swarm-page/page.html or its art.
 */
const fs = require("node:fs")
const path = require("node:path")

const MAX = 256 * 1024
const dir = path.join(__dirname, "..", "swarm-page")
const pictures = new Map()
// Each picture is stored once, however often it is shown: the script at the end hands it out.
const html = fs.readFileSync(path.join(dir, "page.html"), "utf8").replace(/src="art\/([\w-]+)\.webp"/g, (_, name) => {
  pictures.set(name, fs.readFileSync(path.join(dir, "art", `${name}.webp`)).toString("base64"))
  return `data-art="${name}"`
})
const script = `<script>
var ART = ${JSON.stringify(Object.fromEntries(pictures), null, 1)};
document.querySelectorAll('[data-art]').forEach(function (img) { img.src = 'data:image/webp;base64,' + ART[img.dataset.art]; });
</script>
`
const page = html.replace("</body>", () => `${script}</body>`)
const size = Buffer.byteLength(page)
if (size > MAX) throw new Error(`The page is ${size} bytes. Swarm Space takes ${MAX}.`)
fs.writeFileSync(path.join(dir, "the-raven.html"), page)
console.log(`swarm-page/the-raven.html: ${Math.round(size / 1024)} KB of ${MAX / 1024}`)

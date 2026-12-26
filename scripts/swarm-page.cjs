/**
 * Builds swarm-page/the-raven.html, the one-file page for Swarm Browser.
 *
 * A Swarm Space site has no network, so its script, the pictures and the crew's
 * words all go inside it, and it must stay under 256 KB. The words are read
 * from src/lib/raven, so the page says what the app says. Run it after changing
 * anything in swarm-page/, or lines there that the page should follow.
 */
const fs = require("node:fs")
const path = require("node:path")

const MAX = 256 * 1024
const root = path.join(__dirname, "..")
const dir = path.join(root, "swarm-page")

/** Videos whose job suits anybody who has just arrived, and whose quiz is used. */
const JOBS = ["m62dKCWdi1M", "PpXRIBRxzaM", "NieWGvLflMk", "gejqoT0EyP8", "CqZNxCr806c", "T--P1ehLpvA", "lKXOPXhL9Ow", "c1NHuY8JYFg", "w3rBwlS44y8", "84z_nOOvQGw"]
const QUIZZES = ["CqZNxCr806c", "PpXRIBRxzaM", "XLYR1Vgn0Fo", "NieWGvLflMk", "gejqoT0EyP8", "c1NHuY8JYFg", "1XctRJN94N0"]
/** What the visitor can say, and the list in chatLines.ts that answers it. */
const TOPICS = [["Say hello", "hello"], ["How are you?", "how"], ["Who are you?", "who"], ["What do you like?", "likes"], ["Any sign of the wallet?", "wallet"], ["I’m tired", "tired"], ["I’ve got good news", "good"], ["I’m hungry", "hungry"]]

async function words() {
  const { createServer } = await import("vite")
  const server = await createServer({ root, server: { middlewareMode: true, ws: false }, appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true } })
  try {
    const load = (name) => server.ssrLoadModule(`/src/lib/raven/${name}.ts`)
    const [{ VOICES }, { CHAT_CREW }, care, { AFTER_EPISODES }] = await Promise.all(["chatLines", "chat", "careLines", "episodeLines"].map(load))
    const pair = (l) => [l.speaker, l.text]
    const split = (s) => s.split(" || ").map((l) => [l.slice(0, l.indexOf(": ")), l.slice(l.indexOf(": ") + 2)])
    const episode = (id) => {
      const found = AFTER_EPISODES.find((e) => e.videoId === id)
      if (!found) throw new Error(`No episode ${id}`)
      return found
    }
    return {
      jobs: JOBS.map(episode).map(({ quest: q }) => ({ label: q.label, smaller: q.smaller, ask: q.ask.map(pair), done: q.done.map(pair) })),
      settle: care.WELCOME.settle.map(pair),
      breaths: care.BREATHS,
      breathWords: care.BREATH_WORDS,
      breathDone: care.BREATH_DONE.map(pair),
      advice: care.BREATH_ADVICE,
      moods: care.MOODS.map(({ mood, label }) => ({ label, scenes: [0, 1].map((n) => care.moodLines(mood, n).map(pair)) })),
      company: care.COMPANY.map((s) => s.map(pair)),
      topics: TOPICS.map(([ask]) => ask),
      crew: CHAT_CREW.map(({ id, name }) => {
        const says = TOPICS.map(([, list]) => VOICES[id][list].map((s) => (id === "storyella" ? [["Storyella", "oooooooooo"], ...split(s)] : split(s))))
        return { name: name.replace(/ the Wizard$/, ""), says }
      }),
      quizzes: QUIZZES.map(episode).map(({ quiz, stub }) => ({
        stub,
        quiz: quiz.map((q) => ({ ask: pair(q.ask), fact: q.fact, answers: q.answers.map((a) => ({ text: a.text, reply: pair(a.reply), right: a.right })) })),
      })),
    }
  } finally {
    await server.close()
  }
}

async function build() {
  const picture = (name) => `data:image/avif;base64,${fs.readFileSync(path.join(dir, "art", name)).toString("base64")}`
  const faces = fs.readdirSync(path.join(dir, "art")).filter((f) => f !== "ramp.avif")
  const art = Object.fromEntries(faces.map((f) => [path.parse(f).name, picture(f)]))
  const script = (code) => `<script>\n${code.replace(/<(?=\/script|!--)/gi, "\\x3C")}\n</script>`
  const data = `var SHIP = ${JSON.stringify(await words())};\nvar ART = ${JSON.stringify(art, null, 1)};`
  const page = fs
    .readFileSync(path.join(dir, "page.html"), "utf8")
    .replace('src="art/ramp.avif"', () => `src="${picture("ramp.avif")}"`)
    .replace('<script src="data"></script>', () => script(data))
    .replace('<script src="page.js"></script>', () => script(fs.readFileSync(path.join(dir, "page.js"), "utf8")))
  const size = Buffer.byteLength(page)
  if (size > MAX) throw new Error(`The page is ${size} bytes. Swarm Space takes ${MAX}.`)
  fs.writeFileSync(path.join(dir, "the-raven.html"), page)
  console.log(`swarm-page/the-raven.html: ${Math.round(size / 1024)} KB of ${MAX / 1024}`)
}

build().catch((error) => {
  console.error(error)
  process.exitCode = 1
})

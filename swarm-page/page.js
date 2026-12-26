/* The page's own script. SHIP (the crew's words) and ART (pictures) come from scripts/swarm-page.cjs. */
(function () {
  "use strict"
  var stage = document.getElementById("stage")
  var view = document.getElementById("view")
  var calm = matchMedia("(prefers-reduced-motion: reduce)")
  var FACES = { Bob: "bob", "Bob the Cat": "bob", Mike: "mike", "Captain Otto": "otto", Roger: "roger", "Lord Edworthy": "edworthy", Death: "death", Robert: "robert", Dan: "dan", Storyella: "storyella", Botty: "botty" }
  /** Where stars appear in the picture's sky, in percent. */
  var SKY = [[95, 8], [73, 5], [97, 24], [79, 11], [91, 17], [68, 3], [98, 38], [85, 5], [93, 31], [76, 17]]
  var stars = 0
  var timer = 0
  var heard = {}

  function el(tag, props) {
    var node = Object.assign(document.createElement(tag), props)
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) node.append(arguments[i])
    return node
  }
  function face(name) {
    return el("img", { src: ART[FACES[name]], alt: "", width: 192, height: 192 })
  }
  function button(text, onclick, kind) {
    return el("button", { type: "button", textContent: text, onclick: onclick, className: kind || "" })
  }
  function row() {
    var r = el("div", { className: "row" })
    r.append.apply(r, arguments)
    return r
  }
  /** The next one of a list, going round without repeats. */
  function next(key, list) {
    var n = key in heard ? heard[key] + 1 : 0
    heard[key] = n
    return list[n % list.length]
  }
  function scene(lines) {
    var list = el("ul", { className: "scene" })
    lines.forEach(function (l, i) {
      var li = el("li", {}, face(l[0]), el("span", {}, el("strong", { textContent: l[0] + ": " }), l[1]))
      li.style.setProperty("--n", i)
      list.append(li)
    })
    return list
  }
  /** A place whose new words are read out. */
  function live() {
    var box = el("div", {})
    box.setAttribute("aria-live", "polite")
    return box
  }
  /** Clears the stage, with a heading and the way back. */
  function open(title) {
    clearInterval(timer)
    var h = el("h2", { textContent: title, tabIndex: -1 })
    stage.replaceChildren(el("div", { className: "top" }, h, title === "What shall we do?" ? null : button("Back", menu)))
    h.focus({ preventScroll: true })
    var top = stage.getBoundingClientRect().top
    if (top < 0 || top > innerHeight * 0.6) stage.scrollIntoView({ block: "start", behavior: calm.matches ? "auto" : "smooth" })
  }

  // ── The menu ─────────────────────────────────────────────────────────
  function menu() {
    open("What shall we do?")
    var list = el("div", { className: "menu" })
    ;[
      ["Mike", "Do one small thing", "Light a star over the ship.", small],
      ["Bob", "Breathe with Bob", "A minute, lying down if you like.", breathe],
      ["Roger", "Say how you are", "One tap. Somebody will turn up.", mood],
      ["Captain Otto", "Talk to the crew", "All ten of them.", crew],
      ["Botty", "Take a silly quiz", "Three questions, no score.", quiz],
    ].forEach(function (m) {
      list.append(el("button", { type: "button", onclick: m[3] }, face(m[0]), el("span", {}, el("strong", { textContent: m[1] }), el("small", { textContent: m[2] }))))
    })
    stage.append(list)
  }

  // ── One small thing ──────────────────────────────────────────────────
  function light() {
    var at = SKY[stars % SKY.length]
    if (stars < SKY.length) {
      view.insertAdjacentHTML("beforeend", '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0l2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4z"/></svg>')
      view.lastChild.style.left = at[0] + "%"
      view.lastChild.style.top = at[1] + "%"
    }
    stars++
  }
  function small() {
    var job = next("job", SHIP.jobs)
    open("One small thing")
    var words = el("p", { className: "job", textContent: job.label })
    words.setAttribute("aria-live", "polite")
    var smaller = button("Make it smaller", function () {
      words.textContent = job.smaller
      smaller.remove()
      done.focus()
    })
    var done = button("Done it", function () {
      light()
      open("One small thing")
      stage.append(
        el("p", { className: "job", textContent: "★ A star is lit" }),
        el("p", { className: "soft", textContent: stars === 1 ? "It’s in the sky over the ship." : "That’s " + stars + " over the ship." }),
        scene(job.done),
        row(button("Another small thing", small), button("That’ll do", menu)),
      )
    }, "go")
    stage.append(scene(job.ask), words, row(done, smaller, button("A different one", small)))
  }

  // ── Breathing ────────────────────────────────────────────────────────
  function breathe() {
    open("Breathe with Bob")
    var pick = SHIP.breaths[0]
    var ways = el("div", { className: "row" })
    var about = el("p", { textContent: pick.about })
    about.setAttribute("aria-live", "polite")
    SHIP.breaths.forEach(function (b) {
      var way = button(b.name, function () {
        pick = b
        about.textContent = b.about
        Array.from(ways.children).forEach(function (w) { w.setAttribute("aria-pressed", w === way) })
      })
      way.setAttribute("aria-pressed", b === pick)
      ways.append(way)
    })
    stage.append(scene(SHIP.settle), ways, about, row(button("Start", function () { breathing(pick) }, "go")), el("p", { className: "soft", textContent: SHIP.advice }))
  }
  function breathing(way) {
    open(way.name)
    var moon = el("div", { className: "moon" })
    var word = el("span", {})
    word.setAttribute("aria-live", "polite")
    var left = el("b", {})
    left.setAttribute("aria-hidden", "true")
    stage.append(el("div", { className: "breath" }, moon, el("div", { className: "count" }, word, left)), row(button("Stop", finish)))
    var round = way.phases.reduce(function (n, p) { return n + p.seconds }, 0)
    var rounds = Math.ceil(60 / round)
    var start = Date.now()
    var shown = -1
    function step() {
      var gone = Math.floor((Date.now() - start) / 1000)
      if (gone >= round * rounds) return finish()
      var at = gone % round
      var i = 0
      while (at >= way.phases[i].seconds) at -= way.phases[i++].seconds
      var p = way.phases[i]
      left.textContent = p.seconds - at
      var id = Math.floor(gone / round) * way.phases.length + i
      if (id === shown) return
      shown = id
      word.textContent = SHIP.breathWords[p.phase]
      if (p.phase === "hold" || calm.matches) return
      moon.style.transitionDuration = p.seconds + "s"
      moon.style.transform = "scale(" + (p.phase === "in" ? 1 : 0.5) + ")"
    }
    function finish() {
      open("Breathe with Bob")
      stage.append(scene([next("breath", SHIP.breathDone)]), row(button("Again", breathe), button("That’ll do", menu)))
    }
    moon.getBoundingClientRect()
    step()
    timer = setInterval(step, 200)
  }

  // ── How are you? ─────────────────────────────────────────────────────
  function mood() {
    open("How are you?")
    var said = live()
    var pick = el("div", { className: "row" })
    SHIP.moods.forEach(function (m, i) {
      var b = button(m.label, function () {
        Array.from(pick.children).forEach(function (x) { x.setAttribute("aria-pressed", x === b) })
        said.replaceChildren(scene(next("mood" + i, m.scenes)))
        // Rough or Low: somebody to sit with.
        if (i < 2) {
          var company = el("div", {})
          var sit = button("Sit with me a bit", function () { company.replaceChildren(scene(next("company", SHIP.company))) })
          said.append(company, row(sit))
        }
      })
      b.setAttribute("aria-pressed", "false")
      pick.append(b)
    })
    stage.append(pick, said)
  }

  // ── The crew ─────────────────────────────────────────────────────────
  function crew() {
    open("Who’s about?")
    var list = el("div", { className: "crew" })
    SHIP.crew.forEach(function (c) {
      list.append(el("button", { type: "button", onclick: function () { talk(c) } }, face(c.name), c.name))
    })
    stage.append(list)
  }
  function talk(c) {
    open(c.name)
    stage.querySelector(".top button").onclick = crew
    var said = live()
    var topics = el("div", { className: "row" })
    SHIP.topics.forEach(function (t, i) {
      topics.append(button(t, function () { said.replaceChildren(scene(next(c.name + i, c.says[i]))) }))
    })
    said.append(scene(next(c.name + 0, c.says[0])))
    stage.append(said, topics)
  }

  // ── The quiz ─────────────────────────────────────────────────────────
  function quiz() {
    ask(next("quiz", SHIP.quizzes), 0)
  }
  function ask(q, n) {
    var one = q.quiz[n]
    open("Question " + (n + 1) + " of " + q.quiz.length)
    var said = live()
    var answers = el("div", { className: "answers" })
    one.answers.forEach(function (a) {
      var b = button(a.text, function () {
        said.replaceChildren(scene([a.reply]))
        if (!a.right) {
          b.disabled = true
          b.style.opacity = 0.55
          return
        }
        answers.querySelectorAll("button").forEach(function (x) { x.disabled = true })
        b.setAttribute("aria-pressed", "true")
        var last = n + 1 === q.quiz.length
        said.append(el("p", { className: "fact" }, el("strong", { textContent: "The real bit: " }), one.fact))
        after.append(button(last ? "Get your ticket stub" : "Next question", function () { last ? stub(q) : ask(q, n + 1) }, "go"))
      })
      answers.append(b)
    })
    var after = row()
    stage.append(scene([one.ask]), answers, said, after)
  }
  function stub(q) {
    open("One ticket stub")
    stage.append(el("p", { className: "stub", textContent: q.stub }), row(button("Another quiz", quiz), button("That’ll do", menu)))
  }

  // ── Coming aboard ────────────────────────────────────────────────────
  var gate = document.getElementById("gate")
  var adult = document.getElementById("adult")
  document.getElementById("aboard").onclick = menu
  document.getElementById("young").onclick = function () {
    var before = Array.from(gate.children)
    var asked = adult.textContent
    adult.textContent = "The Raven is only for adults, so this is as far as she goes for now."
    var back = button("Back", function () {
      adult.textContent = asked
      gate.replaceChildren.apply(gate, before)
      before[0].focus()
    })
    gate.replaceChildren(back)
    back.focus()
  }

  document.getElementById("copy").onclick = function () {
    var address = document.getElementById("address")
    var copied = false
    address.focus()
    address.select()
    address.setSelectionRange(0, address.value.length)
    try {
      copied = document.execCommand("copy")
    } catch (e) {}
    document.getElementById("said").textContent = copied ? "Copied. Now paste it into your web browser." : "The address is selected. Copy it, then paste it into your web browser."
  }
})()

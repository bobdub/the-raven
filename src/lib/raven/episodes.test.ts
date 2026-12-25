import { describe, expect, it } from "vitest"
import { contents, makeCopy, openCopy } from "./backup"
import { catalogueQuest, QUEST_CATALOGUE } from "./questCatalogue"
import { doneLines } from "./crew"
import { AFTER_EPISODES } from "./episodeLines"
import { changeEpisodes, questStanding, stubsOf, whereOnShelf } from "./episodes"
import { applyAction, finish, labelFor, rollDay, startVoyage, type Voyage } from "./voyage"

const v = startVoyage("2026-12-25")
const first = AFTER_EPISODES[0]
const linesOf = (e: (typeof AFTER_EPISODES)[number]) => [
  ...e.quest.ask, ...e.quest.accept, ...e.quest.done, ...e.quest.doneMore.flat(), e.quest.step,
  ...e.quiz.flatMap((q) => [q.ask, ...q.answers.map((a) => a.reply)]),
]

describe("episode quests and quizzes", () => {
  it("belong to videos on the shelves, one each", () => {
    for (const e of AFTER_EPISODES) expect(whereOnShelf(e.videoId).title).toBeTruthy()
    expect(new Set(AFTER_EPISODES.map((e) => e.videoId)).size).toBe(AFTER_EPISODES.length)
    const ids = [...QUEST_CATALOGUE, ...AFTER_EPISODES.map((e) => e.quest)].map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("ask three questions with one right answer each, not always in the same place", () => {
    const places = [0, 0, 0]
    for (const e of AFTER_EPISODES) {
      expect(e.quiz).toHaveLength(3)
      for (const q of e.quiz) {
        expect(q.answers).toHaveLength(3)
        expect(q.answers.filter((a) => a.right)).toHaveLength(1)
        expect(q.fact.length).toBeGreaterThan(40)
        places[q.answers.findIndex((a) => a.right)]++
      }
    }
    for (const n of places) expect(n).toBeGreaterThan(12)
  })

  it("sound like the crew: somebody aboard, never Death uninvited, Botty in capitals, Storyella in one word", () => {
    for (const e of AFTER_EPISODES)
      for (const l of linesOf(e)) {
        expect(l.speaker, l.text).toBeTruthy()
        expect(l.speaker).not.toBe("Death")
        expect(l.text).not.toMatch(/great job|well done|amazing|proud of you|keep it up|you[’']ve got this/i)
        expect(l.text).not.toMatch(/(?<!Lord )Edworthy/)
        const spoken = l.text.replace(/\([^)]*\)/g, "")
        if (l.speaker === "Botty") expect(spoken).toBe(spoken.toUpperCase())
        if (l.speaker === "Storyella") expect(l.text).toMatch(/^(oooooooooo$|\()/)
      }
    const all = AFTER_EPISODES.flatMap(linesOf).filter((l) => l.speaker !== "Storyella").map((l) => l.text)
    expect(all.filter((t, i) => all.indexOf(t) !== i)).toEqual([])
  })

  it("offer quests that are things to do, with fresh lines on later days", () => {
    for (const { quest: q } of AFTER_EPISODES) {
      expect([q.label, q.smaller, q.alt, q.stretch].join(" ")).not.toMatch(/weigh|calorie|diet|skip|less|fast|medic|dose|pill|watch/i)
      expect(new Set([1, 2, 3].map((n) => JSON.stringify(doneLines(q.id, undefined, n)))).size).toBe(3)
    }
  })

  it("puts any quest on the list from the first day, and gives it a star like any other job", () => {
    for (const { quest } of AFTER_EPISODES) expect(applyAction(v, { type: "acceptQuest", id: quest.id }).goals.at(-1)!.id).toBe(quest.id)
    const taken = applyAction(v, { type: "acceptQuest", id: first.quest.id })
    expect(labelFor(taken.goals.at(-1)!)).toBe(catalogueQuest(first.quest.id)!.label)
    expect([questStanding(v, first), questStanding(taken, first)]).toEqual(["open", "on-list"])
    const done = finish(taken, first.quest.id)
    expect(done.stars).toHaveLength(1)
    expect(questStanding(applyAction(done, { type: "remove", id: first.quest.id }), first)).toBe("done")
    expect(questStanding({ ...v, paths: { voyage: false } }, first)).toBe("no-list")
  })

  it("leaves the list the day after it's done, and can be taken on again", () => {
    const { id } = first.quest
    const take = (x: Voyage) => applyAction(x, { type: "acceptQuest", id })
    const waiting = rollDay(take(v), "2026-12-28")
    expect(questStanding(waiting, first)).toBe("on-list")
    const after = rollDay(finish(waiting, id), "2026-12-29")
    expect(questStanding(after, first)).toBe("done")
    const again = rollDay(take(after), "2026-12-30")
    expect(questStanding(again, first)).toBe("on-list")
    expect(finish(again, id).stars).toHaveLength(2)
  })

  it("keeps one stub for each quiz, and nothing else changes", () => {
    const one = applyAction(v, { type: "episodes", change: { do: "stub", episode: first.videoId } })
    expect(one).toEqual({ ...v, episodes: { stubs: [first.videoId] } })
    expect(changeEpisodes(one, { do: "stub", episode: first.videoId })).toBe(one)
    expect(changeEpisodes(v, { do: "stub", episode: "not-a-video" })).toBe(v)
    expect(stubsOf({ episodes: { stubs: ["from-a-newer-one", first.videoId] } })).toEqual([first])
  })

  it("goes into a saved copy, and copies without it still open", async () => {
    const one = applyAction(v, { type: "episodes", change: { do: "stub", episode: first.videoId } })
    expect(contents(one)).toBe("0 stars and 1 ticket stub")
    const open = async (x: Voyage) => openCopy(await makeCopy(x, new Date(), "a phrase"), "a phrase")
    expect(await open(one)).toMatchObject({ is: "copy", copy: { voyage: { episodes: { stubs: [first.videoId] } } } })
    expect(await open(v)).toMatchObject({ is: "copy" })
    expect(await open({ ...v, episodes: { stubs: 3 } } as unknown as Voyage)).toMatchObject({ is: "not-a-copy" })
  })
})

import { IDBFactory, IDBObjectStore } from "fake-indexeddb"
import { contents, copyName, makeCopy, openCopy } from "./backup"
import { newCode, purse } from "./doubloons"
import { isLocked, lock, unlock } from "./lockbox"
import { configureSaves, readVoyage, SaveError, writeVoyage } from "./save"
import { PlayerStore, resetPlayers } from "./useVoyage"
import { applyAction, finish, startVoyage, type Voyage } from "./voyage"

const PHRASE = "four teaspoons in a hat"
const NOW = new Date("2026-12-24T09:00:00Z")

/** A made-up voyage with something in every private corner. */
function full(): Voyage {
  let v = ["bed", "wash", "galley", "work", "greeting"].reduce(finish, startVoyage("2026-12-20"))
  v = applyAction(v, { type: "star", id: "bed", colour: "gold" })
  v = applyAction(v, { type: "chooseCourse", course: "tavern" })
  v = applyAction(v, { type: "care", change: { do: "reflect", id: "r1", prompt: "What was warm?", text: "The kettle was kind" } })
  v = applyAction(v, { type: "care", change: { do: "mood", id: "m1", mood: 2 } })
  v = applyAction(v, { type: "care", change: { do: "talk", crew: "mike" } })
  v = applyAction(v, { type: "sickBay", change: { do: "open" } })
  v = applyAction(v, { type: "sickBay", change: { do: "add", entry: { id: "s1", kind: "note", date: "2026-12-20", time: "09:00", text: "Pretend headache" } } })
  return v
}

/** A file with any insides, locked properly, as a hand-edited copy would be. */
const fileWith = async (inside: unknown) => JSON.stringify({ app: "the-raven", format: 1, saved: NOW.toISOString(), locked: await lock(JSON.stringify(inside), PHRASE) })

describe("a saved copy", () => {
  it("brings back exactly the same voyage, and says what is in it", async () => {
    const v = full()
    const o = await openCopy(await makeCopy(v, NOW, PHRASE), `  ${PHRASE.replace("in a", "in  a")} `)
    expect(o).toEqual({ is: "copy", copy: { saved: NOW, voyage: v } })
    expect(contents(v)).toBe("6 stars, 1 written page and 1 Sick Bay note")
    expect(copyName(new Date(2026, 0, 5))).toBe("my-voyage-2026-01-05.json")
  })

  it("carries doubloons spent and given, and refuses a purse that owes less than nothing", async () => {
    let v: Voyage = { ...full(), care: { trips: Array.from({ length: 3 }, () => ({ day: "2026-12-20", back: 0, heard: true as const })) } }
    v = applyAction(v, { type: "doubloons", change: { do: "buy", id: "flag" } })
    v = applyAction(v, { type: "doubloons", change: { do: "giveCrew", crew: "bob", amount: 1 } })
    v = applyAction(v, { type: "doubloons", change: { do: "wrap", code: newCode(5) } })
    expect(purse(v)).toBe(4)
    expect(await openCopy(await makeCopy(v, NOW, PHRASE), PHRASE)).toEqual({ is: "copy", copy: { saved: NOW, voyage: v } })
    const bad = { ...v, doubloons: { bought: [{ id: "flag", paid: -900, day: "2026-12-20" }] } }
    expect((await openCopy(await makeCopy(bad, NOW, PHRASE), PHRASE)).is).not.toBe("copy")
  })

  it("carries the wallet path's own token, and refuses one that isn't a token", async () => {
    const wallet = (token: unknown) => ({ ...full(), paths: { wallet: true, purse: { address: "RAVEN-1", done: [], token } } }) as Voyage
    const v = wallet({ name: "Moth Lamp", symbol: "MOTH" })
    expect(await openCopy(await makeCopy(v, NOW, PHRASE), PHRASE)).toEqual({ is: "copy", copy: { saved: NOW, voyage: v } })
    expect((await openCopy(await makeCopy(wallet({ name: 5 }), NOW, PHRASE), PHRASE)).is).not.toBe("copy")
  })

  it("shows nothing private without the phrase", async () => {
    const text = await makeCopy(full(), NOW, PHRASE)
    for (const secret of ["kettle", "headache", "bed", "stars", "mike", PHRASE]) expect(text).not.toContain(secret)
    expect(Object.keys(JSON.parse(text)).sort()).toEqual(["app", "format", "locked", "saved"])
    expect(await openCopy(text)).toEqual({ is: "locked" })
    expect(await openCopy(text, "four teaspoons in a cat")).toEqual({ is: "wrong-phrase" })
  })

  it("turns away damaged files and anything that isn't a copy", async () => {
    const text = await makeCopy(full(), NOW, PHRASE)
    for (const bad of ["", "null", "[]", "{}", "hello", text.slice(0, -40), text.replace("the-raven", "other"), JSON.stringify({ app: "the-raven", format: 1, saved: "2026-12-24", voyage: full() })]) {
      expect(await openCopy(bad, PHRASE)).toEqual({ is: "not-a-copy" })
    }
    // A changed letter inside the lock: it no longer opens.
    const file = JSON.parse(text)
    file.locked.data = (file.locked.data[0] === "A" ? "B" : "A") + file.locked.data.slice(1)
    expect(await openCopy(JSON.stringify(file), PHRASE)).toEqual({ is: "wrong-phrase" })
    const v = full()
    const broken: unknown[] = [
      null,
      { ...v, stars: "lots" },
      { ...v, stars: [{ source: 1 }] },
      { ...v, goals: [null] },
      { ...v, day: "soon" },
      { ...v, care: [] },
      { ...v, care: { ...v.care, reflections: [{ id: "x", day: v.day, prompt: {}, text: "a" }] } },
      { ...v, sickBay: { entries: [{ id: "x", kind: "song", date: v.day, time: "09:00" }], reminders: [] } },
    ]
    for (const inside of broken) expect(await openCopy(await fileWith(inside), PHRASE)).toEqual({ is: "not-a-copy" })
  })

  it("opens an older save, keeps parts it doesn't know, and names a newer one", async () => {
    // The very first saves had none of the later parts, and marked Gold stars.
    const old = {
      version: 1, day: "2026-12-01", goals: [{ id: "bed" }], mainGoal: "Start my day", steps: [], course: null,
      completed: [{ occurrence: "2026-12-01:bed", goal: "bed", day: "2026-12-01", gold: true, route: null }],
      stars: [{ source: "2026-12-01:bed", colour: "gold", occurrence: "2026-12-01:bed" }],
    }
    expect(await openCopy(await fileWith(old), PHRASE)).toMatchObject({ is: "copy", copy: { voyage: old } })
    const later = { ...full(), shells: ["blue"], care: { met: true, songs: 3 } }
    expect(await openCopy(await fileWith(later), PHRASE)).toMatchObject({ is: "copy", copy: { voyage: { shells: ["blue"], care: { songs: 3 } } } })
    expect(await openCopy(await fileWith({ ...old, version: 2 }), PHRASE)).toEqual({ is: "newer" })
    expect(await openCopy(JSON.stringify({ app: "the-raven", format: 2, saved: NOW.toISOString() }))).toEqual({ is: "newer" })
  })

  it("doesn't leave a voyage stuck in the future", async () => {
    const o = await openCopy(await fileWith({ ...full(), day: "2999-01-01" }), PHRASE)
    expect(o.is === "copy" && o.copy.voyage.day < "2999").toBe(true)
  })

  it("refuses a lock that would take for ever", async () => {
    const box = await lock("a", PHRASE)
    expect(isLocked(box)).toBe(true)
    expect(isLocked({ ...box, rounds: 1e12 })).toBe(false)
    expect(await unlock(box, PHRASE)).toBe("a")
  })
})

describe("putting a copy in place", () => {
  const ready = (s: PlayerStore) => vi.waitFor(() => expect(s.getSnapshot().status).toBe("ready"))
  beforeEach(() => configureSaves({ indexedDB: new IDBFactory() }))
  afterEach(() => {
    resetPlayers()
    configureSaves()
  })

  it("stores the copy, and it is there next time", async () => {
    const s = new PlayerStore("alice")
    await ready(s)
    s.dispatch({ type: "finish", id: "bed" })
    await s.replace(full())
    expect(s.getSnapshot().voyage!.stars).toEqual(full().stars)
    expect((await readVoyage("alice"))!.value.stars).toEqual(full().stars)
    s.dispatch({ type: "setMainGoal", text: "Sail on" })
    await vi.waitFor(async () => expect((await readVoyage("alice"))!.value.mainGoal).toBe("Sail on"))
  })

  it("wins over a write from another tab", async () => {
    const s = new PlayerStore("alice")
    await ready(s)
    s.dispatch({ type: "finish", id: "bed" })
    await vi.waitFor(async () => expect((await readVoyage("alice"))?.revision).toBe(1))
    await writeVoyage("alice", startVoyage("2026-12-21"), 1)
    await s.replace(full())
    expect((await readVoyage("alice"))!.value.stars).toHaveLength(6)
  })

  describe("when the save here is damaged", () => {
    let idb: IDBFactory
    const records = async () => {
      const db = await new Promise<IDBDatabase>((ok, no) => {
        const r = idb.open("raven-private-saves")
        r.onsuccess = () => ok(r.result)
        r.onerror = () => no(r.error)
      })
      return db.transaction("voyages-v1", "readwrite").objectStore("voyages-v1")
    }
    const all = async () => {
      const store = await records()
      return new Promise<{ keys: string[]; values: { revision: number; data: ArrayBuffer }[] }>((ok) => {
        const keys = store.getAllKeys()
        const values = store.getAll()
        values.onsuccess = () => ok({ keys: keys.result as string[], values: values.result })
      })
    }
    const damage = async () => {
      const store = await records()
      const [key, value] = await new Promise<[string, { data: ArrayBuffer }]>((ok) => {
        const keys = store.getAllKeys()
        const values = store.getAll()
        values.onsuccess = () => ok([keys.result[0] as string, values.result[0]])
      })
      const data = new Uint8Array(value.data.slice(0))
      data[3] ^= 0xff
      await new Promise((ok) => (store.put({ ...value, data: data.buffer }, key).onsuccess = ok))
      return data
    }
    const broken = async () => {
      await writeVoyage("alice", startVoyage("2026-12-21"), 0)
      const data = await damage()
      const s = new PlayerStore("alice")
      await vi.waitFor(() => expect(s.getSnapshot()).toMatchObject({ status: "save-error", error: "corrupt", voyage: null }))
      return { s, data }
    }
    beforeEach(() => configureSaves({ indexedDB: (idb = new IDBFactory()) }))

    it("opens the copy, keeps the damaged save aside, and carries on saving", async () => {
      const { s, data } = await broken()
      await s.replace(full())
      expect(s.getSnapshot()).toMatchObject({ status: "ready", error: null })
      expect((await readVoyage("alice"))!.value.stars).toEqual(full().stars)
      const kept = await all()
      const aside = kept.keys.findIndex((k) => k.endsWith(":damaged-1"))
      expect(new Uint8Array(kept.values[aside].data)).toEqual(data)
      s.dispatch({ type: "setMainGoal", text: "Sail on" })
      await vi.waitFor(async () => expect((await readVoyage("alice"))!.value.mainGoal).toBe("Sail on"))
    })

    it("keeps every damaged save, until the player starts again", async () => {
      const { s } = await broken()
      await s.replace(full())
      await damage()
      resetPlayers()
      const again = new PlayerStore("alice")
      await vi.waitFor(() => expect(again.getSnapshot().error).toBe("corrupt"))
      await again.replace(full())
      expect((await all()).keys).toHaveLength(3)
      await again.reset()
      expect((await all()).keys).toHaveLength(0)
    })

    it("changes nothing when the copy can't be stored", async () => {
      const { s } = await broken()
      const before = await all()
      const put = vi.spyOn(IDBObjectStore.prototype, "put").mockImplementation(() => {
        throw new DOMException("full", "QuotaExceededError")
      })
      await expect(s.replace(full())).rejects.toBeInstanceOf(SaveError)
      put.mockRestore()
      expect(await all()).toEqual(before)
      expect(s.getSnapshot()).toMatchObject({ status: "save-error", voyage: null })
    })

    it("shows a save that opens after all, instead of replacing it", async () => {
      await writeVoyage("alice", { ...startVoyage("2026-12-21"), mainGoal: "Found again" }, 0)
      const good = await all()
      const store = await records()
      await new Promise((ok) => (store.put({ ...good.values[0], data: new ArrayBuffer(20) }, good.keys[0]).onsuccess = ok))
      const s = new PlayerStore("alice")
      await vi.waitFor(() => expect(s.getSnapshot().error).toBe("corrupt"))
      const later = await records()
      await new Promise((ok) => (later.put(good.values[0], good.keys[0]).onsuccess = ok))
      await expect(s.replace(full())).rejects.toBeInstanceOf(SaveError)
      await ready(s)
      expect(s.getSnapshot().voyage!.mainGoal).toBe("Found again")
    })

    it("leaves a locked save alone", async () => {
      await writeVoyage("alice", startVoyage("2026-12-21"), 0)
      configureSaves({ indexedDB: idb, keys: { keyFor: async () => null } })
      const s = new PlayerStore("alice")
      await vi.waitFor(() => expect(s.getSnapshot().status).toBe("locked"))
      await expect(s.replace(full())).rejects.toBeInstanceOf(SaveError)
      expect((await all()).keys).toHaveLength(1)
    })
  })

  it("keeps the old voyage, on screen and stored, when the copy can't be saved", async () => {
    const s = new PlayerStore("alice")
    await ready(s)
    s.dispatch({ type: "finish", id: "bed" })
    await vi.waitFor(async () => expect((await readVoyage("alice"))?.revision).toBe(1))
    const before = s.getSnapshot().voyage
    const put = vi.spyOn(IDBObjectStore.prototype, "put").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError")
    })
    await expect(s.replace(full())).rejects.toBeInstanceOf(SaveError)
    put.mockRestore()
    expect(s.getSnapshot().voyage).toBe(before)
    expect((await readVoyage("alice"))!.value.stars).toHaveLength(1)
    s.dispatch({ type: "finish", id: "wash" })
    await vi.waitFor(async () => expect((await readVoyage("alice"))!.value.stars).toHaveLength(2))
  })
})

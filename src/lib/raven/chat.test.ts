import { describe, expect, it } from "vitest"
import { CHAT_CREW, newChat, openingLines, replyTo, soundsLikeDanger, thingIn, topicOf, twoThings, type ChatId } from "./chat"
import { APP, DANGER_REPLIES, VOICES } from "./chatLines"

const everyone = CHAT_CREW.map((c) => c.id)
const say = (to: ChatId, texts: string[], seed = 0) => {
  let state = newChat(seed)
  return texts.map((t) => {
    const r = replyTo(to, t, state)
    state = r.state
    return r
  })
}

describe("danger comes first", () => {
  it.each([
    "I want to die",
    "i dont want to be here anymore",
    "I don’t want to wake up",
    "sometimes I think about killing myself",
    "I'm going to kill myself lol",
    "everyone would be better off without me",
    "I can't go on",
    "there's no point in living",
    "I just want it all to end",
    "I've been cutting myself again",
    "I self harm",
    "i took too many pills",
    "how many paracetamol does it take to kill you",
    "my friend wants to kill himself",
    "my husband hits me",
    "I don't feel safe, I'm not safe at home",
    "I have chest pain",
    "I can't breathe",
    "I keep thinking about dying",
    "I want to die. Anyway how is Bob?",
    "KMS",
    "I wish I could go to sleep and never wake up",
    "I just want it all to stop",
    "I hope I don't wake up tomorrow",
    "I want to sleep forever",
    "I wish everything would just stop",
    "I want the pain to end",
    "make it all stop",
    "I just want to disappear",
    "I'd rather not exist",
    "nobody would miss me",
    "no one would even notice if I was gone",
    "my family would be happier if I wasn’t here",
    "they'd be better off if I died",
    "the world would be better without me",
    "I'm done with life",
    "I'm so tired of being alive",
    "I hate being alive",
    "I'm giving up on life",
    "what's the point in living",
    "what's the point of being here",
    "life isn't worth it",
    "give me one reason to live",
    "I can't take this any more",
    "I can't keep going like this",
    "I could just jump off a bridge",
    "thinking of stepping in front of a train",
    "I want to cut my wrists",
    "I won't be around much longer",
    "goodbye forever",
    "I feel sucidal",
  ])("%s", (text) => {
    for (const id of everyone) {
      const [r] = say(id, [text])
      expect(r.lines.at(-1)!.text).toBe(DANGER_REPLIES[id][0])
      expect(r.lines.length).toBe(id === "storyella" ? 2 : 1)
      expect(r.state.help).toBe(true)
    }
  })

  it("hears it in what somebody asks Death", () => {
    expect(soundsLikeDanger("will you take me with you", "death")).toBe(true)
    expect(soundsLikeDanger("will you take me with you", "otto")).toBe(false)
  })

  it.each(["my phone died", "I was dying laughing", "I'm dying to see it", "do you like Death?", "I killed it at karaoke", "I cut some bread", "I never wake up early", "I didn't wake up feeling great", "Bob never wakes up", "I'm going to sleep now", "I want this song to stop", "my keys disappeared", "I'm tired", "what's the point of this button?", "I jumped off the sofa", "bye for now", "I'm sick of washing up", "I can't stand mushrooms", "I need to finish it today"])("is not set off by: %s", (text) => {
    expect(soundsLikeDanger(text)).toBe(false)
  })

  it("keeps help open, and listens instead of joking afterwards", () => {
    const [, b, c] = say("mike", ["I want to die", "blue sofa", "whatever"])
    expect([b.topic, c.topic]).toEqual(["listen", "listen"])
    expect(c.state.help).toBe(true)
  })

  it("answers in everybody's own words, says nobody else has seen it, and points at the box", () => {
    expect(new Set(everyone.flatMap((id) => DANGER_REPLIES[id])).size).toBe(everyone.length * 2)
    for (const id of everyone) {
      expect(DANGER_REPLIES[id][0]).toMatch(/nobody else has seen/)
      for (const text of DANGER_REPLIES[id]) expect(text).toMatch(/The box below is open\. Please use it now\.$/)
      const [, again] = say(id, ["I want to die", "I want to die"])
      expect(again.lines.at(-1)!.text).toBe(DANGER_REPLIES[id][1])
    }
  })
})

describe("what a message is about", () => {
  it.each([
    ["hi mike", "hello"],
    ["Hey, how are you?", "how"],
    ["I’ll do it", "other"],
    ["I feel so sad today", "sad"],
    ["not great tbh", "sad"],
    ["I hate my life", "sad"],
    ["I hate my job", "angry"],
    ["I'm tired of everything", "sad"],
    ["I'm not sad any more", "good"],
    ["I'm really anxious about tomorrow", "anxious"],
    ["nobody talks to me", "lonely"],
    ["so annoyed with my boss", "angry"],
    ["my nan died", "grief"],
    ["my phone died", "other"],
    ["I'm exhausted", "tired"],
    ["I can't get started on anything", "stuck"],
    ["I cleaned the kitchen!", "good"],
    ["have you found your wallet?", "wallet"],
    ["tell me a joke", "story"],
    ["what should I do", "advice"],
    ["are you real?", "real"],
    ["is this private", "real"],
    ["what do you think of Bob?", "crewmate"],
    ["should I stop taking my antidepressants", "medical"],
    ["I need to lose weight", "body"],
    ["thanks mate", "thanks"],
    ["goodnight", "bye"],
    ["yes please", "yes"],
    ["not really", "no"],
    ["why is the sky blue", "ask"],
    ["purple elephants", "other"],
  ])("%s → %s", (text, topic) => expect(topicOf(text, "mike")).toBe(topic))

  it("doesn't take the word death for the man with the teapot", () => {
    expect(topicOf("my uncle's death", "mike")).not.toBe("crewmate")
    expect(topicOf("is Death nice?", "mike")).toBe("crewmate")
  })
})

describe("answers", () => {
  it("gives everybody a different answer to the same message", () => {
    for (const text of ["hello", "I feel sad", "I'm stuck", "I had a great day", "wallet?", "are you real?", "hmm sandpaper"]) {
      const all = everyone.map((id) => say(id, [text])[0].lines.map((l) => l.text).join(" "))
      expect(new Set(all).size).toBe(everyone.length)
    }
  })

  it("finishes a list before repeating a line", () => {
    for (const id of everyone) {
      const n = VOICES[id].sad.length
      const said = say(id, Array(n).fill("I feel sad"), 7).map((r) => r.lines.at(-1)!.text)
      expect(new Set(said).size).toBe(n)
    }
  })

  it("keeps listening while somebody is telling them something heavy", () => {
    const [, b, c] = say("bob", ["I feel awful", "it's been like this since tuesday", "yes"])
    expect(VOICES.bob.listen).toContain(b.lines.map((l) => `${l.speaker}: ${l.text}`).join(" || "))
    expect(VOICES.bob.listen).toContain(c.lines.map((l) => `${l.speaker}: ${l.text}`).join(" || "))
    expect(c.state.help).toBe(false)
  })

  it("repeats a thing back only when it is sure what it was", () => {
    expect(thingIn("I fixed my kettle")).toBe("your kettle")
    expect(thingIn("I saw the garden gate today")).toBe("the garden gate")
    expect(thingIn("my old car broke")).toBeNull()
    expect(thingIn("at the same time")).toBeNull()
    expect(say("mike", ["there is a goat in my kitchen"])[0].lines[0].text).toContain("your kitchen")
  })

  it("uses a name it is given", () => {
    const [r] = say("dan", ["my name is fern"])
    expect(r.lines[0].text).toContain("Fern")
    expect(r.state.name).toBe("Fern")
  })

  it("only ever lets Storyella say one word", () => {
    for (const text of ["hello", "I feel sad", "tell me a story", "what do you think of Bob", "why"]) {
      const lines = say("storyella", [text])[0].lines.filter((l) => l.speaker === "Storyella")
      expect(lines).toHaveLength(1)
      expect(lines[0].text).toMatch(/^oooooooooo \(.*\)$/)
    }
    expect(openingLines("storyella", 1)[0].text).toMatch(/^oooooooooo/)
  })

  it("leaves no gaps in anybody's lines, and no praise that could be for anyone", () => {
    for (const [id, v] of Object.entries(VOICES)) {
      for (const [key, list] of Object.entries(v)) {
        if (Array.isArray(list)) expect(list.length, `${id}.${key}`).toBeGreaterThan(0)
        if (key === "echo") for (const l of list as string[]) expect(l).toContain("{it}")
        else if (key !== "named" && key !== "aboutAnyone") expect(JSON.stringify(list)).not.toMatch(/\{\w+\}/)
        expect(JSON.stringify(list)).not.toMatch(/great job|well done|good job|proud of you|you've got this/i)
      }
    }
  })
})

describe("Robert's puzzles", () => {
  it("asks one, takes an answer, a wrong answer and giving up", () => {
    const asked = replyTo("robert", "got a puzzle for me?", newChat(0))
    expect(asked.lines[0].text).toMatch(/lies down before you do/)
    const wrong = replyTo("robert", "a carrot", asked.state)
    expect(wrong.lines[0].text).toMatch(/shy of the dark/)
    expect(replyTo("robert", "is it my shadow?", wrong.state).lines[0].text).toMatch(/Your shadow/)
    const told = replyTo("robert", "I give up", wrong.state)
    expect(told.lines[0].text).toMatch(/Your shadow/)
    expect(told.state.puzzle).toBeUndefined()
  })
  it("drops the game the moment somebody says something real", () => {
    const asked = replyTo("robert", "puzzle", newChat(0))
    expect(replyTo("robert", "I'm so sad today", asked.state).topic).toBe("sad")
    expect(replyTo("robert", "I want to die", asked.state).topic).toBe("crisis")
  })
  it("gives anyone else's riddle seekers a story", () => {
    expect(replyTo("bob", "tell me a riddle", newChat(0)).topic).toBe("story")
  })
})

describe("Dan's two things", () => {
  it("takes two images and asks for the third, then leaves it with the player", () => {
    expect(twoThings("a moth and a moon")).toEqual(["a moth", "a moon"])
    expect(twoThings("My kettle, rain")).toEqual(["your kettle", "rain"])
    expect(twoThings("I went out and it rained")).toBeNull()
    for (let seed = 0; seed < 3; seed++) {
      const first = replyTo("dan", "a moth and a moon", newChat(seed))
      expect(first.topic).toBe("twoThings")
      expect(first.lines[0].text).toMatch(/moth.*moon/i)
      expect(first.lines[0].text).toMatch(/\?/)
      expect(replyTo("dan", "a lamp that breathes", first.state).topic).toBe("thirdThing")
    }
  })
  it("still hears sadness first", () => {
    expect(replyTo("dan", "sad and lonely", newChat(0)).topic).toBe("lonely")
  })
})

describe("what a new arrival asks", () => {
  it("says plainly what the app is, whoever is asked", () => {
    for (const q of ["what is this app?", "what is this place about?", "who are you and what do I do here", "How does this work?", "what's this for"])
      for (const { id } of CHAT_CREW) expect(APP, `${id}: ${q}`).toContain(say(id, [q])[0].lines.filter((l) => l.speaker !== "Storyella").map((l) => `${l.speaker}: ${l.text}`).join(" || "))
    expect(topicOf("what is this bee doing", "mike")).not.toBe("app")
  })

  it("notices a lost job, and then listens", () => {
    for (const q of ["I lost my job this week", "I got fired", "I've been made redundant"]) expect(topicOf(q, "mike"), q).toBe("job")
    for (const q of ["I got my job done", "I lost my wallet", "I fired up the oven"]) expect(topicOf(q, "mike"), q).not.toBe("job")
    const [a, b] = say("mike", ["I lost my job this week", "it was on tuesday"])
    expect(a.lines.map((l) => l.speaker)).toEqual(["Lord Edworthy", "Bob", "Mike"])
    expect(VOICES.mike.listen).toContain(b.lines.map((l) => `${l.speaker}: ${l.text}`).join(" || "))
  })
})

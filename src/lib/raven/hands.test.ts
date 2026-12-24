import { expect, it } from "vitest"
import { newChat, replyTo } from "./chat"
import { DAN_THINGS } from "./hands"

it("gives Dan two things he understands, whichever two are picked, in either order", () => {
  for (const tray of DAN_THINGS)
    for (const [, a] of tray)
      for (const [, b] of tray)
        if (a !== b) {
          const reply = replyTo("dan", `${a} and ${b}`, newChat(0))
          expect(reply.topic, `${a} and ${b}`).toBe("twoThings")
          expect(replyTo("dan", "a very slow sunrise", reply.state).topic).toBe("thirdThing")
        }
})

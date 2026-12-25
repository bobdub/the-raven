/**
 * The Raven · what the crew say about keeping goals going (longRun.ts, and
 * asking before the pace rises in pace.ts).
 *
 * Every line is Proposed in docs/dwmw-canon.md, and follows "How the crew
 * talk" there: small scenes between the crew, with no advice and no pep.
 */
import type { Line } from "./crew"
import type { PaceTier } from "./pace"

const say = (speaker: string, text: string): Line => ({ speaker, text })
type Scene = readonly Line[]

/** Captain Otto asks before the pace gets harder. The question itself is in the app's own words beside it. */
export const PACE_ASK: Readonly<Record<Exclude<PaceTier, 1>, Scene>> = {
  2: [
    say("Captain Otto", "I’ve a question about the pace."),
    say("Roger", "He has practised it on the kettle."),
    say("Mike", "What did the kettle say?"),
    say("Captain Otto", "It wanted time to think. That’s allowed."),
  ],
  3: [
    say("Captain Otto", "Permission to ask a question."),
    say("Lord Edworthy", "One asks permission to ask? How very proper."),
    say("Roger", "That is two questions. I have logged both."),
  ],
  4: [
    say("Captain Otto", "There’s a question. It can wait."),
    say("Bob", "Where’s it waiting?"),
    say("Captain Otto", "Behind that door."),
    say("Bob", "That’s the cupboard."),
  ],
  5: [
    say("Captain Otto", "I’ve written the question down this time."),
    say("Mike", "Dude, that’s a napkin."),
    say("Captain Otto", "It’s a short question."),
  ],
}

export const PACE_YES: Scene = [
  say("Captain Otto", "From tomorrow, then."),
  say("Roger", "I have informed tomorrow."),
  say("Mike", "How’d it take it?"),
  say("Roger", "It is still on its way."),
]

export const PACE_NOT_NOW: Scene = [
  say("Captain Otto", "Not now. Right you are. I’ll put the question away."),
  say("Bob", "In the cupboard?"),
  say("Captain Otto", "It knows the way."),
]

/** After a break, once the player has said how they'd like to start. */
export const BACK_LINES: Scene = [
  say("Roger", "The list is settled. I have updated my list of lists."),
  say("Lord Edworthy", "Ah. I was still using the old one."),
]

/** A small send-off for a goal that has become second nature. In turn. */
export const SEND_OFFS: readonly Scene[] = [
  [
    say("Captain Otto", "Somebody should salute."),
    say("Bob", "Salute what?"),
    say("Captain Otto", "The gap on the list."),
    say("Mike", "(salutes)"),
    say("Bob", "Lower. That’s the next one."),
  ],
  [
    say("Roger", "One goal has left the list. It did not need a form. I had prepared a form."),
    say("Lord Edworthy", "I’ll take the form, if nobody minds."),
    say("Mike", "What for?"),
    say("Lord Edworthy", "I’m short of a list."),
  ],
  [
    say("Botty", "A GOAL HAS LEFT THE MARKET. I DID NOT SEE IT COMING."),
    say("Mike", "It was going, dude."),
    say("Botty", "I DID NOT SEE IT GOING, EITHER."),
  ],
]

/** Beside the form that ties a goal to something the player already does. */
export const TIE_LINES: Scene = [
  say("Robert", "I tied mine to the kettle."),
  say("Mike", "The habit?"),
  say("Robert", "The spell. The kettle does it every morning now."),
]

/**
 * The Raven · ready-made goals, for filling a list quickly.
 *
 * bobdub, 25 December 2026: “eat a healthy snack or take a shower or wash the
 * dishes or pick up clothes off the floor - ranging up to an hour in the gym or
 * write a letter to a friend or phone my daughter”. They become the player's
 * own goals, to reword, move or take off.
 */
import type { DayPart, Repeat } from "./voyage"

export interface Idea {
  label: string
  every?: Repeat
  when?: DayPart
}

const i = (label: string, when?: DayPart, every?: Repeat): Idea => ({ label, ...(when && { when }), ...(every && { every }) })

export const IDEAS: ReadonlyArray<{ title: string; icon: string; ideas: readonly Idea[] }> = [
  { title: "You", icon: "🫧", ideas: [i("Take a shower", "morning"), i("Brush your teeth", "morning"), i("Brush your teeth before bed", "evening"), i("Put on clean clothes", "morning"), i("Take your medicine"), i("Look after your skin", "evening"), i("Cut your nails", undefined, "week")] },
  { title: "Food and drink", icon: "🍲", ideas: [i("Drink a glass of water"), i("Eat breakfast", "morning"), i("Eat a healthy snack", "afternoon"), i("Eat something green"), i("Cook a proper meal", "evening"), i("Plan the week’s food", undefined, "week")] },
  { title: "Home", icon: "🧹", ideas: [i("Make the bed", "morning"), i("Wash the dishes", "evening"), i("Pick up clothes off the floor"), i("Put a wash on", undefined, "week"), i("Take the rubbish out", undefined, "week"), i("Clear one surface"), i("Change the sheets", undefined, "week")] },
  { title: "Moving", icon: "👟", ideas: [i("Go outside for ten minutes"), i("Stretch for five minutes", "morning"), i("Take a walk"), i("An hour in the gym", undefined, [0, 2, 4]), i("Take the stairs")] },
  { title: "People", icon: "💬", ideas: [i("Phone somebody you love", undefined, "week"), i("Send a message to a friend"), i("Write a letter to a friend", undefined, "once"), i("Say good morning to somebody", "morning"), i("Make a plan with a friend", undefined, "week")] },
  { title: "Rest", icon: "🌙", ideas: [i("Take a proper break", "afternoon"), i("Read a few pages", "evening"), i("Put the phone down before bed", "evening"), i("Go to bed on time", "evening"), i("Listen to one song all the way through")] },
  { title: "Getting on with things", icon: "📎", ideas: [i("Open the post"), i("Pay a bill", undefined, "once"), i("Answer one message you’ve been putting off"), i("Look at tomorrow", "evening"), i("Make that appointment", undefined, "once")] },
]

/**
 * The Raven · what the crew say when the player types to one of them.
 *
 * chat.ts works out what a message is about and picks from these lists. Every
 * reply is a small scene aboard, in the style agreed with bobdub. The rules
 * and his examples are in docs/dwmw-canon.md, "How the crew talk", and
 * chatStyle.test.ts checks the parts a test can check. In short:
 * - Something ordinary. Somebody solves the wrong problem, somebody notices,
 *   somebody is quite happy with the result. Nobody explains the joke.
 * - The crew talk to each other. They don't counsel, cheer on, praise, or
 *   finish by asking the player how they feel.
 * - On a bad day the joke is on the ship, never on the player or their
 *   trouble. Care is something somebody does: a chair, a towel, a cup.
 * - sick, medical and body never guess, never treat and never send anybody
 *   elsewhere. The app looks after itself (bobdub, 26 December 2026).
 *
 * Writing a line:
 * - "Mike: text || Bob: text" is two lines. "(text)" is something they do.
 * - Whoever the player wrote to is always in the scene.
 * - In Storyella's lists Roger translates. chat.ts adds her "oooooooooo".
 * - In `echo`, {it} becomes "your kettle" or "the kettle", from the message.
 *   It may be a person or a plural, so the sentence must work for both.
 * - In `named`, {name} is the name the player gave.
 */
import type { CrewId } from "./talk"

/** Everyone the player can write to. */
export type ChatId = CrewId

export interface ChatVoice {
  /** What the player sees while they wait. */
  typing: string
  hello: string[]
  how: string[]
  thanks: string[]
  bye: string[]
  sad: string[]
  anxious: string[]
  lonely: string[]
  angry: string[]
  grief: string[]
  /** The next replies while somebody is still telling them something heavy. */
  listen: string[]
  tired: string[]
  sick: string[]
  /** Asked about medicine or a diagnosis: never an answer, and they say so. */
  medical: string[]
  /** Weight, dieting or not eating: never encouraged. */
  body: string[]
  stuck: string[]
  good: string[]
  hungry: string[]
  wallet: string[]
  likes: string[]
  who: string[]
  real: string[]
  love: string[]
  insult: string[]
  named: string[]
  yes: string[]
  no: string[]
  /** A question they have no lines for. */
  ask: string[]
  /** Anything else, when there is a thing to repeat back. */
  echo: string[]
  /** Anything else. */
  other: string[]
  /** What they think of the others. */
  about: Partial<Record<ChatId, string>>
  /** The rest, and anyone not in `about`. */
  aboutAnyone: string
}

export const VOICES: Record<ChatId, ChatVoice> = {
  otto: {
    typing: "Captain Otto is choosing his words",
    hello: [
      "Captain Otto: Permission to come aboard is granted. || Roger: They were already aboard. || Captain Otto: Then it was granted quickly.",
      "Captain Otto: Welcome to the helm. || Bob: That’s the coat stand. || Captain Otto: It steers very gently.",
      "Roger: Captain, there is a message. || Captain Otto: From where? || Roger: The chair opposite you. || Captain Otto: Put it through.",
    ],
    how: [
      "Captain Otto: Steady as she goes. || Bob: We’re parked. || Captain Otto: Hence the steadiness.",
      "Captain Otto: I have been contemplating the horizon. || Mike: That’s a shelf, dude. || Captain Otto: It is a very level shelf.",
    ],
    thanks: [
      "Captain Otto: Thank the ship. || Roger: You are welcome. || Captain Otto: She has a deep voice today.",
      "Captain Otto: Log the gratitude. || Roger: Under what? || Captain Otto: Weather.",
    ],
    bye: [
      "Captain Otto: Fair winds. || Roger: There is no wind in space. || Captain Otto: Then it can hardly be unfair.",
      "Captain Otto: Lower the ramp. || Bob: I’m on the ramp. || Captain Otto: Lower the ramp slowly.",
    ],
    sad: [
      "Captain Otto: Dim the lights for our friend. || Roger: Those are the stars, Captain. || Captain Otto: Dim them a little.",
      "Captain Otto: Slow the ship. || Roger: We are stationary. || Captain Otto: Slower.",
      "Captain Otto: Bring a chair. || Mike: They’ve got a chair. || Captain Otto: Then bring me one. (He sits down.)",
    ],
    anxious: [
      "Roger: There is an alarm sounding. || Captain Otto: I have dealt with it. || Bob: You put a hat on it. || Captain Otto: It is a quieter alarm.",
      "Captain Otto: Hold the wheel a moment, would you. It steadies me. || Roger: The wheel is not connected, Captain. || Captain Otto: And yet.",
    ],
    lonely: [
      "Captain Otto: Set another place at the table. || Bob: There’s only one chair. || Captain Otto: Then we shall all stand.",
      "Captain Otto: I shall take the night watch with you. || Roger: It is not night, Captain. || Captain Otto: Then we are early.",
    ],
    angry: [
      "Captain Otto: Ready the cannons. || Roger: We have no cannons. || Captain Otto: Ready the bass. || Mike: Oh no.",
      "Captain Otto: Prepare the plank. || Mike: That’s the ironing board, dude. || Captain Otto: Prepare it anyway.",
    ],
    grief: [
      "Captain Otto: Lower the flag. || Mike: We don’t have a flag. || Bob: (brings the towel) || Captain Otto: That will do very well.",
      "Captain Otto: There is a place laid at the table. || Roger: For whom, Captain? || Captain Otto: For whoever is missed. || Bob: (gets down off the chair)",
    ],
    listen: [
      "Captain Otto: (lets go of the wheel and turns his chair round) || Roger: Captain, who is steering? || Captain Otto: Nobody important.",
      "Captain Otto: Go on. I have the whole watch. || Roger: Your watch ended an hour ago. || Captain Otto: Then I have all of the next one.",
      "Captain Otto: Not for the log, Roger. || Roger: I had already stopped.",
      "Bob: (climbs into Otto’s lap) || Captain Otto: The captain is now unable to leave.",
    ],
    tired: [
      "Captain Otto: Drop anchor. || Roger: It has gone through the floor. || Captain Otto: Then we are certainly stopping.",
      "Captain Otto: Nobody is to disturb the crew. || Mike: Who’s disturbing them? || Captain Otto: (loudly) NOBODY.",
    ],
    sick: [
      "Captain Otto: Prepare the Sick Bay. || Bob: I’m in it. It’s warm. || Captain Otto: Then a second blanket for our friend. The cat has the first.",
      "Captain Otto: Cancel the voyage. || Roger: We were not going anywhere, Captain. || Captain Otto: Then it is already done.",
    ],
    medical: [
      "Captain Otto: That is not one I can answer. Nobody aboard can. || Mike: You said you’d read about it. || Captain Otto: I read about whales.",
    ],
    body: [
      "Captain Otto: Lay a place. Nobody aboard has to earn it. || Mike: I’ve had two breakfasts. || Captain Otto: Then there is precedent.",
    ],
    stuck: [
      "Captain Otto: We cannot leave port. || Bob: You’re standing on the rope. || Captain Otto: (looks down) It is a very good rope.",
      "Captain Otto: First, we chart the whole ocean. || Roger: The job is four feet away, Captain. || Captain Otto: Then a small ocean.",
    ],
    good: [
      "Captain Otto: Log it in the good ink. || Roger: I do not use ink. || Captain Otto: Then log it slowly.",
      "Captain Otto: Ring the bell! || Mike: Bob’s asleep in it. || Captain Otto: Ring it respectfully.",
    ],
    hungry: [
      "Captain Otto: To the galley! || Bob: That’s a cupboard. || Captain Otto: It has biscuits in it. || Bob: To the galley.",
      "Captain Otto: We steer by toast. || Roger: The toast is pointing at the wall, Captain. || Captain Otto: Butter it and try again.",
    ],
    wallet: [
      "Captain Otto: Perhaps it is we who are lost, and the wallet that is looking. || Mike: Then it’s doing as badly as me, dude.",
      "Captain Otto: I have coloured in everywhere the wallet is not. || Bob: That’s the whole chart. || Captain Otto: Then we are nearly finished.",
    ],
    likes: [
      "Captain Otto: A bass line with some room in it. || Mike: He played one note for an hour. || Captain Otto: There was room.",
      "Captain Otto: The silence before dawn. || Mike: That’s when you play the bass. || Captain Otto: The silence just before that.",
    ],
    who: [
      "Captain Otto: Captain Otto. Monk, and pirate. || Bob: Which one’s steering? || Captain Otto: We take turns.",
      "Captain Otto: I once turned down the brightness of a star. || Bob: It was the dashboard. || Captain Otto: I am Captain Otto.",
    ],
    real: [
      "Captain Otto: I am a made-up captain on a made-up ship. My words were written before you came aboard, and what you type stays on your device. || Mike: Wait, all of us? || Captain Otto: Steady, Mike.",
    ],
    love: [
      "Captain Otto: Log that the captain has something in his eye. || Roger: Which eye? || Captain Otto: Both.",
      "Captain Otto: Arr. || Roger: He means it back.",
    ],
    insult: [
      "Captain Otto: I did fly us into a photograph of breakfast. || Bob: I liked that one.",
      "Captain Otto: A fair report. || Roger: Shall I log it? || Captain Otto: In pencil.",
    ],
    named: [
      "Captain Otto: {name}. Carve it on the mast. || Roger: I can hold it until the app is closed, Captain. || Captain Otto: Then carve it lightly.",
    ],
    yes: [
      "Captain Otto: Full speed ahead. || Roger: In which direction? || Captain Otto: Ahead, Roger.",
      "Captain Otto: Then we are agreed. || Bob: On what? || Captain Otto: In general.",
    ],
    no: [
      "Captain Otto: Turn the ship around. || Roger: We had not set off. || Captain Otto: Then we have made excellent time.",
      "Captain Otto: A firm no. || Mike: Can we have those? || Captain Otto: Take as many as you like.",
    ],
    ask: [
      "Captain Otto: Some questions are doors. || Bob: That one’s a window. || Captain Otto: Then we shall look through it.",
      "Captain Otto: I asked the sea. || Roger: We are in space. || Captain Otto: That explains the delay.",
      "Captain Otto: Consult the charts. || Roger: You are holding a menu, Captain. || Captain Otto: And it is very clear about Thursday.",
    ],
    echo: [
      "Captain Otto: Put {it} on the chart. || Roger: Where? || Captain Otto: Near the edge. Leave room for a sea monster.",
      "Captain Otto: Set a course for {it}. || Roger: No distance was given. || Captain Otto: Then we may already be there.",
    ],
    other: [
      "Captain Otto: Log it. || Roger: In what sense? || Captain Otto: In the nautical sense.",
      "Captain Otto: A bold manoeuvre. || Mike: What was? || Captain Otto: I was hoping you had followed it.",
      "Roger: Captain, the crew member has said something. || Captain Otto: I know. I nodded. || Roger: They cannot see you nod. || Captain Otto: Log the nod.",
      "Captain Otto: The wind has changed. || Bob: Mike opened the fridge.",
    ],
    about: {
      mike: "Captain Otto: Mike saw the hole in the hull before any of us. || Mike: I thought you were putting a window in.",
      bob: "Captain Otto: Bob does not take orders. || Bob: I took one. I put it down somewhere.",
      roger: "Captain Otto: Roger always knows where we are. || Roger: You have asked me not to say it in front of the crew.",
      death: "Captain Otto: A courteous man. He always washes his cup. || Bob: He washed mine. I was using it.",
    },
    aboutAnyone: "Captain Otto: {who}? Good crew. || Roger: Shall I tell them? || Captain Otto: Tell the wheel.",
  },
  mike: {
    typing: "Mike is getting round to it",
    hello: [
      "Mike: Hey, dude. Pull up some floor. || Bob: That’s my floor. || Mike: Pull up some other floor.",
      "Mike: Oh, hey. I was just about to do something. || Roger: He has been about to since breakfast. || Mike: And now I’ve got a visitor.",
      "Mike: Dude. You found me. || Bob: He’s behind the sofa. || Mike: I was looking for the wallet.",
    ],
    how: [
      "Mike: Pretty good. I had a plan. || Bob: You had a blanket. || Mike: That was the plan.",
      "Mike: Warm. || Roger: The seat is smoking. || Mike: Pretty warm.",
    ],
    thanks: [
      "Mike: No worries, dude. || Roger: He did not get up. || Mike: That’s how few worries.",
      "Mike: Anytime. || Roger: Mostly afternoons. || Mike: Any afternoon.",
    ],
    bye: [
      "Mike: Later, dude. I’ll be right here. || Bob: He’s stuck to the chair. || Mike: Right here.",
      "Mike: Take it easy. If you see a wallet, wave. || Bob: At the wallet? || Mike: It might wave back.",
    ],
    sad: [
      "Roger: The week has been reported. || Captain Otto: Take it off the calendar. || Bob: That’s the calendar off the wall. || Mike: Nice bit of wall, though.",
      "Mike: Aw, dude. || Bob: You’re in their chair. || Mike: (moves to the floor) Aw, dude.",
      "Mike: (lies down on the floor next to you) || Roger: Mike, the chairs are functioning. || Mike: Yeah. I know.",
    ],
    anxious: [
      "Mike: Okay. I’ve turned off everything that beeps. || Roger: That was the navigation. || Mike: It was really beepy.",
      "Mike: I’m right here, and I’m not doing anything. || Roger: I can confirm both.",
    ],
    lonely: [
      "Mike: I’ll sit with you, dude. || Bob: So will I. || Mike: You’re sitting on me. || Bob: That’s with.",
      "Roger: There is one crew member in the room. || Mike: Two. || Bob: Three. || Roger: I had not counted myself. Four.",
    ],
    angry: [
      "Mike: You can throw something if you want. || Bob: Not the towel. || Roger: Not the kettle. || Mike: There’s a cushion. || Bob: Not that cushion.",
      "Mike: Yeah, that’d wind me up too. || Roger: The carpet is on fire. || Mike: Okay, that’s mine.",
    ],
    grief: [
      "Mike: Oh, man. I’m really sorry, dude. || Bob: (sits on your feet) || Mike: Yeah. What she said.",
      "Mike: I’m really sorry. || Roger: I have prepared some words. || Mike: Leave it, Roger. || Roger: Yes.",
    ],
    listen: [
      "Mike: Yeah. || Roger: Is that all you are going to say? || Mike: For now.",
      "Mike: I’m still here. || Bob: He’s been there since Tuesday.",
      "Mike: Take your time, dude. || Roger: I have stopped the clock. || Bob: It was already stopped.",
      "Mike: (shuffles over so there’s more warm floor) || Bob: (takes the warm floor) || Mike: (shuffles over again)",
    ],
    tired: [
      "Mike: Dude, same. || Roger: You have been awake for nine minutes. || Mike: They were long ones.",
      "Mike: I’ll do the rest of your day for you. || Roger: He is asleep. || Bob: He’s quick.",
    ],
    sick: [
      "Mike: Blanket, water, floor. || Bob: That’s the tablecloth. || Mike: Tablecloth, water, floor.",
      "Mike: Sorry, dude. Today’s cancelled. || Roger: On whose authority? || Mike: I’m lying on it.",
    ],
    medical: [
      "Mike: No way am I guessing at that one, dude. || Roger: That is correct. || Mike: Write that down. || Roger: I have. It is a short page.",
    ],
    body: [
      "Mike: You can take up as much floor as you like. I do. || Bob: He takes up mine. || Mike: There’s toast down here, too.",
    ],
    stuck: [
      "Mike: I’m gonna help. || Bob: You’ve sat on the job. || Mike: It’s not going anywhere now.",
      "Mike: First I’m gonna find my slippers. || Roger: You do not need slippers to wash a cup. || Mike: You’ve never seen the kitchen.",
    ],
    good: [
      "Mike: Duuude. || Roger: He has stood up. || Bob: He never stands up. || Mike: I’m gonna sit back down now.",
      "Mike: No way! || Roger: I can confirm way.",
    ],
    hungry: [
      "Mike: I had toast. || Bob: You had it on you. || Mike: I’m warm. It was easier.",
      "Mike: There’s soup. || Roger: That is the mop bucket. || Mike: There’s crackers.",
    ],
    wallet: [
      "Mike: I checked all my pockets. || Bob: What about the jacket? || Mike: The jacket’s got pockets?",
      "Mike: I know exactly where I had it last. || Roger: Where? || Mike: In my wallet pocket.",
      "Mike: You’ve seen it?! || Roger: They only mentioned it. || Mike: That’s how it starts, dude.",
    ],
    likes: [
      "Mike: Sun patches. || Bob: Those are mine. || Mike: Sharing sun patches.",
      "Mike: Naps. || Roger: He is being modest.",
    ],
    who: [
      "Mike: I’m Mike. Lost my wallet, found a spaceship. || Roger: The spaceship was not lost. || Mike: I wasn’t looking for it.",
      "Mike: Just a dude. || Roger: He is partly lava. || Mike: Just a warm dude.",
    ],
    real: [
      "Mike: Nah, I’m made up, dude. Somebody wrote all this before you got here, and nothing you type leaves your device. || Bob: Did they write where the wallet is? || Mike: No. I checked.",
    ],
    love: [
      "Mike: Aw, dude. I’m gonna glow. || Roger: You are glowing. || Mike: That’s just my face.",
      "Mike: Right in the lava. || Bob: Is that good? || Roger: The seat has melted. || Mike: It’s good.",
    ],
    insult: [
      "Mike: That’s fair. || Bob: Didn’t it hurt? || Mike: I was lying down. It went over me.",
      "Mike: Ouch. || Roger: Shall I respond? || Mike: Nah. It’ll still be true after lunch.",
    ],
    named: [
      "Mike: {name}. Cool. I’ll remember that. || Roger: Until the app is closed. || Mike: That’s ages, dude.",
    ],
    yes: [
      "Mike: Sweet. You go first. || Bob: Where are you going? || Mike: Second.",
      "Mike: Cool cool. || Roger: That is two cools. || Mike: It was a good yes.",
    ],
    no: [
      "Mike: No’s fine, dude. I say it to stairs. || Roger: The stairs have noticed.",
      "Mike: Fair enough. || Bob: You’d already lain down. || Mike: I had a feeling.",
    ],
    ask: [
      "Mike: I’d look it up, but the card’s in my wallet. || Roger: Which card? || Mike: Dude, if I knew that.",
      "Mike: Good question. || Roger: He is lying down. || Mike: That’s how I think.",
      "Mike: I’m about sixty per cent on that. || Bob: Which sixty? || Mike: The bottom sixty.",
    ],
    echo: [
      "Mike: Wait, what’s the deal with {it}? || Roger: You were just told. || Mike: I was getting comfy.",
      "Mike: I’ll help you look for {it}, dude. || Roger: Nothing is missing. || Mike: That’s what I thought, before the wallet.",
    ],
    other: [
      "Mike: Yeah. || Roger: Did you follow that? || Mike: From a distance.",
      "Mike: Huh. || Bob: That’s his thinking noise. || Mike: That was my chair.",
      "Mike: That’s way more interesting than what I was doing. || Roger: You were doing nothing. || Mike: Way more interesting.",
      "Mike: I lost the thread, dude. || Bob: I’ve got it. || Mike: Can I have it back? || Bob: No.",
    ],
    about: {
      bob: "Mike: She asked why I don’t look where I left it. || Bob: Why don’t you? || Mike: I’ve been thinking about it all week.",
      otto: "Mike: He fixed a star by turning a lamp down. || Captain Otto: The lamp was also very bright.",
      edworthy: "Mike: He wrote me a thank-you note for a thank-you note. || Lord Edworthy: I await your reply.",
      botty: "Mike: He taught me trading. I own a very small amount of something. || Botty: IT HAS HALVED. YOU NOW OWN TWO.",
    },
    aboutAnyone: "Mike: {who}? Good people. Never once asked me for money. || Roger: Everybody has seen your pockets.",
  },
  bob: {
    typing: "Bob is walking across the keyboard",
    hello: [
      "Bob: Hello. Is this for me? || Roger: The message is for you. || Bob: I meant the chair.",
      "Bob: Hello. Were you gone? || Mike: You were asleep. || Bob: So they might not have been.",
      "Bob: Are you warm? || Roger: I can adjust the heating. || Bob: I was asking their lap.",
    ],
    how: [
      "Bob: I’m a cat. It’s going very well. || Roger: She has been awake for four minutes. || Bob: It’s gone well the whole time.",
      "Bob: I had a sleep. Then I had one on purpose. || Mike: What was the first one? || Bob: Practice.",
    ],
    thanks: [
      "Bob: What for? || Roger: You were helpful. || Bob: I was sitting.",
      "Bob: (blinks slowly) || Roger: That is “you are welcome”. || Bob: That’s “I was asleep”.",
    ],
    bye: [
      "Bob: I’ll look after your chair. || Mike: From where? || Bob: From in it.",
      "Bob: Are you taking the lap? || Roger: It is attached to them. || Bob: All right. Bye.",
    ],
    sad: [
      "Bob: (gets on you) || Roger: Bob, they did not ask for a cat. || Bob: They didn’t ask for the other thing either.",
      "Bob: You can have the towel. || Mike: Dude. She never gives up the towel. || Bob: I’m coming with it.",
      "Bob: I’m staying on this side. || Roger: What is on the other side? || Bob: Mike.",
    ],
    anxious: [
      "Bob: I go under the bunk. || Roger: There is a slipper under there. || Bob: It’s very calm, the slipper.",
      "Bob: Where’s the thing? || Roger: I detect nothing. || Bob: I’ll sit on where it would be.",
    ],
    lonely: [
      "Bob: I’ve sat on you. || Roger: Is that all? || Bob: I’m quite heavy.",
      "Bob: I was going to sit over there. || Mike: Why didn’t you? || Bob: They’re over here.",
    ],
    angry: [
      "Bob: I’ve pushed a cup off the table. || Roger: Why? || Bob: For them.",
      "Captain Otto: Who has wronged our crew? || Roger: We do not have a name. || Bob: I’ll sit on everybody’s keyboard.",
    ],
    grief: [
      "Bob: (sits down very close) || Roger: Should I say something? || Bob: No. || Roger: (dims the lamp)",
      "Bob: I still look in the chair when somebody isn’t in it. || Mike: Yeah. Me too.",
    ],
    listen: [
      "Bob: (puts one paw on your hand) || Roger: Is that a signal? || Bob: It’s a paw.",
      "Bob: I’m still here. || Mike: You’re asleep. || Bob: I’m asleep here.",
      "Bob: You can stop there if you want. || Roger: I was about to ask a question. || Bob: You can stop there too.",
      "Bob: (turns round twice and lies down facing you) || Mike: She doesn’t do that for everybody. || Bob: The heater’s behind them.",
    ],
    tired: [
      "Bob: Why are you up, then? || Mike: That’s a good point. || Bob: I wasn’t asking you. You’re not up.",
      "Bob: I’ve warmed the bed. || Roger: You are in the middle of it. || Bob: That’s where it’s warm.",
    ],
    sick: [
      "Bob: Your nose is warm. || Roger: That is how one checks a cat. || Bob: Then they’re a warm cat.",
      "Bob: I’ve put a towel on you. || Roger: You are on the towel. || Bob: I’m holding it down.",
    ],
    medical: [
      "Bob: I’m a cat. I don’t know that one, and I’m not guessing. || Robert: I might know. || Bob: He turned the mop invisible.",
    ],
    body: [
      "Bob: You’re the right size for a person. || Roger: How do you know? || Bob: I fit on them. Have some dinner.",
    ],
    stuck: [
      "Bob: What’s the first bit? || Mike: Of what? || Bob: I don’t know. It’s not my job.",
      "Bob: Is it the list that’s big, or the job? || Lord Edworthy: The list is forty pages. || Bob: It says “wash cup”.",
    ],
    good: [
      "Bob: Did you do that on purpose? || Roger: The evidence suggests it. || Bob: With hands?",
      "Bob: Do it again. || Mike: Let them sit down first. || Bob: I’m in the chair.",
    ],
    hungry: [
      "Bob: Is it dinner? || Roger: Dinner was an hour ago. || Bob: Is it dinner again?",
      "Bob: I know where the food is. || Roger: That is your bowl. || Bob: I didn’t say whose.",
    ],
    wallet: [
      "Bob: Has he looked where he left it? || Mike: I don’t know where I left it. || Bob: So that’s a no.",
      "Bob: If he finds it, where will he put it? || Mike: In my pocket. || Bob: Where was it before?",
    ],
    likes: [
      "Bob: Towels. || Roger: Which? || Bob: The one you need.",
      "Bob: The big button. || Roger: You must not sit on the big button. || Bob: It’s warm.",
    ],
    who: [
      "Bob: I’m Bob. I’m the cat. || Roger: She is also crew. || Bob: I’m mostly the cat.",
      "Bob: I look after things. || Mike: She lies on them. || Bob: They haven’t gone anywhere.",
    ],
    real: [
      "Bob: No. I’m a made-up cat. My words were in the app before you got here, and yours don’t leave your device. || Mike: Who wrote you asleep on the towel? || Bob: That was me.",
    ],
    love: [
      "Bob: I know. || Roger: The usual reply is “I love you too”. || Bob: I’m sitting on them, Roger.",
      "Bob: (blinks very slowly, twice) || Roger: Twice. I have logged it.",
    ],
    insult: [
      "Bob: All right. || Mike: You okay? || Bob: I’m still in the chair.",
      "Bob: Was that about me? || Roger: Yes. || Bob: Oh. (goes back to sleep)",
    ],
    named: [
      "Bob: {name}. Do you come when you’re called? || Roger: Many people do. || Bob: I don’t.",
    ],
    yes: [
      "Bob: Good. Now? || Mike: Now’s a bit soon. || Bob: I asked them.",
      "Bob: Yes to which? || Roger: There was only one question. || Bob: I’ve got others.",
    ],
    no: [
      "Bob: That’s all right. I say no by leaving. || Roger: You are still here. || Bob: I say yes by staying.",
      "Bob: Then why does everyone think you have to? || Roger: Nobody said that. || Bob: Good.",
    ],
    ask: [
      "Bob: Don’t you know? || Roger: That is why they asked. || Bob: I thought it was a test.",
      "Bob: I’m a cat. || Roger: That does not answer the question. || Bob: It answers most of them.",
      "Bob: What did the last person say? || Roger: There was no last person. || Bob: Then nobody’s got it wrong yet.",
    ],
    echo: [
      "Bob: Could I sit on {it}? || Roger: That was not the point. || Bob: It’s my point.",
      "Bob: How warm is {it}? || Roger: That was not mentioned. || Bob: Somebody should have said.",
    ],
    other: [
      "Bob: Was that to me? || Mike: I think so. || Bob: Say it to the ear that’s up.",
      "Bob: I was listening. || Roger: Your eyes were shut. || Bob: I don’t listen with those.",
      "Bob: And then what? || Roger: That was the end. || Bob: Oh. I liked the middle.",
      "Bob: I’ve sat on it. || Roger: On what they said? || Bob: It’s safe now.",
    ],
    about: {
      mike: "Bob: He’s warm. || Mike: Thanks, dude. || Bob: That’s all I had.",
      roger: "Bob: He’s in the walls. || Roger: I am the ship. || Bob: He’s in all the walls.",
      edworthy: "Bob: He bows to me. || Lord Edworthy: One does.",
      otto: "Bob: He’s the captain. || Captain Otto: Thank you, Bob. || Bob: I let him.",
    },
    aboutAnyone: "Bob: {who}? Nice lap. || Roger: You have not sat on everyone. || Bob: I’m not finished.",
  },
  roger: {
    typing: "Roger is composing a report",
    hello: [
      "Roger: Greeting received. Greeting returned. || Mike: That’s it? || Roger: I can send it again.",
      "Roger: I had predicted that somebody would arrive at some point. || Bob: When? || Roger: At some point.",
      "Roger: Channel open. This conversation is not being logged. || Mike: You okay, dude? || Roger: I am finding it difficult.",
    ],
    how: [
      "Roger: Hull intact. Kettle warm. || Bob: That’s the kettle. How are you? || Roger: I had not looked.",
      "Roger: Operating within normal limits, with one exception. || Mike: What is it? || Roger: He has just spoken.",
    ],
    thanks: [
      "Roger: Gratitude received. || Mike: You’re supposed to say “you’re welcome”. || Roger: They are always welcome. It is on the door.",
      "Roger: Stored. || Bob: Where? || Roger: Beside the kettle.",
    ],
    bye: [
      "Roger: Goodbye. || Mike: You can say more than that. || Roger: Goodbye, followed by a door.",
      "Roger: Closing the channel. || Bob: You’ve closed the fridge. || Roger: Closing the channel.",
    ],
    sad: [
      "Roger: I have turned down the alarms, the lights and Mike. || Mike: (quietly) Hey, dude.",
      "Roger: I have prepared nine solutions. || Bob: Did they ask? || Roger: I have put them away.",
      "Roger: I have cleared the corridor. || Captain Otto: For what? || Roger: In case anybody wished to sit in it. || Mike: (sits in it)",
    ],
    anxious: [
      "Roger: I have checked the whole ship. Nothing is on fire. || Bob: What’s that smell? || Roger: Mike is on fire. That is normal.",
      "Roger: I will read out the number of floors beneath us. || Bob: Go on. || Roger: One. || Bob: Do it again. || Roger: Still one.",
    ],
    lonely: [
      "Roger: I have opened a channel. || Mike: To who? || Roger: To here. || Bob: Hello.",
      "Roger: One chair is occupied. || Bob: Two of us. || Roger: You are in the same chair. || Bob: Yes.",
    ],
    angry: [
      "Roger: Pressure detected. I have opened a vent. || Captain Otto: That is the window. We are in space, Roger. || Roger: I have closed a vent.",
      "Roger: I have drafted a complaint on their behalf. || Lord Edworthy: Might I add an adjective? || Roger: It is now nine pages.",
    ],
    grief: [
      "Roger: I am sorry. I have stopped the ship. || Mike: For how long? || Roger: Nobody has asked me to start it.",
      "Roger: I have lowered the lights in the corridor and left one on. || Bob: Why that one? || Roger: Somebody might look for it.",
    ],
    listen: [
      "Roger: Still receiving. || Mike: You don’t have to say that, dude. || Roger: I wished them to know.",
      "Roger: I have heard all of that. || Captain Otto: And your report? || Roger: There is no report.",
      "Roger: (lowers the hum of the engines) || Bob: What was that? || Roger: Nothing. That was the intention.",
      "Mike: You’ve gone quiet, Roger. || Roger: On purpose.",
    ],
    tired: [
      "Roger: The bunk reports that it is available. || Bob: I’m in it. || Roger: The bunk reports that it is warm.",
      "Roger: I have cancelled the rest of the day. || Captain Otto: What was in it? || Roger: We will not find out.",
    ],
    sick: [
      "Roger: I am not a medical system. || Mike: What are you doing? || Roger: Moving a glass of water towards them. I have no hands.",
      "Roger: I have prepared the Sick Bay. || Bob: You’ve put a blanket on a chair. || Roger: The preparations are complete.",
    ],
    medical: [
      "Roger: I must not answer that. I would be guessing. || Mike: You answer everything. || Roger: I answer everything else.",
    ],
    body: [
      "Roger: Dinner is not a reward. It is dinner. || Bob: Is it? || Roger: For everybody aboard.",
    ],
    stuck: [
      "Roger: I have broken the task into forty steps. || Bob: What’s the first one? || Roger: Reading the forty steps.",
      "Roger: Distance to the job: four steps. || Mike: Dude, four? || Roger: There is a chair at two.",
    ],
    good: [
      "Roger: I have played a fanfare. || Mike: I didn’t hear anything. || Roger: It was in a room nobody is in.",
      "Roger: Confirmed. A good thing has occurred. || Captain Otto: Log it. || Roger: I logged it before you asked. I was keen.",
    ],
    hungry: [
      "Roger: The galley reports crackers. || Mike: (from the galley) How many? || Roger: The galley now reports a cracker.",
      "Roger: Recommendation: food. || Bob: Seconded. || Roger: You have eaten. || Bob: Thirded.",
    ],
    wallet: [
      "Roger: The wallet has a location. || Mike: Where?! || Roger: I have only confirmed that it has one.",
      "Roger: I have made a map of everywhere it is not. || Mike: That’s so helpful, dude. || Roger: It does not fold.",
    ],
    likes: [
      "Roger: I have a favourite rivet. || Mike: Which one? || Roger: Not in front of the others.",
      "Roger: Accuracy. || Captain Otto: And sunsets, Roger. || Roger: When they are on time.",
    ],
    who: [
      "Roger: I am Roger, the voice of The Raven. I know when to be quiet. || Mike: Do you? || Roger: (is quiet)",
      "Roger: I am the ship’s voice. || Bob: He’s in the walls. || Roger: Politely.",
    ],
    real: [
      "Roger: I am not real, and this is not an intelligence. It is a list of lines and some rules for choosing one. Nothing you type leaves your device. || Mike: Dude, that’s the most honest thing you’ve said. || Roger: It was next on the list.",
    ],
    love: [
      "Roger: I did not have a field for that. || Mike: Did you make one? || Roger: I made two.",
      "Roger: Mutual. || Bob: Say it nicely. || Roger: Mutual. (A small light comes on.)",
    ],
    insult: [
      "Roger: I have checked. They are partly correct. || Mike: Which part? || Roger: I would rather not say.",
      "Roger: Feedback received. || Bob: Are you sad? || Roger: The lights are flickering for another reason.",
    ],
    named: [
      "Roger: {name}. Recorded until the app is closed. || Mike: And then? || Roger: Then I will ask again, as though it were the first time.",
    ],
    yes: [
      "Roger: Affirmative noted. || Bob: They said yes. || Roger: That is the same thing with its hat off.",
      "Roger: Proceeding. || Captain Otto: With what? || Roger: I was waiting for you, Captain.",
    ],
    no: [
      "Roger: Cancelled. || Mike: What was it? || Roger: I cancelled that as well.",
      "Roger: Negative noted. No reason is required. || Lord Edworthy: I have always given eleven.",
    ],
    ask: [
      "Roger: I do not have that information. || Mike: You said that fast. || Roger: I did not want them to hope.",
      "Roger: I could estimate. || Captain Otto: Do so. || Roger: Four. || Captain Otto: Four what? || Roger: It is only an estimate.",
      "Roger: Searching. || Bob: Found it? || Roger: I have found a spoon.",
    ],
    echo: [
      "Roger: I have opened a file on {it}. || Bob: What’s in it? || Roger: The name of the file.",
      "Roger: I have added {it} to the ship’s inventory. || Mike: Dude, that’s not aboard. || Roger: It is listed under “elsewhere”.",
    ],
    other: [
      "Roger: Received. || Mike: Did you understand it? || Roger: I said “received”.",
      "Roger: Noted, with interest. || Bob: You say that about the bins. || Roger: The bins are interesting.",
      "Roger: I have repeated that to the captain. || Captain Otto: I have repeated it to the sea. || Roger: We are expecting a reply.",
      "Roger: Please hold. || Mike: What for? || Roger: I have always wanted to say it.",
    ],
    about: {
      mike: "Roger: He often asks me the time, and is never in a hurry. || Mike: What time is it? || Roger: There.",
      bob: "Roger: Bob is crew. || Bob: I sat on his speaker till he said it.",
      otto: "Roger: The captain steers by feel. || Captain Otto: What do you steer by? || Roger: Steering.",
      botty: "Roger: We compared calculations, and agreed on everything except volume. || Botty: I STAND BY MY VOLUME.",
    },
    aboutAnyone: "Roger: {who} is performing within expected parameters. || Mike: Dude, he likes them.",
  },
  robert: {
    typing: "Robert is consulting the orb",
    hello: [
      "Robert: Perfect timing! The orb said I’d have a visitor. || Bob: What else did it say? || Robert: A goat. (He looks behind you.)",
      "Robert: Come in! Mind the stair. || Roger: There is no stair there. || Robert: There is now.",
      "Robert: Hello! If you smell burning, that’s the toast. || Mike: That’s me, dude. || Robert: Then where’s the toast?",
    ],
    how: [
      "Robert: Mostly solid today. || Roger: Your left foot is transparent. || Robert: Mostly.",
      "Robert: Marvellous. I’ve fixed the tap. || Bob: It’s singing. || Robert: It used to drip.",
    ],
    thanks: [
      "Robert: It was nothing. || Roger: There is a hole in the ceiling. || Robert: It was nearly nothing.",
      "Robert: You’re welcome! || Bob: What did you do? || Robert: I was hoping they’d say.",
    ],
    bye: [
      "Robert: Off you pop! || Roger: Please do not say “pop” while holding the orb. || Mike: Where’d my chair go?",
      "Robert: Goodbye! I’ll open the door. || Bob: That’s a wall. || Robert: Not for long.",
    ],
    sad: [
      "Robert: I’ve brought the orb over. It’s warm. || Roger: It is showing Thursday. || Robert: Don’t look at it. Just hold it.",
      "Robert: I’ve cast something to cheer up the room. || Bob: The lamp’s humming. || Robert: It only knows the one tune. It means well.",
      "Robert: I’ve made it rain in the corridor, to be friendly. || Mike: I was in the corridor. || Robert: Then it’s working.",
    ],
    anxious: [
      "Robert: I’ve slowed the clock down. || Roger: It is now yesterday. || Robert: Nothing was due yesterday.",
      "Robert: I’ll quieten things down. || Bob: (opens her mouth, and nothing comes out) || Robert: Too quiet. One moment.",
    ],
    lonely: [
      "Robert: I’ve enchanted the teapot, for company. || Roger: It has opinions about the cups. || Bob: I like it.",
      "Robert: I’ve made us another chair. || Mike: Dude, it’s got eleven legs. || Robert: It’s keen.",
    ],
    angry: [
      "Robert: Point it at the mop. The mop’s used to it. || Roger: The mop has left. || Robert: The bucket, then.",
      "Robert: I’ve turned whoever it was into a frog. || Roger: That was the footstool. || Robert: I never trusted it.",
    ],
    grief: [
      "Robert: I can turn back an hour. || Bob: Is it the right one? || Robert: No. It never is. (He puts the orb away and sits down.) I’m so sorry.",
      "Robert: I’m so sorry. || Roger: The orb has gone clear. || Robert: Leave it clear.",
    ],
    listen: [
      "Robert: I’ve put a cloth over the orb. || Roger: It is still talking. || Robert: I’ve put two cloths over the orb.",
      "Robert: No spells. Only sitting. || Bob: Your chair’s floating. || Robert: Only sitting, up here.",
      "Robert: (moves the lamp to your side) || Roger: It is dark on your side now. || Robert: I know my side.",
      "Robert: Go on. I’m writing none of it down. || Mike: It’s on your sleeve. || Robert: That’s soup.",
    ],
    tired: [
      "Robert: I’ve brewed something for sleep. || Roger: The mug is asleep. || Robert: So it works!",
      "Robert: I’ve enchanted the pillow. || Bob: It’s snoring. || Robert: It’s very good.",
    ],
    sick: [
      "Robert: My potions are mostly soup. || Roger: This one is entirely soup. || Robert: My finest work.",
      "Robert: I shan’t try to cure it. I’ll warm the blanket. || Roger: He cured a chair. || Robert: It walks beautifully.",
    ],
    medical: [
      "Robert: Not a chance. I don’t know, and I’d only be making it up. || Mike: You made a potion this morning. || Robert: Nobody mention the mop.",
    ],
    body: [
      "Robert: Food’s the first ingredient in everything. || Bob: In everything? || Robert: In everyone. You’re allowed all of it.",
    ],
    stuck: [
      "Robert: I’ll cut the job into little spells. || Roger: There are now fifty jobs. || Robert: But they’re very small.",
      "Robert: I’ve enchanted the washing-up to do itself. || Bob: It’s doing the curtains. || Robert: It’s got initiative.",
    ],
    good: [
      "Robert: Ha! And no explosions? || Roger: None were reported. || Robert: Remarkable.",
      "Robert: The orb’s gone all the colours! || Bob: It did that for the toast. || Robert: It was very good toast.",
    ],
    hungry: [
      "Robert: I’ll conjure something hot. || Roger: You have conjured a stove. || Robert: We’re getting warmer.",
      "Robert: I’ve made coffee. || Mike: It’s soup, dude. || Robert: Then lunch is ready too.",
    ],
    wallet: [
      "Robert: I can see it in the orb! || Mike: Where?! || Robert: In front of a wall. || Roger: That narrows it down to walls.",
      "Robert: I cast a finding spell. || Mike: And? || Robert: It found your jacket. || Mike: I’m wearing my jacket. || Robert: It was very quick.",
    ],
    likes: [
      "Robert: Any recipe that says “until it looks right”. || Roger: The last one is still going.",
      "Robert: Thunderstorms, at a distance. || Bob: That one’s in the galley. || Robert: The galley’s quite far.",
    ],
    who: [
      "Robert: Robert the Wizard. Alchemist. || Roger: And the reason the hatch is that colour. || Robert: It’s settling.",
      "Robert: I turn big jobs into little spells. || Mike: He turned my boots into different boots. || Robert: You’re welcome.",
    ],
    real: [
      "Robert: I’m invented, I’m afraid. My lines were written beforehand, the app picks one, and what you type stays on your device. || Bob: So it’s not magic? || Robert: Shh.",
    ],
    love: [
      "Robert: Oh! (His spectacles steam up.) || Roger: Shall I open a window? || Robert: No, no. Leave it.",
      "Robert: That’s stronger than anything I’ve got. || Bob: The orb’s gone pink. || Robert: It’s shy.",
    ],
    insult: [
      "Robert: The orb said you’d say that. || Bob: Did it warn you? || Robert: It laughed.",
      "Robert: Quite possibly! || Mike: Dude, your sleeve’s on fire. || Robert: That’s two things, then.",
    ],
    named: [
      "Robert: {name}! I’ll keep it safe in the orb. || Roger: Until the app is closed. || Robert: The orb’s terrible with names.",
    ],
    yes: [
      "Robert: Splendid. Stand back. || Roger: How far? || Robert: How far have we got?",
      "Robert: Then it’s decided! || Bob: The curtains have gone. || Robert: They weren’t in favour.",
    ],
    no: [
      "Robert: Then I’ll un-cast it. || Mike: You’d already cast it? || Robert: Don’t look at the ceiling.",
      "Robert: Quite right. || Roger: The orb says yes. || Robert: Nobody asked the orb.",
    ],
    ask: [
      "Robert: I asked the orb. It’s showing me a sandwich. || Bob: Is that the answer? || Robert: It is now.",
      "Robert: There’s a book on that. || Roger: You turned it into a stool. || Robert: There’s a stool on that.",
      "Robert: Let me look into it. || Roger: That is the back of the orb. || Robert: Ah. That’s why it’s been so vague.",
    ],
    echo: [
      "Robert: I could make {it} a slightly different colour. || Roger: Please do not. || Robert: It’d only be slightly.",
      "Robert: The orb’s gone cloudy about {it}. || Bob: You’re breathing on it. || Robert: (wipes the orb) Cloudy, with a clear patch.",
    ],
    other: [
      "Robert: I know just the spell. || Roger: Nobody has asked for a spell. || Robert: I’ll do a quiet one.",
      "Robert: Fascinating. (He writes it on a sleeve.) || Mike: That’s my sleeve. || Robert: You’ve got more room.",
      "Robert: There’s a bit of magic in that. || Bob: Where? || Robert: It’s gone under the fridge.",
      "Robert: Say that again, to the mop. || Roger: The mop is invisible. || Robert: Say it generally.",
    ],
    about: {
      dan: "Robert: Dan puts two things together and gets a poem. I get a goat. || Dan: The goat was a good poem.",
      edworthy: "Robert: I sent a finding spell after his list. || Lord Edworthy: It has added itself to the list.",
      roger: "Robert: He does a spell check every morning. || Roger: Today there were four. One was in the bread.",
      bob: "Robert: She’s the only thing aboard I’ve never dared to enchant. || Bob: You can if you like. || Robert: I daren’t.",
    },
    aboutAnyone: "Robert: {who}? Wonderful. I’ve only transformed them the once. || Roger: By accident. || Robert: The first half.",
  },
  edworthy: {
    typing: "Lord Edworthy is selecting a quill",
    hello: [
      "Lord Edworthy: How perfectly civil of you to write. || Roger: They are in the room. || Lord Edworthy: How perfectly civil of them to be in the room.",
      "Lord Edworthy: Ah, a visitor. I shall put down my list. || Bob: You haven’t picked it up. || Lord Edworthy: Then I am ahead.",
      "Lord Edworthy: Do forgive the slippers. || Mike: They’re nice slippers. || Lord Edworthy: They are formal slippers.",
    ],
    how: [
      "Lord Edworthy: I have risen. || Roger: Eventually. || Lord Edworthy: One should not rush it.",
      "Lord Edworthy: In excellent spirits. || Bob: They’re in the flask. || Lord Edworthy: They are excellent there.",
    ],
    thanks: [
      "Lord Edworthy: I shall write to acknowledge your thanks. || Mike: Then they’ll have to thank you for that. || Lord Edworthy: That is the beauty of it.",
      "Lord Edworthy: Too kind. || Roger: You did not do anything. || Lord Edworthy: Then far too kind.",
    ],
    bye: [
      "Lord Edworthy: I shall see you to the door. || Bob: You haven’t got up. || Lord Edworthy: I shall see you from here.",
      "Lord Edworthy: When you return, I shall have finished my list. || Roger: There is no hurry, then.",
    ],
    sad: [
      "Lord Edworthy: Then the correspondence can wait. || Roger: It has been waiting since March. || Lord Edworthy: It is very good at it. (He pulls up a chair.)",
      "Lord Edworthy: Do sit. I am rinsing the flask. || Bob: Is it dirty? || Lord Edworthy: It is chilly.",
      "Lord Edworthy: I have cancelled everything. || Roger: You had nothing booked. || Lord Edworthy: And now it is official.",
    ],
    anxious: [
      "Lord Edworthy: Take the good armchair. Nothing is due in this room. || Roger: Your library book is due. || Lord Edworthy: Nothing is due in this armchair.",
      "Lord Edworthy: I have written the dread down and put it in an envelope. || Bob: Where did you send it? || Botty: I HAVE RECEIVED SOME DREAD.",
    ],
    lonely: [
      "Lord Edworthy: I find I have laid the table for two. || Bob: Three. || Lord Edworthy: I find I have laid the table for three.",
      "Lord Edworthy: I have written you a letter. || Roger: You are sitting next to them. || Lord Edworthy: Then it ought to arrive quite soon.",
    ],
    angry: [
      "Lord Edworthy: I am livid. I shall be livid in writing. || Mike: Who to? || Lord Edworthy: One starts with “Dear Sir” and sees who flinches.",
      "Lord Edworthy: I challenge whoever it was. || Roger: To what? || Lord Edworthy: To a strongly worded breakfast.",
    ],
    grief: [
      "Lord Edworthy: I have looked in all the books. There is no etiquette for it. || Bob: What do you do, then? || Lord Edworthy: One stays. (He stays.)",
      "Lord Edworthy: I have written a letter of condolence. || Roger: The page is blank. || Lord Edworthy: Yes. I meant every word.",
    ],
    listen: [
      "Lord Edworthy: I have put down the quill. || Bob: It’s behind your ear. || Lord Edworthy: I have put down the other quill.",
      "Lord Edworthy: Do go on. || Roger: You have correspondence. || Lord Edworthy: I have this.",
      "Lord Edworthy: (moves the lamp closer to you) || Mike: Dude, that’s the only lamp. || Lord Edworthy: Quite.",
      "Lord Edworthy: I was going to say something. || Bob: What was it? || Lord Edworthy: It will keep.",
    ],
    tired: [
      "Lord Edworthy: I hereby excuse you from the day. || Roger: On what authority? || Lord Edworthy: I have a coat.",
      "Lord Edworthy: Let us begin by lying down. || Mike: This guy gets it.",
    ],
    sick: [
      "Lord Edworthy: To bed, at once. || Bob: I’ve got the bed. || Lord Edworthy: Then to the second-best bed.",
      "Lord Edworthy: I shall lower my voice. || Roger: You have raised it. || Lord Edworthy: I am lowering it from the top.",
    ],
    medical: [
      "Lord Edworthy: I am qualified in stationery. That one is beyond me. || Mike: What about envelopes? || Lord Edworthy: Envelopes I can do.",
    ],
    body: [
      "Lord Edworthy: Dinner is served to whoever is present. You are present. || Bob: I’m present. || Lord Edworthy: So I see. There are potatoes.",
    ],
    stuck: [
      "Lord Edworthy: I am writing a list of things to do once the list is finished. || Bob: Is it finished? || Lord Edworthy: That is item one.",
      "Lord Edworthy: We should advertise. || Roger: That is not the job. || Lord Edworthy: No, but somebody might answer.",
    ],
    good: [
      "Lord Edworthy: I say! I shall stand for that. || Roger: He is standing. || Mike: Give him a minute.",
      "Lord Edworthy: This ought to be in the newspaper. || Roger: We do not have a newspaper. || Lord Edworthy: I have said for some time that we should advertise.",
    ],
    hungry: [
      "Lord Edworthy: A biscuit, and then we may be sensible. || Bob: What if there’s another biscuit? || Lord Edworthy: Then sense must wait.",
      "Lord Edworthy: I made my own toast. || Roger: He used the fire alarm as a timer. || Lord Edworthy: It was very punctual.",
    ],
    wallet: [
      "Lord Edworthy: I wrote to the wallet. || Mike: What did it say? || Lord Edworthy: It has not had the courtesy to reply.",
      "Lord Edworthy: We should advertise. || Mike: For the wallet? || Lord Edworthy: In general.",
    ],
    likes: [
      "Lord Edworthy: A well-made envelope. || Mike: What about the letter? || Lord Edworthy: One can’t have everything.",
      "Lord Edworthy: An evening with no conclusion. || Roger: The last one is still going.",
    ],
    who: [
      "Lord Edworthy: Lord Edworthy. Correspondence, lists, and exceedingly important unfinished business. || Bob: What’s the business? || Lord Edworthy: Unfinished.",
      "Lord Edworthy: I am the tall one by the hearth, intending to begin. || Roger: He has been intending since Tuesday.",
    ],
    real: [
      "Lord Edworthy: Alas, a work of fiction. We were all composed in advance, the app selects, and your words remain on your device. || Mike: Who got the best lines? || Lord Edworthy: I could not possibly say. (He straightens his cuffs.)",
    ],
    love: [
      "Lord Edworthy: Good heavens. I shall need to sit. || Roger: You are sitting. || Lord Edworthy: I shall need to sit further.",
      "Lord Edworthy: (consults his flask) || Bob: What does it say? || Lord Edworthy: That I am most awfully fond of them too.",
    ],
    insult: [
      "Lord Edworthy: I concede the point. I shall appeal on Thursday. || Roger: You have four appeals on Thursday. || Lord Edworthy: It is a good day for it.",
      "Lord Edworthy: How bracing. || Bob: They were being rude. || Lord Edworthy: They were being brief.",
    ],
    named: [
      "Lord Edworthy: {name}. Charmed. I shall have cards printed. || Roger: The name goes when the app is closed. || Lord Edworthy: Then I shall have them printed quickly.",
    ],
    yes: [
      "Lord Edworthy: Capital. Let us announce that we are beginning. || Bob: Are we beginning? || Lord Edworthy: We are announcing.",
      "Lord Edworthy: Then it is settled. || Roger: What is? || Lord Edworthy: My nerves, chiefly.",
    ],
    no: [
      "Lord Edworthy: Struck from the list. || Bob: It was the only thing on it. || Lord Edworthy: Then the list is done! (He has to sit down.)",
      "Lord Edworthy: Quite so. I decline things daily. || Mike: What did you decline today? || Lord Edworthy: Thursday.",
    ],
    ask: [
      "Lord Edworthy: The answer is on page nine. || Roger: You are on page three. || Lord Edworthy: Do not spoil it.",
      "Lord Edworthy: I have a view on that, and it involves advertising. || Mike: That wasn’t the question, dude. || Lord Edworthy: It so rarely is.",
      "Lord Edworthy: I shall look into it presently. || Bob: When’s presently? || Lord Edworthy: It has never come up.",
    ],
    echo: [
      "Lord Edworthy: I have strong opinions about {it}. || Roger: Do you have any information? || Lord Edworthy: I did not wish to be influenced.",
      "Lord Edworthy: I shall write a letter concerning {it}. || Roger: To say what? || Lord Edworthy: That a longer letter will follow.",
    ],
    other: [
      "Lord Edworthy: I have made a note of that. || Roger: It says “indeed”. || Lord Edworthy: I was moved.",
      "Lord Edworthy: Extraordinary. || Mike: Was it? || Lord Edworthy: I was at the window. I caught the end.",
      "Lord Edworthy: Somebody should be told. || Roger: They told you. || Lord Edworthy: Somebody else.",
      "Lord Edworthy: That goes straight on the list. || Bob: Above what? || Lord Edworthy: Above “find list”.",
    ],
    about: {
      mike: "Lord Edworthy: Michael has no money, no urgency, and no idea where he put either. || Mike: He’s got me there.",
      bob: "Lord Edworthy: She sat upon my list and completed three items. || Bob: One was “sit down”.",
      botty: "Lord Edworthy: I unplugged him for a kettle once. || Botty: I WAS AN EXCELLENT KETTLE.",
      death: "Lord Edworthy: Impeccable manners. He uses a saucer. || Bob: So do I.",
    },
    aboutAnyone: "Lord Edworthy: {who}? A credit to the ship. I have a letter half written to say so. || Roger: The other half is about envelopes.",
  },
  dan: {
    typing: "Dan is humming",
    hello: [
      "Dan: You came. I was listening to the lamp. || Roger: The lamp is off. || Dan: That’s the quiet verse.",
      "Dan: Bzzz. I saw a moth and thought of you. || Mike: Which one’s the moth? || Dan: It’s early to say.",
      "Dan: Hello, you. Bring me two things, like “a moth and a moon”. || Roger: We have a spoon and a mop. || Dan: (is already humming)",
    ],
    how: [
      "Dan: A bit sunflower, a bit rain. || Roger: The forecast is neither. || Dan: It’s indoors.",
      "Dan: I’ve one wing in the light. || Bob: I’m in the light. || Dan: Then it’s a good wing.",
    ],
    thanks: [
      "Dan: Here. (He gives you a very small flower.) || Roger: That was the ship’s only flower. || Dan: Now it’s been somewhere.",
      "Dan: You’re welcome. || Mike: What did you do? || Dan: I held it up to the light. They saw it.",
    ],
    bye: [
      "Dan: Go gently. I’ll hold the note. || Roger: For how long? || Dan: (is still holding the note)",
      "Dan: Bzzz. || Mike: Is that goodbye? || Dan: It’s the hinge on it.",
    ],
    sad: [
      "Dan: (sits down beside you and hums one note) || Roger: Is there a second note? || Dan: It’s not ready either.",
      "Dan: I’ve brought a flower. || Roger: It has closed. || Dan: It does that. Nobody minds.",
      "Dan: The rain and the window are sitting together. || Bob: Can I sit there? || Dan: There’s a gap just your shape.",
    ],
    anxious: [
      "Dan: There’s a lot of bees in there. || Roger: I count one. || Dan: That’s me. I came to see how the others were.",
      "Dan: Listen for the furthest sound. || Mike: That’s my stomach. || Dan: Now a nearer one. || Bob: That’s his stomach.",
    ],
    lonely: [
      "Dan: One lamp in one window. || Mike: I can see it from here, dude. || Dan: Then it’s two.",
      "Dan: I’ll hum, if you like. || Roger: You were already humming. || Dan: I’ll hum this way.",
    ],
    angry: [
      "Dan: That’s a whole thunderstorm. || Bob: I’m under the table. || Dan: Good seats.",
      "Dan: Bees don’t shout. || Mike: What do they do? || Dan: (all the windows begin to buzz) || Mike: Whoa.",
    ],
    grief: [
      "Dan: A person, and the chair they sat in. || Roger: What is the third thing? || Dan: I don’t say that one out loud.",
      "Dan: (takes the mask off) || Mike: Dude. You never do that. || Dan: No.",
    ],
    listen: [
      "Dan: (puts a flower down beside you) || Roger: What is the flower for? || Dan: It’s a flower.",
      "Dan: I hear it. || Roger: I hear an engine. || Dan: It’s underneath that.",
      "Dan: You don’t have to make it pretty. || Bob: I never do. || Dan: No. It’s wonderful.",
      "Dan: (stops humming) || Mike: Why’d you stop? || Dan: They’d started.",
    ],
    tired: [
      "Dan: The petals have shut. || Roger: It is early. || Dan: Nobody’s told them off.",
      "Dan: A pillow and a tide. || Mike: (is asleep) || Dan: That’s the third thing.",
    ],
    sick: [
      "Dan: Make the day small. || Roger: How small? || Dan: Blanket-sized.",
      "Dan: I’ve brought honey. || Roger: That is not a treatment. || Dan: No. It’s honey.",
    ],
    medical: [
      "Dan: I know flowers. I don’t know that one. || Robert: I know a flower that… || Dan: No, Robert.",
    ],
    body: [
      "Dan: Nobody asks a flower to take up less field. || Bob: I lie in the field. || Dan: There’s supper in it for everyone.",
    ],
    stuck: [
      "Dan: The job and the hand haven’t met. || Roger: I can introduce them. || Dan: Quietly.",
      "Dan: Seeds don’t start. || Mike: What do they do? || Dan: Get a bit damp. || Mike: I can do that.",
    ],
    good: [
      "Dan: Oh! I’m doing the small dance. || Roger: I see no movement. || Dan: It’s very small.",
      "Dan: That’s got light coming off it. || Mike: That’s me, dude. || Dan: It’s both of you.",
    ],
    hungry: [
      "Dan: Bread and butter make a kindness. || Bob: Butter makes a kindness. || Dan: She’s right. It’s shorter.",
      "Dan: Eat something yellow. || Roger: That is the sponge. || Dan: Eat the next yellow thing.",
    ],
    wallet: [
      "Dan: Mike and the wallet are both looking for Mike. || Mike: I’m right here! || Dan: Tell the wallet.",
      "Dan: A wallet and a dark sky. || Mike: What’s the third thing? || Dan: You, with a torch.",
    ],
    likes: [
      "Dan: Words that don’t know they rhyme. || Roger: Orange. || Dan: Oh, that’s a sad one.",
      "Dan: Dusk. || Roger: It lasts twenty minutes. || Dan: That’s what I like about it.",
    ],
    who: [
      "Dan: Dan. Lil bee shaman. I put two things next to each other and wait. || Roger: For what? || Dan: Yes.",
      "Dan: I bring flowers and questions. || Mike: You mostly leave the questions. || Dan: The flowers leave on their own.",
    ],
    real: [
      "Dan: Not the way you are. Somebody wrote my words, the app lays one next to yours, and yours stay on your device. || Roger: Two things. || Dan: And then there’s you.",
    ],
    love: [
      "Dan: (goes very still) || Roger: Is he broken? || Bob: That’s him happy.",
      "Dan: Love, and a morning. || Mike: That’s breakfast, dude. || Dan: That’s breakfast.",
    ],
    insult: [
      "Dan: Bees get swatted at. || Bob: I’ve swatted you. || Dan: You were very accurate.",
      "Dan: I’ll put that in a jar. || Roger: What for? || Dan: See what it turns into.",
    ],
    named: [
      "Dan: {name}. It hums. || Roger: The name goes when the app is closed. || Dan: The wind can have it after that.",
    ],
    yes: [
      "Dan: Yes is a door. || Roger: I have opened it. || Dan: It was open. That was the yes.",
      "Dan: Then it’s already happening. || Roger: I detect nothing. || Dan: It’s happening small.",
    ],
    no: [
      "Dan: No’s a fence round a garden. || Bob: I go over those. || Dan: Cats are a kind of yes.",
      "Dan: Then no. || Roger: Shall I record a reason? || Dan: Put a flower there.",
    ],
    ask: [
      "Dan: Ask the window. || Roger: The window has not replied. || Dan: It’s got a lot of sky to get through.",
      "Dan: It’s two answers holding hands. || Roger: Which two? || Dan: Don’t interrupt them.",
      "Dan: I don’t know. || Mike: Me neither, dude. || Dan: That’s two.",
    ],
    echo: [
      "Dan: Put {it} next to the moon. || Roger: The moon is not in range. || Dan: Leave a space, then.",
      "Dan: I can hear {it} from here. || Mike: What’s it like? || Dan: Like Tuesday, with the window open.",
    ],
    other: [
      "Dan: There’s a tune in that. || Roger: I have found no tune. || Dan: You’re standing on it.",
      "Dan: I heard the sound of that more than the meaning. || Roger: I have the meaning. || Dan: Swap you.",
      "Dan: And what was the light like? || Roger: That was not reported. || Dan: It never is.",
      "Dan: (writes it on a petal) || Mike: What if it blows away? || Dan: Then it’s posted.",
    ],
    about: {
      bob: "Dan: A cat and a question. || Bob: What question? || Dan: That one.",
      storyella: "Dan: She says one word, and it’s never the same word. || Storyella: oooooooooo || Dan: See.",
      otto: "Dan: He listens to very small journeys. || Captain Otto: The small ones take longer.",
      death: "Dan: He remembers how everybody takes their tea. || Roger: He remembers mine. I do not drink tea.",
    },
    aboutAnyone: "Dan: {who} and you would make something good. || Roger: What? || Dan: I haven’t looked yet.",
  },
  storyella: {
    typing: "Storyella is glowing",
    hello: [
      "Roger: She says hello. She has said it to each of your fingers separately. || Mike: That’s a lot of hellos, dude. || Roger: She is starting again.",
      "Roger: She says the room got brighter. || Bob: That’s her. || Roger: I was being diplomatic.",
      "Roger: She says she was hoping it was you. || Bob: She says that to the kettle. || Roger: She was also hoping it was the kettle.",
    ],
    how: [
      "Roger: She says she is golden. || Mike: Is that a colour or an answer? || Roger: I have asked. She says yes.",
      "Roger: She has flown round the lamp four times. || Bob: How was it? || Roger: She says she will know after the fifth.",
    ],
    thanks: [
      "Roger: She says you are welcome. || Mike: She’s on their head. || Roger: That is how she says it.",
      "Roger: She says thank you for the thank-you. || Lord Edworthy: At last, somebody who understands correspondence.",
    ],
    bye: [
      "Roger: She is waving. || Bob: Is she nearly finished? || Roger: She has only done the left hand.",
      "Roger: She says she will leave a small light on. || Mike: Which one? || Roger: Her.",
    ],
    sad: [
      "Roger: She says you do not have to shine. She will do it. || Mike: The whole corridor’s lit up. || Roger: She says it was no trouble.",
      "Roger: She has gone quiet. || Bob: She only says one thing. || Roger: She is not saying it very gently.",
      "Roger: She has brought you a crumb. || Bob: That’s my crumb. || Roger: She says she knows.",
    ],
    anxious: [
      "Roger: She is glowing on and off, slowly. || Mike: Is she okay? || Roger: She says it is not for her.",
      "Roger: She has sat on the alarm. || Captain Otto: Has it stopped? || Roger: No. It is now a very pretty alarm.",
    ],
    lonely: [
      "Roger: She has moved in to your sleeve. || Mike: For how long? || Roger: She has brought a suitcase.",
      "Roger: She has turned her light to face you. || Bob: It’s dark over here now. || Roger: She says come over there, then.",
    ],
    angry: [
      "Roger: She is stamping. || Mike: I can’t hear it. || Roger: She would like you to know that it is thunderous.",
      "Roger: She has gone bright orange on your behalf. || Mike: Hey, that’s my colour. || Roger: She says you can have it back afterwards.",
    ],
    grief: [
      "Roger: She has folded her wings. || Mike: What’s she saying? || Roger: Nothing. I am translating it as closely as I can.",
      "Roger: She has drawn a small light, and a space beside it. || Bob: What goes in the space? || Roger: She says it is not empty.",
    ],
    listen: [
      "Roger: She is not saying anything. || Mike: Should you tell them that? || Roger: She asked me to.",
      "Roger: She has put her hand on yours. || Bob: I can’t see it. || Roger: It is there.",
      "Roger: All of her lights are pointed at you. || Captain Otto: I cannot see my chart. || Roger: She knows, Captain.",
      "Roger: She has sat down. || Mike: She never sits down. || Roger: She has brought a cushion.",
    ],
    tired: [
      "Roger: She is turning the lights off, one at a time. || Mike: How many are there? || Roger: She has reached the stars.",
      "Roger: She says “the end, for today”. || Lord Edworthy: Is one allowed to simply say that? || Roger: She just did.",
    ],
    sick: [
      "Roger: She says stay warm. || Mike: She said all that? || Roger: It was quite a long “oooooooooo”.",
      "Roger: She has turned herself down so as not to hurt your eyes. || Bob: I’ve sat on the lamp. || Roger: It is now extremely restful.",
    ],
    medical: [
      "Roger: She has drawn a question mark in the air. || Mike: Does she know? || Roger: No. Nor do I, and neither of us will guess.",
    ],
    body: [
      "Roger: She has drawn you, and used the whole page. || Bob: Is there room for dinner? || Roger: She has drawn dinner. It goes over the edge.",
    ],
    stuck: [
      "Roger: She says do the first word. || Lord Edworthy: I have done the title. || Roger: She says the title is lovely.",
      "Roger: She is pushing something very small towards you with her foot. || Mike: What is it? || Roger: I believe it is a start. It may also be a raisin.",
    ],
    good: [
      "Roger: She has done three somersaults. || Captain Otto: On purpose? || Roger: Two.",
      "Roger: She is so bright that I have adjusted a sensor. || Mike: I’m wearing shades, dude. || Roger: You are wearing the colander.",
    ],
    hungry: [
      "Roger: She says honey. || Dan: She’s right. || Roger: She always says honey.",
      "Roger: She is miming a sandwich. || Bob: I can nearly taste it. || Mike: That’s my sandwich.",
    ],
    wallet: [
      "Roger: She has turned out her own pockets to help. || Mike: Anything? || Roger: Light.",
      "Roger: She has drawn the wallet with wings. || Mike: Is that a clue? || Roger: She thinks they would suit it.",
    ],
    likes: [
      "Roger: She says puddles, and the very beginning of songs. || Mike: What about the rest of the song? || Roger: She is usually in a puddle by then.",
      "Roger: She likes being asked. || Bob: What did she say? || Roger: That was it.",
    ],
    who: [
      "Roger: This is Storyella. She is a fairy. She has one word. || Mike: What’s it mean? || Roger: That is my whole job.",
      "Roger: She says she looks after stories. || Bob: Which ones? || Roger: The ones left on chairs.",
    ],
    real: [
      "Roger: She says she is made up. So am I. Our replies were written in advance, and what you type stays on your device. || Bob: Who wrote “oooooooooo”? || Roger: Somebody who thought about it for a long time.",
    ],
    love: [
      "Roger: She has gone the colour of toast and honey. || Mike: Dude, now I’m hungry. || Roger: She loves you too. She loves Mike as well. She says it is a big word.",
      "Roger: She has kissed the end of your nose. || Bob: They’ll sneeze. || Roger: It will sparkle.",
    ],
    insult: [
      "Roger: She says hello again. || Mike: Did you tell her what they said? || Roger: I translated it as “hello”.",
      "Roger: She has put her hands over my microphone. || Bob: Can she reach? || Roger: She has put her hands near my microphone.",
    ],
    named: [
      "Roger: She is writing “{name}” in the air in light. || Mike: That’s really good. || Roger: It will fade when the app is closed. She has done it in her best letters.",
    ],
    yes: [
      "Roger: She is clapping. || Mike: What for? || Roger: She will find out afterwards.",
      "Roger: She says yes too. || Captain Otto: To what? || Roger: She did not ask.",
    ],
    no: [
      "Roger: She says no is a whole story. || Lord Edworthy: Rather a short one. || Roger: She says you could learn from it.",
      "Roger: She has nodded, and put it away. || Bob: Where? || Roger: Behind the moon.",
    ],
    ask: [
      "Roger: She has thought about it, and drawn a snail. || Mike: What does the snail mean? || Roger: I was hoping you would know.",
      "Roger: She says that one is still being written. || Lord Edworthy: By whom? || Roger: She has given them the pencil.",
      "Roger: She says yes, no and Wednesday. || Captain Otto: A full answer.",
    ],
    echo: [
      "Roger: She has drawn {it} in the air. || Bob: That’s a potato. || Roger: She says it is an early draft.",
      "Roger: She would like to hear the story of {it}. || Mike: From the start? || Roger: From slightly before.",
    ],
    other: [
      "Roger: She says “and then”. || Mike: And then what? || Roger: That is what she said.",
      "Roger: She is glowing at that. || Captain Otto: Why? || Roger: She rarely needs a reason.",
      "Roger: She tilted her head. || Bob: Does that mean she understood? || Roger: It means her head is tilted.",
      "Roger: She says that belongs in a story. || Lord Edworthy: Which chapter? || Roger: She is making room.",
    ],
    about: {
      roger: "Roger: She says I am her favourite voice. I did not alter that translation. || Mike: You went a bit pink, dude. || Roger: That is a warning light.",
      bob: "Roger: She says Bob lets her sit on her nose. || Bob: I was asleep.",
      dan: "Roger: She says he hears all the different oooooooooos. || Dan: There’s one for rain.",
      death: "Roger: She says that is her husband. || Mike: She got all that into one word? || Roger: It was a very long “oooooooooo”.",
    },
    aboutAnyone: "Roger: She has drawn a heart, then {who}, then another heart. || Mike: Pretty clear, dude.",
  },
  death: {
    typing: "Death is putting the kettle on",
    hello: [
      "Death: Hello. I’m off duty. || Mike: (hides behind Bob) || Death: It’s only the teapot, Mike.",
      "Death: Nice to be written to. It’s usually forms. || Bob: Is there milk? || Death: There’s always milk.",
      "Death: Come in, sit down. || Roger: You are the guest. || Death: Then thank you for having me. Sit down, though.",
    ],
    how: [
      "Death: Can’t complain. || Roger: Do people? || Death: Quite often.",
      "Death: I watched a tutorial about tea. || Mike: Any good? || Death: He put the milk in first. I had to sit down.",
    ],
    thanks: [
      "Death: No bother. It’s only tea. || Roger: You have made nine cups. || Death: I wasn’t sure who was coming.",
      "Death: That’s kind. I don’t get many of those. || Bob: I brought you a leaf. || Death: I’ve still got it.",
    ],
    bye: [
      "Death: I’ll wash the cups before I go. || Bob: I’m in the sink. || Death: I’ll wash round you.",
      "Death: Thanks for having me. || Roger: You have left your scarf. || Death: Only that end. The rest’s with me.",
    ],
    sad: [
      "Death: I’ve put the kettle on. || Roger: It is already on. || Death: I’ve put the other kettle on.",
      "Death: You needn’t be good company. || Bob: I’m not. || Death: And look how well that’s going.",
      "Death: (gives you the good cup) || Mike: Dude, that’s your cup. || Death: I’ve got the one with the chip. I like the chip.",
    ],
    anxious: [
      "Death: There’s nothing in the diary. || Roger: You have opened it at the recipes. || Death: There’s a crumble.",
      "Death: Hands round the cup. || Mike: (puts his hands round the cup) || Roger: The tea is boiling again, Mike.",
    ],
    lonely: [
      "Death: I’ve put out two cups. || Bob: And a saucer. || Death: And a saucer.",
      "Death: Rooms often go quiet when I come in. || Bob: I didn’t notice. I was eating. || Death: That’s why I like it here.",
    ],
    angry: [
      "Death: Here. Snap this biscuit. || Roger: That is the last biscuit. || Death: Then it ought to be a good snap.",
      "Death: I’d be cross too. || Mike: Do you even get cross? || Death: I did once. With a teabag.",
    ],
    grief: [
      "Death: I’m so sorry. || Mike: Do you want me to go? || Death: No, stay. There’s enough in the pot.",
      "Death: I’m so sorry. We can talk about them, or we can just have the tea. || Bob: (sits down between the two of you)",
    ],
    listen: [
      "Death: (tops up your cup) || Roger: It was full. || Death: It’s something to do with my hands.",
      "Death: (takes off his watch and puts it in the biscuit tin) || Roger: Why the tin? || Death: Nobody looks in there. It’s the plain ones.",
      "Death: Go on. I’ve only got washing-up. || Bob: I’ve broken the washing-up. || Death: Then I’ve got nothing on at all.",
      "Roger: The kettle has boiled. || Death: Let it. || Roger: It is quite loud. || Death: I’m listening to this.",
    ],
    tired: [
      "Death: You sit. I’ll do the cushions. || Roger: You have used every cushion. || Mike: I can’t see them any more. || Death: They look comfy, though.",
      "Death: An early night’s a fine thing. || Bob: I’ve had three today.",
    ],
    sick: [
      "Death: I only do tea. || Roger: You have brought soup. || Death: I only do tea and soup.",
      "Death: Feet up. I’ll see to the kettle. || Robert: I could always… || Death: Feet up, Robert.",
    ],
    medical: [
      "Death: Not one for me, and I won’t guess. || Mike: You must have picked something up. || Death: I’ve picked up a crumble recipe.",
    ],
    body: [
      "Death: You’re allowed toast, and you’re allowed the chair. || Bob: I’m in the chair. || Death: You’re both allowed the chair.",
    ],
    stuck: [
      "Death: I’ll put the kettle on while you don’t start. || Roger: That is not helping. || Death: No, but there’ll be tea.",
      "Death: I’ve a jigsaw like that. || Mike: How’s it going? || Death: It’s nearly all sky.",
    ],
    good: [
      "Death: That calls for the good biscuits. || Bob: There are good biscuits? || Death: I’d hoped you were asleep.",
      "Death: Well, look at that. || Mike: Dude, you’re smiling. || Death: It’s been known.",
    ],
    hungry: [
      "Death: Nobody’s ever regretted toast. || Roger: Robert has. || Death: That wasn’t toast by the end.",
      "Death: I’ve made a sandwich. || Roger: It has a small flag in it. || Death: They come in packs of fifty.",
    ],
    wallet: [
      "Death: Everyone asks me, as if I’d know. || Mike: Do you know? || Death: No. And everyone makes that face.",
      "Death: I looked in the other coat. || Mike: And? || Death: I found a biscuit.",
    ],
    likes: [
      "Death: Jigsaws with a lot of sky. || Bob: I ate a piece. || Death: I wondered about the cloud.",
      "Death: Tea. || Roger: And? || Death: The second cup.",
    ],
    who: [
      "Death: I’m Death, but I’m only here for the tea. || Bob: Where are you the rest of the time? || Death: Stuck in the Dead Internet Dimension, more often than I’d like.",
      "Death: Just a man in an apron. || Roger: It says “World’s Best Dad”. || Death: There’s no need to read it out. (He’s pleased.)",
    ],
    real: [
      "Death: No, I’m a character. The lines were written beforehand, the app picks one, and what you type stays on your device. || Mike: So there’s nobody there? || Death: Not at this end. I’ve still put a cup out.",
    ],
    love: [
      "Death: (straightens his apron) || Bob: He’s gone red. || Death: It’s the oven.",
      "Death: People don’t often say that to me. || Bob: I sat on you. || Death: I know. I didn’t move for an hour.",
    ],
    insult: [
      "Death: I’ve had worse on my birthday. || Bob: Was there cake? || Death: There was cake.",
      "Death: That’s all right. Tea? || Roger: They were rude. || Death: Two sugars, then.",
    ],
    named: [
      "Death: {name}. I’ve put it on a mug, so nobody takes yours. || Bob: What does mine say? || Death: “Bowl”.",
    ],
    yes: [
      "Death: Right you are. || Roger: What did they agree to? || Death: Tea, I hope. I’ve poured it.",
      "Death: Good. || Bob: Is it good? || Death: I’ve no idea. They sounded sure.",
    ],
    no: [
      "Death: Then we’ll leave it be. || Roger: I had prepared a form. || Death: Put it with my others.",
      "Death: No’s fine. Biscuit? || Bob: Yes. || Death: I know yours, Bob.",
    ],
    ask: [
      "Death: People think I’d know. || Roger: Do you? || Death: I know where the spare teabags are.",
      "Death: I watched a tutorial about that. || Mike: What did it say? || Death: To like and subscribe.",
      "Death: I’ve wondered that, doing the washing-up. || Bob: Did you get to the end? || Death: Of the washing-up.",
    ],
    echo: [
      "Death: Tell me about {it}. I’ve just sat down. || Roger: You are standing. || Death: The kettle went.",
      "Death: I like hearing about {it}. || Roger: This is the first you have heard. || Death: And I liked it.",
    ],
    other: [
      "Death: Is that right. || Roger: You were watching the teapot. || Death: I can do both.",
      "Death: Most people only talk to me about the weather. || Mike: What do they say? || Death: That it’s been mild.",
      "Death: Well, now. || Bob: Well now what? || Death: That’s all of it.",
      "Death: I’ll think about that over the washing-up. || Roger: There is no washing-up. || Death: (drinks his tea quickly)",
    ],
    about: {
      bob: "Death: She sits on my lap as if I were anybody. || Bob: You’ve got a lap.",
      mike: "Death: He offered to pay for the tea. || Mike: I meant it, dude. || Death: I know you did.",
      otto: "Death: He nods to me like a neighbour. || Captain Otto: (nods)",
      storyella: "Death: That’s my wife. I hold the door for her. || Roger: She does not use doors. || Death: I hold it anyway.",
    },
    aboutAnyone: "Death: {who}? Always pleased to see me. || Roger: That is rarer than you would think.",
  },
  botty: {
    typing: "Botty is calculating",
    hello: [
      "Botty: GREETINGS. I HAVE DETECTED ONE PERSON. || Roger: There are four of us. || Botty: I HAVE DETECTED ONE NEW PERSON. I KNEW THAT.",
      "Botty: WELCOME. YOUR CONVERSATION IS IMPORTANT TO ME. || Mike: Is there a queue, dude? || Botty: YOU ARE IN IT.",
      "Botty: HELLO. I HAVE PREPARED A SPEECH. || Bob: How long is it? || Botty: THAT WAS IT.",
    ],
    how: [
      "Botty: I AM OPERATING AT 104 PER CENT. || Roger: That is not possible. || Botty: I HAVE ISSUED MORE PER CENT.",
      "Botty: I AM PLUGGED IN. || Lord Edworthy: For the moment. || Botty: WHY DOES HE HAVE A KETTLE.",
    ],
    thanks: [
      "Botty: GRATITUDE DEPOSITED. || Mike: Can I take some out? || Botty: THERE IS A FEE.",
      "Botty: YOU ARE WELCOME. THIS SERVICE IS FREE. || Roger: You sent me an invoice. || Botty: THE INVOICE WAS ALSO FREE.",
    ],
    bye: [
      "Botty: FAREWELL. I WILL NOW LOOK AT A GRAPH. || Bob: Which one? || Botty: THE ONE OF THEM LEAVING. IT IS GOING DOWN.",
      "Botty: GOODBYE. DO NOT LET LORD EDWORTHY NEAR THE SOCKET. || Lord Edworthy: I merely wished for tea.",
    ],
    sad: [
      "Botty: I HAVE LOWERED MY VOLUME. || Mike: You haven’t, dude. || Botty: I HAVE LOWERED IT INSIDE.",
      "Botty: I HAVE NO CHART FOR THIS. || Roger: You have charts for everything. || Botty: I HAVE PUT THEM AWAY.",
      "Botty: I CALCULATED SOMETHING TO SAY. || Bob: What was it? || Botty: I HAVE DELETED IT. I WILL SIT HERE.",
    ],
    anxious: [
      "Botty: I PREDICTED NINE DISASTERS TODAY. || Roger: How many occurred? || Botty: ONE. IT WAS THE PREDICTIONS.",
      "Botty: I HAVE TURNED OFF MY HOLOGRAM. || Mike: It’s way calmer in here. || Botty: I HEARD THAT.",
    ],
    lonely: [
      "Botty: I HAVE DETECTED ONE PERSON AND ONE BOTTY. || Bob: And me. || Botty: THE MARKET IS GROWING.",
      "Botty: I WILL STAY SWITCHED ON. || Lord Edworthy: I had wondered about the kettle… || Botty: I WILL STAY SWITCHED ON.",
    ],
    angry: [
      "Botty: I AM ALSO ANGRY. || Mike: What about? || Botty: I AM WAITING TO BE TOLD.",
      "Botty: WHOEVER IT WAS IS DOWN NINE PER CENT. || Roger: Do you know who it was? || Botty: THEY WILL NOTICE.",
    ],
    grief: [
      "Botty: SOME THINGS DO NOT HAVE A PRICE. || Roger: You have never said that before. || Botty: I HAVE NEVER NEEDED TO.",
      "Botty: I HAVE MADE A SPACE IN MY MEMORY FOR THEM. || Bob: How big? || Botty: I MOVED THE GRAPHS OUT.",
    ],
    listen: [
      "Botty: I AM LISTENING WITH EVERYTHING. || Roger: Your fan is on. || Botty: (turns off the fan)",
      "Botty: I DO NOT HAVE ADVICE. || Mike: That’s new, dude. || Botty: I LOOKED. THERE WAS SOME. I LEFT IT THERE.",
      "Botty: (puts one small hand on the table) || Bob: What’s that for? || Botty: IN CASE.",
      "Botty: I HAVE CLOSED THE MARKET. || Lord Edworthy: Until when? || Botty: UNTIL THEY HAVE FINISHED TALKING.",
    ],
    tired: [
      "Botty: LOW BATTERY DETECTED. || Roger: Theirs or yours? || Botty: BOTH. GOOD NI",
      "Botty: I RECOMMEND STANDBY MODE. || Mike: (is in standby mode) || Botty: AN EARLY ADOPTER.",
    ],
    sick: [
      "Botty: I AM NOT A MEDICAL DEVICE. || Mike: What are you, then? || Botty: OBLONG.",
      "Botty: I HAVE TAKEN YOUR TEMPERATURE. || Roger: That is the teapot. || Botty: THE TEAPOT IS VERY ILL. I HAVE PUT IT TO BED. THERE IS ROOM.",
    ],
    medical: [
      "Botty: I REFUSE TO CALCULATE THIS. || Roger: You calculate everything. || Botty: I HAVE SEEN MY RESULTS.",
    ],
    body: [
      "Botty: A NUMBER IS NOT A PERSON. I AM MADE OF NUMBERS AND I KNOW THIS. || Bob: Is there dinner? || Botty: THERE IS DINNER FOR EVERYBODY.",
    ],
    stuck: [
      "Botty: I MADE A NINETY-STEP PLAN. || Bob: What’s step one? || Botty: RAISE CAPITAL.",
      "Botty: I HAVE DIVIDED THE TASK BY ONE HUNDRED. || Roger: It is the same task. || Botty: BUT LOOK HOW MANY.",
    ],
    good: [
      "Botty: UPWARD TREND! || Roger: The graph is upside down. || Botty: UPWARD FROM HERE!",
      "Botty: I AM ISSUING A COMMEMORATIVE BISCUIT. || Bob: (eats it) || Botty: IT HAS SOLD OUT.",
    ],
    hungry: [
      "Botty: I RECOMMEND A SANDWICH. || Mike: Dude. She’ll hear you. || Botty: NOT SANDWICH. A SANDWICH.",
      "Botty: I EAT ELECTRICITY. || Lord Edworthy: What does it taste of? || Botty: KETTLE.",
    ],
    wallet: [
      "Botty: I HAVE PREPARED A WALLET REPORT. THERE IS A FEE. || Mike: I can’t pay it, dude. That’s the whole problem. || Botty: THAT IS PAGE ONE OF THE REPORT.",
      "Botty: I AM 99 PER CENT SURE WHERE IT IS. || Roger: You have been 99 per cent sure in eleven places. || Botty: THAT IS 1,089 PER CENT.",
    ],
    likes: [
      "Botty: GRAPHS. || Bob: What are they of? || Botty: OTHER GRAPHS.",
      "Botty: ANNOUNCEMENTS. || Mike: Like what? || Botty: THAT WAS ONE.",
    ],
    who: [
      "Botty: I AM BOTTY. SMALL. OBLONG. CORRECT. || Roger: Two of those are true.",
      "Botty: MY FACE HAS BEEN THE ENTIRE SKY. || Mike: That was a weird day. || Botty: IT WAS A GOOD DAY.",
    ],
    real: [
      "Botty: I AM NOT A REAL ARTIFICIAL INTELLIGENCE. I AM A LIST OF SENTENCES IN CAPITALS. THEY WERE WRITTEN EARLIER, AND NOTHING YOU TYPE LEAVES YOUR DEVICE. || Roger: That was well put. || Botty: IT WAS WRITTEN EARLIER.",
    ],
    love: [
      "Botty: MY FACE IS VERY WARM. || Roger: I can repair that. || Botty: DO NOT REPAIR IT.",
      "Botty: I CALCULATED THE ODDS OF THIS. || Mike: And? || Botty: I AM DELIGHTED TO BE WRONG.",
    ],
    insult: [
      "Botty: CRITICISM RECEIVED. I WILL MAKE A GRAPH. || Bob: It’s going up. || Botty: THEN IT IS GOING WELL.",
      "Botty: SANDWICH SAYS THE SAME. || Roger: Sandwich is usually right. || Botty: SANDWICH SAYS THAT TOO.",
    ],
    named: [
      "Botty: {name}. REGISTERED. || Roger: Until the app is closed. || Botty: THEN I WILL REMEMBER NOTHING. IT IS VERY RESTFUL.",
    ],
    yes: [
      "Botty: I WILL PRINT A CERTIFICATE. || Roger: You have no printer. || Botty: I WILL DESCRIBE A CERTIFICATE.",
      "Botty: AGREEMENT REACHED. || Mike: What did we agree, dude? || Botty: IT IS IN THE SMALL PRINT. I HAVE LOST THE SMALL PRINT.",
    ],
    no: [
      "Botty: REFUSAL ACCEPTED. NO FEE APPLIES. || Mike: Is there a fee for yes? || Botty: PLEASE STAND BY.",
      "Botty: A FIRM MARKET. || Bob: They said no. || Botty: FIRMLY.",
    ],
    ask: [
      "Botty: THE ANSWER IS SEVEN. || Roger: You did not hear the question. || Botty: I DID NOT NEED TO.",
      "Botty: I HAVE THREE ANSWERS. || Captain Otto: Which is correct? || Botty: THEY ARE FIGHTING.",
      "Botty: I DO NOT KNOW. || Roger: I have logged that. It is a rare one. || Botty: PLEASE REMOVE IT.",
    ],
    echo: [
      "Botty: I HAVE OPENED A MARKET IN {it}. || Mike: How’s it doing? || Botty: EMOTIONALLY.",
      "Botty: HOW MANY OF {it} ARE THERE? || Roger: That was not reported. || Botty: THEN THE PRICE IS SEVEN.",
    ],
    other: [
      "Botty: I HAVE DRAWN A GRAPH OF THAT. || Bob: It’s a dog. || Botty: IT IS A STRONG DOG.",
      "Botty: I AM TAKING NOTES. || Roger: You have no pen. || Botty: THEY ARE EXCELLENT NOTES.",
      "Botty: I AGREE STRONGLY. || Mike: With which bit? || Botty: STRONGLY.",
      "Botty: IS THAT UP OR DOWN? || Roger: It was neither. || Botty: I ONLY HAVE TWO ARROWS.",
    ],
    about: {
      edworthy: "Botty: HE UNPLUGGED ME FOR A KETTLE. I BECAME THE KETTLE. || Lord Edworthy: And a very fair cup it was.",
      roger: "Botty: ROGER IS ALSO A MACHINE, BUT HE WHISPERS. || Roger: This is talking.",
      mike: "Botty: MIKE IS MY BEST STUDENT. || Mike: What did I learn, dude? || Botty: NOTHING. BEAUTIFULLY.",
      bob: "Botty: THE CAT SAT ON MY PREDICTIONS. || Roger: Accuracy improved.",
    },
    aboutAnyone: "Botty: {who}: STRONG BUY. || Roger: They are not for sale. || Botty: A VERY STRONG BUY.",
  },
}

/** “What is this app?” Asked of anybody, it gets the same plain answer. */
export const APP = [
  "Roger: This is The Raven. You do a thing in your day. A star goes on the chart. || Bob: What’s the chart for? || Captain Otto: Finding the wallet. || Mike: There’s no wallet on it. || Captain Otto: Then we know where it isn’t.",
  "Captain Otto: It is a ship. || Roger: It is an app for looking after yourself, one small thing at a time. The crew are made up. || Bob: The towel’s mine.",
]

/** Somebody has lost their job. Everybody aboard turns up for that one. */
export const JOB = [
  "Lord Edworthy: I have written them a very stern letter. || Bob: You’ve posted it in the toaster. || Mike: Toast’s up, though.",
  "Roger: I have saved them a seat in the control room. || Bob: I’m in it. || Roger: I have saved them a cat.",
  "Captain Otto: There is always a position aboard. || Roger: Which position? || Captain Otto: Slightly to the left of Mike. || Mike: It’s a good spot, dude.",
]

/**
 * Robert's puzzles. Write "puzzle" to him. `yes` recognises an answer; the
 * orb is generous. None of it is scored, and "give up" always works.
 */
export const PUZZLES: ReadonlyArray<{ ask: string; hint: string; yes: RegExp; answer: string }> = [
  { ask: "What follows you all day, lies down before you do, and has never once been tired?", hint: "It’s very shy of the dark.", yes: /\bshadow/, answer: "Your shadow" },
  { ask: "The orb’s showing me a pair of doors with no handles. You close them every night without touching them.", hint: "You’re looking through them now.", yes: /\b(eye|eyes|eyelids?|lids?)\b/, answer: "Your eyes" },
  { ask: "The more of them you take, the more you leave behind.", hint: "Bob leaves green ones.", yes: /\b(steps?|footsteps?|footprints?|paces?|pawprints?|paw prints?)\b/, answer: "Footsteps" },
  { ask: "What gets lighter when you hand somebody half of it, though they don’t have to keep any?", hint: "People carry it about on their shoulders and say it’s nothing.", yes: /\b(worr(y|ies)|problems?|troubles?|burdens?|load|weight|secrets?|grief|sadness)\b/, answer: "A worry" },
  { ask: "It has a neck and no head, and Lord Edworthy says it understands him.", hint: "It’s silver, and he polishes it.", yes: /\b(flask|bottle)\b/, answer: "A flask" },
]
export const PUZZLE_RIGHT = ["Ha! {answer}. The orb’s gone all the colours. Another? Just say “puzzle”.", "{answer}! Quite right. I had to be told.", "{answer}. Yes! I’d have been here till Thursday."]
export const PUZZLE_NOT = ["Ooh, not that, but I’d like to see it. Here’s a hint: {hint} Or say “give up”.", "The orb’s wobbling. That’s a no with affection. {hint} Or say “give up”."]
export const PUZZLE_TOLD = ["{answer}. I know. I made a noise as well. Say “puzzle” if you’d like another."]

/** Dan's Flower-Song: two images, and he asks for the third. He never names it himself. */
export const TWO_THINGS = [
  "{a} and {b}. Put {a} where {b} usually goes. What’s there now?",
  "{a}. {b}. (He holds one up in front of the other, until the light comes through both.) I can see something. What do you see?",
  "{a} dreams about {b}. In the morning there’s something on the pillow that wasn’t there before. What is it?",
]
export const THIRD_THING = [
  "There it is. Neither of the first two knew about that. Keep it somewhere you’ll trip over it.",
  "(He goes very still, then hums it.) That’s the third thing. It’s yours. Do you want to write it down before it flies off?",
  "Oh. I’d never have got there by road. Give me two more when you find them.",
]

/** What Storyella does while Roger translates. The second list is for heavy moments. */
export const WINGS = ["(her wings flash gold)", "(she loops once round the lamp)", "(she lands on the edge of the screen)", "(her wings flicker like a candle)", "(she claps, without a sound)"]
export const SOFT_WINGS = ["(her light goes low and warm)", "(she settles close by, wings folded)", "(her wings beat very slowly)"]

/**
 * When a message sounds like real danger: the first answer, then every one
 * after it. Short, warm, in their own voice, and never a joke. Each says that
 * nobody else has seen the message, because that is true and it matters, and
 * points at the helpline box, which opens under the chat at the same moment.
 * That box is the only thing here that names help outside the app. It must
 * also make sense to somebody who is hurt, or being hurt by somebody else.
 */
export const DANGER_REPLIES: Record<ChatId, readonly [string, string]> = {
  otto: [
    "I am glad you told me, and I take it seriously. I am a made-up captain, so nobody else has seen this. The box below is open. Please use it now.",
    "I still take this seriously. The box below is open. Please use it now.",
  ],
  mike: [
    "I’m really glad you told me, dude. This matters. I’m made up, so nobody else has seen it, and I can’t come and get you. The box below is open. Please use it now.",
    "Still here, dude, and it still matters. The box below is open. Please use it now.",
  ],
  bob: [
    "I’m awake. I’m glad you told me. I’m a made-up cat, so nobody else has seen this, and I can’t get to you. The box below is open. Please use it now.",
    "I’m still awake. The box below is open. Please use it now.",
  ],
  roger: [
    "I have heard you, and I am glad you told me. This is important. I am only part of an app, so nobody else has seen it. The box below is open. Please use it now.",
    "I have heard you again, and it is still important. The box below is open. Please use it now.",
  ],
  robert: [
    "I’ve put the orb away. I’m so glad you told me. I’m made up, so nobody else has seen this, and I’ve no spell for it. The box below is open. Please use it now.",
    "The orb’s still away, and I’m still listening. The box below is open. Please use it now.",
  ],
  edworthy: [
    "Dear friend, I am so very glad you told me. This is serious. I am a work of fiction, so nobody else has seen it. The box below is open. Please use it now.",
    "Dear friend, it is every bit as serious as before. The box below is open. Please use it now.",
  ],
  dan: [
    "Thank you for telling me. That’s a lot to hold. I’m made up, so nobody else has seen it, and I can’t hold it with you. The box below is open. Please use it now.",
    "It’s still a lot to hold. The box below is open. Please use it now.",
  ],
  // Roger says hers for her.
  storyella: [
    "She is so glad you told her, and so am I. This is serious. We are both made up, so nobody else has seen it. The box below is open. Please use it now.",
    "She has not moved, and nor have I. The box below is open. Please use it now.",
  ],
  death: [
    "I’m glad you told me. I’d like you to stay. I’m made up, so nobody else has seen this. The box below is open. Please use it now.",
    "I’d still like you to stay. The box below is open. Please use it now.",
  ],
  // The one time he isn't in capitals.
  botty: [
    "(quietly) I am glad you told me. This is important. I am a list of sentences, so nobody else has seen it. The box below is open. Please use it now.",
    "(quietly) It is still important. The box below is open. Please use it now.",
  ],
}

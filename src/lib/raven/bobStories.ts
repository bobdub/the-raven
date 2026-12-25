/**
 * The Raven · Bob's adventures after the first fifteen.
 *
 * bobdub, 25 December 2026: “people could be using the app for 2 or more years
 * - so they need an ongoing involvement”. She goes out once a day at most, so
 * her stories are put together from somewhere she set off to and something
 * that happened. The happenings come round after about fifteen weeks, never
 * with the same setting-off, and every fifth trip goes back to a place from
 * the show. All Proposed, for bobdub to approve (docs/dwmw-canon.md).
 */
import type { Line } from "./crew"

/** A scene written as “Bob: … || Roger: …”. */
export const lines = (scene: string): Line[] =>
  scene.split(" || ").map((part) => {
    const at = part.indexOf(": ")
    return { speaker: part.slice(0, at), text: part.slice(at + 2) }
  })

export const SETTING_OFF: readonly string[] = [
  "I went left at the second moon.",
  "I followed a moth for a bit.",
  "I took the long corridor and didn’t turn round this time.",
  "I went out with the post.",
  "I walked along the outside of the ship. It’s warmer than you’d think.",
  "I got on a boat that was going anyway.",
  "I went to see what was behind the big cloud.",
  "I went the way the light was going.",
  "I only meant to go to the end of the ramp.",
  "I asked a door where it went, and then I went there.",
  "I got lost on purpose. It’s quicker.",
  "I went downhill until it stopped.",
  "I had a lift from a comet. It didn’t say much.",
  "I went to the place with all the steps.",
  "I took the lift to a floor that wasn’t on the buttons.",
  "I followed a smell. It was toast, for a while.",
  "I went round the back of a planet.",
  "I sat on a suitcase and it left.",
  "I went through a hedge.",
  "I went out by the galley and came back by the roof.",
  "I tried the other end of the rainbow. It’s just as good.",
  "I went to a village that was having its lunch.",
  "I walked on a frozen lake. It was very polite about it.",
  "I went where the map has a crease.",
  "I got in a boat with no oars and waited.",
  "I went to look at the edge. There’s a bench.",
  "I took a short cut. It was longer.",
  "I went out to see who was singing.",
  "I went up a tree and there was more up there.",
]

export interface Happening {
  title: string
  scene: string
}
const h = (title: string, scene: string): Happening => ({ title, scene })

export const HAPPENINGS: readonly Happening[] = [
  h("The museum of string", "Bob: There was a museum. It was all string. || Mike: What kind? || Bob: Different lengths of the same one."),
  h("The lighthouse", "Bob: A lighthouse was going round and round. I went round with it. || Captain Otto: Did it warn anybody? || Bob: It warned me. I was already there."),
  h("The meeting", "Bob: They were having a meeting about chairs. || Lord Edworthy: What was decided? || Bob: Nobody could sit down until they’d decided."),
  h("One sheep", "Bob: There was one sheep. It was counting people. || Roger: How far had it got? || Bob: One. Then we both fell asleep."),
  h("The bridge", "Bob: There’s a bridge that only goes halfway. || Captain Otto: What do people do? || Bob: They have a nice look, and go back. It’s very popular."),
  h("The hat shop", "Bob: All the hats were too big. || Robert: Too big for whom? || Bob: I slept in the green one. That one was right."),
  h("The echo", "Bob: I said hello to a cave and it said it back a bit better. || Dan: Which one did you keep? || Bob: I brought home mine. It suits me."),
  h("The library", "Bob: The library has a book about every cat. || Roger: What did yours say? || Bob: It was overdue."),
  h("The statue", "Bob: They’ve got a statue of somebody waiting. || Mike: Who is it? || Bob: He was just waiting. He left after a while."),
  h("The band", "Bob: There was a band, and they’d all brought the triangle. || Captain Otto: How did it sound? || Bob: Pointy."),
  h("The fog", "Bob: Everything was fog, so I sat down until it was something else. || Robert: And what was it? || Bob: A car park. The fog was better."),
  h("The dog", "Bob: I met a dog. || Mike: How did that go? || Bob: We talked about the weather until one of us could leave."),
  h("The long table", "Bob: There was a table so long they passed the salt by train. || Lord Edworthy: Civilised. || Bob: It arrived with the pudding."),
  h("The clock", "Bob: They had a clock with no hands. || Roger: Then how do they know the time? || Bob: They ask each other. It takes all day. They like it."),
  h("The lost umbrella", "Bob: An umbrella was sitting on a wall. It said it had been left. || Dan: What did you do? || Bob: I sat with it. Then somebody came back and said oh, there you are."),
  h("The very quiet choir", "Bob: There’s a choir that hasn’t started yet. || Captain Otto: What are they waiting for? || Bob: They’re enjoying the bit before."),
  h("The apple", "Bob: An apple fell off a tree and I watched it roll the whole way down. || Robert: Was it a significant apple? || Bob: It was to the hedgehog."),
  h("The border", "Bob: There was a line on the ground and a man looking after it. || Lord Edworthy: Did you have your papers? || Bob: I had a leaf. He stamped it."),
  h("The snow globe", "Bob: It was snowing, but only up to a point. || Roger: She was in a snow globe. || Bob: Somebody’d put it down very gently, though."),
  h("The puddle", "Bob: I found a puddle that was deeper than it was. || Robert: How deep? || Bob: I put a paw in and somebody shook it."),
  h("The apology", "Bob: Two mountains weren’t speaking. || Captain Otto: Since when? || Bob: Since the ice. One of them’s thinking of saying sorry. It’ll be a while."),
  h("The bakery", "Bob: The baker made a loaf shaped like me. || Mike: Did you eat it? || Bob: I sat next to it. People bought us both."),
  h("The postbox", "Bob: There’s a postbox in the middle of a field. || Lord Edworthy: Who collects? || Bob: The field. It reads them slowly."),
  h("The staircase", "Bob: I went up a staircase and came out at the bottom of it. || Robert: Fascinating. And then? || Bob: I went up again. I wanted to be sure."),
  h("The goose", "Bob: A goose told me I couldn’t come in. || Mike: In where? || Bob: It hadn’t thought about that. So then I could."),
  h("The painter", "Bob: Somebody was painting the sea and it kept moving. || Dan: What did they paint? || Bob: Everywhere it had been. It was mostly blue."),
  h("The spare moon", "Bob: They’ve got a spare moon in a shed. || Roger: In case of what? || Bob: That’s what I said. They said, well, exactly."),
  h("The sleeping town", "Bob: The whole town was having a nap. || Lord Edworthy: At what hour? || Bob: Theirs. I tiptoed. I’ve got the feet for it."),
  h("The missing step", "Bob: Everybody there steps over the third step. There’s nothing wrong with it. || Mike: So why do they? || Bob: It likes a rest."),
  h("The whale", "Bob: A whale went past. It took most of the morning. || Captain Otto: Did it speak? || Bob: It’s still on the first word. It’s a good one."),
  h("The button", "Bob: There was a button that said do not press. So I sat on it. || Roger: What happened? || Bob: It said thank you."),
  h("The auction", "Bob: I scratched my ear and I nearly owned a windmill. || Botty: A MISSED OPPORTUNITY. WINDMILLS ONLY GO ROUND. || Bob: So did the man."),
  h("The hermit", "Bob: There’s a hermit up there with a very comfortable cushion. || Dan: What did he tell you? || Bob: That it was his cushion."),
  h("The race", "Bob: I came second in a race. || Mike: Nice. Who was first? || Bob: Everybody else. They all went at once."),
  h("The key ring", "Bob: I found a ring with no keys on it. || Roger: Then it is only a ring. || Bob: That’s what I thought. I’ve let everybody out."),
  h("The old robot", "Bob: There was a robot watering a plastic plant. || Botty: WAS IT GROWING? || Bob: No. But the ones next to it were."),
  h("The hill that hummed", "Bob: The hill was humming, so I lay on it. || Dan: Which note? || Bob: The one a fridge does when it’s happy."),
  h("The bad map", "Bob: I asked for directions and he drew me a picture of a horse. || Captain Otto: Was it any use? || Bob: There was a horse. So yes."),
  h("The theatre", "Bob: The play was about a cat who came in halfway through. || Lord Edworthy: And how did it end? || Bob: I’d only just come in."),
  h("The spare chair", "Bob: They had one spare chair and they wouldn’t say who it was for. || Death: Did you sit in it? || Bob: No. I sat under it. Somebody should."),
  h("The snail", "Bob: I walked home with a snail. || Mike: How far’d you get? || Bob: We’re nearly there. I just came on ahead to say."),
  h("The well", "Bob: I dropped a pebble down a well and it hasn’t landed. || Robert: When was this? || Bob: I’ll let you know."),
  h("The laundry", "Bob: Somebody’d hung out all their shirts and they were dancing. || Dan: Shirts and a wind. That’s a party. || Bob: I went as a sock."),
  h("The complaint box", "Bob: There’s a box for complaints and it was empty. || Roger: An excellent establishment. || Bob: Somebody’d eaten them. They looked much better for it."),
  h("The tunnel", "Bob: It was dark in the tunnel and then there was a light at the end. || Mike: Nice. || Bob: It was a man with a torch, looking for the other end."),
  h("The oldest tree", "Bob: I met the oldest tree. I asked it what it remembers. || Dan: What did it say? || Bob: Being short."),
  h("The wedding of two boats", "Bob: Two boats got tied together. Everybody clapped. || Captain Otto: That is called mooring. || Bob: They looked very happy about it."),
  h("The bench", "Bob: I sat on a bench with a lady. We didn’t say anything for an hour. || Death: That sounds nice. || Bob: She said it was the best talk she’d had all week."),
  h("The wrong party", "Bob: I went to a birthday and it was the wrong one. || Mike: What’d you do? || Bob: I’m five now. I’ve got a balloon."),
  h("The magnet", "Bob: There’s a magnet up there for things people meant to say. || Roger: Is it strong? || Bob: You can’t see it for all the sorries."),
  h("The giant’s teacup", "Bob: I found a round lake with a handle. || Robert: That was a teacup. || Bob: It was very good tea. I went round it twice."),
  h("The cloud factory", "Bob: They make the clouds by hand. The square ones don’t sell. || Botty: THEY STACK, HOWEVER. || Bob: That’s what I told them. You’ll see some on Thursday."),
  h("The dropped stitch", "Bob: A lady was knitting a road. She’d dropped a stitch a mile back. || Lord Edworthy: Did she go back for it? || Bob: No. She put a pub there."),
  h("The thing in the pond", "Bob: Something in the pond kept looking at me. || Roger: It was her reflection. || Bob: Well, it’s got my walk."),
  h("The bell tower", "Bob: I rang the bell by accident and everybody came out. || Captain Otto: What did you tell them? || Bob: That it was a nice evening. They stayed out."),
  h("The train", "Bob: I caught a train that doesn’t stop. You have to wave at where you’re going. || Mike: Did you wave? || Bob: They all waved back. Then I jumped off in some hay."),
  h("The candle", "Bob: There’s a candle in a window and it’s been lit every night for ages. || Death: Who for? || Bob: Whoever’s out. So I went past slowly."),
  h("The hole", "Bob: Some men were digging a hole to put the last hole in. || Robert: That is how it’s done. || Bob: I got them a biscuit each. They put them in the hole."),
  h("The deaf parrot", "Bob: The parrot couldn’t hear, so it said what it thought you’d said. || Mike: What’d you say? || Bob: Hello. It said, not until Tuesday."),
  h("The dress rehearsal", "Bob: The sunset was having a practice. || Dan: How was it? || Bob: They did the orange twice. I said keep it in."),
  h("The narrow house", "Bob: The house was so thin the soup was in a line. || Lord Edworthy: And the company? || Bob: Also in a line. I was between Tuesday and an uncle."),
  h("The lost sock kingdom", "Bob: I found where the socks go. || Mike: No way. Are they okay? || Bob: They’re pairing up differently now. It’s none of our business."),
  h("The ice cream van", "Bob: The van plays the tune when it’s run out. || Roger: That is backwards. || Bob: Nobody’s ever angry, though. They’ve already come outside."),
  h("The argument", "Bob: A left shoe and a right shoe were having a row about the way. || Captain Otto: Who won? || Bob: They went round in a circle. So, me. I got there first."),
  h("The photograph", "Bob: They took a photograph and I moved. || Robert: Is it ruined? || Bob: No. I’m in it eleven times."),
  h("The rope", "Bob: There was a rope hanging down from nothing, so I pulled it. || Roger: That explains the light in the cargo bay. || Bob: Did it go on or off? || Roger: Yes."),
  h("The tiny war", "Bob: Two lots of ants were lined up looking at each other. || Lord Edworthy: Who struck first? || Bob: I sat down in the middle. They’re all friends now. They had to be."),
  h("The spare key", "Bob: There was a key under every single flowerpot. || Mike: To the house? || Bob: To next door’s. They like dropping in."),
  h("The long word", "Bob: There’s a man reading out a very long word. || Roger: What does it mean? || Bob: Nobody’s heard the end. They think it’s “short”."),
  h("The scarecrow", "Bob: The crows had made the scarecrow a scarf. || Dan: Straw and wool and a bit of cold. || Bob: He’s not scaring anybody now. He looks lovely."),
  h("The shop of last things", "Bob: They only sell the last one of everything. || Botty: SCARCITY. EXCELLENT. HOW MANY LEFT? || Bob: One."),
  h("The upside-down room", "Bob: Somebody’d put the furniture on the ceiling. || Robert: I said I was sorry about that. || Bob: The lamp’s very handy now. I slept round it."),
  h("The lift music", "Bob: A man was playing the piano in a lift. || Captain Otto: Which floor? || Bob: All of them, eventually."),
  h("The garden gate", "Bob: There’s a gate in a field with no fence. Everybody still uses it. || Lord Edworthy: Quite right. || Bob: They hold it open for each other. That’s what it’s for."),
  h("The spider", "Bob: A spider’d made a web and nothing had come. || Mike: Was it bummed? || Bob: No, it was sitting in it. It said it’d meant to make a hammock."),
  h("The second opinion", "Bob: I asked a frog if it was going to rain and it said yes. So I asked another frog. || Roger: And? || Bob: They’re not talking now. It did rain."),
  h("The treasure", "Bob: I dug a hole and there was a box in it, and in the box there was a note. || Captain Otto: What did it say? || Bob: “Nice digging.”"),
  h("The hotel", "Bob: They gave me a room with a view of another room. || Lord Edworthy: And who was in that one? || Bob: A cat. We waved. It was a mirror, but I didn’t like to say."),
  h("The orchestra of kettles", "Bob: Forty kettles, all nearly boiling. || Death: What did they play? || Bob: The bit just before. Then everybody had tea."),
  h("The cartographer’s cat", "Bob: I met a cat who walks on the maps while they’re wet. || Captain Otto: So that is where the islands come from. || Bob: She says you’re welcome."),
  h("The unfinished wall", "Bob: There’s a wall with a bit missing and they’ve all agreed to leave it. || Dan: What comes through? || Bob: The afternoon, mostly. And me."),
  h("The sock puppet", "Bob: Somebody left a sock on a post, and everybody who went past gave it something. || Mike: Like what? || Bob: Buttons. A tie. It’s the mayor now."),
  h("The sundial", "Bob: The sundial had stopped. || Roger: It was night. || Bob: That’s what I told it. It was so relieved."),
  h("The way back", "Bob: I couldn’t find the way back, so I sat down and thought about supper. || Robert: And that worked? || Bob: My feet knew. They were hungry as well."),
]

/** Going back to the five places from the show, four times each before they come round. In the order she first went. */
export const RETURNS: ReadonlyArray<readonly Happening[]> = [
  [
    h("Pirate Bay, on a quiet day", "Bob: I went back to the door on the island. Somebody’s put a mat outside. || Captain Otto: What does it say? || Bob: “Mind the axe.”"),
    h("A new key", "Bob: There’s another key in the sand at Pirate Bay. I tried it. || Mike: Did it fit? || Bob: It fitted the sand."),
    h("The crab", "Bob: A crab’s moved in next to the cube door. || Roger: Is it guarding it? || Bob: No. It’s knocking. It’s got a very nice knock."),
    h("Low tide", "Bob: The sea had gone out at Pirate Bay, so I went to see where. || Captain Otto: Where does it go? || Bob: It just has a sit down. Same as us."),
  ],
  [
    h("The pools at night", "Bob: I went back to the five pools. There were five moons. || Roger: There is one moon. || Bob: You weren’t there. They’d all dressed up."),
    h("The jellyfish again", "Bob: The jellyfish remembered me. || Dan: How could you tell? || Bob: It didn’t do anything. It just did it nearer."),
    h("A leaf on the water", "Bob: A leaf landed on the middle pool and all five of them went wobbly. || Robert: Then they’re joined underneath. || Bob: Most things are. I looked."),
    h("The shut chest", "Bob: The chest by the pools is still shut. I sat on it. || Mike: Anything? || Bob: It’s a very good height."),
  ],
  [
    h("Autumn in the candlesticks", "Bob: The candlestick trees were dropping. || Botty: DROPPING? HOW FAR? WHICH ONES? || Bob: Their leaves. I had a lovely roll about."),
    h("The face in the sky", "Bob: Botty’s face was in the sky again over the trees. || Botty: HOW DID I LOOK? || Bob: Big."),
    h("A fair swap", "Bob: I swapped my place in the queue for a place in the shade. || Botty: AND WHAT WAS THE QUEUE FOR? || Bob: The shade."),
    h("The little green one", "Bob: There’s a new candlestick tree. It’s only this high. || Mike: Red or green? || Bob: It hasn’t said. I didn’t push."),
  ],
  [
    h("Back through the phone", "Bob: I went back in through the phone. They were all still talking. || Death: Did anybody look up? || Bob: One did. We had a nice sit."),
    h("The password", "Bob: It wanted to know if I was a robot. || Botty: WHAT DID YOU SAY? || Bob: It showed me nine pictures of a bus. I picked the one I’d sleep on."),
    h("The empty chatroom", "Bob: There was a room with a sign saying three people were typing. || Roger: What did they say? || Bob: Nothing. They were just keeping each other company."),
    h("The advert", "Bob: Something kept following me about, saying I’d looked at a towel. || Lord Edworthy: That is advertising. We should do some. || Bob: I had looked at a towel, though."),
  ],
  [
    h("Three quarters of the way", "Bob: I got a bit further over the glass bridge. There’s lava under it. || Robert: And what did you imagine? || Bob: A handrail. It’s there now."),
    h("The view", "Bob: You can see the whole of Mythtropica from up there. || Dan: What’s it like? || Bob: Gold. All the shadows go towards the sun. I lay down in one and it was warm."),
    h("The paper boat", "Bob: The paper boat was still going round the top of the volcano. || Captain Otto: Who is steering? || Bob: It was folded that way."),
    h("The house that floats", "Bob: I knocked on the little house over the volcano. || Mike: Anybody in? || Bob: They said come in, and I imagined I did. There was cake."),
  ],
]

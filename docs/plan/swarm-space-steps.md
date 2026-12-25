# The Swarm Space steps, and what was tried

25 December 2026, Swarm Space release 0.302. The words in `lessons.ts` and the practice visit in `visitLines.ts` follow this. Try it again when Swarm Space's screens change.

**How:** two to four separate browsers (Chromium, one at phone size) on one computer, running Swarm Space's own code with a private connection server and made-up accounts. The live site was only opened to see that it answers, so nobody real was contacted and no account was made there.

| Step | What happened |
| --- | --- |
| Copy the connect link | It's behind the connection symbol, under **Share connect link**. It stayed the same after reloading, and is different for each account and device |
| Open it with no account | **You’re in!** in about two seconds, as a guest |
| Open it before the friend is there | It says “Connecting to …” and nothing else. It connected by itself once the friend's page opened |
| Buttons after **You’re in!** | **Start exploring**, **Join live chat** (the 3D world) and the friend's profile. None is the private chat |
| Menu, **Chat** | Opens on **Brain Chat · Global**, which is public |
| **Peers**, then the friend | Private messages arrived both ways. Peers lists everyone connected, not only the friend |
| **Mute** and **Block** | Both are there when you press a name in Brain Chat. Their effect wasn't tried |
| **Click to create an account** | Three steps: name and password, network, terms |
| **Settings**, **Security** | The friend was listed as holding the recovery copy straight away |
| Recovery link in a new browser | The account came back with the account password |
| Private project | With **Public Project** off, the friend was invited from **Members** and found it under **Explore**, **Projects**, with its own chat |

**Not tried:** the live site with two people, real phones, two different home networks, voice, the 3D world, a locked wallet (read in the code: private messages wait until it's unlocked), and a guest without an account in a private project.

## For Swarm Space

Nothing was changed there. Two things were seen:

1. **Offline Mode** at sign-up still connects people to others, as it did in 0.258. An account made that way was connected to three others within about 20 seconds.
2. On a copy of Swarm Space run at any address that isn't an official one, the guest link never finishes opening. `guestMode.ts` saves the guest under `me`, while the session reads the name made for that copy's own chain. The official addresses use the plain name, so they aren't affected.

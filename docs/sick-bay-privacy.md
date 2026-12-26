# Sick Bay · privacy review

The implementation plan asks for a review of private storage before the Sick Bay is built. Claude did it on 24 December 2026 by reading the save code and checking a real save in Chromium. It is not an outside security audit.

## Where health notes go

They are saved as `voyage.sickBay`, inside the same encrypted save as goals and stars (AES-GCM, in this browser's IndexedDB). The browser check reads back everything the app stores and finds no health words in it.

| Question | Answer |
| --- | --- |
| Is anything sent anywhere? | No. The app has no server and no analytics. The check fails if any page contacts another address. |
| Can another person using the app see it? | No. Each save stays on its own device. |
| Can someone using this device see it? | **Yes**, if they can open this browser. There is no passcode. The app says so before the Sick Bay is opened. |
| Does the browser remember what is typed? | Autocomplete is off on the fields where health words are typed. A phone keyboard may still learn words. |
| Do device backups hold it? | They may. A full copy of the browser profile holds the save and its key together. |
| Does the rest of the app use it? | Only the player's own reminders appear on the first page. A test checks that entries change no star, treasure, mark or adventure. |
| Can it be deleted? | One entry at a time, all at once, or with **Start again**. The browser may keep old encrypted blocks on disk for a while. |

## What was decided

- Closed until the player opens it, and folded shut on every visit and every page. Since 26 December 2026 its name is at the bottom of every page, never what's in it.
- No ranges, warnings, trends, diagnosis or dosing. Readings are kept as written.
- “Put away” hides a reminder for the day. It isn't recorded as a medicine taken or missed.
- Weight has no entry of its own. “Something else” takes any name and unit.
- A summary starts with nothing ticked, is shown in full first, and is a plain file once saved.

## Your people (added 26 December 2026)

bobdub asked for a place for the people somebody relies on, such as a support worker or therapist, with phone numbers and appointments.

- Name, what they are to the player, phone number, a note, and appointments. All typed by the player, kept in the same encrypted save, and in saved copies.
- These are details of other people, so the same warning applies: somebody who can open the app here can read them.
- Pressing a number hands it to the phone's own dialler. The app never rings or contacts anybody, and doesn't record that a number was pressed.
- An appointment is a one-off reminder. The first page shows only the words the player chose, which start as “Appointment”, with no name.
- Deleting a person leaves their appointments in the reminders.

## Risks that remain

1. **The web address is shared.** `bobdub.github.io` is one address to a browser, so any other GitHub Pages site on bobdub's account could read this app's save. Don't publish anything untrusted there. The proper fix is a web address of the app's own, before the public release. Moving address later leaves saves behind, so it is better done early.
2. **Browsers can clear saves.** Safari can delete a site's data after [seven days of browser use without a visit](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). This affects stars as well as health notes. Opening the Sick Bay asks the browser to keep the data, but it may refuse. Since 25 December 2026 the first star asks too, except in Firefox, which shows its own question, so there it waits for a press on the You page or for a copy being saved. Since 24 December 2026 a player can save a copy from the You page. It includes these notes, so it is always locked with a phrase, and the page says so first.
3. **No passcode.** A lock would help on shared devices, but a forgotten one would lose the notes.
4. **Reminders can't ring.** They show only while the app is open. The app says to set an alarm for anything important.

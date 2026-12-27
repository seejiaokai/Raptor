<!-- the report as it came, word for word; the host's own results are in raptor-port/docs/handpass/2026-12-26-better-pending.md -->
Opus 5.6, high thinking, security seat (op) · D:/raptor-work/604/r3 · commit 4368f89d33. My test files are removed and the source is as I found it. Nothing withheld reached me.

**1. `src/engine/unitswitch.test.ts` fails 4 tests as committed (ran it).**
- Nothing is wrong in the app. Its expectations are older than the new words: "his own now —" is now "his own now," and "Nomad · Dentist" is now "Dentist".
- The made-up-days test for people with their own part stops at day 0.
- Line 324 filters on the old dash, so its "same parts in the same words" check compares two empty lists and passes.
- Fix: put a comma for the dash on lines 193, 283 and 324. With only that, 120 of 122 pass, the D4540 numbers among them. Then settle the headings in the "a replacement names both" and "an input's times and its words" tests after finding 2. At line 324 also assert that `said` is not `[]` when there are parts.

**2. WITH THE SWITCH ON: two people's inputs with one title give two lines that do not say whose (ran it).**
- Ranger and Nomad each have a "Dentist" on a published day and both are re-timed.
- Today's lines: "Ranger · Dentist" and "Nomad · Dentist". With the switch on: "Dentist, Start 10:00 → 10:10", twice.
- D4295's picture heads "Planning" by its title, but the app does the same for any titled input of one person, and nothing under it names him.
- Cause: `pendlist.ts` `inputLine`, the `ids.length < 2` branch with `goesOn`.
- Fix: keep the title as the heading. When that branch drops the person, also return `names: [cs(ids[0])]`, so he is named under it as a shared input's people are.

**3. TODAY, SWITCH OFF AND ON: a person the published day never shows can make it pending (ran it).**
- Hex's only tie to Thursday is a request taken off before publishing. Thursday goes out and is signed for the next amendment. Then his CAT changes.
- The day reads "1 pending · Hex · CAT C → B" and the four signatures fall. The amendment prints a face with identical text. D4205 counts printed marks only.
- With the switch on, each such person gets a line of his own.
- Cause: `publish.ts` `dayPeopleAttrs` keeps the marks of everyone in `snap.inp`, requests taken off (`acc: 'r'`) included. By reading, upchits too.
- Fix: skip `r.acc === 'r'` and `isUpchit(r.type)` in its `inp` loop. This changes what is stored and signed over with the switch off, so it is a separate job, not part of this step.

**Checked and right**
- **Switch off:** I ran eca1e0d187's code beside today's on 2,100 made-up days (half with CAT, posting, SXO or brief-setting changes) and every worked case. All identical: items, words, page text, split, "Discard N edits", marked inputs, stored changes, what a signature binds to, amendments and their withdrawal. In `publish.ts` only the switched-on body and one lifted-out helper changed.
- **Switch on, 600 days:**
  - What is stored and signed over is the same as with it off.
  - Never 0 beside a change, and one line per count.
  - The day heading, Board, ⓘ panel and list agree (every tenth day).
  - Person and brief lines match a count of my own. No raw names or codes, and no crash.
  - An amendment stores the number shown with `uv: 2`, reads the same with the switch off, and once withdrawn the same number waits again.
- **The turn:**
  - A day signed with 4 waiting stays signed when the switch goes on.
  - An amendment issued with it off keeps its number and has no `uv`. Withdrawn and issued again, it is counted the new way.
  - Undo and Redo of the brief setting bring back its line, name and time.
  - Two plans each keep their own number and signatures.
  - A callsign change alone reads nothing.
- **Security (D1411):**
  - The one new fact a member reads is who last changed the brief setting, and when. D4293 T7 asks for it, and members can already read settings. The record read is the squadron in view's own.
  - Own-part lines can show a sick-leave kind and remark, which D211 allows.
  - Nobody without a sign-in can open the window.
  - Hostile text in every typed field, callsign, title and remark, and in the opening flight line's code, comes out escaped.
  - There is no new write and no new permission path. `ruleWhoNow` only reads.

**What people meet at the turn (no fault)**
- Numbers move with nobody editing. Slipped flights read lower; days with several CATs or kept warnings read higher.
- A withdrawn older amendment can come back under a different number.
- "Already at the Original" can stand beside "3 pending" when all three are CATs. Today it stands beside "1 pending".

**Breaks no test caught (17 planted in the new code)**
- `dayFaceItems`: `w.cs||warnCallsigns(w)` cut to `warnCallsigns(w)`. By reading, a renamed person in a kept warning would then add false "changed" lines beside any other change. Add this test: a pair with a kept CO-approval warning is published, one of them is renamed, someone else's CAT changes; expect 1. It passes on today's code and fails with the break.
- The order of warning lines in `faceparts.ts` `warnings()`. Cosmetic.

**`pendbefore.ts` can still disagree, but not on everything**
- It caught a break in the load count and one in the OIL fold.
- It missed the printed-day entry and the hidden-warning entry being dropped with the switch off: none of its days has either. `pendprint.test.tsx` holds the first. I did not check what holds the second.

**Not covered**
- A browser, the look and the phone.
- A load pressed through the screen.
- A real reload of a week not on screen, beyond the existing save-and-join tests.
- The other squadron's admin pressing through the window.
- The older part of `units.ts` beyond the made-up days.

FIND 1 | NOT THE APP | src/engine/unitswitch.test.ts
FIND 2 | NO PRESSES KNOWN | only with the switch on, which no shipped build has: an admin re-times Ranger's "Dentist" and Nomad's "Dentist" on a published day and opens "2 pending"
FIND 3 | TODAY | an admin ; Edit Schedule, then Quals ; take Hex's only request off Thursday, sign and publish Thursday, change Hex's CAT on Quals, open Thursday, which reads "1 pending" | D4205: breaks it
FIND 4 | NOT THE APP | src/ui/pendprint.test.tsx

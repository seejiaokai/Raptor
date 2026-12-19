**Fable 5.2 (claude-fable-5-2), fresh and blind; effort as the host set it (the brief asks for high). Not opened:** any `2026-12-19-spent-lines-step2-*` file (none is in my copy), anything under `D:/raptor-work/477/` outside `r/fable`, the other reader's report, `HANDOFF.md` (searched by file name only, nothing printed), the commit message bodies (subjects only: "change", "base"). Read-only throughout: no file changed, nothing committed, no helpers, no test suites.

Method: every changed line read against the line it replaced, the full rows of the rulings it cites, the two 18 Dec searches, the closed backlog items, and the app's source and tests for each "built" claim.

**Result: 1 medium, 7 low. No live rule about permissions, OIL, saved data or the published record is lost.** The six archived rulings are sound.

## Findings

**1. MEDIUM — `scheduler.md` line 141 (the "Every warning the app writes reads on its own" line): "short and concise" is gone.**
- Failure: a chat writing a new warning line reads "who, which items, their times and why, in plain words" and writes a full sentence. Nothing on the page now says warnings are kept short.
- Cause: the old line said "short and concise — 'Conflict', not …". The rewrite kept the word choice and dropped the requirement. D2048 is his own correction, and D2070's row says "short and concise stands". The page no longer holds the word "concise" anywhere.
- Replace "…and why it is a problem, in plain words, so he need not look at the schedule." with: **"…and why it is a problem, in plain words, short and concise, so he need not look at the schedule."** (The line goes from 553 to 572 characters.)

**2. LOW — `scheduler.md` line 138: D1537 restated without its context.**
- Failure: "The original rules engine stays word for word" now opens the section that orders engine changes. A builder of a ruled engine change can read it as "do not edit the engine" and stop to ask, or build round it. The old line never stated this as a rule; it only cited D1537 beside the review.
- Cause: D1537's clause lifted out of its strict-checking sentence (the general page keeps that context).
- Replace the first sentence with: **"The move to strict checking leaves the rules engine copied from the original word for word, its strict checks switched off, protected by the original app's 728 tests [D1537]. For the review's open findings see [ENGINE-RULES-REVIEW]."**

**3. LOW — `oil.md` line 99: "Republish once for their OIL." reads as an order to the agent.**
- Failure: a chat on OIL work takes it as its own step and republishes demo days, or writes a step that does. D54 and the general page say he republishes.
- Replace with: **"He republishes such a day once so they get the OIL they earned."**

**4. LOW — `oil.md` line 94: "Never assume he saw that Saturday."**
- Failure: no Saturday is named before it, so a chat cannot tell which day he did not see. The old words were "the walked Saturday".
- Replace with: **"Never assume he saw the walked Saturday."**

**5. LOW — `scheduler.md` lines 461 and 463: "Its last questions" and "Also under it" now point at nothing.**
- Failure: both leaned on the removed lines that began "Under the amendment look". The section no longer names the amendment look, and the line above is now "On the board as on the week…", so a chat reads "its" as the board's.
- Replace the openings with: **"The amendment look's last questions:"** (461) and **"Also under the amendment look:"** (463). Line 462 then reads on from 461 as before.

**6. LOW — `inputs.md` line 64 and `tracker.md` line 26: "this check" and "this change" have nothing before them.**
- Failure: a chat cannot tell which check his approval covers, or which change each area needs his word for. The Inputs line also no longer says the documents check is eased.
- Inputs, replace the last sentence with: **"The documents check is eased for this page only, on his go for Inputs alone."**
- Tracker, replace the last sentence with: **"No other area's page takes this shape until he says, one at a time."**

**7. LOW — `leave-war.md` line 205: "A desktop draws the whole year on screen and only a few months, drawn while idle, off screen."**
- Failure: reads as "the on-screen part of the year, plus a few off-screen months", the opposite of the contract. The contract is: the whole year while the Leave War tab is showing; a few months, drawn only while he is idle, while it is not. "Only while idle" also lost its "only".
- Replace with: **"A desktop draws the whole year while the Leave War is on screen and, while it is off screen, only a few months, drawn only while he is idle."**

**8. LOW — `scheduler.md` line 104: "His bell's words follow."**
- Failure: can be read as "his bell says the same words" as the seat's reason.
- Replace with: **"His bell's words are on the next line."**

## Notes, no change needed unless the host wants it

- `scheduler.md` 459, "and nothing shows as waiting": true of the app and the amendment look's plan, but no full row says it.
- `leave-war.md` 65, "to the foot in Edge": from the closed [PAGE-FOOT-FLASH] item, not D1961's row. It is a fact, and the reading is marked as one.
- `leave-war.md` 70, "His own highlighted row": D2177's words are "the signed-in person's own highlighted row", which is clearer.
- Outside this change: `scheduler.md` 173 still carries "live 27 Nov 26 (pull request 858), Fable reading after 30 Nov"; a code comment in `raptor-port/src/engine/publish.ts` still cites D2024.

## Checked and found sound

- **Archived rulings** D2025, D1983, D2024, D2049, D2052, D2339: each a one-off, used. Nothing in their rows is left uncarried (D2056, D2005, D2051, D2067 and D2071, D2338, D1537 and the open [ENGINE-RULES-REVIEW] item). No loaded page or rule file cites them; the map and the archive list agree.
- **Design** 92 (the three keyboard details).
- **Inputs** 160–161: the trimmed run, its note in both forms, the greyed button and the shared offer's refusal all match the app's words.
- **IT flow guide** 22 and 28.
- **People & accounts** 71.
- **OIL** 94 and 99 apart from findings 3 and 4. D54's "leave it" is kept.
- **Leave War:**
  - 65–66: "is to be fixed" rightly gives way to the declined cure, marked as the agent's reading; his acceptance is not stretched beyond the few frames above the bar.
  - 69–71: the ring, the tint and the five departures.
  - 124: the award editor.
  - The auto name, the below-zero line and Approvals scrolling moved under the right "Built" headings, and each is in the app with a test.
  - 193: the pinned corner.
  - 225: "+ New period" first in the list, built.
  - 299: the build order.
  - 312: set hours. Across noon is built; wholly inside one half is still not; "exactly noon" is marked as an open reading.
- **Scheduler:**
  - 104 apart from finding 8, and 110–111.
  - 123: the look-ahead.
  - 142–152: the conflict line, the Logic note, "Illegal seat", the Legend, "Tight turning", the assumed landing. Every quoted sentence matches the app or its tests.
  - 168 and 187: the pending list's two OIL sentences match the app.
  - 305–306.
  - 446: the crew-rest example matches the tests.
  - 451: the board's late-request mark matches the styling — line only while waiting or newest, words coloured once older.
  - 458–460, 464–465 and 468: the amendment look's lines agree with each other, with the Settled line 306 and with the [SEL-JUMP] lines 192–194. "Changed in" and the members' look back are rightly stated as the open job; neither is in the app.
  - 492: the delete list's notes.
  - 495.
- **Still marked "not built" and truly not in the app:** the SANS mismatch bell line (110) and the Leave War's month line.
- **Names that exist:** the design page's top-bar section, the grid contract's section, the IT guide's README section, the OIL walk sheet and spec, and the three backlog items named.
- **Length:** every new line is under 600 characters.

Rulings: none this session.

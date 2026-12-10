# G1's fix round — nine items from the blind reads and the builders: the builder's report (chat 325, 9 Dec 26)

The brief: the coordinator's fix-round prompt (chat 325, `D:/raptor-work/325/g1-fix-builder-prompt.md`), over the four G1 reads
(`2026-12-09-msq-guard-g1-read-{astra,fable,opus,security}.md`, Astra's first-run claims), G1-6a's stop and G1-6d's stop.
Built by a fresh Opus 5.5 on `claude/msq-s1-guard-6ae5e1`, in `D:/raptor-work/chats/guard-323`. Nothing pushed. No G1-5 file
touched.

## Status

**All nine: READY FOR INDEPENDENT REVIEW** — eight reproduced red first and fixed; item 7 (comments) done in part, its
formal reading tags **STOPPED** (below). F6 (item 8) reproduced in jsdom, so built as Fable worded it. No claim was a false
positive.

## What it does now, in plain words

1. **The Tracker's Ctrl+Z and Delete** do nothing while any "Discard what you typed?" card stands — a squadron pick's, the
   view switch's, Logout's — not only one the Tracker asked itself. Before, Ctrl+Z undid a chart step behind a pick's card,
   and Delete raised "Delete these … events?" behind it. Once the card is answered they work as before.
2. **Keep editing brings the form's own floating window in front.** Inputs or SANS calendar settings half typed, its
   "Calendar…" pressed, then a pick: Keep editing used to give the keys to a box hidden under the Calendar (on his iPhone
   the Calendar fills the screen). Now the settings window comes in front first. The Calendar stays open.
3. **Keep editing from the ☰ menu** no longer loses the form again: the menu's closing used to put the page's old scroll
   back after the form had been brought into view. Now the menu closes first, then the form is brought into view.
4. **The event window** counts its preset buttons and its Kind buttons by what they show: an already-lit preset pressed
   again counts nothing (it counted two, so a pick asked for nothing changed); another preset pressed counts one; the
   kind "Other…" carries in from a preset is not a second box; a kind chosen is.
5. **The Tracker's Export window** counts as a form ("Charts", "Students & courses", the syllabi ticked): with two changed a
   pick, the switch, the bell and Logout ask first, the card naming "Export". Before, both choices went with nothing asked.
6. **A door's card names the OIL tracker's two forms apart**: the credit bar in its own words, "OIL credits · Cinch", the
   award editor "OIL tracker", both when both hold two boxes — as the tracker's own card already did. One box in each
   still closes quietly.
7. **Comments** that called a builder's or a row's reading his rule now say whose words they are (details below).
8. **Logout's Discard** closes what it named the way every door does: a preset name emptied with the caret in it is dropped
   silently, never "An event type needs a name" said while he signs out.
9. **"Default window" and Admin → Data's two clear forms** now close at every squadron door, so a pick, the view switch and a
   bell line on the same page ask first at two boxes. Before, with "Default window" changed on 142, a pick of 149 kept 142's
   draft in the editor — reopened on 149, its Save wrote 142's figure into 149's own setting (reproduced: 149's Weeks
   ahead became 4). Now the editor closes at every door, one box changed or two, so no Save can carry one squadron's
   draft into another. A clear form asks too, where it was lost with nothing said.

## Changes, item by item (commits)

| Item | Commit | What changed | Its tests |
|---|---|---|---|
| 9 | `c8b6a3849`, `60abe5fb1` | `ui/guard.ts` the three rows in "Add a person"'s shape (`counts: 'row'`, `where` their page, `handed` close, `report`), in the order beside the Admin rows; `ui/InputsPage.tsx`, `ui/AdminPage.tsx` hand them over through `useGuardOpen` (each clear row named in its own call, for the roll-call); the test kit's openers (A2) | `msq-guard-discard-defwin.test.tsx` +13 |
| 6 | `5e5c33e72` | `state/guard.ts` `FormCount` gains `parts` and `name`, `warSheetCounts` reads the parts, the sheet still found for each; `leavewar/ui/OilTracker.tsx` hands its two forms as parts, the bar's words as its name; `ui/discard-names.ts` prints a given name as given; `ui/guard.ts` passes it | `msq-guard-discard-oil.test.tsx` +4; two of its tests and the four OIL tracker tests of `g1-sheet-count-b` re-pointed (two forms apart, D3413 144 A named) |
| 4 | `2ea8e28e8` | `leavewar/ui/EventSheet.tsx` the count by what each control shows; `kindAt` — the kind the app last put in the Kind row | `g1-sheet-count-b.test.tsx` +5; "a preset picked is a box" re-pointed 2 → 1 at "Other…" (Astra's correction, D3364 Q-B named), a kind chosen still a box |
| 1 | `c1c6bcf57` | `tracker/role.js` `trackerCardStanding` (the app hands in its reader); `ui/trackerdiscard.ts` hands it in; `tracker/app/core.js` both key handlers consult it | `msq-guard-discard-tracker.test.tsx` +4 |
| 5 | `798fe45e7` | `tracker/components/Modals.jsx` Export reports its count (`useTrkFormCount('copyOpen', …)`), its window named "Export" for the card (`aria-label`); `ui/guard.ts` `TRK_FORM_EL`; `formcount.js` head | `msq-guard-discard-tracker.test.tsx` +3 |
| 2 | `1c6de3a8f` | `ui/DiscardCard.tsx` keepEditing brings the form's `.floatwin` forward (`winorder.ts bringForward`, committed at once) before measuring | `msq-guard-discard-float.test.tsx` +3; browser cases with item 3 |
| 3 | `511771ee0` | `ui/DiscardCard.tsx` keepEditing closes the ☰ menu it was asked from first, committed at once | `e2e/msq-guard-discard.spec.ts` "G1-fix on his iPhone": item 2 × 2 (Inputs, SANS), item 3, item 3's pin |
| 8 | `e63cc2133` | `ui/guard.ts` `closeAsADoor` (the focused box left first, in the closing mode); `ui/logout.ts` closes the named forms and the unchanged Input window inside it | `msq-guard-closeopen.test.tsx` +1 |
| 7 | this report's commit | comments only (below) | — |

## Failing-first evidence

Logs in `D:/raptor-work/325/gfix/`.
- **9** (`i9-red-old.txt`, the final file on the old `guard.ts`, `InputsPage.tsx`, `AdminPage.tsx`): 12 failed — "no card"
  at the pick, the switch and the 149 bell line; "the editor closed at the pick: expected true to be false" (the Save
  drawn on 149). 1 pin passed both ways (a bell line of 142 itself: no door, the draft kept). Scratch proof before it: 149's
  setting became `{weeks: 4}` after the reopened editor's Save.
- **6** (`i6-red.txt`): 2 failed — "expected 'OIL tracker' to be 'OIL credits · Drifter'", and "'OIL tracker' to be 'OIL
  tracker · OIL credits · Drifter'"; 2 pins passed (the editor alone at two; one box each, no card).
- **4** (`i4-red.txt`): 3 failed — Astra's case [2] for [0]; another preset [3] for [1]; "Other…" [2] for [1]. 2 pins passed.
- **1** (`i1-red.txt`): 3 failed — "no step undone: expected 210 to be 211" at the pick's card and at Logout's; "no question
  behind the card" at Delete. The pin passed.
- **5** (`i5-red.txt`): 2 failed — "expected null to be 'Export'"; Keep editing not drawn. The one-box pin passed.
- **2** (`i2-red.txt`): 2 failed in jsdom — "expected 'days' to be 'inputsset'" / "'sansset'"; the pin passed. In the browser
  (`e2e-red2.txt`, item 2's two lines taken out): both failed, "the settings window in front"; pictures
  `walks/g1-fix/item2-RED-old-code-phone-{inputsset,sansset}.png` — the Calendar over everything.
- **3** (`e2e-red3.txt`, the browser, old code): failed — "Initials in view after the menu's cleanup: null" (the form off the
  screen); picture `walks/g1-fix/item3-RED-old-code-phone.png`. Fixed: `item3-kept-phone.png`, the form in view, Initials
  holding the keys.
- **8** (`i8-red.txt`): failed — "no sentence said while he signs out: expected ['An event type needs a name'] to equal []".

## Item 7 — the comments, and where I stopped

Done (no behaviour change):
1. The Leave War's picked-days panel at an Undo (`state/guard.ts` goesAt, `ui/guard.ts` above CLOSES_ON_REMOVAL,
   `leavewar/ui/Sheet.tsx` goesAt, `leavewar/ui/SelectSheet.tsx`): "his rule, card 154 part 1" → his D3413 (an Undo or Redo
   that would close the form asks first), drawn for the panel on card 154 part 1 — a picture with no ruling number.
2. Escape's card from the ✕ (`ui/FloatWindow.tsx` head and its `asks` line, `ui/trackerdiscard.ts`): at the ✕ pressed his
   D1626 (and D3364); at Escape "as D1626's row words a key that presses no control, not his own words".
3. `state/doorwait.ts` 3a: Q-I ruled for Logout by D3413 138 A; at other doors told on his page and not contradicted, as
   D3413's row records it.
4. `ui/guard.ts` `helpbug`'s why split: reading 6 is his D3442; no squadron door closes it because Help is on every squadron
   (his D2381) and his D3349 asks only where a form would be lost.
5. `ui/HelpPage.tsx`: the Category kept after Send report is named the builder's choice (G1-3b), not D3442's words.
(6 — the two D3101 marks — G1-5's, untouched.)

**STOPPED — the formal `READING D<n>` tags.** The readings check (`npm run readings`, inside the document check) fails a
`READING D<n>` tag unless that ruling's full row carries a `READING, OPEN` mark, and fails free words like "agent's reading"
on added lines with no tag. None of D1626, D3413 (Q-I), D3442 (Help's Category after Send) or D3364 carries an open mark,
and the rulings files are not mine to change. So I reworded honestly (above) instead of tagging. **Owed to the
coordinator:** record an open mark (or put it to him) on D1626 (Escape's card from the ✕; which questions are "similar"),
D3413 (Q-I at doors other than Logout), D3442 (Help's Category kept after Send), and D3364 (item 4: the kind carried in at
"Other…" not counted — applied from D3364's told "a box the app fills itself is not counted"); then the tags go in.

## Item 8 — walk scenarios for the coordinator (exact steps)

- **Fable's F6** (built, as it reproduced; still worth one look on the phone): his iPhone (402 × 874). Leave War → ⚙ →
  Events… → Edit presets. In the add row type a name ("Stand-down") and a short form ("SD"). Tap the first preset's name
  box, clear it, leave the caret there. ☰ → Logout → the card → Discard. Expected: no "An event type needs a name" seen, the
  presets window gone, signed out (or the Tracker's question); the first preset's name as it was. Disproof: the sentence
  flashes, or the presets window stands over the next screen. Also from an event's own "Edit presets" (an event already on
  a day → its window → Edit presets): the same.
- **Fable's ranked 5**: a desktop. Tracker → an event's "✎ Edit details" → change Hours and Crew → click the dark surround:
  the card at the window's top right corner. Click the dark surround again. Expected: one card, still standing, the window
  as typed. Disproof: two cards, the window closed, or the card gone with the window open (Fable read that the second click
  answers the first card Keep editing and raises a fresh one — harmless, but look for a flicker or a lost caret).
- **Fable's ranked 6**: his iPhone. Admin → Users → "Add a person", type Bandit / BK; scroll down until the form is off the
  screen; ☰ → Inputs → the card. Now tap a button in the page body behind the card (a person's row). Expected: the tap
  answers Keep editing — the menu closes, the form comes back into view with the caret in Initials — and nothing else acts
  (no row opens). Disproof: after the instant scroll a different control takes the tap (a row opens, or another page
  shows).
- **Astra 3 / 4** are browser cases now (`e2e/msq-guard-discard.spec.ts`, "G1-fix on his iPhone"); one look each on his
  iPhone is still owed by the walk.

## Checks, with real counts

All from `raptor-port`; logs in `D:/raptor-work/325/gfix/`.

| Check | Result |
|---|---|
| Each item's new tests, alone | PASS — 9: 31 of 31 (defwin file); 6: 26 of 26 (oil file); 4: 25 of 25; 1 and 5: 32 of 32 (tracker file); 2: 37 of 37 (float file); 8: its case |
| Item 9's neighbours (64 files naming the three forms, InputsPage, AdminPage, and the readers) | 1743 passed, 1 failed — `edit-rights-readers` (HEAD's own, G1-5's `UsersPanel.tsx`) |
| Item 6's neighbours (22 files naming the OIL tracker, the war's counts, the names) | before the re-points: the four OIL tracker counts of `g1-sheet-count-b` (re-pointed since) and `msq-guard-open` A2 (item 9's openers, added in `60abe5fb1`); A2 then 83 of 83 |
| Every `msq-guard-` unit file (src/ui, src/state) | PASS — 41 files, 1635 passed, 10 to-do |
| The Tracker's tests by path filter (src/tracker), the event and count files, trackerdiscard | PASS — 50 files, 867 passed |
| Under the checks lock: `npm run build` | PASS (type-checks) |
| Under the lock: `npm run smoke:tracker` | PASS — 472 passed, 0 failed |
| Under the lock, port 4311 (free): `e2e/msq-guard-discard.spec.ts` whole | PASS — 43 of 43 (the four new G1-fix cases among them) |
| `npm run lint:changed` | PASS — "no new finding" (under the lock) |
| `npm run docsize` | PASS — "docsize OK — every record accounted for" (sizes over, deferred by D29, as before) |
| `npm run readings` | exit 0 — nothing new named on this build's files |
| The full unit suite | NOT RUN, as briefed |

## Readings (the builder's — none is his rule)

1. **Item 9:** in "Add a person"'s shape the three forms close at every door at any count — an unchanged or one-box "Default
   window" editor closes at a pick, the switch or a bell line (quietly), a clear form goes back as it opens. This is what
   keeps 142's draft off 149's Save.
2. **Item 9:** a bell line of the same squadron on the same page is no door: nothing asked, the draft kept (pinned).
3. **Item 6:** the bar named by its own words, the editor by the window's head, editor first — as the tracker's own card.
4. **Item 4:** a preset's own name typed is the preset's (one box, the Name); the preset row counts once pressed or lit by
   the Name; the Kind row only while shown under "Other…", against the kind the app last put there.
5. **Item 5:** Export's three boxes — Charts, Students & courses, the syllabi ticked as one control; named "Export".
6. **Item 1:** the Tracker's keys stand aside under any card on the page, whichever press asked it.
7. **Item 2:** only Keep editing brings the window forward; the Calendar stays open behind.
8. **Item 3:** Keep editing closes the ☰ menu itself, a moment earlier than its own handler would.
9. **Item 8:** Logout's Discard drops a refused value silently, as every door does (D2825).

Ruled, cited: D3349, D3364 Q-B, D3413 (137 A, 138 A, 140 A, 142 A, 144 A), D3436, D3442 readings 2, 6, 13, 16, D3446, D2825,
D2381, D1626.

## Open items

1. **Item 7's reading tags** — owed to the coordinator (above).
2. **Export's own surround and Escape** do not ask yet (his D3413 140 A: ✕ and Escape ask on every window). Counting it
   (item 5) makes it a form, so the Tracker's way-out asking (`closeAsking`, as G1-6b built for the other three) is owed —
   not built: outside the brief.
3. **The event window's two forms at a door** (the event's draft and the presets' add row) are still one count, named once
   by the window — the same shape item 6 fixed for the OIL tracker; not built, not in the brief.
4. G1-6d's open items 2–4 unchanged (Keep editing cannot bring Admin's Data section, or a "Default window" behind the
   SANS/Medical tab, into view; the narrow Calendar's Month tab).
5. **Reads owed:** Astra and a fresh, blind Opus on the finished code; Fable on his standing call for this build's checks.
   No new words a person reads but "Export" on the card's grey line (the window's own heading).

```
Status: READY FOR INDEPENDENT REVIEW (items 1-6, 8, 9) | item 7 done in words, its READING tags STOPPED (owed marks)
Changes: the table above
Checks: the table above
Open items: five, above
Readings: nine, above
```

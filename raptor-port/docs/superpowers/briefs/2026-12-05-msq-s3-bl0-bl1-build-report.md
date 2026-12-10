# The bell section, steps BL0 and BL1 — the builder's report

Chat A282's builder (a fresh Fable helper), 5 Dec 26, branch `claude/msq-s3-bell-282`, cut from `f7bc18d96`. The spec:
the step-0 read, `2026-12-05-msq-s3-step0-fable-read.md` ("BL1 exactly", F1–F5), over the plan
`../plans/2026-11-25-msq-pick-guard-build1.md` §19.5, §19.13, §21.3. His rulings: D2731 (the go), D2624, D2638, D2639,
D2652 N1 a and N2 b, D2730 Q1, D2319, D2630, D2198, D2321, D2649.

**Status: READY FOR INDEPENDENT REVIEW.** Nothing here was reviewed or walked by its builder. **Nothing was looked at in
a real browser** — no build, no preview, no browser test was allowed in this run (the checks lock was another
chat's). Every statement below about how the bell LOOKS is from the stylesheet and the markup, not from a picture.

## The commits

| Commit | Step | What |
|---|---|---|
| `53dee3489` | 0 | the step-0 read filed in the repo; one block under the plan's §21.3 |
| `598d582c6` | BL0 | the pins: 23 tests of today's behaviour, seen passing, no source touched |
| `8669721e9` | BL1a | the number first on every line, a named man's home number, the Show row home first |
| `6c4f2ee7d` | BL1b | the colours, each squadron's starting slot, the one colour reader; the grey mark of a bell with no Show row put back; `topbits.tsx` split |
| (this commit) | — | this report, and its line in the file map |

All pushed to `origin/claude/msq-s3-bell-282`. Nothing merged, no pull request opened by this builder.

## Step by step

### Step 0 — built
The read copied byte for byte under a two-line head (checked by comparing the bytes after the head); the block under
"### 21.3" with F1, F2, F3, F6, F9 in short. Nothing else in the plan changed.

### BL0 — built: 23 pins, each seen passing on the code before BL1
`src/ui/msq-s3-asis.test.tsx` (13) and `src/ui/msq-s3-asis-later.test.tsx` (10). Every one "pin, seen passing".

| File | Test | |
|---|---|---|
| asis | an unread line lights it; "Mark all read" puts it out and the button goes | pin |
| asis | a line of a squadron switched off under Show is neither listed nor lights the bell; switched on, it is there unread | pin |
| asis | his own account's line opens nothing — read, the list stays open, the page and the squadron stay | pin |
| asis | a posting's line of a squadron he plans opens that squadron's Admin → Users — entered, read, the list closed | pin |
| asis | "Mark all read" reads every line listed, of every squadron shown — never a line of a squadron switched off | pin |
| asis | "↓ N more": counts the lines not wholly in view, in those words; none when all are in view | pin |
| asis | a Show press is saved as his own choice, kept past a sign-out, never an Undo step | pin |
| asis | who gets the Show row — Saber every squadron, Hunter his home and the one he plans | pin |
| asis | no Show row for Kestrel, Mako, Osprey, and Ranger who only views two others | pin |
| asis | a line of each kind reads as `noticeWords` gives it (ten kinds) | pin |
| asis | the words themselves — a posting, a Plan given, his own account's line, an input he was added to | pin |
| asis | the stylesheet paints an unread dot with the app's accent `#3BC6E8`, and no other rule colours the dot | pin |
| asis | the dot drawn on a line carries no colour of its own | pin |
| later | a new bug report lights every admin's bell, whatever his squadron or Show buttons, and no member's | pin |
| later | the admins' list — newest first, category, when, who; no squadron number on a row | pin |
| later | ONE admin opening Help puts the bell out for EVERY admin | pin of today — **BL4 replaces it** (D2731 Q5) |
| later | a member sees only "Your reports", no number; a report outlives a sign-out | pin |
| later | Hunter on 142: a button "Hunter · Admin"; the menu's line and "Switch to the member view" | pin |
| later | Hunter on 149, which he plans: the same | pin |
| later | Hunter on 150, which he only views: STILL a button, the menu still offers the switch | pin of today — **BL3 replaces it** (D2628 C7, D2655) |
| later | the member view: "Hunter · Member", a button back; Ranger plain words, no switch | pin |
| later | 149's PLANNED BY offers "Hunter" by callsign alone; the closed box reads "Hunter"; a plain select | pin of today — **BL3 replaces the name's words** (D2628 C8) |
| later | a published 149 day signed by Hunter prints "Hunter" alone in its Signed line | pin of today — **BL3 replaces it** (D2731 Q7, drawn first) |

Found while writing them: the bell's lines are one list in memory that the test world does not empty between tests,
so a file's made lines leak into its next test. The four new bell files empty the list before the world's set-up
(registered ahead of `withThird()`). Not fixed in the world — it is not this step's file.

### BL1a — built: the number, the home number, the Show order
- **When numbers show:** only while his Show row has more than one squadron switched on (`state/bellsqn.ts bellShown`).
- **The line's own number:** every listed line not about his own account wears its own squadron's number — his home's
  too, whichever squadron is picked — in the mark's own box, moved to the start of the title row: after the unread
  dot, before the bold name, nothing before the box, 7px after it (the drawing script's measures).
- **One column:** as wide as the widest number box the list shows, each number centred. Built WITHOUT measuring by
  script: each line's column stacks every shown number once, unseen (`.bl-sqw`, the same box), under the one it shows,
  so the browser sizes every column alike.
- **His own account's lines:** the column's place, empty (the unseen numbers alone).
- **A name's home number:** a Plan line (`sqplan.who`) about a man whose squadron is another than the line's wears
  his home number in the same box straight after his name. `BellList` works it out (`state/belltap.ts lineHome`); no
  writer of a line changed, `state/notices.ts` untouched. **Builder's call:** his home is read on the line's own day.
- **One squadron switched on:** no number, no column, no home number — even where the one left on is not his home.
- **A bell with no Show row at all — left as today, on purpose:** no column and no home number (Kestrel reads "Hunter /
  Given Plan of 149", no "142"), and the one mark such a bell has today STAYS: a line of another squadron than his
  home keeps its grey number after its name (D2202 as built), never coloured. The step-0 read says "otherwise today's
  bell: no number" in one breath; for this one case the two halves differ, so the uncertain piece was left as it is
  and pinned (question 2). **BL1a's commit dropped that mark; BL1b's put it back** — the BL1a commit message's "reads
  no number now" is out of date.
- **The Show row:** home first, then by number, through `squadronOrder` (F1).

| Test (`src/ui/msq-s3-bell.test.tsx`) | Seen failing |
|---|---|
| V21 Saber, Show 142, 149, 150 on: each line starts with its own number, his home's too; one column | yes — no column was drawn (`col: null`) |
| V21 the same whichever squadron is picked | **green before** — it only says "the same at each pick"; both wrong alike before |
| V21 his own account's line: the place kept, empty | yes — no place |
| V21 Hunter: 142 and 149 numbered, no line of 150 | yes |
| V21 a Plan line of 149 about Hunter: 149, Hunter, 142, the day; words unchanged | yes |
| V21 a man of the line's own squadron wears no home number | yes (the column half) |
| V21 his home is read on the line's own day | yes |
| held reading, pinned as built: "Plan of 149 ended: he moved to 150" wears 150 | written after the code; then seen failing on the bell code of the commit before BL1 |
| V22 Saber: none until a second is on; none again with one left on, even one not his home | yes |
| V22 Kestrel, no Show row: "Hunter / Given Plan of 149", no number | **green before** — it is today's bell |
| pin (left as today): Ranger, no Show row, named in a 149 input — the grey "149" after its name, no column, no colour | pin, seen passing on the bell code of the commit before BL1 (question 2) |
| V22 a man WITH a Show row and one squadron on: no number, a line about himself from the other squadron included | written with BL1b; seen failing on the bell code of the commit before BL1 |
| V21b Kestrel, home 149, given Plan of 142: "149 · 142" | yes — read "142 · 149" |
| V21b Mako, home 150, Plan of 142 and 149: "150 · 142 · 149" | yes |

Raw runs: before any code, 10 failed and 2 passed of the first 12 (`bl1a-red.txt`); the finished file of 14 run on the
four bell files as they stood before BL1, 11 failed and 3 passed — the two "green before" rows and the pin
(`bl1-before-all.txt`). Both in the scratch folder named at the foot.

### BL1b — built: the colours, the starting slot, the one reader
- **The recipe** (the drawing script's, `scripts/handpass/n176/draw-r5b-both.mjs`): the number and the edge the colour,
  the edge at .6, the fill at .16. The colour rides the element as one value, `--sqc: R,G,B`, class `sqc`; the
  stylesheet paints from it (`.bl-sqn.sqc`, `.bl-sqns .fchip.on.sqc`). A read line keeps it. The unread dot never
  wears it.
- **The Show buttons:** a button switched on wears its squadron's colour while more than one is on. Switched off:
  today's grey (F5, left out — question 1). One squadron on: no colour anywhere, its button the app's own cyan.
- **The one reader:** `state/sqncolour.ts colourOf(person, squadron, colours handed in)` — a colour handed in, else
  his saved colour (BL2: nothing saved yet, nothing read), else the squadron's starting colour (F2). `BellList` and
  the Show row both ask it. No prop was added to `BellList` for a preview: that is BL2's.
- **`ui/topbits.tsx` split, the same markup:** one line of the list is now its own component (`BellLine`), the list's
  numbers are worked out once a draw (`bellMarks`) and drawn by `NumCol` and `AfterName`. Why: the code check counts
  the either/ors in a component, and it flagged `BellList` as newly too complex (three runs). Lifting the line out did
  not clear it by itself; taking one either/or out of `BellList`'s own body did — so `BellList` sits right at that
  limit, and the next step that adds a branch to it will meet the same finding. No disable comment was needed. The
  pins of what the list draws (BL0) and every bell file passed after the split.
- **The starting colours** — checked against the drawing script's own values, which are the brief's: `COL = { '142':
  '#F28C28', '149': '#D4AF37', '150': '#3B82F6' }`. No difference.
- **Slots past the three:** a hue stepped by the golden angle (137.508°) from green (150°), skipping any hue within
  15° of the three drawn ones, at 75% strength, lightened from 56% until the number reads on its own tinted box over a
  hovered line at 4.5 to 1. The first five: 4 `#3BE38F` green, 5 `#D375EB` purple, 6 `#D5E33B` yellow-green, 7
  `#EB7099` pink, 8 `#42E33B` a second green. **He has not seen these.** They are owed to him in this step's look
  (F3: "show the first eight") — no picture could be made in this run.

**What is newly saved, and where.** One field, `slot`, on the squadron's own row, `settings/unit:<id>`: a whole number
from 1, written through the existing command and gate for making a squadron (`unit.add`, `state/units.ts addUnit`):
the lowest slot no squadron reads. The demo's two seeded squadrons hold 1 and 2 in memory, as their rows are;
`src/boot.ts` writes 1 on a shared store's first squadron. `docs/data-schema.md` and `docs/data-model.md` (§Unit, §11)
say so.

**How older data reads — exactly what was done, and why a colour can never shift later.** Nothing is written at
load (a write at load needs a boot hook in files this step may not touch, and is not needed). A stored squadron with
no slot reads one by a single rule (`state/units-model.ts slotsIn`): the slotless rows, in the order of their ids,
take the lowest slots that no KEPT slot holds. A squadron's id begins with the moment it was minted
(`engine/newid.ts`), so that order is the order such squadrons were made — the "made order the store keeps". The ids
are sorted, never parsed. So on his own devices the third squadron he ever made reads blue, the fourth green.
Why it holds for good:
1. a kept slot never changes — the gate refuses any command after which a squadron standing before and after reads
   another slot (`slotBreach`), for anyone, a master admin's hand-made command and a restore included;
2. a new squadron's slot is one nobody reads (the door writes the lowest; the gate refuses a slot another holds, and
   refuses a kept slot that would push a slotless row to another);
3. no door makes a slotless row any more (`addUnit` and the first boot both write one);
4. a slotless row leaves the store only by the Undo of the "+ New squadron" that made it, in the session that made
   it — and the Undo list does not survive the reload that brings this build.
The stored data is demo data in any case (D56).

**The gate, decided from how it treats a squadron's number.** A number is judged by its shape alone and is a master
admin's to change by hand. A slot gets more: (a) written, it is a whole number from 1; (b) no two squadrons kept on
one slot; (c) no standing squadron's read slot changes. A slot may be TAKEN OFF a row only where the row then still
reads the same slot (the test shows it). A hand-made squadron with NO slot still saves (existing tests make such
rows) and reads the next unused.

| Test | File | Seen failing |
|---|---|---|
| V38 Saber: 142 orange, 149 gold, 150 blue, lines and buttons alike | colours | yes — nothing wore a colour (`null`) |
| V38 "Hunter 142" in a 149 line: 149 gold, 142 orange | colours | yes |
| V38 the unread dot: no colour of its own; his own account's line none | colours | **green before** — a twin of BL0's pin |
| V38 a read line keeps its number's colour | colours | yes |
| V38 Hunter: two colours, nothing of 150 | colours | yes |
| V38 one squadron shown: no colour anywhere | colours | yes (its "a second on: colours" half) |
| V38 an off Show button keeps today's grey | colours | yes (the buttons beside it had no colour) |
| the recipe in the stylesheet, number and button | colours | yes — no such rule; again on the stylesheet of the commit before |
| pin: the cyan keyboard ring on a Show button | colours | pin, seen passing on the stylesheet of the commit before |
| pin: the number's box — size, type, corners | colours | pin, seen passing on the stylesheet of the commit before |
| nothing glows | colours | first written so it passed with no rule there (a fault of the test); fixed, then seen failing on the stylesheet of the commit before |
| V41 142 orange, 149 gold, 150 blue | colours | yes — no slot reader |
| V41 a fourth, a fifth colour; a lower number made later moves nobody's | colours | yes |
| V41 the same for everyone, in a second session | colours | yes |
| V41 sixty slots, sixty colours, each 4.5 to 1 or better | colours | **its code was written before it** — seen failing twice by breaking the code on purpose (the hue step set to a full turn: 4 colours of 60; the lightening switched off: slot 5 at 3.4), then restored |
| a colour handed in wins; a bad one passed over | colours | yes |
| a squadron not in the store has none; nobody signed in reads the starts | colours | yes |
| the door (6 tests): slots 1, 2, 3; the next the next; a lower number moves nobody; a reload; Undo frees a slot; none for a squadron not there | slots | yes — all 17 of the file failed before any code |
| a row stored before slots (5 tests): the one rule; a later squadron goes above; a slotless first squadron reads 1; the row's own check; `slotBreach` | slots | yes |
| the gate (6 tests): a slot another holds refused; control saved; a slot changed refused while a number changed is saved; two swapped refused; a slot not a whole number refused; control: a slotless hand-made row saves | slots | the four refusals seen failing a SECOND time with the door built and the gate not ("expected true to be false") |
| the first eight by value; what each measures; this world's three | startcolours | value pins, written after the code; two seen failing on placeholder values |

Totals: 6 new test files, 74 tests — 23 BL0 pins, 14 in bell, 17 in colours, 17 in slots, 3 in startcolours.

## Every existing test changed, and its ruling

| File | Change | Ruling |
|---|---|---|
| `src/ui/msq-bell-show.test.tsx` | "he presses 149 …": its title and one assertion said "142's stays unmarked"; now "142's wears 142 too" | D2624, D2638 (F4) |
| `src/ui/msq-bell-show.test.tsx` | "Hunter with Plan of 149 …": one assertion ADDED (his home's line wears "142"), the title says so; nothing removed | D2624, D2638 (F4) |
| `src/state/units.test.ts` | the seeded row's exact shape now carries `slot: 2`; 142's row asserted too | F3; D2652 N2 b, D2731 Q3c |

F4 named two assertions pinning the old rule; only the first failed. The second test never asserted on a 142 line.

## The files changed

Source: `src/state/belltap.ts` (the foot — `lineSqn`, `lineHome`, `lineOtherSqn`, `lineSqnMark`; the header's last
bullet; the one import line), `src/state/bellsqn.ts` (`bellSquadrons`' order, `bellShown`), `src/state/units-model.ts`,
`src/state/units.ts`, `src/state/perms.ts` (`unitRowViolation` and the import line), `src/boot.ts` (one field),
`src/ui/topbits.tsx` (`BellList`, and new beside it `BellLine`, `BellShowRow`'s colour, `SqnBox`, `bellMarks`,
`NumCol`, `AfterName`), `src/ui/scheduler/02-shell.css`; new `src/state/sqncolour.ts`.
**Outside the step-0 read's own list, each needed by F3:** `src/state/perms.ts` (the unit gate — named there as "the
unit gate"), `src/boot.ts` (the first squadron is "made" there), `src/state/units.test.ts`, `docs/data-schema.md`.
Tests: the six new files; the two changed above.
Documents: `docs/ui-contracts.md`, `docs/notifications-register.md`, `docs/data-schema.md`, `docs/data-model.md`,
`docs/file-map.md`, the plan (the one block), the two briefs.
Not touched: every file on the brief's forbidden list; `state/notices.ts`; `ui/topstate.ts`.

## The roll-call list for the walkers — every place the app draws a bell line, a squadron number or a Show button

**The bell's list is ONE component** (`ui/topbits.tsx BellList`), drawn once by the shell. It hangs under whichever
bell is on screen:

| Surface | Desktop | Phone (820 wide and under) |
|---|---|---|
| under the top bar's bell | a menu 348 wide under the bell | a panel as wide as the screen, under the bar |
| under the Scheduler Board's own bell (the board covers the top bar) | the same menu | the same panel |

Each needs: Show with 1, 2, 3 squadrons on; unread and read lines; a hovered line; a long list ("↓ N more" beside
the Show row and "Mark all read"); many squadrons (the sliding row).

**Every kind of line** (the kinds `ui/topstate.ts LINE_KINDS` names) — what it wears while more than one is on:

| Kind | Number first | Home number after the name |
|---|---|---|
| an input's line (added, taken off, cancelled, moved, renamed, remark, deleted, replaces a bid …) | its input's squadron's | must not — it names no man |
| a holiday's line ("N inputs need an OIL answer") | the holiday's squadron's | must not |
| a Leave War line (leave approved, refused, moved; bidding open or closed; "taken back") | the war's squadron's | must not |
| a posting's line, its "taken back", "could not run", and the worked-out "off the manpower" line | the posting's squadron's | **has none today** — see question 4 |
| his SANS reminder ("You're SANS from …") — it carries no squadron | his HOME's (a line with no squadron reads as his home) | must not |
| his SANS line struck or taken back | its squadron's | must not |
| a squadron's Plan line (given, ended, made a member, moved, archived, overseas, deleted, master admin) | that squadron's | **has it**, where the man's squadron is another than the line's |
| his own account's line ("Given Plan of 149: full access to 149 · Saber") | **must not** — the place kept, empty (D2319) | must not |
| a line stored before lines carried a squadron | his home's (D56) | — |
| a line whose squadron is no longer in the store | the place kept, empty — its number cannot be read | — |

Also to look at: a struck name (a SANS untick taken back) after the number; a line with a third row of words.

**The Show buttons:** only at the foot of that list. On, more than one on: coloured. Off: grey. One on: the app's cyan.

**Squadron numbers elsewhere — each MUST NOT wear a squadron colour** ("colour is the bell's alone", §19.13): the
top bar's squadron mark and its Schedules menu; the ☰ menu's squadron button and list; the Scheduler Board's own
number; Admin → Users' grey number by a name; Admin's page title; Help's reports (BL4 adds a grey number); the
sign-off boxes (BL3 adds "· 142" in plain letters); the print and the file names.

## Each departure from a drawing, and why

1. **The column's width is set by the browser, not measured by script** as the drawing script did. Same rule (the
   widest number box), no measuring pass and no flicker. NOT VERIFIED in a browser.
2. **A list in which no line wears a number draws no column** (say, only lines about his own account while two
   squadrons are on). Never drawn; an empty column there would only push the words 7px.
3. **An off Show button is grey** — the drawing script paints it dim in its colour, but no picture shows one (F5).
4. **With one squadron on, its Show button is the app's cyan**, and turns to squadron colours the moment a second is
   on. As the brief states it ("one squadron shown → no colour anywhere"); never drawn.
5. **Not checked against the drawings at all:** the drawing check (D1494) and the side-by-side at his iPhone's size
   and a desktop's could not run here. BL5's, or the walk's.

## Contrast (the design guide §4, "check the pair"; lesson 51's 4.5 to 1)

One theme, dark. The number against its own tinted box:

| Colour | on the list | on a hovered line |
|---|---|---|
| 142 orange `#F28C28` | 5.6 | 5.2 |
| 149 gold `#D4AF37` | 6.3 | 5.8 |
| 150 blue `#3B82F6` | **4.0** | **3.7** |
| the stepped ones, slot 4 on | 4.5 or better by construction | 4.5 or better |

**The drawn blue is under 4.5. It is his drawn colour and was NOT changed** — reported (question 5).

## Questions for the owner — plain words

1. **A Show button switched off (does not hold BL1; goes in its look).** Hunter switches 149 off under Show.
   Today's app: the 149 button turns grey. Built: the same — 149 grey, 142 stays as it is. The other choice: 149
   stays gold, dimmed. Recommended: grey, so on and off read apart at a glance.
2. **A man with one squadron, told a line from another.** Ranger, a 142 member, is named in a 149 input, so a 149
   line reaches his bell. He has no Show buttons. Today that line wears a small grey "149" after its name, so he can
   see it is from another squadron. Left exactly as today: still grey, still after the name. The other choice: no
   number at all for him, since your rule says one squadron shown means no numbers — but then nothing tells him the
   line is not his own squadron's. Recommended: as it is. (Hunter is different: he HAS Show buttons, so with 149
   switched off his bell follows your rule — no numbers, even on a line about himself from 149.)
3. **A move's own line.** Hunter, 142's admin with Plan of 149, moves to 150 on Thu 16 Jul. 149's admins get
   "Hunter · Thu 16 Jul / Plan of 149 ended: he moved to 150". Built: the number after his name is 150 — where he is
   on that day. The other choice: 142, where he came from. Recommended: as built; the words already say he moved.
4. **A posting's line about a man from another squadron.** Only a Plan line names its man in a way the bell can
   read today, so only Plan lines wear a home number. A transfer's posting line that reaches the other squadron's
   admins wears none. Left as today; it comes with the transfer work. No answer needed now.
5. **150's blue is a little hard to read.** The blue you approved measures 4.0 to 1 against its own box; the guide
   asks 4.5. Orange and gold pass. Left exactly as drawn. The small step, if you want one: a slightly lighter blue.
6. **The colours of a fourth squadron and later** — green, purple, yellow-green, pink, a second green — are mine,
   not yours. They are owed to you as pictures in this step's look. Not a question until you have seen them.

## Readings held

| Reading | What was built | Where pinned |
|---|---|---|
| "shows" = the Show buttons switched on (D2654 E9i, the page's Q2) | as answered | V21, V22 |
| does "one squadron shown, no numbers, as today" (D2624) take away the grey mark a bell with NO Show row has today (D2202)? | left as today: the mark stays | the pin in bell (question 2) |
| a man WITH a Show row, one squadron on: no number even on a line about himself from the other | D2624's rule, as V22 states it | V22's second test |
| his home is read on the line's own day | the builder's call the read named | two tests in bell (question 3) |
| an off button's look (F5) | today's grey | V38's off-button test (question 1) |
| one squadron on: no colour on its button | as the brief states | V38's one-shown test |
| the starts past three | stepped hues | startcolours (question 6) |

No ruling was recorded and no number taken: nothing here is his word. No lesson added.

## Checks run

From `raptor-port/`. **How the tests were run, said plainly:** the brief said single test files only. The new files
were each run alone while they were written; the wider re-runs were made as named files in groups of 5 to 20, two
workers at most — never the full suite, never a build. If that was more than the lock allows, it is this builder's
lapse, named here.

The rows marked "final" were run on the code exactly as committed.

| Check | Result |
|---|---|
| `npx tsc -b` | PASS — final |
| the six new files | PASS — 74 tests — final |
| every existing bell file: `ui/msq-bell-show`, `ui/msq-bell-tap`, `ui/bellnotices`, `ui/bellnotices-scenarios`, `ui/msq-guard-doors-bell`, `ui/topbits.wire`, `state/bell`, `state/bell-switch`, `state/multi-sqn-job2-bell`, `state/corelines-bell-moved-admin`, `state/msq-fix3-bell-stale`, `leavewar/m4bell`, `leavewar/msq-bell-audience`, `leavewar/msq-bell-rights`, `leavewar/multi-sqn-fixread4-bells`, `leavewar/multi-sqn-job2-warbell`, `tracker/msq-bell-input-ask`, `tracker/msq-bell-recheck-after-ask` | PASS — final |
| the two source-scan tests (`engine/inputs-readers`, `state/perms-scan`) | PASS — final |
| the guard's roll-call (`ui/msq-guard-rollcall`), the guard's and section 2's pins (`ui/msq-guard-asis`, `ui/msq-s2-asis`) | PASS — final |
| `state/units.test.ts`, `state/perms.test.ts`, `state/accounts.test.ts` (the last two read `data-model.md`), `ui/help.test.tsx`, `src/boot.test.ts` | PASS — final |
| the 61 other test files that make or read a squadron's row (the gate changed) | PASS — run once the slot and gate code was final, BEFORE the grey mark was put back and `topbits.tsx` was split; neither touches a squadron's row. Not re-run after |
| the code check, against this job's starting commit (`node scripts/code-check.mjs --base f7bc18d96 --include-untracked`) | PASS — no new finding, 25 changed files — final |
| the code check as the brief names it, against `main` (`npm run lint:changed -- --include-untracked`) | PASS — no new finding, 20,551 changed files read against `origin/main` (about 14 minutes) — final |
| `npm run docsize` | PASS after step 0, and PASS on the documents of the BL1b commit with this report beside them ("every record accounted for"; it names `HANDOFF.md` and `OUTSTANDING.md` over their sizes, deferred by its own rule, neither touched here). PASS again on this report and the file map as committed — the one change after that run is this sentence |
| `npm run build`, the full unit suite, any browser test, a preview, the drawing check | **NOT RUN** — the checks lock was another chat's |

**There is no browser test of the bell that reads its number or its Show row** (searched `e2e/` for `bl-sqn`,
`bell-show`): none can have broken, and none holds the new look. `e2e/msq-s3-bell.spec.ts` is BL5's.

## Before the walk — what the coordinator needs to know

- **Nothing was seen on screen.** The first look at the built bell is the walk's.
- **`src/state/perms.ts` changed** (the squadron row's gate): the security reader's kind of change (D1411).
- **`src/state/belltap.ts`** is the file the guard rail's KR-4 reworks: this step changed its foot, the header's last
  bullet and the `bellsqn` import line only.
- **The look owed to him:** the bell with 2 and 3 squadrons on, an off button (question 1), the eight starting
  colours (question 6), phone and desktop, beside e3d and e3h.
- `HANDOFF.md`, `OUTSTANDING.md` and the rulings files were not touched: the questions above are not filed anywhere
  but here.

## Odd things outside these steps — found, not fixed

- The test world keeps the bell's lines across a file's tests (above).
- `npm run docsize` took about six minutes on this copy.
- An Undo of "+ New squadron", another squadron made meanwhile onto the freed slot, then Redo: the Redo is refused at
  the gate (two squadrons on one slot) with the generic words. Two master admins and three presses; not built for.
- The Scheduler tick is read from the person in memory: BL0's sign-off pins set it there for Hunter, as an existing
  test does.

Raw outputs: `C:/Users/User/AppData/Local/Temp/claude/s/159373340758/scratchpad/jobB/` (outside the repo, not kept).

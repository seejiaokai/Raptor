# G1's eighth fix round — the presses that are not the bell's lines judge again whether they still stand: the builder's report (chat 332, 9 Dec 26)

The brief: the coordinator's prompt (chat 332, `D:/raptor-work/332/g1-fix8-builder-prompt.md`), filed as [G1-FIX8], over the
three blind reads of fix round 7 (`2026-12-09-msq-guard-g1h-read-{astra,opus,security}.md`, this folder). Built by a fresh
Fable 5.2 (his D2233: a fault a fix meant to close, come back, is Fable's to fix) on `claude/msq-s1-guard-6ae5e1`, in
`D:/raptor-work/chats/guard-323`, from `9ca9240e6`. Nothing pushed.

## Status

**All five: READY FOR INDEPENDENT REVIEW.** Items 1–4 reproduced red first; none was a false positive. Item 5 adds premises
to older tests. Item 6 (O1) not changed, as briefed — its one line is below.

## What it does now, in plain words

1. **"Edit on 142 →"**, pressed on 149's Admin → Users with "Add a person" typed — "Discard what you typed?" stands; meanwhile
   the man's move to 150 takes effect. Now Discard keeps "Add a person" as typed and stays on 149. Before, Discard dropped the
   form and went to 142, where nothing opened. The same with unsaved Tracker edits: "Discard them" is now a Stay — the chart
   edits kept. With the man still 142's, Discard goes to 142 and opens his whole row, as before.
2. **The lit bell's access request**, two waiting (an older one for 142, the newest for 149), pressed on 142's Help with a
   report typed; the 149 request answered while the card stands. Now Discard keeps Help as typed and says nothing; 142's
   request still lights the bell. Before, Discard took the 142 request under the same answer — Admin → Users, the report gone.
   **The bell's OIL tap** ran the whole bell again the same way; it is now bound to the question pressed (reading 4).
3. **The Calendar's "Add a period for …" and "Add a leave period for …"**, pressed with "Add a person" typed behind the
   Calendar; a period made over those dates while the card stands. Now Discard keeps "Add a person" and asks for no new
   period. Before, the form went and the Leave War's New-period window opened for dates whose Create then refused.
4. **The bell's bug-report tap** now reaches the page door named as the bell's press, so the standing check in every test
   sees it. Nothing a person sees changes.

## Changes, item by item (commits)

| Item | Commit | What changed | Its tests |
|---|---|---|---|
| 1 | `815e146cc` | `state/pick.ts` — `stands` (`mayRead` and the press's own `still`) and `goneNow`: judged at each place the pick judged `mayRead` — after the card, a save, inside the Tracker's question, before the closing and in its last step; false, its `gone` runs. `ui/UsersPanel.tsx` `editOnPress` hands `still` (the same person, the man still that squadron's own, the admin still its admin) and `gone` (the page drawn again) | new `ui/msq-guard-fix8-stands.test.tsx`, 3; roll-call `PICK_STANDS` +1 |
| 2 | `34cb27cef` | `state/belltap.ts` — `openBellRequest` picks the request once; `requestTap` runs again for that id and squadron only, judged first thing. `ui/topstate.ts` — `oilTap`, the same for the OIL question pressed; `bellTap` no longer calls itself | the same file +4; roll-call +1 (neither run again reaches `newestBellRequest` or `bellTap`) |
| 3 | `40c497cc5` | `leavewar/sync.ts` `openNewPeriod` builds the `still` itself, over any its caller hands: the same person, the same squadron, Create still not refused for these dates (`createWarProblem`) | the same file +4 (both buttons, each with its control); the two `HolidaysPanel` rows "must not" → "hands" |
| 4 | `afe30a704` | `ui/topstate.ts` — the bug-report tap `door: 'bell'`; its `still` also asks the same person | the same file +1 |
| 5 | `4ff204072` | `ui/msq-guard-tap-stands.test.tsx` — six premises: the line unread while the card stands | — |
| — | this report's commit | this report; `docs/file-map.md` | — |

Older tests touched: `ui/msq-s2-u3-edit.test.tsx`, one pin re-pointed (reading 1); `ui/msq-guard-pagedoor.test.tsx`, one
test's dates moved from a covered month to an uncovered one (the checks table says why). Roll-call rows re-pointed to new call
text, kinds unchanged: the OIL tap's three, the bug tap's three, `openNewPeriod`'s three; the pick's Tracker row went from
"its default" to "hands on". No assertion loosened.

## Failing-first evidence

Logs in `D:/raptor-work/332/gfix8/`. One run of the whole new file on `9ca9240e6`'s code (`all-red.txt`): 7 failed, 5
passed (the controls). By item:
- **1** (`i1-red.txt`): 2 of 3 failed — "expected 'u142' to be 'u149'"; with chart edits, `['u142', false]` for
  `['u149', true]` (142 picked, the edits dropped). The control passed. Green after (`i1-green.txt`).
- **2** (`i2-red.txt`): 2 of 4 failed — the request: `['u142', 'admin', null, null]` (Help gone); the OIL tap:
  `['u142', 'inputs', null, null]`. Both controls passed. Green after (`i2-green.txt`).
- **3** (`i3-red.txt`): 2 of 4 failed, one a button — "expected 'leavewar' to be 'admin'". Both controls passed. Green after
  (`i3-green.txt`).
- **4** (`i4-red.txt`): 1 of 1 failed — the page door was told `[undefined, true]`, not `['bell', true]`. Green after
  (`i4-green.txt`).
- **5**: premises only; they hold (`i5-green.txt`, 18).
- The roll-call's new rows were written with the code, so never ran red; each new check plants its own failures (a caller
  of the pick with no row, a "hands" with no `still` on its call, a row with no reason).

## The shape — what is built in, what is left

Built so that a caller cannot leave it out:
- **The Calendar's dates** — in `openNewPeriod` itself. Both buttons, and any button added later, get the check by calling it.
- **The bell's two own taps** — the run again is the same function with the thing pressed in its arguments; it cannot pick
  afresh.
- **The pick** — judges a handed `still` everywhere it judges the squadron; the roll-call fails a new caller of the pick
  until it says "hands" or "must not, because …".

**Not built — the next step, if he wants the family closed for good.** Make it a rule of the code's types, not of a list:
a call of the page door that opens something after the page (`then`) must hand `still` or a named "always, because …".
Then a missing check does not build. It reaches the helpers' signatures (`openAdminUsers`, `openWarAt`, `openNewPeriod`) and
about 40 direct calls in tests, so it did not fit this round. Until then the roll-call's "must not" rows are the hold, and a
reason there is still only read by people.

## The builder's readings (none is his rule; none tagged in the code)

1. **A right lowered while "Edit on 142 →" waited now picks nothing.** Before: 142 picked, no row opened (the older pin).
   The press is for the edit; with the edit gone he stays on 149. Re-pointed in `msq-s2-u3-edit.test.tsx`.
2. **"Edit on 142 →" gone says nothing of its own.** The page is drawn again, so its own rule closes the man's row and says
   the existing note for a row that changed while open (D2730 Q13) — never a second note from the press.
3. **The access request and the OIL tap, gone on a run again: he stays where he was, nothing said** — as fix round 7 left
   the request. The bell stays lit for what still waits.
4. **The OIL tap is bound too.** It can lose work: with the question pressed answered (or its input deleted) under the card,
   Discard took another input's question — or a request for access that had come in — under the same answer, Help's report
   gone. Seen failing first.
5. **The Calendar's check is Create's own test.** So a period over any part of the dates, or his admin right gone, keeps the
   form; a smaller run of dates is never put in its place. A holiday kept waiting still saves by itself once covered, as built.
6. **The Calendar's check is judged only after a wait**, as every `still` is: a first press with no card goes on as before.
7. **The bug-report tap's `still` asks the same person** (the security read's leftover). No road reaches it today.

## Not changed, noted

- **O1** (a page tab whose page stops being offered while the card stands): not changed. **Today:** Discard drops Help's
  report and runs the tab's press again; the readers' reading is that he then lands on View-only Sched. Not reproduced as a
  real second admin's change: one rough probe (his stored role changed by hand) ended on Edit Schedule with the report gone,
  so the landing page is unconfirmed — only "the report is gone" is seen.
- **Astra's finding 1** (the OIL list's card, which carries the mark of a road with no card drawn yet): not in this round's
  brief; it waits for its drawing.
- `AdminPage.tsx`, `guardnote.ts`, `topbits.tsx`: not touched, not needed.

## Words a person sees

None added, none changed.

## Re-walk steps for the coordinator (phone = his iPhone 402 × 874, desktop = 1536 × 864)

1. *Two admins, or one person on two devices; desktop and phone.* Ranger's move from 142 to 150 saved for tomorrow. Hunter on
   149's Admin → Users: "Add a person" with a callsign and initials typed; Ranger's short row opened under "142"; press
   "Edit on 142 →" → the card. Let the date pass midnight (the walk's clock). Discard. Expected: still 149, "Add a person" as
   typed. With no move: 142, his whole row open. **Needs the clock moved — a walker's script, not a person's hands.**
2. *Two admins.* Two requests waiting: one for 142, a newer one for 149. Hunter on 142's Help, a category picked and
   "KEEP THIS REPORT" typed; press the lit bell → the card; the other admin declines the 149 request; Discard. Expected: Help
   as typed, no "waiting for access" message, the bell still lit. Both left waiting: 149's Admin → Users, "1 waiting for
   access to 149". **Needs two admins (or a second device signed in as another admin).**
3. *One person, two devices as himself.* Hunter with two weekend duties unanswered, on 149's Help with a report typed; press
   the bell → the card; on his other device answer the first duty's OIL question; Discard. Expected: 149, Help as typed, no
   window. Left unanswered: 142's Inputs, that duty's window and its OIL question. **Needs two devices.**
4. *Two admins.* A leave period Jan–Mar 2031 only. Hunter on Admin → Users with "Add a person" typed; the Calendar opened at
   2031; press "Add a period for …" → the card; the other admin makes a period Apr–Dec 2031; Discard. Expected: Admin, the
   form as typed, no New-period window. Again from a waiting holiday's "Add a leave period for …". Dates left uncovered: the
   Leave War with its New-period window. **Needs two admins.**
5. *One person, one device.* Saber with a new bug report lighting his bell, nothing typed: press the bell. Expected: Help,
   "1 new bug report" — as before (item 4 changes nothing seen). **Walkable alone.**
6. *One person, one device — the controls of 1 to 4* (nothing changed meanwhile; Discard goes through). **Walkable alone.**

## Checks, with real counts

All from `raptor-port`; logs in `D:/raptor-work/332/gfix8/`.

| Check | Result |
|---|---|
| Each item's new tests, alone | PASS (`i1-green.txt` … `i5-green.txt`); the new file whole: 12 passed; the roll-call: 80 passed |
| The neighbours by path filter, under the checks lock, after all items — `src/ui/msq-guard-`, `src/state/`, `src/tracker/msq-`, `src/ui/topstate`, `src/ui/Holidays`, `src/ui/holidays`, `src/ui/Users`, `src/ui/msq-`, `src/leavewar/ui/warask` (`final-neigh.txt`) | 379 files: 6250 passed, 1 expected fail, 1 skipped, 9 to-do, **1 failed** — an older pin in `ui/msq-guard-pagedoor.test.tsx` that called `openNewPeriod` for Aug 2026, dates a leave period already covers (a press the Calendar's button never makes). Re-pointed to dates no period covers, with that premise asserted; its file then run alone (`pagedoor.txt`): **41 passed**. The whole filter was not run a second time |
| Under the lock: `npm run build` (`final-build.txt`) | PASS |
| Under the lock: `e2e/msq-guard-discard.spec.ts`, every project (`final-e2e.txt`) | PASS — 62 passed, port 4394 |
| `npm run lint:changed` (`lint.txt`) | PASS — "no new finding" |
| `npm run docsize` (`docsize.txt`) | PASS — "docsize OK — every record accounted for" (its standing note, "OVER by 1634, deferred (D29)", is the branch's) |
| The full unit suite | NOT RUN, as briefed (the coordinator runs it) |

The build, the browser test and the lint ran before that one test file was re-pointed; no app code changed after them.

No browser case was added: every case is held by unit tests that press the real controls in jsdom.

## Lesson for the walks (D1297)

**"When a press waits, ask what it was FOR — the thing, not the kind of thing — and judge that same thing again; a run again
that looks afresh can find a different target."** Filed here for the coordinator to write into the order's §7.11 if he keeps
it. (Not written into the order by the builder.)

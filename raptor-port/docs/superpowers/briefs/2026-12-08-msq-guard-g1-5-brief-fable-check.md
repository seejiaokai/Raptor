# G1-5 brief — the fresh Fable check (9 Dec 26, for chat 325; his D3350)

Read: the brief whole (DRAFT 1); the committed code at **3621d83ed** (the same code as 35c7d6f88 — the one commit between
them changes `HANDOFF.md` only); the People & accounts page l.175–200; the full rows of D3349, D3364, D3413, D3436, D3442,
D3446, D3491, D2821, D785, D1626, D2654, D3350; round four's page and README; round two's card 139; the G1-3 brief (row 6)
and its Fable check F9; the G1-3 report's "F9's two presses"; the G1-6 brief's Revision 2–3 (row E); both scenario lists'
rows for this step. Nothing was run, nothing written but this file. Every line number below is at 3621d83ed.

## Verdict

**Fit to build once F1, F2, F3, F4 and F7 are folded in as a Revision**; F5, F6 and F8–F12 are cheap and should go in the
same Revision. **Nothing needs his word before the build starts.** The design is sound: the one existing ask, no new door,
row 6 placed where F9 put it, the answers carried, row 8's mark moved onto the door's `then`. The code claims are right
almost everywhere (five small line slips and one wrong file line, F8).

What would have hurt a person as written: a Discard answered late opens a row for a man no longer on the list, drops the
first man's typing for nothing and says a "changed while it was open" note about a row he never saw open (F1); and one
press his rule already covers is missing from the roll-call with no cell at all — a Leave War bell line tapped on the Leave
War page over "Selected days" (F3).

**For him, in one small drawn round while G1-5 builds (none blocks it):** row E (Escape), the open row's own head pressed
again with the heading folded over it, and Keep editing when his search hides the row (answers 4, F5, F6). Row 22 and the
Leave War line on its own page join the same list.

---

## 1. The code claims — true, but these

Checked: every `l.` of `UsersPanel.tsx`, `SquadronsPanel.tsx`, `topstate.ts`, `belltap.ts`, `store.ts`, `state/guard.ts`,
`ui/guard.ts`, `discard-names.ts`, `DiscardCard.tsx`, `AdminPage.tsx`, `QualsPage.tsx`, `accounts.ts`, `OilDayList.tsx`,
the roll-call test, the three D2821 pin tests (each changes one box — confirmed), `playwright.config.ts` l.65–72, the
existing spec's `atMiddle`, `FloatWindow.tsx` `closeRef`. What each function does today, and which press reaches which
door, is as the brief says. False or loose:

| Brief | Says | The truth at 3621d83ed |
|---|---|---|
| §5.3 row 8, §8 | `WelcomeBack.tsx` l.117; "l.116–117" | The file has 44 lines. The press is **l.40**, its "not drawn yet" comment **l.39** |
| §4 "The card" | Keep editing closes the bell's list at `DiscardCard.tsx` l.117; shows Users or Squadrons again at l.108–110 | **l.120**; **l.112–114** |
| §5.1 U7 | `w.add ? w :` at l.2430 | **l.2429** |
| §4 "Undo and Redo" | `useGuardClosesAt` l.1248–1249 | **l.1249–1250** (l.1248 is the judge it hands over) |
| §6.1 | the stale comment at `UsersPanel.tsx` l.2421–2425 | the sentence to rewrite is **l.2423–2425** |
| §5.1 U17 | the landing's `openFor` "never replaces an open form" (`!next.row`) | Loose. On one draw a landing for another man **first closes the open row** (`closedNow`, l.1753) and **then opens his** (l.1785) — `next.row` is already null. It is safe only because "Edit on 142 →" always comes after a pick of another squadron (`editOnHome` needs `home !== unit`, l.1056), whose door has asked and closed every form. Say that, not "never replaces" |
| §6.6 | the roll-call lines | all right; add that the test's **title** at l.1285 ("the undrawn rows are exactly 5, 6, 8, 9, 10 and 22") changes too, and conflicts at the join with the same line |

Two facts the brief does not state and the builder needs:
- `ui/topstate.ts` imports nothing from `ui/guard.ts` today (F2).
- The G1-3 report (its "F9's two presses", item 2) already found a same-squadron bell line that closes a counted form on
  the page shown — not on the brief's roll-call (F3).

## 2. His rulings — read right? What is the agent's, and does it need his word first

Nothing the brief builds is outside a ruling of his. Each reading:

| Reading | Whose | His word before the build? |
|---|---|---|
| R1 — posting or Plan line, access request, OIL tap pressed **from another page** ask | The agent's, but inside D3349's own words ("a page change within one squadron … a bell line") and D3446 (156 part 1). Round four's "not drawn" spoke only of the press from Admin | No. Told at his look with the walk's pictures |
| R2 — his SANS reminder asks | His: card 156 part 3, D3446 | No |
| R3 — the same man's row in his other place asks | The agent's; inside 139 A (typing lost by a row press) | No. Told at his look |
| R4 — row 8's mark on the door's `then`; a refused mark warns on Quals | The agent's, technical | No |
| R5 — row 6 asked in `openNotice` | The agent's, technical (F9 of the G1-3 check) | No |
| R6 — "+ New squadron" over an open squadron's or place's row asks | The agent's. 139 A named the other direction; the page says "another row opened on Users or Squadrons" | No. Told at his look, with its picture |
| R7 — the names on the grey line | Built since G1-2a, Fable-reviewed (D2441); not new here | No. At his look |
| R8 — the open row's own head pressed again, and a heading folded over it, stay quiet | **Mislabelled** — see F5. The head pressed again is a close that is not Cancel: nearer his ✕ (140 A) than his Cancel. The fold has his D2654 E9h ("as its Cancel does"), older than D3349 | **Yes, his** — but it blocks nothing: pinned as today, put to him in the drawn round |
| R9 — row 10's mark goes | His: card 156 part 3 ("It never asks") | No |

Readings the brief makes without naming them — add each to §7 as the agent's:
- **R10** — where the open form has gone by another road while the card stands, the card is dropped and nothing opens.
- **R11** — where the row, request or squadron **pressed** has gone by the time he answers Discard, nothing opens and the
  open form stays as typed (F1) — the same as a bell line no longer his after Discard (`openNotice`'s `again`, l.204).
- **R12** — row 6 asks even while Users is out of sight behind Squadrons or Data (D3442 reading 1 covers Keep editing there;
  that it asks is the agent's).
- **R13** — the lit bell's OIL tap and access request hang their card from the bell (card 154's picture 04 drew the
  bug-report tap only).
- **R14** — Keep editing with the open row hidden by his search leaves it hidden (F6).

Required by his rulings and left out, each to be a **MISSING** cell with its reason, never a blank or a "must not":
row E (140 A); U8 and S5 (F5); a Leave War line on the Leave War page over "Selected days" (D3349 — F3); row 22
(D3349's page change; only its drawing is missing — the brief has this right); Keep editing bringing a search-hidden row
back (D3413 142 A, the page l.188 — F6).

D785 is kept: every case is an admin's or a member's; no scheduler who is not an admin. No card here names anything the
person pressing may not see — each grey line names a form he has open himself. Add one member case to the tests all the
same (F10), since row 5 and row 8 are a member's presses too.

## 3. Findings — what a builder would get wrong

### F1 (high) — Discard answered late opens the pressed row whatever has happened to it
**Failure.** Saber has Ace's row open, two boxes changed, presses Anvil's row; the card stands. Before he answers, another
admin archives Anvil (or his posting's date comes). He presses Discard. `toggle` runs again and opens a row for a man no
longer on the list: Ace's typing is gone, and on the next draw the judge closes Anvil's row as "left the list by no act of
his" (`left`, l.1764 — the `seen` that `toggle` writes says `drawn: true`) and says **"Anvil's row changed while it was
open, so nothing was saved. Open it again."** — about a row he never saw open. The same for Give access: the brief says
"the judge drops it at once if that request has gone" — so the first request's typed role and date are dropped for a form
that never shows. On Squadrons: `open` set to a row that no longer exists, or one he may no longer change.
**Cause.** Today `toggle`, `openGive` and Squadrons' `toggle` are only ever called from a control drawn at that instant.
The ask puts a wait between the press and the write, and §6.1 re-runs "the press" unconditionally; only Squadrons got a
"still the form asked about" check, and none checks the thing pressed.
**Fix — §6.1 gains, for all three swaps:** "Discard runs the opening only where **both** still hold, read from the latest
render: (a) the open form is still the one asked about — Users: `work.row?.pid` is the man named, or `work.give?.id` the
request named; Squadrons: `open` is the same entry; (b) the thing pressed can still be opened — Users: the man is on the
page's list at the place pressed (`listedNow(pid)`, and his row is drawn at `at`), a request is still in `waitingHere()`
and its form is built from **that** list's record, never the one the press closed over; Squadrons: the row is still in
`squadronRows` / `placeRows`, and for a squadron `mayMoveUnit` still holds. Where either fails: nothing opens, nothing
closes, nothing is said — the open form stays as typed (reading R11). Split each press into the part that asks and the
part that opens (`openRow(pid, at)`, `openGiveFor(id)`, `openSqn(next)`); the re-run calls the latest render's opening
part through the ref — no 'answered' flag on `toggle`, so the flag can never skip the ask for another row." (This answers
§13 item 5.)
**Tests to add (red first):** Discard after the man pressed was archived by another admin → no row open, Ace's row as
typed, no note, nothing written; the same for a request answered meanwhile, and for a squadron row gone.

### F2 (high, a build trap) — row 6's helper would pull the whole guard into the bell's file
**Failure.** §6.2 has `ui/topstate.ts` import `formCount` from `ui/guard.ts`. Today no line of `topstate.ts` imports
`ui/guard.ts`, and loading `ui/guard.ts` **installs** the guard, the closer and the discard asker as the file loads
(l.626–628, l.764), with the Tracker's bridge and every window's module behind it. At least sixteen test files load the
bell's code with no guard installed and rely on "with nothing installed nothing is ever open" (`state/guard.ts` l.11–13):
`ui/msq-bell-tap`, `ui/bellnotices`, `ui/bellnotices-scenarios`, `ui/topbits.wire`, `ui/msq-s3-asis`,
`ui/msq-inputscal-own-calendar`, `leavewar/postout-notice`, `postout-takeback`, `msq-posting-failed`, `sans-unfiled`,
`leavewar/ui/eventslist`, `state/msq-trk-cover`, `tracker/msq-bell-input-ask`, `msq-bell-recheck-after-ask`,
`msq-trk-follows-pick`, `msq-trk-pick-ask`. The builder meets tests changing for no reason of his own and either
"re-points" them or stops.
**Fix — §6.2's helper reads through a seam of its own, in the files G1-5 owns:** "`topstate.ts` holds `let ringLoses:
(pid: string) => readonly string[] = () => []` and exports `setRingLoses`; **`ui/UsersPanel.tsx`**, which already imports
`ui/guard.ts`, installs it as the module loads: of `userrow` and `archrow`, those whose `formCount(id)` is open and whose
`String(record.id)` is not `String(pid)`. With nothing installed nothing is at risk — no Users page, no open row.
`topstate.ts` gains no import of `ui/guard.ts`; the roll-call's R12 checks that (a source test). Run the sixteen files
before and after: none may change." The man's id is compared as a string on both sides (`po.who`, `what[0].who`).

### F3 (high) — a blank cell: a same-squadron bell line that closes a form on the page already shown
**Failure.** Saber on the Leave War, three days picked, "Family trip" typed and AM picked ("Selected days", a counted
form; the bell stays pressable over it). He taps a Leave War line for a day in another leave period. With the mark off,
the page asked for is the page shown, so the page door asks nothing; `openWarAt` selects the other war and the grid drops
the picked days (`leavewar/ui/Matrix.tsx`, the effect on the period) — two boxes gone, nothing said. His D3349 names "a
bell line". The G1-3 report found it ("to ask in `openNotice` as row 6 does — not built"), read from the code, not pressed.
The brief's §5.3 has no line for it, so the roll-call would call row 5 "has it" while this press loses a form silently.
The report's other press — an input's line tapped over a changed Input window on the Inputs page: the window's own
question stands, but the line is marked read and the list closed in the same tap — has no line either.
**Fix — §5.3 gains two rows; nothing is built for them in G1-5:**
- "**5b — a Leave War line tapped on the Leave War page, 'Selected days' holding two boxes, the line's day in another
  leave period:** **MISSING** — his D3349 asks; read from the code, not pressed (the G1-3 report). The builder presses it
  first (a unit test if the picked days can be staged, else named for the walk) and pins what happens today, naming
  D3349. For him with row 22 (§11) — its card under the line, grey line 'Selected days', both already drawn apart (round
  four 02 and 10). Built in G1-5b if the press confirms it: the same shape as row 6 — asked in `openNotice`'s Leave War
  branch, where the entry answered 'here', the Leave War is the page shown and the day's war is not the one shown, about
  `['lwsheet']`."
- "**5c — an input's line tapped over a changed Input window on the Inputs page:** not G1-5's — the window's own question
  (D1622, D1627). Found by G1-3: the line is read and the list closed before he answers. For the walk; filed."
`leavewar/**` stays off limits; a pin needs no change there.

### F4 (medium) — the lit bell's two taps can raise the card under the bell's own list
**Failure.** The bell's list is open; an OIL question or an access request arrives (another admin's act, or his own on the
page), and he taps the bell with "Add a person" half typed on another page. The card hangs from the bell at the page's
layer (65–70 in round four's measures); the list is at 500, hanging from the same bell — the card stands under it. He
sees nothing happen, and his next press anywhere answers Keep editing.
**Cause.** `bellTap`'s bug-report branch closes the list first for exactly this (l.71; G1-3b's F9, pinned at
`msq-guard-pagedoor.test.tsx` l.408). The OIL tap (l.99) and the access request (l.64) do not, and until now they never
raised a card on their own squadron.
**Fix — §6.3 gains:** "Before each of the two calls — `openInputOnPage(oilHit.iid, …)` and, inside the lambda,
`openAdminUsers({}, then, …)` — `if (BELLLIST) setBellList(false)`, as the bug-report branch does. One test each, the twin
of pagedoor l.408: the list open when the tap asks → closed, the card standing, nothing else changed. Report, do not fix,
whether the other squadron's road (G1-2b's entry, the same two taps) has the same fault with the list open."

### F5 (medium) — U8 and S5 are labelled "must not"; no rule of his says so
**Failure.** The roll-call's "must not, because…" is for a press his rule keeps quiet. For the open row's own head pressed
again (U8, S5) the brief's own reason is "no answer of his names it" — that is a MISSING cell. Written as "must not", R12
would hold today's silent loss of two boxes as if he had ruled it, and the next reader would not put it to him.
**Fix.** U8 and S5 read "**MISSING — for him:** it closes a changed row with no question; it is the row's own close and
not its Cancel, so 140 A's '✕ asks, Cancel never' does not settle it; pinned as today until he answers." U9 keeps its
ruling and says both: "**must not today, because** his D2654 E9h — the fold closes the row 'as its Cancel does'; **for
him** whether D3349 (later) changes it." §7's R8 and §11 item 2 follow; the three go to him together with row E (answer 4).

### F6 (medium) — the commonest road to this card ends with the row out of sight after Keep editing
**Failure.** Saber changes two boxes on Ace's row, types "anv" in the search to find Anvil, presses Anvil's row. The card
says "Ace". Keep editing: the card goes, the search still shows only Anvil, and Ace's row — open, typed — is nowhere on
screen. Nothing is lost (clearing the search shows it open, his D3098), but he cannot see where his typing went; his rule
says Keep editing brings an unseen form back into view (D3413 142 A; the page l.188).
**Cause.** The card finds the form by its place on the page (`[data-editing]`); a row the search or a tick hides is not
drawn, so the card places no caret and shows nothing. True at every door since G1-2a; G1-5 makes it the everyday case.
The card's file is off limits here.
**Fix — the brief names it; nothing is built for it in G1-5:** §5.1 gains "**U18 — another row pressed while his search or
a Filter tick hides the open, changed row: has it** (the card, the hidden man named); **Keep editing — MISSING:** the row
stays hidden." A pin test: the card names Ace; Keep editing → the search kept, the row held and counted, nothing written;
the search cleared → Ace's row open as typed. §11 gains the question, recommended: Keep editing lets go of the search and
the ticks hiding the row, as a bell tap on a hidden man does (his D3005, D3007), then brings it into view. (This answers
§13 item 6: not acceptable as the end state, acceptable for this step, his to see.)

### F7 (medium) — test 20 is not red on the old code
**Failure.** §9.1 lists test 20 ("one card only after the entry's Discard") among the tests that must fail on the old code.
On the old code it **passes** for every kind: the mark hides the second card. A builder who must show it red either bends
it or reports a false red.
**Fix.** Move 20 to a list of its own: "**guards for the change — green on the old code, red on the half-built code.**
Shown red once, on the tree with the marks off and the answers not yet carried (the literals `{}` and
`openBellRequest` unchanged), for each kind — input, Leave War, posting, Plan, SANS reminder, the OIL tap, the access
request — then green." Add the SANS reminder to its kinds. And in every 9.1 test, **the card standing is asserted first**
(`discardStanding()`), so the red on the old code is "no card", never a later line: tests 2, 8 and 13 could otherwise fail,
or pass, for the wrong reason.

### F8 (low) — the wrong lines (answer 1's table)
Fold the table's corrections into §4, §5.1, §5.3, §6.1 and §8; rewrite U17's cell as the table words it.

### F9 (low) — stale "not drawn yet" comments left behind, and one file's grant too narrow
`WelcomeBack.tsx` l.39 and `QualsPage.tsx` l.1235 each say the press is not drawn yet; §6.3 rewrites only `topstate.ts`'s.
§8 grants `QualsPage.tsx` "l.1237's literal only" — so the builder must stop or leave a false comment (D201). **Fix:** §8
reads "`ui/QualsPage.tsx` l.1235–1237 (the literal and its comment)", "`ui/WelcomeBack.tsx` l.39–40"; §6.4 and §6.5 each
gain "the comment above the press is rewritten, citing his D3446". `state/guard.ts` l.24–32 and `ui/adminopen.ts`
l.16–18 stay for the coordinator, as the brief says.

### F10 (medium) — tests and checks missing
Add to §9 and §10:
1. **Browser tests the change can break, outside the builder's run:** `e2e/onedoor.spec.ts` (l.77, "Check my quals") and
   `e2e/geometry.spec.ts` (l.5894, Quals' "+ Add person"). Run those two tests under the lock with the new file; row 8's
   change of order is exactly what they press.
2. **The unit families by name**, as G1-4's part (e) ran them: `src/ui/msq-guard-`, `src/ui/msq-s2`, `src/ui/accounts`,
   `src/ui/useraccess`, `src/ui/users`, `src/state/accounts`, `src/state/perms-scan`, and the bell's — `src/ui/msq-bell`,
   `src/ui/bellnotices`, `src/ui/topbits`, `src/ui/msq-s3`, `src/state/belltap`, `src/tracker/msq-bell`,
   `src/leavewar/postout`, `src/leavewar/sans-unfiled` — before and after. §9.3's list misses the files that press these
   very controls: `msq-guard-doors-bell.test.tsx` (B22), `msq-guard-g.test.tsx` (l.259–290, l.563–569),
   `msq-guard-open.test.tsx` (l.443), `msq-guard-pagedoor.test.tsx`, `msq-guard-logout.test.tsx` (l.397–411).
3. **A member's press** (D785 keeps members in scope): a member with Help's "Report a problem" typed (two boxes) taps an
   input line of his own squadron → the card "Report a problem"; the same member, restored, presses "Check my quals" → the
   card; Keep editing → `back` still set, nothing in the change stream.
4. **The keyboard:** Enter on Anvil's row with Ace's changed → the card hangs from Anvil's row, the keys on Keep editing;
   Enter again keeps editing. Escape while the card stands is Keep editing and **does not** also close Ace's row.
5. **Row 6's edges:** the open row an archived man's (the card names him); the line about the archived man whose own row
   is open → no card; after Keep editing the same line tapped again asks again; the line's man compared as text.
6. **One card, counted:** in tests 14, 17–19 and 21 count the cards raised over the whole press (a spy on the asker, or
   the card's test id seen once), not only "no card at the end".
7. **How the tests press:** the card hangs from the control of the last `pointerdown` (`ui/lastpress.ts`); a bare
   `fireEvent.click` leaves it with no control. Use the guard test kit's press, as the existing discard tests do.
8. **Row 8's refused mark** (R4): `markBackSeen` refused → the warning, Quals shown, the welcome card still up, his row not
   outlined — pinned, so the change of order is on record.

### F11 (low) — R12 reads openers only; the cells it must hold as MISSING are closers
The brief lists the Escape lines for R12 but not the other silent closers, and not the judge's two openings inside a draw.
**Fix — R12 also lists, each once:** every press-reached call of `closeRow(` (the head pressed again l.2723, the folds
l.2769 and l.2776, Escape l.2789, the row's own Cancel and writes), `shutAdd` (Cancel l.2954, Escape l.2543),
Squadrons' `setOpen(null)` and `toggle`'s null; and the judge's in-draw openings (`openFor` l.1785, `openAdd` l.1816) as
"must not, because…" with the reason from answer 1. A planted new caller of any of them fails.

### F12 (low) — the join
Three lines will clash, not one; name all in §6.6 and the report: the roll-call's l.1285 title and l.1288 set (with
G1-6c), `docs/file-map.md` (G1-6c's working copy changes it), and `playwright.config.ts` l.72 — one very long line that
G1-6a may also add to. `msq-guard-pagedoor.test.tsx` is changed in G1-6c's working copy too: if a pin there must be
re-pointed, say so in the report rather than edit around it.

## 4. Row E — build now on a stated placement, or draw first?

**Draw first; build as G1-5b; do not build it in G1-5.** Reasons:
1. His D3349 says the question's card "is drawn for him before it is built (D1625)", and every press so far had its
   picture before its build. A row in the Users list is not a window, so his D3436 (152 A, "a window with no ✕ … at its
   top right corner") does not reach it; the placement would be a builder's reading passing as his rule (lesson 32).
2. It is tied to F5. If Escape asks and the card hangs from the row's own head, but pressing that same head closes the row
   with no question, the two contradict on one control. One round settles both.
3. The files allow it: row E touches only the two Escape listeners and no opener, so it sits cleanly after G1-5.
4. It costs no time: the drawing can be made while G1-5 builds.

**The round to draw now** (three short cards, each with today's fact pressed first): (a) Escape on a changed Users row,
"Add a person" and a Squadrons row — recommended: ask, the card at the **top right corner of the open form** (for a row,
the right end of its own head; for "Add a person", the form's top right) — where a ✕ would be, as his 152 A chose for
windows, and on the control that closes a row; (b) the open row's own head pressed again, and a heading folded over it —
recommended: the head asks (it is a close, not a Cancel), the fold stays quiet as his E9h ruled, said plainly as a choice;
(c) F6's Keep editing with the row hidden by his search.

**It is inside G1's boundary:** his 140 A asks at Escape, so G1 does not go to his look as finished without G1-5b, or the
evidence sheet names row E as MISSING. The brief's trap stands and should stay in it: ask at the listener, never inside
`shutAdd` or `closeRow` — both are the doors' quiet closers.

## 5. The tests

- **Red for the right reason on the old code:** 1, 3–7, 9–12, 14–19, 21 and 22 — yes, once each asserts the card standing
  first (F7). 2, 8 and 13 depend on that premise line. **20 is not red on the old code** (F7).
- **Pins:** rightly apart. Add F6's pin, F3's pin and F10 item 8.
- **Missing:** F1's three; F4's two; F10's items 3–6.
- **The browser file:** right in shape. Add the two existing tests of F10 item 1. Case 5 ("the card stands on top over the
  Admin panels") should also check the welcome card's own layer, as the brief already says to stop on.

## 6. The size

**About 7–8 h, one builder, three parts** — the brief's 6–7 h plus about an hour for F1's checks and tests, F2's seam,
F4 and the added tests. One builder is right: both halves change the roll-call test. Keep the parts as written (the swaps;
the bell, rows 8 and 10; the browser file and report). G1-5b (row E, and F3's 5b if the press confirms it) about 1.5–2.5 h
after its round.

---

## The brief's ten open points, answered

1. **Row E** — draw first, G1-5b (answer 4).
2. **Row 6's place** — `openNotice`, as designed; not `openAdminUsers` (it has one other ring caller, "Edit on 142 →",
   which always follows a pick that asked). `where === 'here' && CURPAGE === 'admin'` is exact. A line of another squadron
   does reach `openAdminUsers` on the same turn, perhaps with the closed row's count not yet cleared from the screen's
   record — but the helper is not called there ('entered'), and a row with two boxes was named at the entry's ask, so
   `o.discard` would cover it anyway. Read the row through F2's seam.
3. **`openBellRequest(open(then, o))`** — right, and the only such road. Checked: `openNotice`'s `again` hands `c` on;
   `bellTap`'s OIL re-run is `bellTap(from, c ?? carried)`; the OIL list's `openInput(x, c)` rebuilds `o` from it; the page
   door's own re-run carries `discard`; `openInputOnPage`'s `still` is not an answer. The widened signature breaks no
   caller. Add F4.
4. **Row 8's order** — safe. The page change, the mark and the focus all run in one turn (the press's handler, or the
   Discard's own), so React draws once, after all three; and Quals' focus effect runs on every draw (l.357), so a second
   draw would still take it. The one change is R4's (pin it — F10 item 8).
5. **The re-run** — a ref to the latest render is right; no 'answered' flag — split the ask from the opening and re-check
   both ends (F1). Nothing downstream asks again, so no `discard` list need be carried.
6. **A held row out of sight** — F6: named MISSING, pinned, put to him.
7. **Squadrons drawn?** — enough to build. 139 A rules it in words, with its example; the card and its place are the
   drawn rule. R6 and R7 go to his look with pictures.
8. **The marks off from another page** — covered (D3349's own words; D3446, 156 part 1). No question.
9. **The shared roll-call line** — no way to write it that merges cleanly: both steps must change the same literal, and
   G1-6c has already changed it. Either cut G1-5's copy **after** G1-6c's parts are committed (then there is no clash —
   the better choice if G1-6c lands first), or accept it: the joined value is `['22']`, the title "…exactly 22". See F12
   for the other two clashes.
10. **Missing from §5** — add, each "must not, because nothing is lost: the row is held and counted": his search typed, a
    Filter tick, a jump pressed, another Admin section or a phone's "back to the sections", "▾ Archived" folded over the
    open archived row (`pressArch`, l.2752). "Must not, because it is the row's own writing press": Suspend or Enable,
    Give sign-in, Archive, Delete, Restore, Save name. "Cannot be pressed": Refuse on the request whose Give access is
    open (its buttons are replaced by the form, l.301–307); Refuse on another request keeps the open form. "A row pressed
    while the card stands": the press is eaten and answers Keep editing (`AskCard`, his D3225, D3286). And F3's two rows,
    F6's U18.

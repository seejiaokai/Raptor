Fresh Opus, blind; read the exported copy of claude/al-look-221 at 1370e08df.

# [AL-LOOK] plan, round 2 red team: fresh Opus

What I read: the plan, whole. The scheduler page's §Publishing lines. The full rows of D2618, D2619, D2735 to D2738, D2964,
D2970, D2971, D2974 to D2977, D2980 to D2982, D91, D92, D93, D97 and D98. Lessons 150 and 171. The try-out's `looks.css` and
`looks.js`. The questions page's removal scripts. The live code the plan names. I ran nothing in the copy. I wrote one throwaway
probe page in my own scratchpad, and the browser pane would not render it (see finding 2).

Findings run most serious first. Line numbers are the plan's (P) or the code's at this commit.

---

## 1. **missing**: D2975 and D2980 (emptied places) have no build step, and roll-call 13 is wrong about today

- **Case:** Tuesday is published. A scheduler takes Cinch (SXO) off his duty desk, takes Basher off a jet's back seat and
  takes a man off an AMT sim seat. She publishes AL1. By D2975 and D2980, each emptied place should now wear AL1's mark:
  a hollow number while waiting, the number while AL1 is newest, then the dot. It should show on every surface that shows
  the day. As planned, the build shows:
  - the desk: nothing, on any surface;
  - the sim seat: nothing, on any surface;
  - the back seat: a mark on Edit Schedule and View-only Sched, but nothing on the Scheduler Board.
- **Cause, in the code:**
  - The week's desk, sim and Ground seats are drawn by `lSeat` (`html.ts` 677), whose first line returns `''` for an
    empty seat, so no element carries the seat's mark.
  - The desk's "+ ADD" box is `lCell`'s `ADDZ` strip (`html.ts` 779 to 783). It is drawn only when `ed`, and on the week it
    is transparent at rest (`04-pucks-sections.css` 300 to 303).
  - On the board, an empty cockpit seat (`board-html.ts` 925 to 926) and an empty sim seat (`board-html.ts` 558 to 559)
    emit no `alAttr` at all. In a look, or on a read-only board, they draw "— FCP empty —" or nothing.
  - Only the week's cockpit seat carries its mark when empty (`slotCell`, `html.ts` 610 to 611).
- **Cause, in the plan:**
  - Roll-call 13 (P243) says the board's "pucks and empty seats" HAVE IT "as 3 and 4". That is false today.
  - Steps 3 and 4 (P313 to P326) are stylesheet-only.
  - Row 26 (P256) asks the builder only to "list how each draws its emptied place".
  - No step names the markup change, its files or its tests.
- **Also not carried through:**
  - D2975's third state, "then the older-puck dot", for an emptied remark or area. Q5 (P185) still recommends "nothing
    once older", and step 3 builds "per Q5".
  - Stores taken off to none (round 1, Astra 4). `storesView` (`html.ts` 1037) returns `''`, so no chip is left to
    colour.
  - On the board an emptied remark is a `<textarea>` with only its placeholder, so a text line has nothing to sit on.
- **Fix:** add a step before step 4, "Emptied places: markup". Write it in the plan from D2975 and D2980, not from Q5.
  - Give an empty desk seat, a sim seat and the board's empty cockpit seat an element carrying `alAttr(seatKey)`, on
    the editable faces (the "+ ADD" box per D2980) and on the read-only faces (see question Q-A below).
  - Give an emptied text cell and an emptied stores cell a drawn place-holder mark in three states: dotted, solid, and
    the dot.
  - It adds no room: a marked row is exactly as tall as an unmarked one.
  - Name the files (`html.ts` `lSeat` / `lCell`, `board-html.ts` `sbSlot` and the sim `seatCell`).
  - Tests that fail today: for each of desk, cockpit seat and sim seat, on the week, the board, View-only Sched's issued
    face, the working-draft face and a look at a version, the emptied place carries the attribute and draws the mark,
    in all three states.
  - Correct rows 4, 13 and 26. Rewrite Q5 and P185 to D2975.

## 2. **ruling**: D2977 (on the board, the line only under the words) is not carried into the build

- **Case:** Thursday is published. On the Scheduler Board a callsign box 110px wide holds "VIPR" and was changed in AL2,
  the newest. D2977 says the line runs only under "VIPR". The plan, as written, draws it across the box.
- **Cause:** the D2977 note sits only in §1.7 (P113 to P118). Everywhere else still carries the try-out's whole-box rule:
  - §1.1 (P44 to P45): "drawn inside the box near its foot";
  - roll-call 11 (P241): "line inside the box";
  - step 3 (P316): "the board's boxes get the inside line";
  - the drawing check (P512): "the board box's inside line".
  - The try-out rule being ported (`looks.css`, the `background-size:calc(100% - 12px)` line) is exactly what D2977
    replaced.
  - Q6's body (P192 to P193) still says "the dotted line inside its foot like every other box", against D2981.
- **The mechanism is missing:**
  - §1.7 says "step 3 measures each box's words", but step 3 never says so.
  - Every board text box except times is a wrapping `<textarea>` (`board-html.ts` 396 to 399). A measured single line
    cannot follow a remark that wraps onto two lines. It would also have to be re-measured on every key press.
  - The plan's claim that "the box's own underline cannot reach" an input's words was not measured. I believe Chromium
    and WebKit draw `text-decoration` on an `<input>`'s and a `<textarea>`'s own text. My probe would not render, so
    this is unverified.
- **Fix:**
  - Rewrite §1.1, row 11, step 3, Q6 and the drawing check to "a line under the changed words only, as on the week; the box
    keeps its colours; a waiting request's box takes its words' underline, never a dotted box" (D2977, D2981, lesson 171).
  - Step 3 first runs a one-minute probe on both engines: does `text-decoration` on an `<input>` or `<textarea>` underline
    its value? If yes, use it: no measuring, no hot-path cost, and wrapping is handled. If no, name the measuring
    mechanism, how it follows typing, and what it does on a two-line remark.
  - Add a browser test: the line's width is within 2px of the words' width, in a narrow time box, in a wide callsign box
    with short words, and in a remark wrapped to two lines.

## 3. **ruling** / **order/test**: the "Changed in" step still waits on a question that is answered, under a number now used for another ruling

- **Case:** the builder reaches step 0 and step 5, which wait on "Q3" (P285, P329 to P330, test row P370 "per Q3"). The
  record now uses "Q3 A" for D2975, the emptied place. The answer to the plan's own Q3 is D2982 (1). A builder following
  the labels can wire the key to the wrong ruling, or stall.
- **What D2982 (1) needs:**
  - The list is built from the day's versions, not the marks.
  - The "waiting" entry is shown whenever the day has changes to go out (`dayHasChanges`), even when none of them
    leaves a mark: an OIL-only change, or a late request whose waiting mark comes from `unavPendAtt` and not from
    `SCHED.pending`.
- **Two traps the plan does not name** (round 1, Opus 2b and 2d, still open):
  - The board's look strip is built outside the snapshot swap and passes `view.DPREV.get(di)` (`board.ts` 453). A key
    read there from the live day lists AL4 to AL6 and a "waiting" entry during a look at AL3, against D2970.
  - `signedLineHTML` returns `''` when no signers are recorded (`html.ts` 369). A key "called where the Signed line is
    called" is lost with it.
- **Fix:**
  - Step 0 and step 5 cite the rulings (D2970, D2971, D2982) instead of question numbers.
  - The key takes the version on screen as an argument, as `signedLineHTML` does.
  - It is drawn after the Signed line, or after the day head where there is none.
  - Tests that fail today: a day whose newest amendment only changed OIL lists it; an OIL-only change waiting shows
    "waiting"; a late request alone waiting shows "waiting"; the board's look at AL3 on a day at AL6 lists AL1 to AL3
    and no "waiting"; a day with no signers still shows the key.

## 4. **order/test**: an existing test the plan says passes unchanged will fail (round 1, Opus 3a, still open)

- **Case:** `html.test.ts` 718 publishes AL2 and then asserts `expect(h2).not.toContain('>AL1<')` on the whole day's HTML.
  Under D2982 the new key reads "Changed in AL1 AL2", so `>AL1<` is in the day. The test goes red.
- **Cause:** P391 lists `html.test.ts` under "Pass unchanged, and must".
- **Fix:** move it to the rewrite list and keep its purpose. Narrow that assertion to the day head's slice; the test's
  `head()` helper already exists at 700.

## 5. **wrong**: walk scenarios 8 and 10 expect what the code rightly does not do (round 1, Astra 2, still open)

- **Case, scenario 8 (P439 to P440):** a time changed in AL2 is changed again, then typed back to its published value. The
  plan expects "no mark". The code puts AL2's published mark back: `drafts.ts` 805,
  `if (snap.c && snap.c[k] != null) SCHED.changes[k] = snap.c[k]`. Under the new look the time shows AL2's colour, lined
  if AL2 is the newest.
- **Case, scenario 10 (P444):** "Load onto working copy" of an older version is expected to show "everything waiting".
  `rebaseDayPending` (`drafts.ts` 458) puts the current version's issued marks back first, and only real differences
  wait.
- **Consequence:** a walker reports correct behaviour as a fault, and a fix round breaks D98 / AM20.
- **Fix:** scenario 8 becomes "nothing pending; AL2's published mark back, colour-only or lined by whether AL2 is the
  newest". Scenario 10 becomes "only the fields that differ from the current issued version wait; the rest keep their
  issued marks".

## 6. **wrong**: Q5 claims an emptied time "is never out"; the missing-time rule does not say that

- **Case:** Wednesday is published. A ground row with nobody on it has 14:00 to 15:00. The scheduler clears both times
  and publishes AL1.
  - The missing-time rule does not stop it: a blank row with nobody on it, with both boxes empty, is left out
    (`timegaps.ts` header, and `item()`: no person and no typed start means nothing is missing).
  - Rows from an All-day input, and cancelled or information-only rows, are left out too.
  - So the emptied time does go out, with no words to carry a line and no outline.
- **Also:** View-only Sched never shows the outline (`timegap-paint.ts` header; D2853). Its working-draft face, which by
  D2982 (4) now marks waiting changes, has no outline to hold the waiting line for an emptied time.
- **Cause:** P183 to P184 take emptied times out of Q5, and step 3 relies on the outline's one line (575).
- **Fix:** treat an emptied time as any emptied place under D2975, with three states and every surface. Add it to
  finding 1's step and to scenario 18.

## 7. **ruling**: step 7 still treats Traffic as conditional; D2976 answered it

- **Case:** P337 to P339 and test row P372 say "only if he says yes to Q7". He said yes (D2976).
- **Fix:** make the Traffic half of step 7 firm, with the key `tr:<di>.<gi>` (`Modals.tsx` `airEdit`, so the plan's open
  point at P597 is closed). Add the `.airbtn` button to step 3's rules. Today's underline rules cover only
  `span, b, i, div` and `button.inpedit`.
- **Gaps that remain, put as question Q-E:**
  - The board hides the Traffic button when `mvRO` (`board.ts` 192), so a board look shows no mark (round 1, Astra 6,
    still open).
  - The week's Traffic button is drawn on View-only Sched too (`html.ts` 1946: no `ed` gate).

## 8. **missing**: OIL mode hides more than the Unavailable mark (round 1, Astra 5 and Opus 2e, still open)

- **Case:** a published Saturday is in OIL Earn on the board. Its renamed Ground row and its replaced cockpit puck carry no
  amendment mark, because the OIL renderers replace the name and seat builders before `alAttr` is reached.
- **Cause:** roll-call 15 (P245) names only the Unavailable row.
- **Fix:** widen row 15 to every OIL-mode renderer: no number, no dot and no line there, as today. Decide whether the key
  shows in OIL mode (it is built from versions, so by default it would). Add both to scenario 19.

## 9. **ruling** / **order/test**: the walk contradicts D2975 and misses its states

- Scenario 20 (P465 to P466) expects "one number on the added man only" when a man is taken off an ALL AVAIL crowd.
  - Under D2975, read as D2980's open reading, the man taken off leaves a corner mark too.
  - As written, the walk would pass the very gap D2975 asks to close, or fail a correct build.
  - Make it depend on Q-D below.
- Scenario 14 (P451 to P453) cites D91 for the emptied cockpit seat. It should cite D2975, cover waiting, newest and
  older, and name the board.
- Scenario 18 (P459 to P461) needs the older dot, the desk (D2980), the sim seat, stores taken off to none and the emptied
  time (finding 6).

## 10. **missing**: the FULL order has no rules sweep (round 1, Opus 3b, still open)

`bug-check-order.md` §5's FULL row lists "the rules sweep" first. §4's order (P412 to P414) still goes from the build to
the roll-call without it.

**Fix:** add the sweep table. One cell per surface (the week, View-only issued, View-only working draft, the board, the
board look, the week look) for D91/D2975, D92, D93, D98, D110/D111, D172, D187, D1784/D2981, D2618 to D2619, D2970,
D2971, D2974, D2976, D2977, D2980 and D2982.

## 11. **ruling**: the words read covers one sentence; D2441 covers every word people read

P495 to P496 send only the screen-reader sentence to a fresh Fable helper. The words people read that this build adds or
changes are:
- "Changed in";
- "waiting";
- the screen-reader sentence;
- any hover title the emptied places gain (finding 1).

D2441 sends all of these to a fresh Fable helper (round 1, Opus 3f, still open).

**Fix:** the words read lists every new or changed string.

## 12. **order/test**: the board has no byte gate for "no amendments, no change"

- **Case:** step 2's guard (P362) says "week and board HTML byte-identical to before (existing parity / html gates)".
- **Cause:** no existing gate compares the board's HTML. `parity.test.ts` and `html.test.ts` cover the reference's view
  week only. A stray attribute or key on a pristine board would pass.
- **Fix:** before step 1, commit a test that stores `boardHTML` and `dayHTML(…, true)` of the pristine seed for every day,
  and compares each step against it.

## 13. **missing**: smaller records and texts left stale by 29 to 30 Nov

- §1.5, §1.6 and risk 13 (P83 to P85, P98, P564 to P566) still call three things "the agent's reading". D2982 and D2970
  now rule them; a code comment must cite them as his rulings, not as readings.
- §7 (P596): "Whether he has seen the 5px dot: no record". D2974 answers it.
- Step 8 (P342 to P344): "D1784's if Q6 changes it". D2981 changed it, so make it firm.
- Step 8 also needs the behaviour register's AM19 (D2975's row names it) and the full row of D91 (already narrowed by
  D2975).
- Risk 9 (P548 to P550) says the key tells AL7 from AL8 on words. It cannot: both are the same pink (round 1, Astra 7,
  still open). State the limit as D2982 (3) records it: only a puck's number and the hover words tell them apart.
- Not on the rewrite list: `lift-css.test.ts` 470 pins exactly one rule with the selector `.seat[data-alc]::after`. Step 4
  must keep the number in that one rule and give the dot its own selector, or rewrite the pin with its purpose kept.
- The hover line (round 1, Opus 2f, still open): `.txed:hover` draws a cyan 1px foot line (`12-schedule-editing.css` 10).
  On an older change, which has colour only, a hover then reads as the amendment line, beside AL6's azure. Add it to
  risk 4 and to scenarios 21 and 24.

---

## Questions for him (cases his words do not name; each a person would see)

- **Q-A. An emptied desk or sim seat on a page with no "+ ADD" box.**
  - The case: Cinch (SXO) is taken off the SXO desk on Tuesday at AL1, which is now out. Viper (a member) opens View-only
    Sched. A scheduler uses the eye to look at AL1 on the board.
  - What each screen shows: D2980 puts the corner mark on the desk's empty "+ ADD" box, but that box is drawn only on Edit
    Schedule and the editable board. On View-only Sched, in a look and on a read-only board, the empty desk draws nothing.
    Yet D2975 says "on every surface that shows the day".
  - Choices: a small empty box drawn there to carry the mark; or no mark on read-only pages, the "Changed in" line alone
    saying AL1 changed the day.
  - Recommendation: the small box, so members see what was taken off.
- **Q-B. A whole row deleted.**
  - The case: Wednesday's 14:00 "GYM" ground row is deleted in AL2, and AL2 goes out.
  - D2975 names a man taken off, a deleted remark and a cleared area, but not a row that is gone. Today nothing shows
    where it was; the key will list AL2.
  - Does a deleted row leave a mark?
  - Recommendation: no. There is no place left to mark, and the key and the changes list carry it.
- **Q-C. A late request once its amendment goes out.**
  - The case: Kraken files overseas leave for published Thursday, and it is accepted into AL3. AL3 goes out.
  - D1784 shows his Unavailable row's waiting mark only "until the day's next amendment goes out". So the moment AL3 is
    the newest, every other AL3 change is lined, but Kraken's Unavailable row shows nothing.
  - Choices: keep it bare once out (D1784); or the Unavailable name wears AL3's colour, lined while newest, as any change
    does.
  - Recommendation: the second, so the Unavailable row reads like everything else AL3 changed.
- **Q-D. A man taken off an ALL AVAIL crowd or a sim seat.**
  - This is D2980's open reading.
  - The case: Tally is taken off Monday's ALL AVAIL "SAFETY BRIEF" row in AL4.
  - Choices: the same corner mark on that row's empty place; or no mark.
  - Note: a crowd removal may be filed under no cell key at all (it is one change in the count, D736), so the corner
    mark may need a new filing as well as a drawing. To confirm in the code before he is asked.
- **Q-E. Traffic on read-only pages.**
  - The case: Monday's wave 2 Traffic is changed in AL1, which goes out.
  - D2976 names Edit Schedule and the Scheduler Board. But the week's Traffic button also shows on View-only Sched, and
    the board hides it in a look.
  - Choices: mark it on View-only Sched too, the issued document carrying the change; or only on the two pages he named.
  - Recommendation: View-only too, as every other changed word is marked there.

---

## Round-1 findings: answered or open

**Astra, round 1:**
1. The board's empty-seat mark: **open**, now the other way round. D2975 wants the mark, row 13 claims the board has it
   today, and no step builds it (finding 1).
2. Scenarios 8 and 10 misapply D98: **open** (finding 5).
3. Parked-plan previews carry no marks: **answered** (roll-call 10, test row P359).
4. Stores taken off to none lose their mark: **open** (finding 1).
5. OIL-mode renderers beyond Unavailable: **open** (finding 8).
6. Traffic on a read-only board: **open** (finding 7, Q-E).
7. The AL7+ key claim: **open** (finding 13, risk 9).

**Opus, round 1:**
- 1a. View-only working draft: **answered** (row 8; D2982 (4)).
- 1b. The board's empty seat: **open**, reframed by D2975 (finding 1).
- 1c. Version labels: **answered** (D2982 (2)), though §1.5 still calls it a reading (finding 13).
- 1d. Members looking back: **answered** (Q1 text; scenario 9).
- 1e. The step 2 table written as facts: **answered** (D2970, D2971).
- 1f. Q4 half settled: **answered** (D2971).
- 2a. The key's source:
  - (i) entries with no mark: **answered** by D2982 (1) (listed by ruling);
  - (ii) waiting entries not in the store: **open** (finding 3);
  - (iii) a scheduler-only note: **answered** by D2982 (1).
- 2b. The board look strip outside the swap: **open** (finding 3).
- 2c. "Newest" in a plan or draft look: **answered** (row 10, empty book; test P358 for a look).
- 2d. The key tied to the Signed line: **open** (finding 3).
- 2e. OIL mode pucks: **open** (finding 8).
- 2f. The hover and focus line: **open** (finding 13).
- 2g. Stores chips colouring the CX, "!" and SA tags: **open**. Step 3 still says only "stores chips coloured", with no
  test that those tags keep their colour.
- 2h. Q5's premise: **answered in part**. P180 to P182 record the placeholder line, but finding 6 is new.
- 2i. The note toggle parses `data-alp`: **open but harmless**. The proposed extra attribute leaves `data-alp` alone; no
  guard test is named.
- 3a. `html.test.ts` will fail: **open** (finding 4).
- 3b. The rules sweep: **open** (finding 10).
- 3c. Missing scenarios:
  - **answered**: the View-only working draft (scenarios 1 and 9);
  - **open**: the board look's key; a plan look on a published day; hover; stores with CX, "!" and SA; OIL-mode pucks;
    only an Unavailable change waiting.
- 3d. A guard for a mark above the newest after an Unpublish: **open** (no test or rule named).
- 3e. The readings branch: **answered** (§0 point 1: on `main`).
- 3f. The words read: **open** (finding 11).
- 3g. The hot path's memo trap: **open in part**. Step 2 says "one value per day per paint", but it does not warn that a
  memo by day number, or `dayCurVer` (live `SCHED.cur`, not swapped), serves the live answer inside a look. The test at
  P358 would catch it.

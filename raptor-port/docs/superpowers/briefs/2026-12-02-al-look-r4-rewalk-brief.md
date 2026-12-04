# [AL-LOOK] round 4 — the re-walk of what the fixes touched (2 Dec 26, chat 233)

One Sonnet walker (his D3070: for this check a Sonnet walker runs the scenarios), one world, one frozen build. This is
the order's §5 re-walk: only what the round-3 fixes touched, written as assertions of the RIGHT behaviour, pictures into
a new folder (round 3's pictures are the faults' evidence). Round 3's brief, `2026-12-02-al-look-r3-walk-brief.md`, and
walker A's report `docs/handpass/parts/2026-12-01-al-look/r3a.md` (its C8 and C9) are the background; read both first.

## What the fixes changed (copied from the full rows, `.claude/decisions-full/scheduler.md`)

- **D3074 (the walk's fault, round 3's C9):** "Under the new amendment look, a cancelled item whose cancel is waiting or
  is the day's newest amendment is struck through in that amendment's colour, dotted while waiting and solid once out,
  beside its amendment line, through every line of a long name; once that amendment is older the strike is red again."
  The CX tag, the red edge and the struck times stay red throughout. Before the fix the amendment's underline took the
  strike's place, so a cancelled item read only as "changed". Built in `src/ui/scheduler/12-schedule-editing.css`.
- **D3073 (round 3's C8):** "On the Scheduler Board the mouse over a request's box lightens only the box's ground; its
  letters and its amendment line keep their colours, so a line never reads as another amendment's." Before the fix the
  whole box brightened, AL2's orange line turning near AL1's lemon. Built in `src/ui/scheduler/14-input-editors.css`.
- **The board's cleared area (a code reader's finding):** on the Scheduler Board an area cleared on a published day draws
  its line 1.5px, as Edit Schedule does (D3069). Built in `src/ui/scheduler/04-pucks-sections.css`.
- **D3068 (unchanged, must still hold):** a changed request's line stays exactly as it is under the mouse; an unmarked
  request keeps its click underline (on Edit Schedule).
- The marks: waiting = the next amendment's colour, dotted; newest out = solid; older = colour only, no line (an emptied
  place keeps a small dot). AL1 lemon #F8F337, AL2 orange #FF9548. Cancel red is rgba(240,85,95,.85).
- Not in scope, never a finding: anything a screen reader says (D3071, D3072); colour blindness (D2735); a scheduler who
  is not an admin (D785); a fault living only in data already stored (D56).

## The build, the world, the tools

- **The frozen build:** `D:/w234a`, built from commit 3ea7c7a37; its page loads `index-aM6ipQ9Y.js`. Serve it yourself:
  `npx vite preview --outDir D:/w234a --port 4881 --strictPort` (run from `raptor-port/`, in the background), and first
  prove the page names that bundle. **The server listens on `localhost`, not `127.0.0.1`.**
- **The driver:** `scripts/handpass/alw-lib.mjs` (`ALW_URL`, `ALW_OUT`, `ALW_TAG`; `world`, `signIn`, `go` — page names
  `editsched`, `viewsched`, `inputs` — `publishDay`, `publishAL`, `openBoard`, `closeBoard`, `pic`, `check`) and walker
  A's `scripts/handpass/alw-r3a-lib.mjs` (`fileOn(p, iso, type, personIdx, extra)`, `stage`, `away`). Round 3's C9
  script `scripts/handpass/alw-r3a-c9.mjs` and the host's `scripts/handpass/alw-r3-host-c9.mjs` show how a cancel is
  made: on the Scheduler Board, the row's CX control (`data-grcx` on a Ground Programme request row, `data-pcx` on a
  Common Programme row), the "Cancel this item" window, a reason, "Cancel line". Every change goes through the app's own
  controls; reads may use computed styles and the page's globals; never set a mark, a record or a value by script.
- **The week redraws its marks only once the cursor leaves the typing boxes:** click a plain part of the page before
  reading a mark or pressing Publish. As built, not a finding.
- Desktop 1536×864 Chromium, `deviceScaleFactor` 1 (3 for the close-up pictures of a strike); phone 402×874 WebKit
  (`world('P')`) for F8 only. Clock set and left running (the driver does).
- Read `docs/walk-scripts.md` before writing a script. Scripts in `scripts/handpass/` named `alw-r4-*`, written with the
  file tool, run from `raptor-port/`, a version line printed first; never rewrite and run in one step. Pictures in
  `docs/img/handpass/2026-12-01-al-look/r4/`. Write nothing outside your own names and folders. Do not commit.
- A mark is judged by what is drawn AND its computed style (`text-decoration-line`, `-style`, `-color`, `-thickness`,
  `box-shadow`, `filter`, `background-image`), never by an attribute alone; a picture per assertion that matters, cropped
  to the place, opened by you before the step counts. Stop after 3 failed tries at one gesture: NOT WALKED, route tried.

## The cases — each EXPECTED is what is right

- **F1 · a cancelled item, through its three states, on three pages.** Publish Monday. On the board cancel a Common
  Programme item (CX, a reason). EXPECTED while waiting, on Edit Schedule's week, the board and View-only Sched's working
  copy where it shows: its words struck through AND underlined, both dotted, in AL1's lemon (computed
  `underline line-through`, `dotted`); the CX tag, red edge and struck times red. Publish AL1: both solid, lemon, on all
  three (View-only's published face too). Publish an unrelated AL2: the words' strike red, solid, no underline. Picture
  each state at 3x, cropped.
- **F2 · a long name broken over two lines.** A cancelled item whose words wrap onto two lines in its box (type a long
  remark, or narrow the window): EXPECTED the strike and the line run through every line of the words, waiting and
  newest — never one band across the box, never only the first line.
- **F3 · a cancelled request's own name.** Cancel a request through its Ground Programme row (round 3 C9's route). Its
  name under Personal Inputs (and under Unavailable if a cancelled request shows there): EXPECTED with no amendment
  mark, a red strike at rest AND under the mouse (on Edit Schedule the mouse adds the click underline beside the strike,
  never instead of it); where the name carries the amendment's mark, the strike in the amendment's colour beside its
  line, unchanged under the mouse. Read away and over, on Edit Schedule and the board.
- **F4 · a cancelled flight line with an emptied remark, on the board.** On a published day erase a flight line's remark
  (its box emptied), cancel that line, leave both waiting. EXPECTED on the board: the emptied remark keeps its short
  dotted mark where its words began (its grey hint kept, no line under the hint), not covered or struck; any of the
  line's other words carry the strike in the amendment's colour beside their line.
- **F5 · History on.** With F1's cancel waiting and with a changed request on the board, turn History on (the board's
  History button, and Edit Schedule's). EXPECTED: every changed detail's gold dot still drawn — on the cancelled item's
  box and on the board's request box — and kept while the mouse is over the request box.
- **F6 · the board's request box under the mouse (D3073).** File a leave for Monday after Monday is out, publish it as
  AL2 (an AL1 first, so AL2 is orange). On the board move the mouse onto its box. EXPECTED: the box's ground a touch
  lighter; its letters' colour, its line's colour (orange `rgb(255, 149, 72)`), style and thickness unchanged; no
  `filter`. Repeat while it waits (dotted) and once older (its words in the amendment's colour, no line). Pictures away
  and on, cropped, 3x. Also the same box with no amendment mark: its ground lightens, no line appears.
- **F7 · the board's cleared area.** On a published day clear a formation's area on the board by its own keys; leave it
  waiting, then publish it. EXPECTED: its line `1.5px`, dotted then solid, in the amendment's colour; a changed (not
  emptied) area beside it 1px.
- **F8 · the phone, once.** WebKit 402×874: F1's cancelled item waiting and newest on the board and View-only Sched,
  one picture each — the strike through the words visible, nothing cut off. A tap on the request box (F6) opens its
  window, a picture within about 100ms of the tap and the settled one.
- **F9 · the plain-user round, for what the fixes touched.** As a scheduler would: on the board cancel an item, change
  your mind (Undo), cancel again, publish; open the cancelled item's window and close it every way it closes; hover and
  click every request box in Personal Inputs and Unavailable on the board and Edit Schedule; each opens the right
  request. Picture any place that looks wrong.

**Report:** one file, `docs/handpass/parts/2026-12-01-al-look/r4.md`: each case PASS / FAIL / RECORD / NOT WALKED, the
values read, picture paths, and for a FAIL the steps that reproduce it. Then stop every server and browser you started,
and send a short summary once.

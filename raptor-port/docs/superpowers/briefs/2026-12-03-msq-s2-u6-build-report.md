# S2 step U6 — the build's report: D3101, then Pass A (3 Dec 26)

**Builder: Opus 5.5** (checked — the model this helper runs on). Worktree `D:/wt/a232-u6`, branch `claude/msq-s2-u6-232`,
from `b764752c4` (the coordinator's answers to Pass 0). Brief: `2026-12-02-msq-s2-u6-brief.md` revision 3 with its head
"His answers, 2 Dec 26"; Pass 0's report `2026-12-03-msq-s2-u6-pass0-report.md`, its §8 (the coordinator's answers)
governing. Nothing pushed. Stopped after Pass A, as asked.

Every run below was one test file, or one path-filtered run, from `raptor-port/` — never the full suite. Runs' output
kept in the helper's scratch (not committed); the counts are copied here.

---

## 1. D3101 — a Save on the short row after another admin changed the man (a fault, red first)

**Status:** built, green, committed alone ("U6 D3101: …").

**The ruling (his, 2 Dec 26, card 66 as recommended):** a Save on a person's row on Admin → Users stops, with the same
note — "<callsign>'s row changed while it was open, so nothing was saved. Open it again." — whenever another admin changed
that man while the row was open, whatever else was pressed meanwhile. It answers `[MSQ-S2-U1-READS-LEFT]` (f).

**The cause (Pass 0 §1 item 8, confirmed):** the short row — another squadron's man on this page — held no copy. It
follows the store live on every draw (built so in U1's rounds, pinned by several reads), so at its Save it had nothing to
compare but the draw just before. Where any redraw came between another admin's change and the Save — a fold opened, a
search typed and cleared — the page carried the row to where the man now stood (U5's R8) and the Save wrote the pick over
the other admin's change, with no note. Only a Save with nothing redrawn was refused (U5's R8a).

**The fix (`ui/UsersPanel.tsx` only — the smallest change, at the root):**
- The open row's record (`OpenedOn`) gains `access` — for a short row, what the man held when the row opened: his
  sign-in, his role as the Role box reads it (the master admin mark first), whether his sign-in is on, and every
  squadron's line he holds. Null for the whole row and the archived row, whose copy already holds all of it.
- The short row's Save, after the existing check (`askAgain`), compares it with the store: different → nothing is sent,
  the row closes, and the page says the one existing note (`onClose(true)` — the same path as every refused press). No
  new words.
- The row still **shows** the store live while it stands — nothing about its drawing changed; only its Save asks.
- Comments say why and cite D3101 (the short row's "holds no copy" block, the new reader, the Save).

**Tests first — `src/ui/msq-s2-u6-d3101.test.tsx` (new, 6 cases), Pass 0's proof made the test:**

| Case | Before the fix | After |
|---|---|---|
| Hunter under "▾ 142", View picked; Saber ends his Plan of 149 unseen; "▸ 150" opened; Save | **red** — View written, no note | nothing written, the note, row closed |
| the same with a search "Hun" typed and cleared between | **red** — View written, no note | the same |
| pin: nothing pressed between (U5's R8a) | green | green |
| Saber lowers his Plan to View — the very line picked; "▸ 150" opened; Save | **red** — nothing written, but no note | nothing written, the note |
| Saber gives Hunter Plan of 150 (a line this short row does not show); "▸ 150" opened; Save | **red** — View of 149 written, no note | nothing written, the note; his Plan of 150 stands |
| pin: the whole row, the same steps (Osprey's row, a sign-in name typed; Saber gives him View of 142; "▸ 150" opened) | green — the redraw closes it with the note | green |

Seen failing first for the stated reason: 4 failed, 2 passed — each failure "expected { held: 'view', note: 0 } to deeply
equal { … note: 1 }" (the Save wrote, or stopped without a word).

**Pins flipped — 8 tests in 5 files, each re-pointed by name "re-pointed at U6 (D3101)" with a comment giving the old
expectation and why.** Each was seen **red on the old code** with its new expectation (8 failed, 303 passed), and green
with the fix:

| File | Test | Was | Now |
|---|---|---|---|
| `msq-s2-rejudge10` §60 | control: a draw before the press, the row carried under 142, Save | gave View — (f) "as built" | refused, nothing written, the note (the carry itself unchanged, no note) |
| `msq-s2-rejudge3` §15 | a pick made before the line changed — Kestrel's View, then Saber gives Mako Plan of 149; Save | one call, View saved over the Plan | refused, the Plan stands, the note |
| `msq-s2-rejudge4` §21 (×2, strict and not) | Saber's own Undo takes Hunter's Plan under his open row with View picked; Save | View saved | the row still open, pick kept, no note (Astra 1's point, unchanged); Save refused, the note |
| `msq-s2-rejudge2` §9 | Saber ends Ranger's View; the row shows None; Kestrel then picks View and saves | one call, View saved | refused, None held, the note |
| `msq-s2-rejudge2` §9 | Saber gives Mako View; the row shows it; Save with nothing picked | nothing sent, no note | nothing sent, the note |
| `msq-s2-rejudge3` §15 | a sign-in given under an open "No sign-in" short row; the row follows; View picked; Save | one call, View saved on his new sign-in | refused, nothing given, the note |
| `msq-s2-rejudge5` §32 | no pick; he is made a master admin under the open row; Save | nothing sent, nothing said | nothing sent, the note |

**Readings — for the coordinator to confirm or turn (none put to him by me):**
1. **"While the row was open" taken whole, as the brief's step 2 wrote it** (the access held from the press that opened
   the row). So a Save is refused also where the admin **saw** the change — the row follows the store live — and picked
   after it (rejudge2 §9's second, rejudge3's sign-in pin), and a Save with **nothing picked** says the note, though it
   sends nothing either way (rejudge2 §9's first, rejudge5 §32). Card 66's own case was a pick made **before** an unseen
   change. **The other way, ready if wanted:** hold his access with the pick instead of at the open — refused only where
   his access changed after the pick was made; that keeps those four pins as they were, flips only §60, the Mako pin and
   the own-Undo pin, and the "lowered to the very line picked" case of the new test would then close silently (the pick
   is let go as equal; nothing is written). About half an hour to switch.
2. **"His access" is all of it, not only this squadron's line:** his sign-in, role, on/off and every squadron's line —
   "another admin changed that man" reads as any of them (the new test's Plan-of-150 case). His name, callsign and seat
   are not access and stay out.
3. **The admin's own Undo counts as a change** (rejudge4 §21). D3101 names another admin; the Save cannot tell who made
   a change, and the whole row's copy has refused the admin's own Undo the same way since U1's fourth round — one rule
   for both rows.

**Checks:**
- `msq-s2-u6-d3101`: 6 passed.
- The 5 re-pointed files and the new one together: 317 passed.
- Every `msq-s2-*` in `state/` and `ui/` (path filter, 67 files): **1,571 passed, 1 skipped** — the U5 page test's R8 and
  R8a (`msq-s2-u5-page`) and `msq-s2-rejudge3` among them. Before the re-points: 8 failed (the table above).
- §8's other readers (18 files: `accounts-newperson`, `msq-admin-config`, `msq-fix3-admin-panel-undo`, `msq-guard-doors`,
  `msq-guard-open`, `msq-guard-g`, `msq-users-filter`, `admin`, `adminclear`, `accounts-ui`, `userslist-model`,
  `msq-users-row`, `onedoor-users`, `msq-bell-tap`, `postout-landing`, `pageclaw`, `msq-guard-asis`,
  `msq-guard-rollcall`): **585 passed, 5 todo** (18 files).
- `npx tsc -b`: clean (exit 0).
- `npm run lint:changed -- --base HEAD --include-untracked`: "no new finding".

**Open items:** the three readings above; D3101's reads fold into U6's read of four of the finished code (Pass 0 §8
answer 6) — nothing of it has been read yet. `[MSQ-S2-U1-READS-LEFT]` (f) is answered by D3101 and built here: its
backlog line is the coordinator's to close (I did not touch `OUTSTANDING.md`).

**Files touched:** `src/ui/UsersPanel.tsx`; `src/ui/msq-s2-u6-d3101.test.tsx` (new); the five re-pointed test files
`src/ui/msq-s2-rejudge2/3/4/5/10.test.tsx`. Outside §5's list for Pass A: all of them — named here, D3101 being its own
fix before Pass A (Pass 0 §8 answer 6).

---

## 2. Pass A — the jumps' model, additive (`ui/usersfilter-model.ts`)

**Status:** built, green, committed alone ("U6 Pass A: …"). Nothing on the page changes: no file but the model and its
new test touched; no existing test changed.

**Changes — added at the foot of `ui/usersfilter-model.ts`, nothing above it touched:**
- `jumpsOf(view)` — decision 1: for `people`, `outgoing`, `incoming`, `others`, in that order, the desktop's words, the
  phone's short word ("Others"), the count read from the very group the heading draws (`order` — never a second count),
  `onPage`, `shows`. Never "View only", Waiting, the Archived fold or a squadron's fold. Words exactly §4's.
- `phoneLook({ full, bare, row, gap })` — R4's three steps from measured widths: equal shares where every one fits its
  share; else by words with counts where that fits the row; else no counts. Returns the look and each button's width.
- `STOP_GAP = 8` — G, as Pass 0 §8 answer 9 kept it.
- `litByPlace({ heads, pinFoot, screen, left, travel })` — R7 point 3, the interim of question B as he answered it
  (D3103); the one function question B would change. It is the questions kit's `litNow`, the "within 1px" added.
- `litJump({ onUsers, jumps, hold, place })` — R7's order: not on Users → none; a jump not live never lit; a live hold;
  else the place (a place not live, or none, → the first live jump).
- `holdStands(hold, jumps)` — a hold whose jump stops being live ends for good (the page keeps what it returns).
- `landingJump(at)` — R7's mapping: People, Outgoing, Incoming → their own; the block and "View only" → the block's; a
  squadron's fold, the Archived fold, Waiting, none → no hold.
- `jumpFolds(view, key, folds, query)` — R6: a jump to a folded group opens it as his own press of the heading would
  (his press during the search while one is typed, else his tap); an open group and People are handed back untouched.

**Tests first — `src/ui/msq-s2-u6-model.test.ts` (new, 33 cases, jsdom, `withThird()`):** all 33 seen failing first,
each for the one reason that the functions were not built ("… is not a function"), run against the model as committed
before the pass; then 33 passed. What they hold, by §7's list:
- **Which jumps:** Kestrel on 149 with Raven posting out and Heron posting in — four, in order, words as §4, each count
  its heading's (People 8, Outgoing 1, Incoming 1, the block 3); nobody leaving — three; nobody leaving or arriving —
  two; the four keys and no other with View only, Waiting (2), an archived man and the squadrons' folds all on the page;
  Mako on 150, Saber and Hunter on 142 — every drawn jump's count its heading's.
- **The block empty — its jump present, 0, live:** on **142** (Saber), not 149 — see Readings 1.
- **A search:** "Hun" — only the block's jump live, the list's length, order and counts unchanged; "Bol" — none of the
  four live (see Readings 2); "zzqq" — none live; a Personnel tick emptying Outgoing with no search — its jump live.
- **The phone's look:** equal (60 ×4 in 330 → 78 each); his phone's 78 ×4 equal, 79 → by words; the drawn s2-11
  (67 / 81 / 75 / 60 in 301, 6px gaps) by words, exactly filling, one pixel more → no counts; a share not whole
  (70.75): 70 fits, 71 does not; three and two jumps, one pixel either side of each switching point.
- **The lit jump by place — "changes at his question B (U6)":** the kit's measured 142 pages, desktop and phone (240 /
  252 px short of the end → Outgoing; at the end → the block); the top → People; a heading 1px past the line → its
  group, 5px short → the one before; no travel → the first; travel shorter than a list-height (half way: the line at
  about 464.5, 1px either side); the same answers down and up; only live heads read, none → none.
- **pin:** a heading stopped at the stopping line (the bar's foot + 8), at the line and 1px either side → its own group.
- **The lit jump over all, a landing's jump, a press on a folded group:** as §7 lists them.

**Checks:**
- `msq-s2-u6-model`: 33 passed.
- Every `msq-s2-*` in `state/` and `ui/` (path filter, 68 files with the new one): **1,604 passed, 1 skipped**.
- §8's other readers (the same 18 files as D3101's check): **585 passed, 5 todo**.
- No test changed in Pass A (the diff holds the model and the new test only).
- `npx tsc -b`: clean (exit 0).
- `npm run lint:changed -- --base HEAD --include-untracked`: "no new finding".

**Readings and open items:**
1. **"The block empty" cannot be had on 149 in this world:** Saber, a master admin of 142, always stands in 149's
   "From other squadrons" (master admins are its named rows), so the block counts 3 with Hunter and Ranger and never 0
   there. The case is tested on 142, where nobody of another squadron holds a right. §7's "Kestrel on 149 … the block
   empty" read as "a page whose block is empty".
2. **§7's search "Bol" on 149 does not do what §7 says** ("the block's live"): Bolt is a 142 man found only under
   "▸ 142", so every jump goes grey. The case "the block's live" is tested with "Hun" (Hunter, in the block — Pass 0's
   table), and "Bol" kept for the all-grey-but-a-fold case.
3. **R7's "a heading a press has just stopped at the line is always its own group's" holds only outside the page's last
   list-height of travel.** Inside it the line has slid below the stopping line, so a short group stopped at the top
   can read as the next group's (desktop example: Incoming stopped at the top with 240px of travel left and a group
   106px tall — the line is at about 624, so the block's heading, 106px below, is above it). After a press the hold keeps
   the pressed jump lit (R7 point 2), so this shows only once he scrolls; the pin is tested where the line is the
   stopping line. For question B's function, not built otherwise.
4. **The phone's three looks only:** where even the bare words overrun the row (the zoomed phones, Pass 0 §1 item 5),
   the model answers "no counts" and says nothing more; the fourth look is card 70 (a), Pass C1's.
5. `landingJump` takes the model's group keys (`people`, `viewonly`, `sqn:…`); the page names People's place by an
   empty string and a squadron by its id — Pass B maps them.

**Files touched:** `src/ui/usersfilter-model.ts`, `src/ui/msq-s2-u6-model.test.ts` (new) — both in §5's list for Pass A.

---

## 2a. The document check, and a comments-only follow-up commit

`npm run docsize` first failed on three new code comments that called something a "reading" with no READING D<n> tag
(the D3101 hold's scope in `UsersPanel.tsx`, the own-Undo re-point in `msq-s2-rejudge4`, and `landingJump`'s line
copied from the brief's R7). I did not mark any ruling's full row — that is the coordinator's to settle with him — so
the three comments were reworded: the first two now point to this report's §1 for the coordinator to confirm, the third
cites the brief's R7. Comments only: no behaviour changed (the three affected test files re-run green, `tsc -b` clean).
Then **docsize passed** ("every record accounted for"; HANDOFF and OUTSTANDING over their size, deferred under D29, as
before — not mine). Committed with this report.

---

## 3. Ten-line summary

1. D3101 built red first: the short row's Save now refuses, with the one existing note, when the man's access changed
   since the row opened — whatever was pressed between. The row still shows the store live.
2. Pass 0's proof is the test (6 cases; 4 red before the fix, all green after), plus a pin that the whole row was never
   open to it.
3. Eight older pins that held the old behaviour are re-pointed by name, each seen red on the old code.
4. Three readings for the coordinator: "while the row was open" taken whole (the brief's step 2), so a pick made after
   the change was seen, and a Save with nothing picked, are refused too; "his access" is every line, role and sign-in;
   the admin's own Undo counts. The narrower way (refuse only a change after the pick) is ready if wanted.
5. Pass A: the jumps' model added — the four jumps, the phone's three looks, the lit jump by place and over all, a
   landing's jump, a press on a folded group. Nothing on the page changes; no existing test changed.
6. 33 new model tests, all seen failing first, all green.
7. Every `msq-s2-*` file and §8's 18 other readers green after each step; type check and code check clean.
8. Two of §7's set-ups did not fit the world (the block can't be empty on 149; "Bol" finds no 149 man) — tested the
   nearest true way, named.
9. R7's "a stopped heading is always its own group's" fails inside the last list-height of travel — named for question B.
10. Nothing pushed; D3101's reads (Astra, a fresh Opus, a fresh Fable, the security reader) are still owed, folded into
    U6's read of the finished code.

---

## 4. Pass B — a desktop: Admin's left column, the list under "Users", the top row staying under the bar (3 Dec 26)

**Builder: Opus 5.5** (checked — the model this helper runs on), a fresh helper. From `1d6bf7c53` (D3101 and Pass A, the
cards' mock folder merged in). Brief: §5 Pass B, §7 "Pass B", decisions 2–4; his answers A (D3102), B (D3103), C (D3104);
Pass 0 §8 governing. **His D3124 (3 Dec 26, card 73: "I'm not building a screen reader function") came mid-pass**: the
list has no spoken name of its own — the stand-in constant ("In Users") I had added, its `aria-label` and its test were
taken out; one line cites D3124 where the name stood. Stopped after Pass B, as asked; nothing pushed.

### Status
READY FOR INDEPENDENT REVIEW (as Pass B of U6 — the walk, the drawing check's U6 spec, the sweep and the four reads are
later steps).

### Changes
- **`ui/UsersJumps.tsx` (new — outside §5's three files, named):** the small jumps part (decision 2): the list it draws,
  its own state (the hold, the place, the run and its white), the window's scroll, wheel, finger and keys; `useWide`
  (a desktop's width, drawn again across 821px); `useDeskTop` (the root's pad and the stuck row's hairline watcher). Kept
  out of `UsersPanel.tsx` so a change of the lit jump or the white draws the list and one heading's mark, never the rows.
- **`ui/AdminPage.tsx`:** the column drawn from `CATS` (exported, for its test — decision 4; no "Display" entry); the
  Users entry in a card of its own (`.adm-catcard`): its button — class `adm-cat`, `.on`, `aria-current`, its words
  unchanged — then an empty place for the list, handed down as state through a callback ref (decision 2, 3);
  `openUsers` passed to `UsersPanel` (a jump on another Admin page opens Users — D3104); the 1px mark the hairline's
  watcher reads, at the head of the pane's body (see Readings 5). `onScreen` (D216, D227) untouched.
- **`ui/UsersPanel.tsx`:** the list drawn through a portal into that place at a desktop's width, on every Admin page,
  from the page's own view (`jumpsOf`); a press opens a folded group through `jumpFolds` (R6); a bell's landing handed
  to the jumps part as `landingJump` of where the man is drawn (R7's mapping); "People · n" gets `id="accPeopleHead"`
  and `tabIndex={-1}` (the keys land there after a press by the keys — its look unchanged); `useDeskTop` while Users is
  on his screen at a desktop's width.
- **`ui/scheduler/15-admin-help.css`:** the card and the list (built to `s2-02-d-column`'s measures); the column sticky
  under `--topbar-h` at the gap it has (18 to "Admin"), its own scroll only where taller than the room to the card's
  foot at the page's end (the window less the bar, 18 and 138), 4px of its own for the focus rings, given back by its
  margin; `.adm-pane` `overflow: clip` (was `hidden`); `#accTop` sticky 12 under the bar at a desktop's width, its fill
  outside its box (16 above, 12 under — 10 while the Add form is open at rest), the hairline only under
  `[data-stuck]`; the four headings' `scroll-margin-top: 8px` (G); the white mark (`--ink`, 0.3s fade, none with less
  motion).
- Nothing in `postout.css`, `kbscroll.ts`, `topbarvar.ts` or the model changed.

### Tests first — `src/ui/msq-s2-u6-page.test.tsx` (new, 52 cases; jsdom, `withThird()`)
Kestrel on 149 with Raven posting out and Heron posting in (Pass A's world). Where a place is needed, each heading's box
is stubbed by its id with the window's scroll (jsdom draws none). **Seen failing first, on the code as Pass A left it
(with `CATS` exported and an empty `UsersJumps.tsx` so the file loaded): 47 failed, 5 passed.** The 47 failed for the
one stated reason — nothing built: no list ("the control is drawn: expected null"), no rule in the stylesheet ("a rule
for … expected -1"), no pad, no watcher. The 5 that passed are pins, named: the entries are `CATS` in order and `.adm-cat`
matches them alone; the Users button pressed from Squadrons opens Users; the waiting badge and "n waiting for access";
at a phone's width no list and no jump the keys can reach; at a phone's width no pad set by Pass B. One more holds a pin
behind a premise: "the list standing on Squadrons does not make Users on his screen" failed first at its premise ("the
list stands"), and its assertion (a request made while Squadrons is open stays new — D216, D227) is a pin of `onScreen`
as it was. What they hold, by §7's list: the column (V36); the list, its words and counts (§4), People lit at the top,
the lit one `aria-current`; **"— changes at his question C (U6)", turned to the answered way (D3104):** with Squadrons,
Squadron config or Data open the same list stands, none lit, back on Users People lit; the visibility cases (a phone's
width, drilled in or not; the window drawn under 821px and back, the hold dropped; the member view switched on and back
through the real door; Admin left and re-entered; Kestrel, Hunter, Saber and Mako each on his page — every count the
heading he is shown); a press (smooth, to the heading's start; with less motion at once; a folded group opened first;
an open row with a change untouched, no note; a grey jump does nothing); the keys (Enter → the fold button, Space →
"People · n", each asking no scroll; a pointer press leaves them); the hold's end, from a press of "Incoming" (the run's
scrolls; a scroll after rest; a wheel on the page during the run; a wheel in the Filter panel or the column; a tap, a row
opened, Filter, the search typed in, a wheel moving nothing — each leaves it lit; a search hiding its group ends it for
good); the white (after 120ms at rest, the clock restarted by each scroll, by 1.5s at the latest, a second then the
fade, none once his own scroll ended the hold, at the press with less motion); superseding (a second press in the white
second, two quick presses by the keys, a landing on People during a run, a landing under a squadron's fold, Users left
mid-run); a jump pressed on Squadrons (Users opens, the run asked only once it is shown); judged with no scroll (a fold;
an Undo of the posting out — its jump gone); the rows not drawn again by a scroll, a lit change or the white (the rows'
posting reader counted: 0); **"— changes at his question A (U6)"** (the top row sticky at a desktop's width, its box 12
under the bar, its fill 16 above it; the card clips); the hairline only while stuck (one watcher on the mark, its line
the bar + 12); the root's pad `calc(var(--topbar-h, 0px) + 61px)` only while Admin → Users is on screen; the stylesheet
read as text (the column; the entry's lit look drawn once; G alone; the white with no glow or ring; the chip's "on"
colours, grey 38%).

**Re-points: none.** One older test went red on the first build — `msq-guard-g` G3, "the top row is the first thing on
Admin → Users" — because the hairline's mark stood first in the Users section; the mark was moved to the head of the
Admin pane's body instead and G3 stands unchanged (Readings 5). No `.adm-cat` reader and no reader of `#accTop`'s box
changed: the entry's button keeps its class and words, and the row's box at rest is where it was (measured below).

### Checks (from `raptor-port/`, one file or one path-filtered set at a time — never the full suite)
- `msq-s2-u6-page`: **52 passed** (D3124 took the name check out of one test — it is now a test of the list without a
  name; the count is unchanged).
- Every `msq-s2-*` in `state/` and `ui/` (path filter, 69 files with the new one): **1,656 passed, 1 skipped** — the same
  after the mark moved and D3124.
- §8's other readers (the 18 names as path filters — 21 files): **789 passed, 1 failed (G3, above), 6 todo** on the first
  build; after the mark moved and D3124: **790 passed, 6 todo**.
- `npx tsc -b`: clean (exit 0). `npm run lint:changed -- --base HEAD --include-untracked`: "no new finding" (one
  `only-export-components` kept with its reason: `CATS`, read by its test; an effect's cleanup and a hold that follows a
  prop, both flagged, reshaped to the app's own patterns rather than silenced).
- **The browser measures, under the checks lock** ("claude/msq-s2-u6-232 — U6 Pass B", taken before `npm run build`,
  released the moment the last run ended): bundle `index-CV0_qiYQ.js`, `vite preview` on 4756 (checked free first,
  stopped after). Script `docs/mock/2026-12-03-msq-s2-u6-passB/pb-measure.mjs` (no fixed waits — each step waits on what
  it measures; "at rest" is the scroll unchanged over ten frames). The staged world `jump142` (Hunter on his 142: People
  59, Outgoing 1, Incoming 1, "From other squadrons" 1). Facts in `d-facts.json`, `s-facts.json`, `dz1.5-facts.json`.

### The measures, each with its pictures (`docs/mock/2026-12-03-msq-s2-u6-passB/`)
His PC = Chromium STARTED at 1.25, 1536×730 (`d-*`); his PC zoomed 150% (`dz1.5-*`, 1024×487); a phone on its side =
WebKit 874×402 ×3 (`s-*`, the desktop's layout).

| Measure | his PC | 150% | on its side | Drawn / ruled |
|---|---|---|---|---|
| Users card with the list (`col-users`) | 183.6 tall | 183.1 | 184 | `s2-02`: 184 |
| a jump: height, pitch | 28, 30 | 28, 30 | 28, 30 | 28 with 2 between |
| the jump's words vs "Users"'s words (left edge) | 388.2 / 388.4 | 132.2 / — | 81 / — | the same line |
| the jump's box from the card's outer left | 52.4 | 52.7 | 53 | 53 |
| the column (with its 4px each side) / its room | 432.4 / 525.2 — fits | 236.9 (capped) — scrolls inside | 195 (capped) — scrolls inside | R3 |
| the column's top at rest, halfway, at the end | 71.2, 71.2, 71.2 | 116.5 ×3 | 73, —, 72.5 | stays put |
| the entries moved by Squadrons / Squadron config / Data | 0, 0, 0 (`col-squadrons`) | 0 | 0 | D687, D3104 |
| `#accTop` at rest: top, height, gap to "Waiting" | 136.4, 36, 18 | 180.7, 36, 18 | 136, 36, 18 | Pass 0: 136.4; D3006: 18 |
| hairline at rest / stuck | none / 1px | none / 1px | none / 1px | only while stuck |
| the band stuck: its top, foot, height under the bar (`mid`, `end`) | 53.2, 118.2, **61** | 98.5, 163.5, 61 | 55, 120, 61 | card A: 61 |
| a row of the list seen between the bar and the band's foot | none (mid, end) | none | none | D1518 |
| a heading stopped by its jump vs R5's line | People 126.5 vs 126.2 | 171.6 vs 171.5 | 127.5 vs 128 | one line |
| the white heading | rgb(241,244,247) = `--ink` | the same | the same | `--ink` over `--ink-2` |
| the run's time to its last scroll (scroll events) | People from the top 211ms (10); Incoming from the top 1,027ms (59); People from the end 1,044ms (60) | 261 / 1,278 / 1,311ms | 146 / 203 / 198ms | the browser's own (R5); the film ~0.6 s |
| the lit jump by place, a hand scroll (0.25, 0.5, 0.9, 0.97, 1 of the travel) | People, People, People, From other squadrons, From other squadrons | the same | People ×3, others ×2 | D3103 |
| "+ Add a person" pressed halfway (`add-from-half`) | the page to 64px from its top; row 72.4–108.4, form at 118.4 (10 under), the keys in Callsign | 62.9; form 10 under | 65; form 10 under | as today, under the row |
| a jump pressed on Squadrons (`other-jump-reached`) | Users opened, Outgoing lit, run to the end | the same | the same | D3104 |

The column beside the drawing: `d-col-users.png` against `s2-02-d-column` — the same card, lines and lit look; the
one difference is the drawing's fifth "Display" entry (the bell section's, decision 4). The kit's own drawing (Pass 0's
436) stood 12px taller than `s2-02` (20 between the icon and the list, against 11 drawn): built to `s2-02`, the
approved drawing. Nothing differs by more than about 1px from `s2-02` on his PC. The stuck band against card A
(`q1-rec-d`): 61 under the bar, as drawn; the hairline drawn by card A is shown only while stuck (Pass 0 §8 answer 1).

### Evidence kept apart
A test browser's (Chromium on Windows, WebKit on Windows) — every figure above. Only his own screens can show: his PC's
real font (Segoe UI assumed, not asked of the page), the smoothness of the run by eye, a wheel's feel on the stuck row.
The phone's pinned rows, its font and the spring are Pass C's.

### Open items
- Pass C1, C2, D, E as the brief and Pass 0 §8 order them. The browser tests `cslong-users-fit`, `geometry`, `onedoor`,
  `users-fit` and the drawing-check specs `msq-s2-u4`, `msq-s2-u5`, `save-band`, `taken-back-sans` are the walk's run
  (§8) — not run here; nothing they read moved at rest (the row's box, the column's title, the entries' words), but the
  Users entry's **button** is now 240.8 wide inside its card (the card 244, as the entry was): a spec measuring the
  entry's box for its look should read `.adm-catcard` (decision 3) — none was found doing so in Pass 0's list.
- The four reads of the finished code and the security reader (decision 7) — owed, with D3101's.
- On a phone on its side, and at his PC at 150%, the column scrolls inside itself (R3) — its foot is cut where the room
  ends (`s-mid.png`): as built by R3, for the walk to look at.

### Readings (each mine, named — none put to him)
1. **A grey jump stays in the keys' reach** (`aria-disabled`, not `disabled`) and does nothing — R9 "stays where it
   stands" with R10 "every jump reached by Tab".
2. **No hover look on a jump** — none was drawn; left out rather than invented (the pointer shows a hand).
3. **The root's pad is not set on a phone in Pass B** — the brief gives the phone's pad to C2 (bar + pinned rows).
4. **The list built to `s2-02`'s spacing** (11 under the icon, 8 under the list) rather than the questions kit's 20 —
   the approved drawing wins; the column is 12px shorter than Pass 0 measured with the kit.
5. **The hairline's 1px mark stands at the head of the Admin pane's body**, not inside the Users section — the same
   place on the page (the section's top), and G3's "the top row is the first thing on Admin → Users" stands.
6. **A wheel turned during the run ends the hold even at the page's end** — R7 point 2's "during the run, his own
   scrolling ends it at once" taken over "a turn of the wheel that moves nothing" (which the tests apply after rest).
7. **A landing's own scroll is its run's** (the same 120ms rest as a press), so the bell's scroll to the man never ends
   the hold it set; a landing turns nothing white and moves no keys.
8. **The row's fill at rest reaches 12 under the row (10 while the Add form is open)** — the card's own colour on the
   card, so nothing changes to the eye and nothing of the form is covered.
9. **The run's time is the browser's own** (R5): Chromium takes about 1 s for a run of 3,000px and 0.2 s for a short one;
   WebKit about 0.2 s — not the film's 0.6 s. Said for his look.
10. **D3124:** the list is a plain list with no name; the lit jump is still marked current (`aria-current`), as R2 had it.

### Ten-line summary (Pass B)
1. Admin's left column stays put on every Admin page, scrolling inside itself only where it is taller than the room.
2. Under "Users" stands the list of jumps — People, Outgoing, Incoming, From other squadrons — on every Admin page (D3104).
3. The list is built to the approved drawing `s2-02` within about 1px; the Users entry's lit look is drawn once.
4. A press runs to its heading under the stuck row, opens a folded group, holds its jump lit, then turns the heading
   white for a second once the page is at rest.
5. The hold, the white and the keys follow R5, R7 and R10 exactly, the newest press or landing superseding the rest.
6. On a desktop the search row stays under the top bar (D3102): a 61px band, its hairline only while stuck, nothing
   at rest moved.
7. A jump pressed on another Admin page opens Users and only then runs.
8. 52 new tests (47 seen failing first, 5 pins named); every `msq-s2-*` and the 18 readers green; type and code checks clean.
9. Measured on his PC's size, at 150% and on WebKit on its side: no leak under the band, every heading stopping on the line.
10. D3124 taken in: no spoken name for the list. Nothing pushed; the walk and the four reads still to come.

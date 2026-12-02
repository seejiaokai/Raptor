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

---

## 5. Pass C1 — a phone: the row of jumps and its looks (3 Dec 26)

**Builder: Opus 5.5** (checked — the model this helper runs on), a fresh helper. From `cb06ceee9` (D3101, Pass A, Pass B, the
brief's head with his answers of 3 Dec). Brief: §5 Pass C1, §7 "Pass C1", decision 6 as Pass 0 §8 answer 1 confirmed it,
R4 with his **D3126** (card 70: two rows of two, then one to a row — the fourth look) and **D3125** (no spoken names or
words: §7's "the fourth with its full name for a screen reader" is void, and none was written). Not pinned — that is C2's.
Stopped after Pass C1, as asked; nothing pushed.

### Status
READY FOR INDEPENDENT REVIEW (as Pass C1 of U6 — the pinned rows, U6's own drawing check, the sweep, the walk and the
four reads are later steps).

### Changes
- **`ui/usersfilter-model.ts` — `phoneLook` gains the fourth look (D3126):** where even the bare words overrun the row,
  `two` (two to a row, each a half, the counts back where every label with its count fits its half — card 70's drawing,
  all or none) or `two-bare`; where even a half cannot hold the widest bare label, `one` / `one-bare` (one to a row, the
  counts back where every one fits the row). Pass A's three looks untouched — its 33 tests unchanged and green.
- **`ui/UsersJumps.tsx` — the same jumps part's phone look (`row`):** the app's filter chip, the phone's words ("Others"),
  the count after the word, lit by the chip's own "on" look, grey where the search hides its group (still in the keys'
  reach, doing nothing — R9); the press, the hold, the place and the white as the desktop's (one part, two looks). Its
  look is measured, never a screen width (decision 5): a hidden, clipped measuring copy holds each jump at its own words'
  width with its count; the look is judged again after every draw (a count, a jump gone or come), on the row's own
  resize watcher and the window's resize (the phone turned, the page zoomed), and when a font finishes loading — before
  the screen is painted, so no other look is ever seen first. On a phone the pinned foot R7 reads is the bar alone until
  C2 pins the rows.
- **`ui/UsersPanel.tsx` — decision 6's wrapper:** `#accTop` keeps its id, class and place; inside it `.od-topwrap` holds
  the search row and (on a phone, while Users is on his screen) the row of jumps; "+ Add a person" after it, outside it.
- **`ui/postout.css`:** at a desktop's width the wrapper is no box (`display: contents`) — the three one row as before; at a
  phone's width `#accTop` is no box and the wrapper is, and the top row's own layout is built again on the children by
  Pass 0 §3 T's three rules (the button `display:block; width:100%; margin:8px 0 12px`, 12 under the wrapper when it is
  last); the row's chip (28 high, 6 apart, 2px each side, the count at 60%, grey 38%, the accent focus ring) and the seven
  looks, each look's rule reaching the row's own buttons alone (`>`), never the measuring copy.
- **Re-points of the readers of the top row's box (Pass 0 §1 item 6), each named "U6 — D2652 way A":** see below.
- **Outside §5's files, named:** `e2e/users-fit.spec.ts`, `scripts/drawcheck/specs/msq-s2-u4.mjs`, `msq-s2-u5.mjs` (the
  re-points the brief asks for), and two small additions to the drawing check they need — `scripts/drawcheck/lib.mjs`
  (`box: 'children'`: a part that is no box of its own measured by its children's outer edge, opt-in per part) and
  `compare.mjs` (`relFoot`: a place measured from a part's foot), with three self-test cases in `selftest.mjs`.
  `docs/file-map.md` names them. Nothing in `ui/kbscroll.ts`, `ui/topbarvar.ts`, `ui/AdminPage.tsx` or
  `15-admin-help.css`.

### Tests first — each seen failing for its stated reason before the code
- **`src/ui/msq-s2-u6-model.test.ts` — 9 new (now 42; Pass A's 33 unchanged):** card 70 at 150% on his iPhone (row 194 →
  `two`, each 94 — the card's 94); at 200% (row 127 → `two-bare`, each 60.5 — the card's 61); the 375 phone at 200% (row
  114: a half, 54, cannot hold "Outgoing" bare, 57.3 → `one`, counts back); `one-bare`; one pixel either side of the third
  look's edge, of the counts' edge in two rows and of the half; three jumps (the third under the first); two jumps. **All 9
  red first for the one reason — the model still answered "no counts" (`bare`).**
- **`src/ui/msq-s2-u6-page.test.tsx` — 21 new (now 73), and one of Pass B's re-pointed:**
  - *Where the row stands:* the jumps' row inside the wrapper with the search row, "+ Add a person" after the wrapper,
    outside it, no list in the column; four buttons with §4's phone words, each count its heading's, the app's chip, no
    spoken name on any (D3125), "People" lit at the top; three when nobody is leaving; two when nobody is leaving or
    arriving; the Add form open — the button gone, the jumps there, the wrapper the top row's last part; a press on the
    phone's "Incoming" — its heading asked into view, the jump lit (the same part as the desktop's).
  - *The looks, by the widths handed to the row (the measuring stubbed):* the seven looks, one case each; **judged again
    when a count goes 9 → 10** (two men added to 149's People through the app's own add: "People 9" by words → "People 10"
    no counts); judged again when the row's width changes (a resize); a search — the hidden groups' buttons grey where
    they stand, none added or removed, the order and counts unchanged.
  - *The stylesheet as text:* the wrapper no box at a desktop's width; at a phone's width the top row no box, the wrapper
    a box, the button full width with 8 above and 12 under, 12 under the wrapper when last, the Add form's −2 kept; the
    row's chip; the seven looks; **every look's rule reaching the row's own buttons alone, never the measuring copy.**
  - **20 of the 21 red first for the one reason — nothing built** (no wrapper, no row, `data-look` undefined, "a rule for
    … expected −1"). **The 21st** (the looks' rules never reach the measuring copy) was written after the first browser run
    found that fault (below), and seen red on the faulty rules put back for one run, then green.
  - **The re-point, "U6 — D2652 way A":** Pass B's "at a phone's width: … none once Users is drilled into, and no jump the
    keys can reach" — written before the phone had its row. Its first half stands (Admin's first screen: no list, no
    jump); its second now reads: drilled into Users, still no list in the column, and the only jumps are the phone's row
    under the search. Seen red on the built row (expected 0, got 4) before it was changed.
- **pins:** decision 6's tests of the page's order (`msq-s2-page`, `msq-s2-u5-page`, `msq-guard-g`) unchanged and green —
  the wrapper changes no sibling and no order.

### A fault the first browser run found, fixed red-first
The measuring copy stands inside the row, and the looks' rules were written for any jump inside it (a space, not `>`):
under the equal look the copy was squeezed to 6px, every width read was wrong (`full` 6, `bare` negative), and the look
came out right at 100% only by luck — it read "equal" at every width down to 42. jsdom cannot see it (no layout). Fixed by
`>` on every look's rule and on the copy's own; the test above holds it; the second run measured true widths (below).

### Re-points of the readers of the top row's box — each named "U6 — D2652 way A", each seen failing first
On a phone `#accTop` is now no box (`display: contents`), so its box measures nothing (Pass 0 §1 item 6). Each reader
now reads the top row's foot as its children's outer edge, and its top as its first child's.
- **`e2e/users-fit.spec.ts`** — the "Nobody matches." gap (l.191–197), `firstUnderTop` (l.211) and the squadron fold's gap
  (l.319): the foot read through a part that is no box to its children. **Seen red first on the C1 build: 7 failed, all
  the phone's ("gap 269" — measured from a box at 0), the 7 desktop cases passing** (`users-fit-before-repoint.txt`);
  after: **all 22 green**. D3006's 18px is still measured — from the children's outer edge.
- **`scripts/drawcheck/specs/msq-s2-u4.mjs`** — the frame (l.210: the top row's top, now its first child's on a phone) and,
  on the phone's states only, `phoneTop`: the top row measured by its children's outer edge (`box: 'children'`), its place
  and width compared (its height gains the jumps' row — U6's own drawing check's to measure); every part measured from
  the top row that stands below it, and "+ Add a person", measured from its foot (`relFoot`) — the search and Filter keep
  its top.
- **`scripts/drawcheck/specs/msq-s2-u5.mjs`** — the same `phoneTop` (l.328's top row and every part under it) and the three
  frames that start at the top row (l.391, 416, 430 — now `#accTop, #accTop > .od-topwrap`, its wrapper where it has no box).
- **The drawing checks, run on the C1 build before and after** (reports kept: `drawcheck-u4-before-repoint.md`,
  `…-after-…`, the same for U5). **Before:** U4 115 differences (19 desktop, 96 phone — on the phone the top row "NOT FOUND",
  the search 135px off, every part under the row 171–177px off); U5 10 differences and **three phone states not checked
  at all** ("the frame: no #accTop"). **After:** U4 42, U5 7, none unchecked — and **on every state the phone now shows
  exactly its desktop's differences, plus one: the Users section 36px taller (34 in U5's card 60), the row of jumps and
  its 8 themselves** (and in U5's card 57, framed at the page's foot, the top row stands 36px higher off screen for the
  same reason). **Both specs stay red, for differences that are not Pass C1's and stood on the desktop before it:** the
  first line under the top row at 18, not the drawings' 12 (his D3004, D3006, ruled after those drawings), U5's world
  (U4's card 3: "Showing 0 of 10", the folds), and on the desktop Pass B's top row staying under the bar (his D3102: U4
  card 3 26px, U5 card 57 320px — the frame cannot scroll a stuck row away). None is mine to keep in a spec's `accepted`
  (it names his ruling for each difference — D1426); listed for the walk's drawing check.
- **The drawing check's tools** (named, outside §5): `lib.mjs` `box: 'children'` (opt-in per part; a part that is a box
  measures as before) and `compare.mjs` `relFoot`; `selftest.mjs` gains three cases (the line 18 under a row grown 36,
  measured from its foot — the same; 6px further — caught; measured from the top — still caught): **all 25 pass.**

### Checks (from `raptor-port/`, one file or one path-filtered set at a time — never the full suite)
- `msq-s2-u6-model`: **42 passed** (Pass A's 33 unchanged + 9). `msq-s2-u6-page`: **73 passed** (Pass B's 52, one
  re-pointed, + 21).
- Every `msq-s2-*` in `state/` and `ui/` (path filter, 69 files): **1,686 passed, 1 skipped**.
- §8's other readers (the 20 names as path filters — 23 files): **904 passed, 6 todo** (the same before and
  after the fault's fix).
- `npx tsc -b`: clean (exit 0). `npm run lint:changed -- --base HEAD --include-untracked`: "no new finding".
- **Under the checks lock** ("claude/msq-s2-u6-232 — U6 Pass C1", released the moment the last run ended): two builds
  (`index-BFfYmkMY.js`, then `index-CFkB7xi_.js` after the fault below), `vite preview` on 4756 (checked free, stopped);
  the browser tests `users-fit` (22), `cslong-users-fit` and `onedoor` (4), the two `geometry` tests that open Admin →
  Users (6 runs): **all green**; the drawing checks U4 and U5, before and after the re-point (above); the
  measures (below).

### The measures, each with its pictures (`docs/mock/2026-12-03-msq-s2-u6-passC1/`)
Under the checks lock ("claude/msq-s2-u6-232 — U6 Pass C1"), the build `index-CFkB7xi_.js` served by `vite preview` on 4756
(checked free first). The questions kit's staged world `jump142` (Hunter on his 142: People 59, Outgoing 1, Incoming 1,
"From other squadrons" 1). `pc1-measure.mjs` (no fixed waits — each step waits on a selector or on frames drawn), facts
per size in `<size>-facts.json`, one line a size in `pc1-table.txt`. **The font the test browsers drew: Arial** — the
page names "Inter Tight, sans-serif"; Inter Tight is not on this PC, so both WebKit and Chromium fell to their sans-serif,
which measures exactly as Arial (and Helvetica) on a canvas and unlike Segoe UI, Inter Tight or the monospace fallback.
**Apple's font cannot be had here; every fit below is Arial's, and the fit in Apple's font goes to his iPhone look.**

**The top row, every size and zoom — every figure equal to today's (Pass 0 §3 T: search → button 8, button → first line 18,
row → Add form 10, the button the full row):**

| Size (CSS px, density) | row | look | the jumps as drawn | search → jumps | jumps → button | button | button → first line | form open: jumps → form |
|---|---|---|---|---|---|---|---|---|
| his iPhone 100% (402×874 ×3) | 328 | equal | People 59 · Outgoing 1 · Incoming 1 · Others 1, 77.5 each | 8 | 8 | 328 × 36 | 18 | 10 |
| his iPhone 125% (322×699) | 248.4 | no counts | People · Outgoing · Incoming · Others, each its words | 8 | 8 | 248.4 × 36 | 18 | 10 |
| his iPhone 150% (268×583) | 194.3 | **two rows of two**, counts | 94.1 each, 62 high | 8 | 8 | 194.3 × 36 | 18 | 10 |
| his iPhone 200% (201×437) | 127 | **two rows of two**, no counts | 60.5 each, 62 high | 8 | 8 | 127 × 36 | 18 | 10 |
| 375 phone 100% (375×667 ×2) | 301 | equal | 70.8 each, counts | 8 | 8 | 301 × 36 | 18 | 10 |
| 375 phone 125% | 226.4 | no counts | each its words | 8 | 8 | 226.4 × 36 | 18 | 10 |
| 375 phone 150% | 176 | **two rows of two**, counts | 85 each | 8 | 8 | 176 × 36 | 18 | 10 |
| 375 phone 200% (188×334) | 114 | **one to a row**, counts | 114 each, 130 high | 8 | 8 | 114 × 36 | 18 | 10 |
| his PC at 200% (Chromium started at 2.5, 768×365) | 694.4 | equal | 169.1 each, counts | 8 | 8 | 694.4 × 36 | 18 | 10 |

Before the jumps (Pass 0 §3 T, his iPhone): the search 135–171, the button 179–215 (328 wide), "Waiting for access" 18
under it, the form 10 under the search. Now: the search 135–171 (unmoved), the jumps 179–207, the button 215–251 (328
wide, 36 high), "Waiting" 18 under it, the form 10 under the jumps — **the button's width and height and both gaps equal
to before; everything under the top row 36 lower (the row's 28 and its 8)**, as j6-p-149 draws it. No page wider than
its window at any size. Pictures: `<size>-top.png`, `<size>-top-add.png`.

**Against the drawings:** `phone-z100-top` beside `j6-p-149` and `s2-10-p` — the same row of four, lit "People", the
button full width under it (the drawing's example counts aside); `phone-z100-top-add` beside `s1-add2-a-p` — the form 10
under the row above it, as drawn; `phone-z125-top`, `se-z125-top` beside `s2-11-p-375-nocount` — the words alone;
`phone-z150-top` and `phone-z200-top` beside card 70's `c70-wrap-z150` and `c70-wrap-z200` — two rows of two, 94 and 61 wide
there, 94.1 and 60.5 here, counts back at 150% and not at 200%. Two differences named: card 70's drawing draws the pinned
part (its fill and hairline) — C2's; and `se-z200-top` (one to a row) has no drawing — D3126's own words describe it
("one to a row where even half a row cannot hold 'Outgoing'"), built as the grid of two with one column.

**Round each switching point (his iPhone's height, WebKit, 100%: the row's width set by the window's, a pixel each side
of each edge, worked out from the widths the page itself measured — `phone-z100-facts.json` "sweep"):**

| Edge (the row's width there) | at the edge | one pixel under |
|---|---|---|
| equal → by words (295.7) | 296: equal | 295: by words |
| by words → no counts (273.9) | 274: by words | 273: no counts |
| no counts → two rows of two (224.9) | 225: no counts | 224: two rows, counts |
| two rows with counts → without (144.8) | 145: two rows, counts | 144: two rows, no counts |
| two rows → one to a row (123.6) | 124: two rows, no counts | 123: one to a row |

Each switch came on a resize alone (the row's own watcher), no reload. **The phone turned:** on its side (874×402, the
desktop's layout) the row goes and the column's list stands; turned back, the row is back, equal. **A count changed:** at
a row one pixel short of 142's equal edge ("by words" with People 59), the squadron picked from 142 to 149 in the ☰ menu —
the row judged again with 149's counts ("People 10 · Others 3", two jumps): equal. (A count going 9 → 10 on the same page
is held by the jsdom test; this world has no group at 9.)

**Measured widths (Arial, 12px 600, the chip's 2px each side and its edge):** with a one- or two-figure count People 59
62.2, Outgoing 1 69.4, Incoming 1 69.4, Others 1 54.9; bare 45.0, 58.8, 58.8, 44.3. On his iPhone at 100% the row (328)
has 32px to spare over the equal look's edge (296) in Arial; Apple's letters are wider, so the margin is smaller there.

**Desktop unmoved (`pc1-desk.mjs`, his PC):** his PC (Chromium started at 1.25, 1536×730), the top row at 136.4, 36 high, "Waiting for access" 18 under it, the form 10 under it while open, no row of jumps under the search and the column's list "People 59 · Outgoing 1 · Incoming 1 · From other squadrons 1" — each the same as Pass B's own figures (`desk-facts.json`, `desk-top-add.png`).

### Evidence kept apart
A test browser's (WebKit and Chromium on Windows, Arial) — every figure above. Only his own iPhone can show: the fit in
Apple's font (its letters are wider — each switching point comes at a wider row there), Safari's real page zoom (the test
browser draws it as a smaller window at a higher density), a finger's tap on a jump, and how the row reads in his hand.

### Open items
- **Pass C2:** the pinned rows (R8) — the wrapper sticky, the fill a few pixels up under the bar, the hairline only while
  stuck, the Filter panel capped to the room; the root's pad on a phone (the bar plus the pinned rows' measured height —
  which now changes with the look: 28 for one row, 62 for two, 130 for one to a row at the 375 phone's 200%); the keys'
  lift (cure 1); the sweep's new states; U6's own drawing check. **Until C2, a press on the phone's row runs its heading
  to the window's top, under the fixed bar** (no pad on a phone yet — Pass B's reading 3) — the run itself is the same
  part's and is tested.
- **U4's and U5's drawing checks stay red on both devices** with the differences listed above that are not Pass C1's —
  his later 18px ruling (D3004, D3006) against those drawings' 12, U5's world, and Pass B's row stuck under the bar on a
  desktop. Each is a ruled change those older drawings predate; none is mine to keep in the specs' `accepted` (that
  needs his ruling named per difference — D1426): for the host / the walk's drawing check to settle.
- The browser tests `cslong-users-fit`, `onedoor`, the two `geometry` tests that open Admin → Users, and all of
  `users-fit` were run here and are green; the full `geometry` file and `save-band` / `taken-back-sans` drawing checks are
  the walk's run (§8), not run here.
- The reads of the finished code (Astra, a fresh blind Opus, a fresh blind Fable, the security reader) — owed, with
  D3101's and Pass B's.

### Readings (each mine, named — none put to him)
1. **"Counts shown again wherever they fit" (D3126) read as the look's, all or none:** in two rows every label with its
   count must fit its half, else none show counts — as card 70's drawing decides it (R4's own first step applied to the
   half), so the four never mix with and without counts. One to a row the same against the whole row.
2. **"Where even half a row cannot hold 'Outgoing'" read as the widest bare label** (Outgoing and Incoming are the widest
   two; where Outgoing has no jump, Incoming decides).
3. **Three jumps in two rows:** the third under the first, a half wide — the grid of two continued; not drawn (card 70
   drew four). Two jumps that overrun go one to a row (two in a row of halves is the one row).
4. **One to a row keeps the counts where they fit** (the 375 phone at 200%: "People 59" … each 114 wide) — D3126's
   "counts shown again wherever they fit" applied to this look too; not drawn.
5. **The phone's row is drawn only while Users is on his screen** (drilled in) — so Admin's first screen on a phone has no
   jump in the page at all (R2, R7 point 0), and a jsdom page has none either.
6. **The phone's count is 60% strong** (the kit's `.6`, card 70's drawing), the desktop list's 70% (Pass B, `s2-02`).
7. **No hover look of its own** — the app's chip keeps its own hover (it is the chip); a grey jump keeps the default
   pointer.
8. **On a phone R7's pinned foot is the bar alone in C1** — the rows are not pinned yet; C2 adds their height.

### Ten-line summary (Pass C1)
1. On a phone, Admin → Users has its row of jumps under the search — People, Outgoing, Incoming, Others, with counts —
   the same jumps part as the desktop's list; "+ Add a person" under it, full width as before.
2. Its look is chosen from the widths it measures, never a screen width: equal shares, each as wide as its words, no
   counts, and his D3126's fourth — two rows of two (counts back where they fit), then one to a row.
3. In the test browser (Arial): his iPhone at 100% equal, 125% no counts, 150% two rows with counts, 200% two rows
   without; the 375 phone at 200% one to a row; his PC at 200% equal.
4. Each switching point holds to the pixel, on a resize alone; turned on its side and back, and after a count change,
   the look is judged again.
5. The top row was rebuilt on its children: the button's width and height, the 8 above it, the 18 to the first line and
   the form's 10 all equal to before; everything under the row 36px lower, as j6-p-149 draws it. The desktop unmoved.
6. The first browser run caught a fault jsdom could not (the looks' rules squeezing the hidden measuring copy): fixed,
   with a test seen red on the faulty rules.
7. 9 model tests and 21 page tests new, all seen failing first; one Pass B test re-pointed; every `msq-s2-*` and the
   readers green; type and code checks clean.
8. The readers of the top row's box re-pointed and seen red first: users-fit (7 red → 22 green), U4's and U5's drawing
   checks (the phone now differs from its drawings only as its desktop does, plus the row of jumps itself).
9. U4's and U5's drawing checks stay red for older, ruled changes those drawings predate (D3004/D3006's 18, U5's world,
   Pass B's stuck row) — listed for the walk.
10. Not pinned yet (C2); a press on the phone runs its heading under the bar until C2's pad. Nothing pushed; the reads owed.

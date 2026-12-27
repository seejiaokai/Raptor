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
Pass 0 §8 governing. **His D3161 (3 Dec 26, card 73: "I'm not building a screen reader function") came mid-pass**: the
list has no spoken name of its own — the stand-in constant ("In Users") I had added, its `aria-label` and its test were
taken out; one line cites D3161 where the name stood. Stopped after Pass B, as asked; nothing pushed.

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
- `msq-s2-u6-page`: **52 passed** (D3161 took the name check out of one test — it is now a test of the list without a
  name; the count is unchanged).
- Every `msq-s2-*` in `state/` and `ui/` (path filter, 69 files with the new one): **1,656 passed, 1 skipped** — the same
  after the mark moved and D3161.
- §8's other readers (the 18 names as path filters — 21 files): **789 passed, 1 failed (G3, above), 6 todo** on the first
  build; after the mark moved and D3161: **790 passed, 6 todo**.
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
10. **D3161:** the list is a plain list with no name; the lit jump is still marked current (`aria-current`), as R2 had it.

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
10. D3161 taken in: no spoken name for the list. Nothing pushed; the walk and the four reads still to come.

---

## 5. Pass C1 — a phone: the row of jumps and its looks (3 Dec 26)

**Builder: Opus 5.5** (checked — the model this helper runs on), a fresh helper. From `cb06ceee9` (D3101, Pass A, Pass B, the
brief's head with his answers of 3 Dec). Brief: §5 Pass C1, §7 "Pass C1", decision 6 as Pass 0 §8 answer 1 confirmed it,
R4 with his **D3302** (card 70: two rows of two, then one to a row — the fourth look) and **D3162** (no spoken names or
words: §7's "the fourth with its full name for a screen reader" is void, and none was written). Not pinned — that is C2's.
Stopped after Pass C1, as asked; nothing pushed.

### Status
READY FOR INDEPENDENT REVIEW (as Pass C1 of U6 — the pinned rows, U6's own drawing check, the sweep, the walk and the
four reads are later steps).

### Changes
- **`ui/usersfilter-model.ts` — `phoneLook` gains the fourth look (D3302):** where even the bare words overrun the row,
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
    spoken name on any (D3162), "People" lit at the top; three when nobody is leaving; two when nobody is leaving or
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
part (its fill and hairline) — C2's; and `se-z200-top` (one to a row) has no drawing — D3302's own words describe it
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
1. **"Counts shown again wherever they fit" (D3302) read as the look's, all or none:** in two rows every label with its
   count must fit its half, else none show counts — as card 70's drawing decides it (R4's own first step applied to the
   half), so the four never mix with and without counts. One to a row the same against the whole row.
2. **"Where even half a row cannot hold 'Outgoing'" read as the widest bare label** (Outgoing and Incoming are the widest
   two; where Outgoing has no jump, Incoming decides).
3. **Three jumps in two rows:** the third under the first, a half wide — the grid of two continued; not drawn (card 70
   drew four). Two jumps that overrun go one to a row (two in a row of halves is the one row).
4. **One to a row keeps the counts where they fit** (the 375 phone at 200%: "People 59" … each 114 wide) — D3302's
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
   counts, and his D3302's fourth — two rows of two (counts back where they fit), then one to a row.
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

---

## 6. Pass C2 (to the leak check) — a phone: the pinned rows (3 Dec 26)

**Builder: Opus 5.5** (checked — the model this helper runs on), a fresh helper, unattended (the night run). From `aecc0b9be`
(D3101, Passes A, B, C1). Brief: §5 Pass C2, §7 "Pass C2", §3 R5, R8, R10; Pass 0 §3 S, F, P, K, R, §4 and **§8 the
coordinator's answers 1, 2, 5, 9**; his D3162 (no spoken words — none written). Stopped at the brief's own stop point: built,
tests first, the first leak check run — **the drawing check, the timed runs and the measured scroll are not done** (the
coordinator answers first). Nothing pushed.

### Status
STOPPED AT THE FIRST LEAK CHECK, as the brief orders — green: no leak of the pinned rows found at any of the nine sizes, in any
of the three states, by the sweep, the pinch or the band probe. Waiting on the coordinator before the drawing check.

### Changes
- **`src/ui/postout.css` (phone):** the wrapper (`#accTop>.od-topwrap` — the search row and the row of jumps) `position:sticky`
  10 under the bar (`--topbar-h`), `z-index:40`, the card's colour; its `::before` fill 16 above its box (the card body's own
  padding: at rest it stops exactly at the "‹ USERS" head's foot; stuck it reaches 6 up under the bar — Pass 0 §8 answer 1's
  −6) and 10 under it, edge to edge (−16 each side); at rest, while "+ Add a person" follows, 8 under (never over the button);
  the hairline (`::after`, 1px `--edge`, 10 under the box) only under `#accTop[data-stuck]`. **The Filter panel's room** — on a
  phone `max-height: calc(var(--od-vis,100dvh) − var(--topbar-h) − 60px)` (the bar + 10 + 36 + 6, and 8 clear), and **on a
  desktop too** (`− 62px`: the bar + 12 + 36 + 6, 8 clear — his D3102 pins the desktop's row as well), `overflow-y:auto`.
- **`src/ui/UsersJumps.tsx`:** `useDeskTop` became **`usePinnedTop(on, wide)`** — one hook for both devices: the root's pad
  `calc(var(--topbar-h, 0px) + <band>px)` (desktop: `#accTop` + 25; phone: the wrapper + 21 — 93 at its 72), set only while
  Users is on his screen, measured every draw **and by a ResizeObserver on the pinned part** (the row of jumps turning two
  rows of two with no draw of the page); the hairline's watcher, its line the bar + 12 (desktop) or + 10 (phone);
  **`--od-vis`** on `#accTop` — the visible screen's foot (`visualViewport.offsetTop + height`, the keys up included), for the
  Filter panel's room. `pinFoot` (R7's line) now counts the phone's band too — one line with R5's, as on the desktop.
- **`src/ui/kbscroll.ts` — cure 1, scoped as answer 5 allows:** the page lift's ceiling is `max(visible top, the root's own
  scroll-padding-top)` where the root carries a pad, else the visible top (nothing changes); and a box **already under the
  pinned rows** (Pass 0 §3 K case B: the keys' "next" arrow or Safari's pan left it there) is brought down to their foot and
  the same 8px strip — the page's own scroll, never a window's. Two small functions (`pinnedPad`, `lower`); the room-below
  test reads the same ceiling. Read against D1412's row whole: a box under the pinned rows is not "already in sight", so it
  is the only box that moves.
- **`src/ui/UsersPanel.tsx`:** its one call, `usePinnedTop(shown, wide)`, and its comment.
- **Comments only (outside §5, named):** `src/ui/AdminPage.tsx` and `src/ui/scheduler/15-admin-help.css` name the hook's new
  name. **Outside §5, named:** `scripts/handpass/pinned-sweep.mjs` (three states, `users142-top`, `-mid`, `-filter`, with a
  world of their own; configs `phone150`, `phone200`, `se`, `se150`, `se200`, and his PC **started** at its scale — `pc`,
  `pc150`, `pc200` — run only when named), `pinned-pinch.mjs` (the same three states), **`pinned-probe.mjs` (a fault in the
  probe, below)**; `src/ui/kbscroll.test.ts` (its harness, four cases).

### Tests first — each seen failing for its stated reason before the code
- **`src/ui/msq-s2-u6-page.test.tsx` — 11 new (now 84):** the phone's pad (+93, only while Users is on his screen, gone on the
  first Admin screen and on unmount); the pad measured again by the part's own watcher (72 → 106: +127); the phone's hairline
  watcher (`-67px` = the bar 57 + 10, on `accStuckMark`, none before Users is drilled into, `data-stuck` set and cleared); R7
  on a phone (a heading at 140, under the line 158 = 57 + 93 + 8 → its jump lit; C1's bar-alone line lit People); `--od-vis`
  (874 → 558 with the keys up, gone with Users); the stylesheet as text — sticky 10 under the bar on the card's colour, the
  fill's −16/−10 and the card body's padding 16, the 8 at rest before the button, the hairline only under `[data-stuck]`, the
  Filter panel's two caps. **10 red first for the one reason — nothing built** (`'' ≠ calc(…93px)`, `[] ≠ [-67px…]`, `people ≠
  outgoing`, `'' ≠ 874px`, "a rule for … expected −1"; `.tmp` run kept). **The 11th is a pin, named so:** "pin — changes at his
  question A (U6), as he answered it (D3102)": at a desktop's width the wrapper is no box and nothing makes it stick — the
  desktop's top row sticks as one (Pass B). §7's "at a desktop's width the top row is not sticky" was written before D3102.
- **`src/ui/kbscroll.test.ts` — 4 new (now 44):** with the root's pad 146 — a box at 120–160 under the rows, keys up → brought to
  154 (**red: stayed at 120**); a tall box keeps its top at 154, no room added below (**red: 152, the bare visible top + 8**);
  pin: a low box still rises to the keys' edge; **pin: no pad — a box above the visible top left, a box in the clear strip left,
  a tall box at the visible top + 8, as today.**
- **Re-point, "U6 — D2652 way A":** Pass B's "at a phone's width no pad is set by Pass B (the phone's is C2's)" — **seen red on
  the C2 build** (`calc(…+ 21px)` against `''`), then re-pointed to "the pad set is the phone's own — the bar + the pinned rows
  + 21 — never the desktop's band (#accTop + 25)". The desktop's pad test stands unchanged.

### Checks (from `raptor-port/`, one file or one path-filtered set at a time — never the full suite)
- `msq-s2-u6-page` **84 passed**; `kbscroll` **44 passed**; `msq-s2-u6-model` + `kbscroll` + `freshbox` **105 passed**.
- Every `msq-s2-*` in `state/` and `ui/` (69 files): **1,697 passed, 1 skipped**.
- §8's readers (19 names) with `kbscroll` and `freshbox` (24 files): **963 passed, 6 todo**.
- `npx tsc -b`: clean. `npm run lint:changed -- --base HEAD --include-untracked`: "no new finding".
- **Under the checks lock** ("claude/msq-s2-u6-232 — U6 Pass C2", taken before the build, kept fresh by its beat, released the
  moment the last run ended): the build `index-CY8zdPS5.js`; the leak check (below); then, port 4756 checked free, the browser
  tests `users-fit`, `cslong-users-fit`, `onedoor` — **26 passed** (D3006's 18px on both sizes held — the pin §7 names; its
  drawing-check half waits with the drawing check) — and **`kbscroll.spec` (all 18, the stand-in keyboard on the app's other
  pages) and the 22 Admin/Users `geometry` tests — 40 passed.**

### A fault in the leak check's own probe, found and fixed (named)
The first sweep run reported **no pinned part at all on Admin → Users** except the bar and Pass B's column — the probe took the
nearest ancestor that **clips** (`.adm-pane`, `overflow: clip`) for the box a sticky part sticks in, found it does not scroll,
and so counted the wrapper (and the desktop's top row) as pinning nothing: never probed. `overflow: clip` is no scroll box — a
sticky part inside it sticks to the window (Pass 0 §3 S measured it). `pinned-probe.mjs` `stickyBox` and `scrollerOf` no longer
count a box that only clips. Re-run: the wrapper, the desktop's `#accTop` and the open Filter panel are each found and probed at
every size (`sweep-before-probe-fix/` keeps the first run). **What it means beyond U6:** any earlier sweep missed sticky parts
inside a clipping box — Pass B's desktop row was never swept until now (clean now).

### The first leak check — states and results (`docs/mock/2026-12-03-msq-s2-u6-passC2/`)
The questions kit's staged world `jump142`, Hunter on his 142. **Nine sizes:** his iPhone WebKit 402×874 at 100%, 150%, 200%
(`phone`, `phone150`, `phone200`); the shortest phone 375×667 at the same (`se`, `se150`, `se200`); **his PC, Chromium started
at 1.25** 1536×730, at 150% (1.875, 1024×487) and 200% (2.5, 768×365 — the phone's layout). **The font every test browser drew:
Arial** (the page names Inter Tight, not on this PC — WebKit and Chromium alike; Segoe UI was not drawn on the PC either).
**Three states:** at rest at the page's top, the head whole; scrolled mid-list; the same with the Filter panel open (also opened
at the top, then scrolled until the rows stick). Three instruments:

| Instrument | What it reads | Result |
|---|---|---|
| `pinned-sweep.mjs` (after the probe fix) | covered / see-through / gap on every pinned part, the inner boxes half-scrolled, each spilled | **0 leak points on the pinned rows, the desktop's row or the Filter panel, at all 27 size × state runs.** The one report: Pass B's left column "see-through" at his PC 100% and 150% (its 4px ring room and the 8 between entries have no fill) — **not a leak:** `pc2-rail.mjs` read every element under those 1,080 / 595 points at the top, mid and end — only the page's own boxes (html, body, root, shell, the page, `.adm-inner`, `.adm-shell`), nothing of the list or a card: nothing scrolls behind the column |
| `pinned-pinch.mjs` (Chrome's touch, 402×874) | the probe mid-pinch and after the lift, out and in | **0 leak points** — top, mid, filter (the fingers on the panel there: a press beside it closes it). The pictures look unzoomed: whether Chrome's emulated pinch zoomed this page is not proved by them |
| `pc2-leak.mjs` (new) | the band from the bar's foot to the hairline's foot, every 1px at 7 x's — the strip the sweep's probe never reads (between the bar and the part's box, where the fill reaches up) | **0 of 427–1,365 points** at every size, mid-list and with the panel open |

| Size | at rest: part under the bar · fill top vs head foot · head grid · ‹ pressed | stuck: part under the bar · band (= pad − bar) · hairline | Filter open, stuck: panel · clear of the foot · scrolls inside · last tick, Clear reached | opened at the top |
|---|---|---|---|---|
| phone | 86 · 119 = 119 · whole · yes | 10 · 93 (93) · shown | 299 · 474 · no · yes, yes | 398 clear |
| phone150 | 85.8 · equal · whole · yes | 10 · 93 (93)¹ · shown | 398.5 · 83.6 · no · yes, yes | 7.9 clear |
| phone200 | 86 · equal · whole · yes | 10 · 127 (127) · shown | 328 · **8** · **yes** · yes, yes | **68 past the foot** |
| se | 86 · equal · whole · yes | 10 · 93 (93) · shown | 299 · 267 · no · yes, yes | 191 clear |
| se150 | 86 · equal · whole · yes | 10 · 127 (127) · shown | 336 · **8** · **yes** · yes, yes | **68 past** |
| se200 | 86 · equal · whole · yes | 10 · **195** (195) · shown | 225 · **8** · **yes** · yes, yes | **68 past** |
| pc | 79.2 · equal · whole · (desktop) | **12 · 61** (61) · shown | 235 · 384 · no · yes, yes | 317 clear |
| pc150 | 78.1 · equal · whole · (desktop) | 12 · 61 (61) · shown | 232 · 98.9 · no · yes, yes | 33 clear |
| pc200 | 85.6 · equal · whole · yes | 10 · 93 (93) · shown | 234 · 30.4 · no · yes, yes | **45 past** |

No hairline at rest at any size; every page error list empty. ¹ At `phone150` the staged world drew **three jumps** (no
Outgoing) in two runs, so its row stayed one row (band 93) — the two-rows band (127) is covered by `phone200` and `se150`, one to
a row (195) by `se200`. The world also drew "People 46" in one `phone` run and 59 elsewhere: **the staged world did not draw the
same at every size — not explained here (no request leaves the page; named for the coordinator).** Pictures per size:
`<size>-rest`, `-mid`, `-filter-mid`, `-filter-top`; facts `<size>-facts.json`; one line a size `pc2-table.txt`; the sweep's and
the pinch's own in `sweep/`, `pinch/`.

**How the clipping was lifted and what proves nothing leaks:** the card already clips (`overflow: clip`, Pass B); the phone's part
sticks through it to the window (stuck 10 under the bar, 0 gap, at all nine sizes); its fill — the card's colour edge to edge —
reaches 6 under the bar, so the 10px between the bar and the box shows the card and never a row (the band probe: 0 points), the
hairline closing it; at rest the fill stops on the head's foot to the 0.1px at every size and the head's 12-point grid and its
‹ answer as the head's own. The sweep (now probing the part), the pinch and the band probe agree: no leak.

### Evidence kept apart
A test browser's (WebKit and Chromium on Windows, Arial) — every figure above. **Only his iPhone can show:** the fit and the band
in Apple's font; Safari's real page zoom (drawn here as a smaller window at a higher density); a real pinch (the emulated one's
pictures look unzoomed); the real keys and Safari's own pan with the rows stuck (cure 1 is proved by the stand-in only); a
fractional gap between the bar and the stuck part at his zoom; **the spring at the page's foot (D1873 — Pass 0's item for his
look).**

### Open items (for the coordinator, before the drawing check)
1. **At 200% on either phone (and his PC at 200%) the Filter panel opened at the page's top reaches 45–68px past the screen's
   foot until the page is scrolled and the rows stick;** stuck, it fits with 8 clear and scrolls inside itself. Built as R8 reads
   ("while the rows are pinned"). A cap measured from the panel's own top at rest would need a script reading the place on
   scroll — not built; his call if he wants it.
2. **On the shortest phone at 200% the stuck band is 195px of a 334px screen (58%)** — D3302's one-to-a-row look pinned with the
   search. Every tick reachable, nothing leaks; but most of the screen is pinned. A product question (e.g. pin only the search
   row there), not decided here.
3. **The open Filter panel covers the row of jumps** (it hangs from the search row, over what is under it, as it always hung
   over the list). Not drawn either way; named.
4. At 150%–200% the phone's search box is squeezed to its magnifier beside "Filter" (`se200-mid.png`) — C1's top row, not C2's;
   named for the drawing check.
5. The staged world's drift (¹ above).
6. Not done (the brief's stop): U6's drawing-check spec and its first run (the stuck look against card A and `j6-p-mid`, each
   difference over ~2px); the run timed on both engines; the measured scroll of 142's list by a flick and by a jump. The browser
   K walk of cure 1 (Pass 0's `p0-phone.mjs … K`) was not re-run — the jsdom stand-in proves it; worth one run with the walk.
7. The reads of the finished code (Astra, a fresh blind Opus, a fresh blind Fable, the security reader) — owed, with D3101's, B's
   and C1's.

### Readings (each mine, named — none put to him)
1. **The phone's part sticks 10 under the bar, its fill 16 above** — Pass 0 §8's "−6" built as the desktop's own way (the box
   below the bar, the fill reaching up), so the band is 10 + the part + 10 + the hairline = 93 at the drawn 72; the drawing check
   will measure it against `j6-p-mid`'s 93.
2. **The fill 10 under the part while stuck, 8 at rest before the button** (so it never covers the button's top 2px).
3. **The Filter panel capped on a desktop too** — D3102 pins that row, so R8's reason holds there; on his PC at 100% and 150% it
   fits and nothing changes.
4. **`--od-vis` is the visual viewport's foot in the layout's measure** (`offsetTop + height`), so the keys up shorten the room.
5. **Cure 1's downward move only where the root carries a pad**, and only for a box whose top is under the pinned rows' foot —
   a box in the clear strip is left where it stands.
6. **The sweep's probe changed** (a clipping box is no scroll box) — a correction to a check, not a weakened one: it now finds
   more.
7. **R7's pinned foot on a phone is the bar + the band** — one line with R5's pad.

### Ten-line summary (Pass C2, to the leak check)
1. On a phone the search and the row of jumps now stay under the top bar down the whole of Admin → Users.
2. Their fill is the card's colour edge to edge, reaching just under the bar while stuck; at rest it stops at the "‹ USERS" head.
3. A hairline shows under them only while stuck; nothing at rest moved (D3006's 18px held in the browser tests).
4. The root's pad counts the pinned rows on both devices, measured, and follows them when they grow to two rows.
5. The Filter panel is no taller than the room under the pinned rows and scrolls inside itself — Clear reached at every size.
6. The keys' lift no longer leaves a box under the pinned rows (cure 1); every other page unchanged (its pins and all 18 browser
   keyboard tests green).
7. 15 new tests, 12 seen failing first, 3 pins; one Pass B test re-pointed after it went red; every set green; type and code clean.
8. The leak check, nine sizes × three states, by the sweep, the pinch and a new band probe: no leak.
9. The sweep's probe had missed every sticky part inside the clipping card — fixed; Pass B's row swept for the first time, clean.
10. Stopped as the brief orders: the drawing check, the timed runs and the measured scroll wait for the coordinator. Nothing pushed.

## 7. Pass C2 (after the leak check) — the coordinator's answers 1–6 (3 Dec 26)

**Builder: Opus 5.5** (the same helper, same worktree, same rules: tests first, the checks lock for every build and browser
run, nothing pushed). From `92b1b6f0a` (§6). The coordinator's answers to §6's open items: 1 — the Filter panel capped to the
room under its own top in every state, phone and desktop; 2 — the 375 phone at 200% (band 195 of 334) parked for him; 3 — the
open panel over the row of jumps accepted, named below; 4 — find whether U6 squeezed the search box; 5 — find why the staged
world drew differently; 6 — the rest of C2. Readings 1–7 of §6 stand (the desktop's Filter cap — yes).

### Status
C2 DONE to the brief's end, nothing pushed. Green: every test set, the type and code checks, the browser tests, the sweep, the
pinch and the band probe (no leak at nine sizes), the timed runs, the measured scroll and the keys' walk. **The drawing check
is red with 12 differences, each one a known, named departure** (below) — none kept: they go to the coordinator, then to him.

### Changes
- **`src/ui/UsersFilter.tsx` — answer 1:** the open panel measures its own room: `max-height` = the visible screen's foot
  (`visualViewport.offsetTop + height`, else the window's) − the panel's own top − 8, set on the panel itself as it opens and
  again on the window's scroll and resize and on the visible screen's resize and scroll (the keys up), at most once a frame.
  So at the page's top, before the rows stick, it no longer runs 45–68px past the foot (§6 open item 1); stuck, it is the
  same 8 clear. The stylesheet's caps (§6) stay as the floor for a browser that never runs the measure.
- **`src/ui/postout.css`:** its comment only (the panel's own measure holds it at rest).
- **Answer 5's fix, outside §5, named:** `scripts/drawcheck/lib.mjs` — a new `layWorld(ctx, state, origin)` lays a staged
  world into the page's own storage **before the app's first script**, once a tab (the reload keeps what the app saved);
  `pinned-sweep.mjs`, `pinned-pinch.mjs`, `pc2-leak.mjs`, `pc2-rail.mjs` and the questions kit's `u6-lib.mjs` (`world()`)
  use it instead of a stored-state file.
- **New, outside §5, named:** U6's drawing-check spec `scripts/drawcheck/specs/msq-s2-u6.mjs`; `pc2-run.mjs` (T the run
  timed, S the measured scroll, K the keys' walk) and `pc2-search.mjs` (answer 4) in `docs/mock/2026-12-03-msq-s2-u6-passC2/`.

### Tests first
- **`src/ui/msq-s2-u6-page.test.tsx` — 2 new (now 86):** "Pass C2 — the Filter panel no taller than the room under its own
  top, in every state": on a phone (the panel's top at 177, the visible foot 437 → 252px; scrolled so its top stands at 111 →
  318px; the keys up, the visible foot at 300 → 181px) and on a desktop (the same three). **Both red first for the one reason — no
  measure built** (`'' ≠ '252px'`), then green.

### Checks (from `raptor-port/`, one file or one path-filtered set at a time — never the full suite)
- `msq-s2-u6-page` + `kbscroll` + `freshbox`: **149 passed**. The brief's §8 readers (21 files, `kbscroll` and `freshbox`
  with them): **758 passed, 5 todo**. Every `msq-s2-*` in `state/` and `ui/` (69 files):
  **1,699 passed, 1 skipped**.
- `npx tsc -b`: clean. `npm run lint:changed -- --base HEAD --include-untracked`: "no new finding".
- **Under the checks lock** ("claude/msq-s2-u6-232 — U6 Pass C2 (after the stop)", released the moment the last run ended):
  the build `index-DPD4bYFS.js`; the drawing check; T, S and K; the sweep (9 sizes × 3 states) and the pinch again with the
  world laid in; then, port 4757 checked free (4756 held by another process, left alone), the browser tests `users-fit`,
  `cslong-users-fit`, `onedoor` — **26 passed**, `[MSQ-S2-FILTER-CLIPPED]`'s two among them.

### Answer 3 — the open Filter panel over the row of jumps
Accepted as the coordinator answered (a reading of his answer, named): the panel hangs from the search row over what is under
it, the row of jumps included, as it always hung over the list. Nothing built for it.

### Answer 4 — the squeezed search box: not U6's
The S2 tip before U6 (`fa930d86c`) built in a scratch copy (`D:/cx/u6-before`, never this worktree) and the same state —
Admin → Users on 142 at rest, Hunter — drawn on both builds by `pc2-search.mjs` (WebKit, six phone sizes). **Identical before
and after U6 at every size:** at 200% the search box is 41.7px wide on his iPhone and 28.7px on the 375 phone, its typing
field 2px; at 150% on his iPhone 109.2px, its field 66.4px (`search-before.json`, `search-after.json`,
`search-{before,after}-<size>.png`). **A lead outside U6** — the search row's own fit at a page zoom, older than this step.

### Answer 5 — the staged world drawing differently: the test browser, not the app
Found by steps: the same world file laid in on a blank page, no app, read back at once — **Playwright's WebKit, in the first
tab of a fresh browser, kept 283–294 of the world's 422 stored items**; Chromium kept all 422, and the questions kit's real
server (vite preview) kept all 422 in its sample. So the app was handed a part-world (People 46, or no Outgoing), never the
whole. **Fixed in the kit and the scripts** (`layWorld`, above): the sweep and the band probe now check the page holds every
item laid in, and every size draws People 59 and all four jumps. **What earlier measures are still worth:** C1's, Pass B's and Pass 0's
were served by vite preview, a real server — sound. The first C2 leak check's **leak results stand** (0 leak points at every
size, whatever the world), but its counts drifted and the two-rows band at `phone150` was covered there only by other sizes —
**re-measured now** (below).

### The leak check again, the world whole (`pc2-leak.mjs`, `pinned-sweep.mjs`, `pinned-pinch.mjs`)
Every size draws People 59 and four jumps. **0 leak points in the band at every size** (651–1,365 points).

| Size | look | band under the bar | Filter opened at the page's top | stuck, Filter open |
|---|---|---|---|---|
| phone | one row | 93 | 398 clear | 474 clear |
| phone150 | **two rows** (now drawn) | **127** | **8.4 clear** | 83.6 clear |
| phone200 | two rows | 127 | **8 clear** (was 68 past) | 8 clear, scrolls inside |
| se | one row | 93 | 191 clear | 267 clear |
| se150 | two rows | 127 | **8 clear** (was 68 past) | 8 clear, scrolls inside |
| se200 | one to a row | 195 | **8 clear** (was 68 past) | 8 clear, scrolls inside |
| pc | desktop | 61 | 316.8 clear | 384 clear |
| pc150 | desktop | 61 | 32.8 clear | 98.9 clear |
| pc200 | one row | 93 | **8.8 clear** (was 45 past) | 30.4 clear |

The head whole at rest, the hairline only while stuck, Clear and the last tick reached at every size; no page error. **The
sweep, 27 runs:** 0 leak points on the pinned rows, the desktop's row or the Filter panel; the one report again Pass B's left
column at his PC 100% and 150% — not a leak (`pc2-rail.mjs`, §6). **The pinch:** 0 leak points, top, mid and Filter, out
and in, mid-pinch and after the lift. The font every test browser drew: **Arial** (the page names Inter Tight, not on this
PC). Table `pc2-table-phone_…_pc200.txt`, facts and pictures per size beside it.

### U6's drawing check — the spec and its first run, both sizes (`drawcheck-run/report.md`)
The approved drawings of the jumps cannot be replayed (their world and build are gone), so — the brief's decision 8 — the
spec records **the questions kit's own drawing** (`u6-draw.mjs`) **replayed on the build it was drawn on** (`452a94158`,
built in `D:/cx/u6-kit`) and measures this build against it. **Every replay is identical to the kit's own picture.** Four
states: the page's top and 45% down, on a desktop and on his iPhone (WebKit). **RED — 12 differences over 2px, each named:**

| State | Part | Drawing → built | Why (named, not kept) |
|---|---|---|---|
| top-d, mid-d | the Users entry with its list | 196 → **184** tall (12 less) | Pass B built the list to **s2-02's** spacing, the approved drawing; the kit's list was 12px taller (§4, reading 4) |
| top-d, mid-d | the four lines of the list (×2 states = 8) | each **9px higher** in the entry | the same: s2-02's spacing above the first line |
| top-p | "+ Add a person" | 45 → **36** under the row of jumps (9 higher) | at rest the wrapper has no hairline and no padding under the jumps (Pass 0 §1 item 3; C1) — the kit drew a gap there |
| mid-p | the search and Filter row | 65 → **59** from the top (6 higher) | the coordinator's −6 (Pass 0 §8 answer 1 — `j6-p-mid`'s 93): the stuck part sits 6px higher than the kit's |

Everything else matches: the search box, Filter and "+ Add a person" on the desktop; on the phone the row of jumps and each
jump's place, size, fill, edge, corners, words and colour. Nothing is written into `accepted` — each difference goes to the
coordinator, then to him (D1426).

### T — the run timed (`pc2-run-T.json`; a press at the jump's own place, as a finger or the mouse would)

| Engine and size | People from the top | Incoming / Others from the top | People from the end | where the heading stops |
|---|---|---|---|---|
| WebKit, his iPhone | 217ms, 13 scroll events | 216 / 218ms | 218ms | 149.5 against the line 150 |
| Chromium, his PC 125% | 218ms, 12 | 1,068 / 1,066ms, 63 | 1,050ms | 126.5 against 126.2 |
| Chromium, his PC 200% (phone layout) | 384ms, 22 | 1,516 / 1,516ms, 90 | 1,500ms | 149.7 against 149.8 |

The pressed jump lit from the first frame after the press (8–19ms) and **held lit on every frame of every run**. Where the
page cannot bring a short last group's heading up to the line, the run stops at the page's foot (Incoming at 301 and Others at
408 on his PC) — by design. **A fault in the instrument, found and fixed (named):** the first run used the driver's own press,
which in Chrome scrolled the pinned jump 137px "into view" before pressing it at the page's end — no person's click does that
— and the browser's end-of-scroll for that move ended the run early, so the lit jump wandered; a press at the jump's place
holds it on every frame (probe in the scratch folder).

### S — the measured scroll of 142's list, top to foot (`pc2-run-S.json`)

| Engine and size | by a flick | by a jump to the last group |
|---|---|---|
| WebKit, his iPhone | 399ms, 21 frames, 5 over 25ms; lit People → Others, never back | 218ms, 24 frames, 13 moving; held |
| Chromium, his PC 125% | 1,832ms, 110 frames, 0 over 25ms; People → Outgoing → Others, never back | 1,066ms, 74 frames, 63 moving, 0 over 25ms; held |
| Chromium, his PC 200% | 1,982ms, 119 frames, 0 over 25ms; People → Outgoing → Incoming → Others, never back | 1,517ms, 101 frames, 89 moving; held |

**How the flick was made (named):** WebKit takes no outside gesture, so the browser's own smooth scroll stands in; on
Chromium the synthesized touch gesture hung headless (over ten minutes, stopped), so the flick is the mouse wheel through the
browser's own input, 100px a frame. At his PC 125% the lit jump went from Outgoing straight to Others: near the foot the
stopping line moves down as the page moves up, together about 200px a notch, past both short headings (107px apart) in one
notch — the wheel's step, not the rule; at 200% Incoming lit between them. WebKit's gaps over 25ms are the Windows test
browser's frame pacing (none on the jump's run in the quiet re-run) — only his iPhone shows the real smoothness.

### K — the keys' lift, real browser, stand-in keyboard (`pc2-run-K.json`, `k-<size>-*.png`)

| Case | his iPhone (keys' top 538) | the 375 phone at 100% (keys' top 331) |
|---|---|---|
| B: the Callsign box left under the pinned rows (foot 142), focused | 112 → **150** (the foot + 8) | 112 → **150** |
| A: the Sign-in box low, focused | 397, already clear of the keys — left | 397 → **283**, above the keys |
| A2: an opened row's box low, focused | 666.5 → **489.5** | 459.5 → **282.5** |

**No focused box left under the pinned rows** (`noneLeftUnder: true` on both sizes), none under the keys, no page error.

### Evidence kept apart
All of the above is a test browser's (WebKit and Chromium on Windows, Arial). **Only his iPhone can show:** the real keys and
Safari's own pan with the rows stuck (cure 1 is proved by the stand-in only), a finger's flick and its smoothness, a real
pinch, the fit in Apple's font, Safari's real page zoom, and the spring at the page's foot (D1873).

### Open items
1. **The drawing check's 12 differences** — for the coordinator, then him: s2-02's spacing on the desktop list (8 + the entry's
   height ×2), the 9px under the jumps at rest, the stuck row's −6.
2. **The squeezed search box at 150–200%** — not U6's (answer 4); a lead outside U6 for the backlog.
3. **The 375 phone at 200%: band 195 of 334** — parked for him (answer 2).
4. Not re-run on this build: `kbscroll.spec` and the Admin/Users `geometry` tests (green on §6's build; `kbscroll.ts` has not
   changed since).
5. The reads of the finished code (Astra, a fresh blind Opus, a fresh blind Fable, the security reader) — owed, with D3101's,
   B's, C1's and C2's.

### Readings (each mine, named — none put to him)
8. **The Filter panel's room measured by the panel itself** (answer 1), every state, both devices; the stylesheet's caps kept
   as the floor.
9. **Answer 3 read as "accepted, nothing built"** — the panel over the row of jumps.
10. **The drawing check's approved = the kit's own drawing replayed on its own build** (the brief's decision 8).
11. **The flick on Chromium is the mouse wheel**, the synthesized gesture having hung; on WebKit the smooth scroll.
12. **The timed runs press at the part's own place**, never the driver's scroll-into-view.
13. **A world laid in before the app's first script stands for a stored-state file** in every Users script — the same items,
    proved whole on each load.

### Ten-line summary (Pass C2, after the leak check)
1. The Filter panel now measures the room under its own top: 8px clear of the screen's foot in every state, phone and desktop.
2. Two tests seen failing first, then green; every set run green; type and code clean; the 26 browser tests green.
3. The squeezed search box at 150–200% is the same before U6 — not this step's; a lead for the backlog.
4. The staged world drift was the test browser's WebKit dropping stored items in its first tab — the app was fine; fixed.
5. The leak check re-run with the world whole, nine sizes: no leak; phone150's two-row band now measured (127).
6. U6's drawing check built and run on both sizes: red, 12 differences, each a known departure (s2-02's spacing, the rest gap,
   the −6), named for the coordinator.
7. The run timed on both engines: about 0.2s on his iPhone, 0.2–1.5s on his PC; the pressed jump held lit every frame.
8. The measured scroll by a flick and a jump: the lit jump only moved forward, never back.
9. The keys' walk on his iPhone and the 375 phone: no focused box left under the pinned rows or the keys.
10. Stopped at the end of C2. Nothing pushed; the code reads are owed.

---

## 8. Pass E — his answered leads (3 Dec 26)

**Builder: Opus 5.5** (checked — the model this helper runs on), a fresh helper, unattended (the night run). From `ba987a288`
(D3101, Passes A, B, C1, C2; S2's newest records merged in). Brief: the U6 brief's head (his answers of 2 and 3 Dec), §4, §8;
Pass 0 §1 items 7 and 9, §4's table, §8 answer 7; the full rows of D3097–D3100, D3303, D3128, D3081, D2328, D2211, D3096,
D3162. Each lead its own commit, tests first. Nothing pushed.

### Status
READY FOR INDEPENDENT REVIEW (as Pass E of U6 — U6's WALK check and the four reads of the finished code are still owed).

### Changes, lead by lead
1. **D3097 — the line under Plan** (commit "S2 U6 Pass E, D3097"): `ui/useraccess-model.ts` — "Full access to <squadron>,
   every page, except making its admins, changing their sign-ins or who has Plan.", his words exactly (card 64's A, worded by a
   fresh Fable — no further review, Pass 0 §8 answer 7). Nothing else read the old words but records (walk scripts, reports,
   mock-ups — left as records).
2. **D3100 + D3128 — a man arriving counted from his post-in date, on both pages** (commit "… D3100 + D3128"):
   - `ui/usersfilter-model.ts`: `todayCount(live)` — a squadron's live men less those whose post-in is still to come, through
     the one posting reader (`leavewar/sync.ts postingAheadOf`, as Incoming reads it); a man leaving counts until his date —
     and `countToday(unit, iso)`. `usersView`'s other squadrons' headings count by it, read from the fold with no search (whole
     while searching or ticking, D2652 N13 j); the fold's rows still list every live man.
   - `ui/squadrons-model.ts`: Admin → Squadrons reads `countToday` (its head comment corrected — it said U6 would change the
     leaving man's count; Pass 0 §1 item 7: only the arriving man's changes).
   - `ui/UsersPanel.tsx`: the short row's second line (`ShortSub`) gains the app's own incoming tag in his squadron's fold
     only (`inFold`, the row's own `bare`): the same element 149's own page draws for him under Incoming — class `od-po`, the
     words of `postingPendingTag` ("posting in 14 Dec"), test id `po-tag-<id>` — no new word. `ui/postout.css`: the tag 8px
     from the piece before it on the short row (that line has no gap of its own; its "you" tag already takes 8px back).
3. **D3099 + D3303 — People empty with nothing searched or ticked** (commit "… D3099 + D3303"): `ui/UsersPanel.tsx` — where
   People shows with no row, "Nobody matches." is drawn only when a Filter tick is set (`filterCount`); with none, "People · 0"
   and its two column heads, nothing under them. No rule of the list gives it height, padding or a foot margin, so the list
   ends at the heads' own rule (card 71's A; pinned). A search never reaches this branch (People with no match is not drawn).
4. **D3098 — a search cleared while a row is open** (commit "… D3098"): `ui/UsersPanel.tsx` — an effect on the search: from
   something to nothing (spaces alone search nothing) with a row open, the open row (`.acc-row.od-row-on` of that man) is
   asked `scrollIntoView({ block: 'nearest' })` on the frame after the draw that put it back. It stops under the pinned rows
   by the root's pad (Pass C2), on both devices; a row already in sight does not move.

### Tests first — each seen failing for its stated reason
- **D3097:** `msq-users-row.test.tsx` — **the pin turned, named "changes at his D3097"**: red first ("Full access to 149, every
  page: its schedule and publishing…" received), then green (7 passed).
- **D3100 + D3128:**
  - `msq-s2-u5-model.test.ts` — **the D7 pin turned**, "the other squadrons' folds count as of today — changes at his D3128"
    (Saber on 142, five postings: "149 · 9 people", count 9, all ten rows, Heron among them; was "149 · 10 people"); **the
    Squadrons pin's comment corrected** — the leaving man's pin ("Home base · 10 people" with Raven posting out) stands; **two
    new tests**: Heron restored to 149 with a post-in of 14 Dec — Squadrons "Home base · 9 people", 142's heading "149 · 9
    people", the fold ten names; his post-in tomorrow — 9 on both today, 10 on both past midnight.
  - `msq-s2-u6-page.test.tsx` — **three new** ("Pass E — a man arriving counted from his post-in date, on both pages"): Hunter on
    142, the fold's button "▸ 149 · 9 people", opened "▾ 149 · 9 people", ten rows, Heron alone tagged and his tag's markup
    exactly the tag 149's own page draws under Incoming (read off that page in the same test); Admin → Squadrons for Hunter,
    149's row "… · 9 people"; the stylesheet: the tag's 8px on the short row.
  - **All five count cases red first** ("10" received on every one); with the count built, **the tag case and the stylesheet case
    red** (no tag in the fold; no rule), then green.
- **D3099 + D3303:** `msq-s2-u5-page.test.tsx` — **the pin turned, named "changes at his D3099"** (Mako, 150's only man, posting
  himself out: "People · 0", no "Nobody matches." anywhere, the list holding the two heads and nothing else, "Sign-in" and
  "Roster"): red first (the line was drawn); **two pins**: a tick that empties People keeps "Nobody matches." under its heads
  (D3094); no rule of the list's gives it a height, padding or foot margin. Then 111 passed.
- **D3098:** `msq-s2-u6-page.test.tsx` — **six new** ("Pass E — a cleared search brings the open row into view"): Osprey's row
  open with a change, "osp" typed (no scroll asked) and cleared — his open row asked into view, nearest, his change kept; a
  search that hid his row ("zzqq") cleared — the row asked into view; Pass 0's measured case — Hunter's short row opened under
  "▾ 142", View picked, "hun" typed (the row follows him into the block, D3084), cleared — back in 142's fold and asked into
  view there; the phone the same; **pins**: no row open — nothing asked; a search changed but not cleared — nothing, then
  spaces alone count as cleared. **Five red first** (no scroll asked), the no-row pin green; then green (95 passed). When the
  scroll moved to the frame after the draw (below) the five went red again until the test let a frame pass; nothing else of
  them changed.

### Checks (from `raptor-port/`, one path-filtered set at a time — never the full suite)
| After | every `msq-s2-*` in `state/` and `ui/` (69 files) | §8's readers with `kbscroll`, `freshbox` (23 files) | `npx tsc -b` | `lint:changed` |
|---|---|---|---|---|
| D3097 | 1,699 passed, 1 skipped | 853 passed, 6 todo | clean | one finding — in the D3100 code then being written (a `!` on a find), reshaped before its commit |
| D3100 + D3128 | 1,704 passed, 1 skipped | 853 passed, 6 todo | clean | no new finding |
| D3099 (with D3098's first shape) | 1,712 passed, 1 skipped | 853 passed, 6 todo | clean | no new finding |
| D3098 (the frame-late scroll) | 1,712 passed, 1 skipped | 853 passed, 6 todo | clean | no new finding |

The D3099 commit was checked with D3098's first shape in the same tree (different lines of one file; each commit staged on
its own).

### The browser check of D3098 — under the checks lock (`docs/mock/2026-12-03-msq-s2-u6-passE/`)
"claude/msq-s2-u6-232 — U6 Pass E", taken before the build, beaten while it ran, released the moment the last run ended.
Builds `index-Ckmok304.js`, then `index-CxDVcAOk.js` (the frame-late scroll). No server: the build is served to the browser by
the kit's own route (`serveDist`), so no port is held; the staged world `jump142` laid in before the app's first script
(`layWorld`). `pe-scroll.mjs` (no fixed waits — each step waits on what it measures; a ceiling only against a hang): Hunter on
142; the block's man (Kestrel, a View holder of 142 — "View only" opened for him) found in his own fold, "▾ 149"; his row
opened, a line picked ("None"); "kes" typed — his open row follows him into "View only" (the page at its top); then the search
emptied **by the keys** (select, Backspace).

| Size | before the fix's frame-late shape | as built |
|---|---|---|
| his iPhone, WebKit 402×874 (pad 142) | asked into view: row 736–874 at the foot; then moved 73px lower before the next frame — 808–946, its Save and Cancel under the foot | **row 735.5–873.5 of 874 — whole, at the foot; nothing moved after** (`pe-phone-cleared.png`) |
| his PC, Chromium started at 1.25, 1536×730 (pad 118.2) | 625–769 of 730 (the same late move) | **row 587–730.5 of 730 — whole** (`pe-pc-cleared.png`) |

**A trap in the instrument, found and named:** the first runs emptied the box with the driver's `fill`, which first scrolls the
box "into view" itself — and with the root's pad it takes the stuck box for hidden and moves the page (`pe-typeprobe.mjs`: a
driver's click on the search box mid-list moved the page 337px on his PC's size, a driver's tap 74px on WebKit, no code of the
app asking). A person's tap or key does not do that; the measures above use the keys. Whether Safari's own pan for a focused
box does it with the rows stuck is for his iPhone look (Pass 0 §4's second lead). The scroll on the frame after the draw is
kept: it lands after any such move by the browser, and the tests hold it.
**What the fix brought:** the row came back about 1,240px below before U6 (Pass 0); now it stands whole at the window's foot.

### Open items
- U6's WALK check (scenario design by Astra and a fresh Fable, the walk, the drawing check, the sweep, the pinch) and the four
  reads of the finished code (Astra, a fresh Opus, a fresh Fable, the security reader) — owed, with D3101's and every pass's.
- The words of the Plan line are his, ruled exactly (D3097) — no Fable review of the app's words was needed (Pass 0 §8 answer 7).
- The browser tests of the walk's run (§8) were not run here: nothing they read changed except the fold's count in a world
  with a man arriving and People's line in a world where every man is coming or going — none of their worlds has either
  (`users-fit`'s squadron-heading gap reads a world with nobody arriving).

### Readings (each mine, named for his look — none put to him)
1. **The incoming tag only in his squadron's fold** — D3128 names "the fold … a man arriving tagged". His short row in "From
   other squadrons" (a man holding a right there and arriving in his own squadron) carries none; a man leaving carries none in
   the fold.
2. **The tag 8px from the piece before it**, as on his own squadron's row — card 72's picture (`c72-a-open-d.png`) drew it
   touching "CAT A" (the card's helper pasted the tag into the short row, whose line has no gap of its own). The app's own look
   followed; the difference, about 8px sideways, named for his look.
3. **A squadron whose only live men are still to arrive keeps its fold, "· 0 people"**, listing them (D3128: the fold still lists
   every name) — not drawn; a squadron just made has none.
4. **"People · 0" keeps its heads over nothing for a squadron with no man at all** (card 71's note left it to the builder with
   A) — one rule: no tick, no line, the heads kept.
5. **"Cleared" is the search left with nothing but spaces**; the open row is brought in at once ("nearest", no smooth glide — as
   the Add form's own scroll is), on the frame after the draw; any open row, an archived man's included.

### Ten-line summary (Pass E)
1. The line under Plan now reads his words exactly: "Full access to <squadron>, every page, except making its admins, changing
   their sign-ins or who has Plan."
2. Admin → Squadrons and the other squadrons' headings on Admin → Users count as of today — "149 · 9 people" while Heron's
   post-in is still to come; a man leaving still counts until his date.
3. The fold still lists every name; Heron's row there carries the app's own "posting in 14 Dec" tag, as on 149's own page.
4. "People · 0" with nothing searched or ticked shows no line, its two column heads kept with nothing under them; a tick that
   empties it keeps "Nobody matches.".
5. Clearing the search with a row open brings that row into view, under the pinned rows, on both devices.
6. Measured in real browsers: the open row whole at the foot on his iPhone's size and his PC's (it came back ~1,240px below).
7. Three pins turned by name (D3097, D3128's fold count, D3099), the Squadrons pin's comment corrected; 13 new tests and pins.
8. Every new test seen failing first for its stated reason; every set green; type and code checks clean.
9. One instrument trap named: the driver's own fill or click scrolls the stuck search box "into view" and moves the page.
10. Five readings named for his look; nothing pushed; the WALK check and the four reads are owed.

---

## 9. Pass D — the records (3 Dec 26)

**Builder: Opus 5.5** (the same helper). Brief §5 Pass D with the coordinator's additions. No ruling recorded (none made);
`HANDOFF.md` not touched.

### Status
DONE — the records written; `npm run docsize` passes ("every record accounted for"; `HANDOFF.md` and `OUTSTANDING.md` over
their size, deferred under D29 — `OUTSTANDING.md` 3,889 lines against 3,550, about 19 of them this pass's new item).

### Changes
- **`docs/ui-contracts.md`:** §Admin → Squadrons — its count as of today (D3100, D3128), the old reading's sentence replaced;
  §Admin → Users — the Plan line's words (D3097); "One place" — the other squadrons' headings count as of today, the arriving
  man's tag, the "· 0 people" fold (D3128); **a new block, "The jumps, Admin's left column and the pinned rows"** — which jumps
  and their words, the column on every Admin page (D3104), the phone's row and its looks (D3302), a press, the white, the lit
  jump (D3103's interim as answered), a search, the keys, what stays put (D3102) and the one stopping rule (the root's pad), the
  Filter panel measuring its own room, the keys' lift's ceiling at a root pad, his answered leads as built (D3097–D3101,
  D3303, D3128), the builder's calls named, its pins. No spoken names (D3162) — no line about a screen reader.
- **`docs/feature-impact.md` §4 (the drift-seams):** one line — a new group joins the model's one `order` and so gets or is
  denied a jump; the column drawn from one list; anything pinned on Admin counts itself once in the root's pad and goes through
  the leak sweep; one count-as-of-today reader for Squadrons and the headings.
- **`docs/file-map.md`:** Pass E's entry, with the files made earlier in U6 that it did not yet name (`msq-s2-u6-d3101.test.tsx`,
  the pass reports, the cards folder).
- **`OUTSTANDING.md`:** `[MSQ-S2-U6-LEADS]` new, with its line under People, accounts and Quals — the readings each pass took
  (one line a pass), the drawing check's 12 differences (each the approved drawing's — `s2-02`, `j6-p-149`, his −6), the
  iPhone look, the 375 phone at 200% (parked for him), the search box squeezed at 150–200% before U6, and the one thing left
  for the walk (whether a jump's opening of a fold moves the page under his hand — `[MSQ-S2-U3-LEADS]` lead 1 gains a line if
  so); `[MSQ-S2-U1-READS-LEFT]` (f) marked answered by D3101 and built in U6 (the item stays open for its other parts);
  `[MSQ-S2-U5-LEADS]`'s ANSWERED line marked — every answer built in U6, not yet live.
- **Not changed:** `docs/design-practices.md` (no correction of his), `data-schema.md`, `data-model.md`,
  `notifications-register.md` (nothing saved, no line written).

### Open items
- Questions A, B and C are answered (D3102–D3104) and built, so `[MSQ-S2-U6-LEADS]` carries no question of them.
- The new backlog item adds about 3.5 KB to `OUTSTANDING.md`, already over its size before this pass (deferred under D29 —
  not this pass's).

### Readings
None of Pass D's own; the readings it files are the passes'.

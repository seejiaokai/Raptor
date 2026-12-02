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

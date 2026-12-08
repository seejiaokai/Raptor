# Plan: moving the scheduler page's "Not built yet" lines into their jobs' notes (his D3397) — version 3, after red teams by a fresh Opus and Astra

Chat 318's planner, 8 Dec 26. Read-only planning: nothing else in the checkout was changed. Figures are from branch
`claude/rules-tighten-b-312` (page lines 208–287); the working scripts are in the planner's scratchpad, not the repo.

## 1. The figures
- **The section:** a heading and **78 bullets**, **24,243 bytes** with the heading and blank line (24,225 the bullets
  alone; D3397's row says 24,226) — **17.4%** of the page's 139,010 bytes; 125 rulings cited.
- **What can actually move is far less.** Batch 1 of the two-squadron build (pull request 806, live) built parts of
  many lines; D3243 keeps who may do what, what is saved, OIL and the published record on the pages; and a line can
  only move if one of its own rulings can carry the mark that tracks it (section 3).

| Answer to Q1 | Lines that move | Bytes moved | Freed after pointers |
|---|---|---|---|
| **B2, recommended** | **14** | **3,320 (2.4%)** | **about 2,500 (1.8%)** |
| B1 | 45 | 14,104 (10.1%) | about 12,200 (8.8%) |
| The smaller option (look-only only, no new mark) | 5 | 974 (0.7%) | about 600 (0.4%) |

## 2. Line by line (this branch's page line numbers; 7 + 17 + 33 + 5 + 2 + 14 = 78)

### Step 3a: every ruling a candidate cites that a test on `main` names — and what the code does where none does
Searched every `*.test.ts(x)` and `*.spec.ts` under `raptor-port/src` and `raptor-port/e2e`. **D2160** (25 tests),
**D2184** (16), **D2195** (6), round answers cited on many lines, hold: a transfer joining as a member, his admin
rights and Scheduler tick ending on the date, a transfer months ahead, Undo before the date (263, 265); never a squadron
with no admin (264); own holiday lists (225); a place from the next day (255); sign-off boxes from the squadron's own
people (244). **D2162** — 263. **D2097** — 273 and 212. **D2194** — 221 (224's own content, "Posted in · from 142", is in
no source file). **D2109** — 249 (269's crew rest across places is unbuilt). **D2112** — 272. **D1099–D1101** — 283.
By code with no test naming the ruling: 265's stints by date (`units-model.ts stintsIn`), 264 (`lastadmin.ts`), and
**251's "a wave of its own lines goes at once, as today"** (D2113's row says "as today"; today's wave removal asks
nothing). **So step 3a also reads each moved clause against today's code, not only its numbers.** People & accounts'
line 103 points to the transfer's fixed rules "below": 227, 263, 264, 265, all staying. The move re-runs 3a on the
branch it moves from.

### A. Stay — they bind today's app or another feature's builder (7)
221 (no bell line crosses squadrons unless it concerns both — "the rule for every future feature"), 230 (a standing
don't-ask), 238 (no airspace check, inside one squadron too), 252 ("+ Line" never moves — a control that exists),
281 (names as at the time in the change history), 283 (a front-seat-only line works fully), 286 (put Admin → Display
to him again when Admin or the folds are next touched).

### B. Stay — built in part on `main` (17)
225, 226, 239, 249, 255, 260, 266, 268, 212, 227, 244, 251, 263, 264, 265, 267, 273: own holiday lists and Off days, a
shared place's time zone, own Tracker, own Logic and crew rest, a place from the next day, which pages follow the
squadron pick, View or Plan access, date turns and places, own-squadron ALL AVAIL, the transfer's fixed rules, the
last-admin refusal, sign-off boxes, a wave of one's own lines going at once. They stay unchanged; under D3393 a built
rule stays on its page until a test holds it.

### C. Stay under B2 — who may do what, what is saved, OIL, the published record, how we work (33)
- **Who may do what (9):** 218, 220, 228, 235, 242, 243, 250, 256, 259.
- **What is saved (8):** 210 (one dated status record a man), 219 (the automatic row never an input), 231 (the DET
  input), 270 (a shared line: the later save stands), 274 (the weekly form "clears by itself every week", D2084), 222
  (a posted-out borrowed man taken off by the app), 262 (a detachment's "To" never closes it; closing early ends its
  people's DET, D2134, D2135), 209 (a moved traffic line: "nothing new is saved", D3282).
- **The published record (8):** 211, 232, 233, 236, 237, 246, 257, 258 — and 209's half, how a moved line reads in the
  published amendment (D3282).
- **OIL (1):** 213. **His standing choice, who may edit (5):** 276–280 ([DB-SYNC-MODEL]; they also shape write code
  today — a save writes only the days it changed). **How we work (2):** 214, 215.

### D. Stay — no ruling of their own left to carry the mark (5)
217, 223, 245, 247, 269: every number they cite stays stated on other lines (D2092, D2160, D2184, D2195, D2109,
D2206, D2213, D2219), so no mark could track them and a later archive would lose them unseen (Astra's finding 1).

### E. Built since — stale in this section (2)
- **272 (D2112)**, Escape closes the changes window: built 17 Nov 26 (`escwindows.test.tsx`) — moved word for word into
  "Built, stated here" under its screen.
- **285 ([END-TIME-GUARD])**, "live 27 Nov 26": its four rulings are stated on page lines 152–177 and 412–413 — moved
  whole to `raptor-port/docs/archive/` with a one-line pointer.

### F. Move, word for word, under B2 (14 lines, 3,320 bytes; 19 rulings take the mark)
| Lines | Goes to | Pointer left on the page |
|---|---|---|
| 275 (D2021) | [BLOCK-MENU-BB-DESK] | `- The "+ Block" menu's name for the Standard block: a small fix for later, in [BLOCK-MENU-BB-DESK]'s notes in OUTSTANDING.md [D3397].` |
| 282 (D1383) | [LOGIN-OPENS-TODAY] | `- Signing in opening on today's date, before the app is put out for testing: its rule is in [LOGIN-OPENS-TODAY]'s notes in OUTSTANDING.md [D3397].` |
| 284 (D1121) | [CREW-REASON-TWICE] | `- A crossed-out man's reason saying each fact once: a later job; its rule is in [CREW-REASON-TWICE]'s notes in OUTSTANDING.md [D3397].` |
| 216, 224, 229, 234, 240, 241, 248, 253, 254, 261, 271 | [MULTI-SQN-DESIGN] | `- The two-squadron and detachment build still to come — a detachment as a unit and its checks, more bell lines that cross squadrons, how another squadron's lines and free people show, the "+ Wave" menu, Admin → Squadrons and Request access: those agreed lines are in [MULTI-SQN-DESIGN]'s notes in OUTSTANDING.md, word for word; any chat building, planning or reviewing them reads them first and puts each back here before building it [D3397].` |

216's second sentence (closing a detachment, D2095, D2103) is also stated by 232, which stays. Under B1 groups C and
F move except 237, 243, 246 (no ruling of their own left — they join group D), and the [DB-SYNC-MODEL] pointer adds
"a save writes only the days it changed".

### Needed under any answer
- **[PLAN-AHEAD-ACTIVE] filed** as a backlog item: D2344 and D2345's rows say "filed in chat 148's handoff block", which
  has gone. Its line (210) stays under B2.

## 3. Keeping the document check green
- **The look-only mark** fits only truly visual choices. Under B2 those are 234 (where another squadron's badge sits:
  D2117, D2128), 253 (the "+ Wave" menu's words, D2126), 254 (the faded "249", D2116), 261 (where the other squadron's
  free people stand, D2133) and 275 (a menu item's name, D2021). 229 is not: D2090 rules that the lines are marked at
  all. Look-only labels on rules would break D3243.
- **A short page line: no** — 2 words per number cited, 600 characters a line; padding games the check, summaries
  are rewrites.
- **A new mark, "Not built: [ITEM-ID]"**, at the start of the full row's last cell, on the look-only pattern, for the
  behaviour lines that remain. What it does and does not do:
  - **While the item is in the backlog,** the item must name the number (the moved bullets do).
  - **It does not prove the work unbuilt.** D3243 asks a test naming its ruling for each look-only choice, not for a
    behaviour, so a builder could build a marked behaviour and test it without the number. **So the rule is in the
    build instructions: before building any moved line, the build puts that line back on the scheduler page word for
    word and takes its rulings' marks off; it leaves again only by the existing route, a test holding the whole rule
    (Part B's `Held under D3380:`).** It is written in the heading above each moved block in its item ("put each line
    back on the scheduler page before building it — D3397"), in `DECISIONS.md` and `record-decisions.md`, and in the
    two-squadron batch plan's build steps.
  - **A backstop, not a guarantee:** a marked ruling that any test names is a debt ("built: put it back on the page,
    or hold it under D3380").
  - **Once the item has left,** the mark counts for nothing: the ruling is stated on its page or held. The document
    check's inventory run inside archiving puts both files back if that fails, a hand deletion included;
    `backlog-archive.mjs` only needs the new debt's wording in its `--rulings` list (about line 605).
  - **Shared numbers (Astra's finding 1):** a line moves only if at least one of its own rulings takes the mark, and a
    line put back comes back whole, its shared-number clauses with it. The move script refuses a line whose every
    number stays stated elsewhere; that exact case (line 245, D2184 and D2195 only) is a test of the script.
- **Beside Part B:** Part B is built on this branch (`pageDebts` takes the register's holds as a sixth input). Part B's
  mark lives in the register and homes a built ruling; this one lives in the full row and homes an unbuilt one. Order
  in the loop: held, then the test-named debt, then look-only or not built, then not stated. Built after Part B merges.
- **Scope:** the mark is for the scheduler page's lines moved under D3397. New rulings of unbuilt work still go on the
  pages; widening that would be a new ruling of his.

### The smaller option, priced (Astra)
Look-only for the five visual lines (234, 253, 254, 261, 275) and no new mark: the other nine stay.
- **Moves 974 bytes, about 600 freed after two pointers (0.4%).** Six rows take "Look only: [ITEM]"; no change to the
  check, `DECISIONS.md` or the always-loaded rule files (look-only is already their rule); each build then ends with a
  test naming its ruling, as look-only requires.
- **About 1.5–2 hours, roughly 0.2–0.3 million tokens:** the move, the rows, Astra and a fresh Opus on the move.
- **Against the new mark for the other nine:** about 1,900 bytes more freed (1.4%) for about 3–4 hours more, the check
  changed and four rule files reworded (his "merge live", two readers).

**Files the job touches (B2 with the new mark)**
- **The check:** `raptor-port/scripts/docsize-rulings.mjs`, `docsize-selftest.mjs` (item names it; does not; item
  gone; gone but held; a test names it), `docsize.mjs` (the debt's message, near line 940), `backlog-archive.mjs` (the
  `--rulings` message). The one-off move script and its shared-number test, kept in the chat's `D:\raptor-work\` folder.
- **The move:** `.claude/rules/decisions/scheduler.md`; `OUTSTANDING.md` (each item an
  `#### [ID] — his rules, moved word for word from the scheduler page (D3397); put each line back there before
  building it` heading, the block placed under it by `backlog-archive.mjs --move … --under`; [PLAN-AHEAD-ACTIVE]
  filed with its priority line).
- **The rows:** `.claude/decisions-full/scheduler.md` — the 19 marked rows (B1: 70), and every row whose home names
  "§Not built yet" for a moved line, made true (D201; 99 such mentions in all).
- **Rule text:** `DECISIONS.md`, `.claude/rules/record-decisions.md`, `.claude/rules/doc-structure.md`, and the
  how-we-work page's "the lines already on the pages for work not yet built stay until [RULES-PAGES-TIGHTEN] moves
  them" (43,596 bytes of its 43,600 limit since D3423: 4 bytes of room, else his word).
- **Test comments (D201):** the move greps every test for "§Not built yet"; today only
  `raptor-port/src/engine/corelines-sign-tick.test.ts` (D2160, D2162 — line 263, which stays).
- **Pointers elsewhere:** `raptor-port/docs/superpowers/plans/2026-11-17-multi-sqn-build-batches.md` line 11, and its
  build steps (the put-back rule).
- **Size limit:** the backlog's line ceiling in `docsize.mjs` (3,655; the backlog 3,648), settled at the merge with
  the two-squadron branches' own raises.
- **Archive:** one file and its README entry (line 285). **Records:** `HANDOFF.md`, [RULES-PAGES-TIGHTEN].

## 4. Order, checks, readers
0. **Questions to him first** (each a reading or his call — D90, D201, D2611):
   - **Q1 — do his stay kinds hold for unbuilt work?** D3243's own example of a line that stays — "a member may still
     change the files on his approved leave" — was a line for unbuilt work; D3397, the newest, leaves D3394's list
     standing. **B2 (recommended): they stay.** B1 moves them, which changes D3243, so it needs a new ruling restating
     D3243 in full (D3244).
   - **Q2 — is it worth it?** Under B2 the move frees 1.8% with the new mark (about 5–6 hours, 0.6–0.9 million tokens)
     or 0.4% with the smaller option (about 2 hours, 0.2–0.3 million). **Recommended: do the cheap parts now — file
     [PLAN-AHEAD-ACTIVE], fix the two stale lines (group E) — and drop the move, or at most take the smaller option
     after the two-squadron batch merges.** D3397 paused the night-by-night sorting for a return like this (a million
     tokens for 1%).
   - **Q3 — the about 20 unbuilt lines outside this section:** covered by D3397? Recommended: the section only.
   - Tell the chats on overlapping branches (D3352): the batch chat (`claude/msq-b1-screens-135`), A289
     (`msq-s3-bell-next`), chat 316 (`msq-s1-guard`).
1. **Part B live;** a branch from `main`.
2. **The mark** (if taken): self-test cases first, each shown failing, then the code.
3. **The small moves and group E,** from `main` (the guard and bell branches change only the two-squadron lines):
   `--move` with exact anchors, a SHA a block; the rows by the one-off script; `npm run docsize`, `docsize.mjs --moves`.
4. **The two-squadron lines, in this order:** the mark live on `main` → the batch brings `main` in (D3003) → step 3a
   re-run there → the lines move on the batch branch, in its own words (it rewrites about 25 of them and adds D2298,
   D2842, D2846) → the section chats get it only by bringing the batch in. **Preferred: after the batch merges.**
5. **The rule text.**
6. **Readers, each blind to the other, on exported copies:** the check's code — Astra and a fresh Opus, each claim a
   failing test first; the move — Astra and a fresh Opus (D1738, D1739): "did any meaning leave a loaded page that a
   builder of another feature needs? Judge each clause's content against today's code, not its numbers", with step
   3a's list, the groups and why, the SHAs and the row cells, D56's exclusion in the brief; the rule text — the narrow
   guide-change brief.
7. **Fixes, the pull request, GitHub green, his "merge live"** — never notes only.

**Bug-check tier: NONE for the app** — no file under `raptor-port/src` changes and nothing he sees; no walk.

## 5. Time, cost and risks
- **B2 with the new mark:** about 5–6 hours (the questions 0.3, the mark 2.5, moves, group E and rows 1, rule text
  0.5, readers 1.5–2, fixes 1; the two-squadron step 0.5–1 more with the batch chat), 3–5 GitHub runs, roughly
  0.6–0.9 million tokens — for about 1.8% of the page. **The smaller option:** about 1.5–2 hours, 0.2–0.3 million,
  for 0.4%.
- **Risks:** the batch clash (section 4's order); chats building two-squadron and bell work losing the loaded copy
  mid-build; a builder skipping the put-back rule (written where builders read it; the test-named debt a backstop);
  the how-we-work page's 4 bytes; the row edits by script (the reader checks them).
- **Lines whose move would leave another feature's builder unwarned:** groups A, B, D, and under B2 C — all stay.

## 6. Stale or contradictory things found
1. Lines 272 and 285 are built but sit under "Not built yet".
2. 17 lines are built in part on `main` but read as unbuilt; nothing marks which landed.
3. [PLAN-AHEAD-ACTIVE] was never filed where it survives.
4. `main`'s two-squadron lines are behind the batch branch (about 25 rewritten there, D2298 added, D2842 and D2846
   cited; line 226's "(the agent's reading)" replaced) — not checked by Astra, whose copy had no other branches.
5. About 20 other unbuilt lines sit outside this section (Q3).
6. D3243's "stay until [RULES-PAGES-TIGHTEN] moves them" in the head of `DECISIONS.md` and on the how-we-work page.
7. [ALL-AVAIL-WINDOW-FLAGS]'s title is a different flag fault (D2331) from line 211's rule — moot under B2.
8. Version 1 gave the how-we-work page as "43,530 exactly"; it is 43,596 of 43,600 since D3423.

## Red team, round 1 (a fresh, blind Opus, 8 Dec 26)
- **F1 — "none of group B is built on `main`" was wrong. Taken:** step 3a run; 212, 227, 244, 263, 264, 265, 267, 273 to
  the built group.
- **F2 — the mark leaked on half-built work; the archive refusal misdescribed. Taken:** a test naming a marked ruling
  is a debt; the refusal is the check's inventory run inside archiving. (Round 2 narrows what that debt is worth.)
- **F3 — question 1 framed unevenly. Taken:** D3243's example and D3397's list shown; B2 recommended; B1 needs D3244.
- **F4 — 276–280 shape write code today. Taken:** they stay under B2.
- **F5 — the order with the open branches. Taken:** the order stated, after the batch merges preferred, the backlog
  ceiling settled at the merge, the test comment listed.
- **F6 — figures. Taken.** Rejected: none.

## Red team, round 2 (Astra, blind, on an exported copy, 8 Dec 26)
- **1, high — a moved clause whose numbers stay on other lines escapes the mark. Taken.** Checked: line 245 cites only
  D2184 and D2195, both stated on staying lines. A line now moves only if a ruling of its own takes the mark, and is put
  back whole; 217, 223, 245, 247, 269 stay (group D); the move script refuses the case, with line 245 as its test.
- **2, high — "no test names it" does not prove "not built". Taken.** Checked: D3243 asks a test naming the ruling for
  each look-only choice, not for every build. The claim is dropped; the put-back rule is in the build instructions
  (section 3); the test-named debt stays only as a backstop.
- **3, medium — line 251 governs today. Taken.** D2113's row: "a wave of its own lines only goes at once, as today".
  251 joins the built group, and step 3a now reads each clause against today's code.
- **4, medium — B2 was not applied evenly. Taken.** 209 stays (D3282: how a move reads in the published amendment, and
  "nothing new is saved"); rechecked against the full rows: 274 (the weekly form "clears by itself every week" —
  what is kept), 222 (the app takes a posted-out borrowed man off — a saved change) and 262 (a detachment's "To" and an
  early close ending DET — saved state) stay too.
- **5, low — group C counted 24 for 29. Taken:** now 33; the partition is 7 + 17 + 33 + 5 + 2 + 14 = 78.
- **The smaller option. Priced** (section 3): 0.4% for about 2 hours, against 1.8% for about 5–6 hours with the new
  mark.
- **Rejected:** none. Not checkable by Astra and kept: the batch branch's rewritten lines and the backlog lines the open
  branches add (the planner checked both against the branches).

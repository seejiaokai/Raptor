# Plan: moving the scheduler page's "Not built yet" lines into their jobs' notes (his D3397) — version 2, after one red team (a fresh Opus); Astra's red team owed

Chat 318's planner, 8 Dec 26. Read-only planning: nothing else in the checkout was changed. Figures are from branch
`claude/rules-tighten-b-312` (page lines 208–287); the working scripts are in the planner's scratchpad, not the repo.

## 1. The figures
- **The section:** a heading and **78 bullets**, **24,243 bytes** with the heading and blank line (24,225 the bullets
  alone; D3397's row says 24,226) — **17.4%** of the page's 139,010 bytes.
- **Its rulings:** 125 cited; 105 are live scheduler-area rulings the page states nowhere else.
- **What can actually move:** much less than 17%. Batch 1 of the two-squadron build (pull request 806, live) built
  parts of many lines, and D3243 keeps who may do what, what is saved, OIL and the published record on the pages.
  **Under question 1's recommended answer (B2): about 5.8 KB moves, about 4.6 KB freed after the pointers — 3.3% of
  the page** (B1: about 16.1 KB moves, about 14.2 KB freed, 10.2%). Section 5 weighs that against the cost.

## 2. Line by line (this branch's page line numbers)

### Step 3a, done for this version: every ruling a candidate line cites that a test on `main` names
Searched every `*.test.ts(x)` and `*.spec.ts` under `raptor-port/src` and `raptor-port/e2e` (the check's own test
finder). Named rulings, and what the tests hold:
- **D2160** (25 tests), **D2184** (16), **D2195** (6) — round answers cited on many lines. The tests hold: a transfer
  joining as a member, his admin rights and Scheduler tick ending on the date, a transfer months ahead holding to the
  day before, Undo before the date (lines 263, 265); a squadron never left with no admin (264); each squadron's own
  holiday list (225); a place counting from the next day (255); sign-off boxes offering the squadron's own people
  (244). **Those lines stay.** No test holds the content of the other lines citing these three (216, 217, 219, 227's
  SANS half aside, 228, 231–233, 237, 243, 245–247, 256–258, 262, 267's OIL half, 270): they still count as stated
  through the lines that stay, so the readers' brief must check content, never only numbers.
- **D2162** (1: `corelines-sign-tick.test.ts`) — line 263: stays.
- **D2097** (1: `reshape-c3-allavail-stamp.test.ts`, "each squadron's ALL AVAIL counts its own people") — lines 273 and
  212: stay.
- **D2194** (5) — line 221's rule (stays); line 224's own content ("Posted in · from 142") is in no source file: moves.
- **D2109** (1: `late-own-cutoff.test.ts`, each squadron's own Logic) — line 249's content (stays); line 269's (crew
  rest across places) is unbuilt: moves.
- **D1099–D1101** (1, a test saying "not built") — line 283: stays (group C).
- **D2112** (escwindows tests) — line 272: built (group E).
- **Also by code:** line 265's "whose man he is reads from his stints by date" (`units-model.ts stintsIn`); line 264
  (`lastadmin.ts`). **People & accounts' page line 103** says Transfer to Sqn runs "by fixed rules (below)" — those
  rules are lines 227, 263, 264, 265; all four stay together.
- **The move step re-runs 3a** on the branch it moves from (section 4), since batches 2–4 will build more lines.

### A. Stay — they bind today's app or another feature's builder (7 lines, 2,554 bytes)
| Line | Why |
|---|---|
| 221 (D2194, D2206, D2219) | "The rule for every future feature": no bell line crosses squadrons unless it concerns both; built in part. |
| 230 (D2100) | A standing don't-ask. |
| 238 (D2108, D2166, D2181) | "No airspace check … inside one squadron or across two" binds the warnings today. |
| 252 (D2115, D2125, D2137, D2138) | "+ Line" stays in the wave's head and never moves: a control that exists today. |
| 281 (D1589) | Names as at the time in the change history: binds history and renaming today. |
| 283 (D1099–D1101) | A front-seat-only line works fully: binds every check, mark and count builder now. |
| 286 (D161) | "Put it to him again only when Admin or the section folds are next touched": aimed at other chats. |

### B. Stay — built in part on `main` (16 lines)
225, 226, 239, 249, 255, 260, 266, 268 (version 1), and from step 3a **212, 227, 244, 263, 264, 265, 267, 273**:
own holiday lists and Off days, who sets a shared place's time zone, own Tracker, own Logic and crew rest, a place
from the next day, which pages follow the squadron pick, View or Plan access, date turns and places, own-squadron
ALL AVAIL, the transfer's fixed rules, the last-admin refusal, sign-off boxes from the squadron's own people. They stay
in place with no rewording; under D3393 a built rule stays on its page until a test holds it.

### C. Stay under question 1's answer B2 — who may do what, what is saved, OIL, the published record, how we work (24 lines)
- **Who may do what:** 218, 220, 228, 235, 242, 243, 250, 256, 259 (borrowing freely, either scheduler changes a
  shared line, read-only lines, who files or shortens a DET, 142 never adding to 149's schedule).
- **What is saved:** 210 (one dated status record a man — [PLAN-AHEAD-ACTIVE]), 219 (the automatic row never an
  input), 231 (the DET input), 270 (a shared line: the later save stands).
- **The published record:** 211, 232, 233, 236, 237, 246, 257, 258 (amendment colours on a published day, past
  detachments, the closing amendment, a shared wave's publishing and signing).
- **OIL:** 213 (taking a man out of ALL AVAIL takes his OIL too).
- **His standing choice and who may edit:** 276–280 ([DB-SYNC-MODEL]: one editor a day, D2212). These lines also shape
  write code today — a save writes only the days it changed (`drafts.ts`, `oilev.ts`, `persist.ts`, `overlay.ts`).
- **How we work:** 214, 215 (the batches and their order; D2187, D2188 also on the how-we-work page).
- Under B1 all of group C moves; the [DB-SYNC-MODEL] pointer then keeps "one editor a day" and adds "a save writes
  only the days it changed".

### D. Move, word for word, under B2 (24 lines, 5,780 bytes)
| Lines | Goes to | Pointer left on the page |
|---|---|---|
| 209 (D3280–D3282) | [TRAFFIC-DRAG] | `- Traffic lines reordered by drag inside the Traffic window: not built; its rules are in [TRAFFIC-DRAG]'s notes in OUTSTANDING.md [D3397].` |
| 274 (D2084) | [CAPS-OPS-LIMITS] | `- Caps and ops limits, the weekly form: paused until he calls for it; its rules are in [CAPS-OPS-LIMITS]'s notes in OUTSTANDING.md [D3397].` |
| 275 (D2021) | [BLOCK-MENU-BB-DESK] | `- The "+ Block" menu's name for the Standard block: a small fix for later, in [BLOCK-MENU-BB-DESK]'s notes in OUTSTANDING.md [D3397].` |
| 282 (D1383) | [LOGIN-OPENS-TODAY] | `- Signing in opening on today's date, before the app is put out for testing: its rule is in [LOGIN-OPENS-TODAY]'s notes in OUTSTANDING.md [D3397].` |
| 284 (D1121) | [CREW-REASON-TWICE] | `- A crossed-out man's reason saying each fact once: a later job; its rule is in [CREW-REASON-TWICE]'s notes in OUTSTANDING.md [D3397].` |
| 216, 217, 222, 223, 224, 229, 234, 240, 241, 245, 247, 248, 251, 253, 254, 261, 262, 269, 271 | [MULTI-SQN-DESIGN] | `- The two-squadron and detachment build still to come — detachments' own screens and checks, the cross-squadron bell lines' wording, how another squadron's lines look, Admin → Squadrons: those agreed lines are in [MULTI-SQN-DESIGN]'s notes in OUTSTANDING.md, word for word; every chat building, planning or reviewing any of it reads them first; the lines left here bind what is built or say who may do what [D3397].` |

27 live rulings would then be stated only in those items and need the mark (B1: 71). A test names none of them.

### E. Built since — stale in this section (2 lines)
- **272 (D2112)**, Escape closes the changes window: built 17 Nov 26 and held by `escwindows.test.tsx`. Moved word for
  word into "Built, stated here" under its screen; not onto the "held by tests" line, which is paused sorting.
- **285 ([END-TIME-GUARD])**, "live 27 Nov 26": its four rulings are stated on page lines 152–177 and 412–413. Moved
  whole to `raptor-port/docs/archive/` with a one-line pointer.

### Needed under either answer
- **[PLAN-AHEAD-ACTIVE] is filed** as a backlog item: D2344 and D2345's rows say "filed in chat 148's handoff block",
  a block that has gone, and no item exists. Under B2 its line stays on the page.

## 3. Keeping the document check green: a new mark, "Not built: [ITEM-ID]"
- **The look-only mark: no,** except for a pure look. It would label rules as looks (D3243 forbids it), and its
  "a test names it" exit is weaker than D3393.
- **A short page line: no.** The check counts a line as stating its rulings only with 2 words per number cited
  (600 characters at most, so about 30 numbers a line). Pointers padded to pass would game it; real summaries would
  be rewrites, not the word-for-word move he asked for.
- **Recommended: the mark** at the start of the full row's last cell, on the "Look only:" pattern. In the page
  check, for a row with the mark:
  - **any test names the ruling → a debt now**, "built: state it on the page, or hold it under D3380" — so a line
    built in batch 2 cannot stay off every page while [MULTI-SQN-DESIGN] stays open for months (D3393). D3243 has
    every build end with a test naming its ruling, so the test finder look-only uses catches it. It follows that
    D2160, D2184, D2195, D2194 can never carry the mark (step 3a's list);
  - **else, while the item is in the backlog,** the item must name the number (the moved bullets do);
  - **else, once the item has left,** the mark counts for nothing: the ruling is stated on its page again or held.
- **How an item is kept from leaving too soon:** by the document check itself. Archiving an item runs the check's
  inventory and puts both files back if it fails, so every route is caught — a hand deletion included.
  `backlog-archive.mjs` only needs the new debt's wording in its `--rulings` list of what is owed (about line 605).
- **Beside Part B:** Part B is built on this branch — `pageDebts` now takes the register's holds (`heldOf`) as a
  sixth input. The two are separate: Part B's mark lives in the register and homes a built ruling; this one lives in
  the full row and homes an unbuilt one. Order in the loop: held, then the test-named debt, then look-only or not
  built, then not stated. Built after Part B merges.
- **Scope:** the rule text says the mark is for the scheduler page's lines moved under D3397. New rulings of unbuilt
  work still go on the pages; widening that would be a new ruling of his.

**Files the job touches**
- **The check:** `raptor-port/scripts/docsize-rulings.mjs`, `docsize-selftest.mjs` (a case each: item names it,
  item does not, item gone, item gone but held, a test names it), `docsize.mjs` (the debt's message, near line 940),
  `backlog-archive.mjs` (the `--rulings` message).
- **The move:** `.claude/rules/decisions/scheduler.md`; `OUTSTANDING.md` (each item gets an
  `#### [ID] — his rules, moved word for word from the scheduler page (D3397)` heading, the block placed under it by
  `backlog-archive.mjs --move … --under`; [PLAN-AHEAD-ACTIVE] filed with its priority line).
- **The rows:** `.claude/decisions-full/scheduler.md` — the marked rows (27 under B2, 71 under B1) and every row whose
  home says "§Not built yet" for a moved line, made true (D201; 99 such mentions in all). Also any how-we-work or
  people-accounts row naming the section for a moved line.
- **Rule text:** `DECISIONS.md` (the look-only paragraph's last sentence, and a companion sentence),
  `.claude/rules/record-decisions.md`, `.claude/rules/doc-structure.md` (its table row and look-only bullet), and the
  how-we-work page's "the lines already on the pages for work not yet built stay until [RULES-PAGES-TIGHTEN] moves
  them". **That page is 43,596 bytes against its limit of 43,600 (since D3423):** the rewrite must not grow it by
  more than 4 bytes, or it needs his word for a raise.
- **Test comments (D201):** `raptor-port/src/engine/corelines-sign-tick.test.ts` cites "scheduler.md §Not built yet"
  for D2160 and D2162. Line 263 stays, so it stays true; the move step greps every test for the section's name and
  points any comment of a moved line to its item.
- **Pointers elsewhere:** `raptor-port/docs/superpowers/plans/2026-11-17-multi-sqn-build-batches.md` line 11 (and the
  design note if it says the same) gets a pointer to [MULTI-SQN-DESIGN].
- **Size limit:** the backlog's line ceiling in `docsize.mjs` (3,655; the backlog is 3,648 lines). The open
  two-squadron branches add 564–632 backlog lines with raises of their own, so the figure is settled at the merge, not
  fixed now.
- **Archive:** one archive file and its README entry (line 285). **Records:** `HANDOFF.md`, [RULES-PAGES-TIGHTEN].

## 4. Order, checks, readers
0. **Put the questions to him first** (each a reading or his call — D90, D201, D2611):
   - **Q1 — do his stay kinds hold for unbuilt work?** Today's fact: D3243's own example of a line that stays on the
     page — "a member may still change the files on his approved leave" — was a line for unbuilt work; D3397, the
     newest, leaves D3394's list standing: "who may do what, what is saved, OIL and the published record staying on
     the pages".
     - **B2 (recommended): they stay** — 24 lines more stay (group C); about 4.6 KB is freed, 3.3%.
     - **B1:** a whole unbuilt feature moves, permission, OIL and published lines included, coming back when built.
       It changes D3243, so it needs a new ruling restating D3243 in full (D3244), read by a fresh reader. About
       14.2 KB freed, 10.2%.
   - **Q2 — is it worth it at that size?** Section 5's cost against 3.3%. Recommended: do the cheap parts now (file
     [PLAN-AHEAD-ACTIVE]; the two stale lines, group E), and hold the move with its new mark until the two-squadron
     batch has merged and step 3a is re-run — or drop it; his call.
   - **Q3 — the other unbuilt lines outside this section** (about 20, in other sections): covered by D3397? Recommended:
     the section only.
   - Tell the chats on overlapping branches (D3352): the two-squadron batch chat (`claude/msq-b1-screens-135`), A289
     (`msq-s3-bell-next`), chat 316 (`msq-s1-guard`).
1. **Part B live.** Then a branch from `main`.
2. **The mark:** self-test cases first, each shown failing, then the code.
3. **The small moves and group E,** from `main`: the guard and bell branches carry the batch's changes to the
   two-squadron lines only, not these. `--move` with exact anchors (bytes unchanged, a SHA a block); the rows marked
   by a one-off script kept in the chat's `D:\raptor-work\` folder; `npm run docsize` and `docsize.mjs --moves`.
4. **The two-squadron lines, in this order:** the mark live on `main` → the batch brings `main` in (D3003) → step 3a
   re-run on the batch → the lines move on the batch branch, in the batch's own words (it rewrites about 25 of them
   and adds D2298, D2842, D2846) → the section chats get the move only by bringing the batch in, never from `main`.
   **Preferred: after the batch merges,** re-sorted by step 3a, since batches 2–4 turn more of these lines into
   built ones.
5. **The rule text** (four files).
6. **Readers, each blind to the other, on exported copies:** the check's code — Astra and a fresh Opus, each claim a
   failing test first; the move — Astra and a fresh Opus (D1738, D1739), brief "did any meaning leave a loaded page
   that a builder of another feature needs? Judge each line's content, not its numbers", with step 3a's list, the
   lines that stay and why, the SHAs and the changed row cells, D56's exclusion in the brief; the rule text — the
   narrow guide-change brief.
7. **Fixes, the pull request, GitHub green, his "merge live"** — always-loaded rule files and the check change, so
   never notes only.

**Bug-check tier: NONE for the app** — no file under `raptor-port/src` changes, nothing he sees; no walk. The proof is
the failing-first tests and the document check.

## 5. Time, cost and risks
- **Time:** about 5–7 hours — the questions 0.3 h, the mark 2.5 h, the small moves, group E and rows 1 h, rule text
  0.5 h, readers 1.5–2 h, fixes 1 h; the two-squadron step about 1 h more with the batch chat. About 3–5 GitHub runs;
  roughly 0.6–1 million tokens, measured as it runs (D3394). **For about 3.3% of the page under B2** — about the
  return D3397 paused the night-by-night sorting for (a million tokens for 1%).
- **Risks:** the batch clash (section 4's order meets it); chats building two-squadron and bell work losing the loaded
  copy mid-build (the order and the message to them); the mark hiding a built rule (now a debt the moment a test
  names it); the how-we-work page's 4 bytes; about 30–100 row edits by script (the reader checks them).
- **Lines whose move would leave another feature's builder unwarned:** groups A and B, and under B2 group C — all stay.

## 6. Stale or contradictory things found
1. Lines 272 and 285 are built but sit under "Not built yet".
2. 16 lines are built in part on `main` but read as unbuilt; nothing marks which landed.
3. [PLAN-AHEAD-ACTIVE] was never filed where it survives.
4. `main`'s two-squadron lines are behind the batch branch (about 25 rewritten there, D2298 added, D2842 and D2846
   cited; line 226's "(the agent's reading)" replaced).
5. About 20 other unbuilt lines sit outside this section (Q3).
6. D3243's sentence "stay until [RULES-PAGES-TIGHTEN] moves them" in the head of `DECISIONS.md` and on the
   how-we-work page — rewritten by this job.
7. [ALL-AVAIL-WINDOW-FLAGS]'s title is about a different flag fault (D2331) from line 211's rule; line 211 names the
   item itself. Moot under B2 (the line stays); under B1 the readers confirm the home.
8. Version 1 gave the how-we-work page as "43,530 exactly"; it is 43,596 of 43,600 since D3423.

## Red team, round 1 (a fresh, blind Opus, 8 Dec 26) — each finding checked against the files, and what changed
- **F1 — "none of group B is built on `main`" was wrong. Taken.** Checked: `corelines-sign-tick.test.ts` names D2160
  and D2162 and cites "§Not built yet"; `lastadmin.ts` and its tests, `units-model.ts stintsIn`,
  `reshape-c3-allavail-stamp.test.ts` naming D2097, and People & accounts' line 103 pointing to the fixed rules "below"
  all exist. Step 3a was run (section 2); 212, 227, 244, 263, 264, 265, 267, 273 joined the built group (244 and 267
  found beyond the report's list: the sign-off boxes' test, and own holiday lists and Off days); figures redone.
- **F2 — the mark leaked on half-built work; the archive refusal was misdescribed. Taken.** A test naming a marked
  ruling is now a debt; the refusal is the check's inventory run, and `backlog-archive.mjs`'s line 605 is the
  `--rulings` message. One small cost, accepted: a test that names a ruling only to say "not built" also trips it, and
  the builder then states it on the page.
- **F3 — question 1 was framed unevenly. Taken.** D3243's example and D3397's repeated list are shown; B2 is now
  recommended and is the plan's main case; B1 needs a new ruling restating D3243 in full (D3244).
- **F4 — lines 276–280 shape write code today. Taken.** Under B2 they stay; under B1 the pointer adds "a save writes only
  the days it changed".
- **F5 — order with the open branches. Taken:** the order stated, after the batch merges preferred, the backlog
  ceiling settled at the merge, the test comment in the file list.
- **F6 — figures. Taken:** the how-we-work page's size and limit (43,596 of 43,600), 99 home mentions, a backlog of
  3,648 lines.
- **Rejected:** none.

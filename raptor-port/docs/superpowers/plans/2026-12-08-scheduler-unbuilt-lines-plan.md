# Plan: moving the scheduler page's "Not built yet" lines into their jobs' notes (his D3397). Planner's report, read-only, chat 318

Nothing in the checkout was changed. My working scripts are in `C:\Users\User\AppData\Local\Temp\claude\s\167302061828\scratchpad\` (`nby-analyse.mjs`, `items.mjs`, `built.mjs`, `groups.mjs`).

## 1. The figure
- **Size:** the section is page lines 208–287 on `claude/rules-tighten-b-312`, a heading and **78 bullets**.
- **Bytes:** **24,243** with the heading and the blank line, 24,225 for the bullets alone. D3397's row says 24,226.
- **Share:** **17.4%** of the page (139,010 bytes).
- **Rulings:** the section cites 125 rulings. **105 of them are live scheduler-area rulings stated nowhere else on the page**, so moving their lines takes away the only statement the document check counts. None of them has a look-only mark. The other 12 belong to other areas (people & accounts, how we work) and are stated on those areas' own pages, so they are untouched by the move.

## 2. Line by line (page line numbers are this branch's)

**A. Small features: move word for word, one pointer each (13 lines, 4,541 bytes)**

| Lines | Rulings | Goes to | Pointer left on the page |
|---|---|---|---|
| 209 | D3280–D3282 | [TRAFFIC-DRAG] (already names all three) | `- Traffic lines reordered by drag inside the Traffic window: not built; its rules are in [TRAFFIC-DRAG]'s notes in OUTSTANDING.md [D3397].` |
| 210 | D2344, D2345 | **No item. One must be filed: [PLAN-AHEAD-ACTIVE].** The rows say it was "filed in chat 148's handoff block"; that block has left and the item is in neither backlog file, so it was lost. | `- A man set ahead as active from a date (back from overseas, SANS becoming active): not built; its rules are in [PLAN-AHEAD-ACTIVE]'s notes in OUTSTANDING.md [D3397].` |
| 211 | D2333, D2429, D2430 | [ALL-AVAIL-WINDOW-FLAGS] (names none of them today; the move brings them). Mentions published-day marks. | `- An ALL AVAIL or ALL crowd changed on a published day, marked in the amendment's colour: not built; its rules are in [ALL-AVAIL-WINDOW-FLAGS]'s notes in OUTSTANDING.md [D3397].` |
| 213 | D2330, D2431–D2436 | [ALL-AVAIL-REMOVE-BY-HAND]. **Holds an OIL and a published-day rule, so question 1 below applies.** | `- Taking a person out of an ALL AVAIL crowd by hand: not built; its rules are in [ALL-AVAIL-REMOVE-BY-HAND]'s notes in OUTSTANDING.md [D3397].` |
| 274 | D2084 (D2186 is how we work, stated there) | [CAPS-OPS-LIMITS] | `- Caps and ops limits, the weekly form: paused until he calls for it; its rules are in [CAPS-OPS-LIMITS]'s notes in OUTSTANDING.md [D3397].` |
| 275 | D2021 | [BLOCK-MENU-BB-DESK] | `- The "+ Block" menu's name for the Standard block: a small fix for later, in [BLOCK-MENU-BB-DESK]'s notes in OUTSTANDING.md [D3397].` |
| 276–280 | D1751, D2212, D355, D356, D451, D452, D454 | [DB-SYNC-MODEL] (lacks D2212 today; the move brings it). **"Only its editor changes it" is a who-may-do-what rule, and D2212 is his stated choice, so question 1 applies.** It binds only the database step. | `- How a day is shared and locked once the app is in the database (one editor a day, the 30 minutes, take-over, sync): at the database step; its rules are in [DB-SYNC-MODEL]'s notes in OUTSTANDING.md [D3397].` |
| 282 | D1383 | [LOGIN-OPENS-TODAY] | `- Signing in opening on today's date, before the app is put out for testing: its rule is in [LOGIN-OPENS-TODAY]'s notes in OUTSTANDING.md [D3397].` |
| 284 | D1121 | [CREW-REASON-TWICE] | `- A crossed-out man's reason saying each fact once: a later job; its rule is in [CREW-REASON-TWICE]'s notes in OUTSTANDING.md [D3397].` |

**B. Multi-squadron: move to [MULTI-SQN-DESIGN] (48 lines, 14,263 bytes)**
- **Lines:** 212, 214–220, 222–224, 227–229, 231–237, 240–248, 250, 251, 253, 254, 256–259, 261–265, 267, 269–271, 273.
- **Rulings:** D2088–D2183 as listed, plus D2332, D2097, D2110, D2111. None is built on `main`. Checked by searching the source: no detachments, no "Close detachment", no Admin → Squadrons screen, no "Join a 149 wave", no Post out from Admin → Users, no "3 new ↓".
- **One pointer, written out:**
  `- The two-squadron and detachment build still to come (detachments, borrowing, shared waves, Transfer to Sqn, the cross-squadron bell lines, Admin → Squadrons): its agreed lines are in [MULTI-SQN-DESIGN]'s notes in OUTSTANDING.md, word for word; every chat building, planning or reviewing any of it reads them first; the lines left here bind what is already built [D3397].`
- **Who-may-do-what, saved, OIL and published-record lines in this group (question 1 applies):**
  - 233, 236, 237, 257, 258: published amendments and signing.
  - 243, 250, 259, 264: who may file, change or add.
  - 263, 265: what a transfer saves and carries.
  - 267: OIL across two squadrons.
  - 270: no lock on a shared line.
- **D1751 and D2212** sit both in line 270 and in [DB-SYNC-MODEL]'s lines. Their mark names [DB-SYNC-MODEL]; the multi-squadron item still carries line 270 with both numbers.

**C. Stay on the page: each binds today's app or the builder of another feature (7 lines, 2,554 bytes)**

| Line | Why it stays |
|---|---|
| 221 (D2194, D2206, D2219) | "The rule for every future feature": no bell line crosses squadrons except where it concerns both. Squadrons exist on `main` now, and the bell code names D2194 in 9 files. |
| 230 (D2100) | "Not asked about again": a standing don't-ask. |
| 238 (D2108, D2166, D2181) | "No airspace check is built … inside one squadron or across two" binds the warnings today. |
| 252 (D2115, D2125, D2137, D2138) | "+ Line" stays in the wave's head and never moves: a control that exists today. |
| 281 (D1589) | Names shown as at the time in the change history: binds today's history and renaming. |
| 283 (D1099–D1101, [SINGLE-SEAT]) | A front-seat-only line must work fully: binds every check, mark and count builder now. A test names it as not built. |
| 286 (D161, [ADMIN-DISPLAY]) | "Put it to him again only when Admin or the section folds are next touched": a trigger aimed at other chats. |

**D. Built in part by batch 1 (pull request 806, live): stay, as built rules (8 lines, 2,584 bytes)**

| Line | What is built |
|---|---|
| 225 | Each squadron's own holiday list (D2195 tests) |
| 226 | Who sets a shared place's time zone (D2119 in 14 files) |
| 239 | Each squadron its own Tracker (D2167 tests) |
| 249 | Each squadron's own Logic and crew rest (D2109, D2122) |
| 255 | A place change counting from the next day (D2119) |
| 260 | Which pages follow the squadron pick (D2132, D2197, D2201) |
| 266 | View or Plan access (D2094, D2199, D2250, D2241) |
| 268 | Date turns and places (D2119) |

Under D3394 and D3393 these belong on the page until tests hold them. They stay where they are this job, with no rewording.

**E. Built since: the line is stale (2 lines, 283 bytes)**
- **272 (D2112), Escape closes the changes window:** built 17 Nov 26; `escwindows.test.tsx` names it, and [CHGWIN-ESCAPE] is archived. Move it word for word into "Built, stated here" under its screen. It is not sorted onto the "held by tests" line, because that sorting is paused.
- **285 ([END-TIME-GUARD]):** says "live 27 Nov 26". Its four rulings (D360, D361, D2852, D2862) are stated on page lines 152–177 and 412–413. Move it whole to `raptor-port/docs/archive/` with a one-line pointer.

**What it frees:** about 18.8 KB moves out and about 1.9 KB of pointers comes in, **about 16.9 KB, 12% of the page**. If question 1 is answered B, about 7.2 KB more stays, leaving **about 9.7 KB, 7%**.

## 3. Keeping the document check green: recommend (b), a new mark
- **(a) The look-only mark: no, except as an option for pure looks.** Only about 8 lines are purely how a screen looks: 229, 234, 251, 253, 254, 275 and parts of 209. Putting the mark on rules would label rules as looks, which D3243 forbids. It would also let a built rule leave the page once any test merely names it, which is weaker than D3393. The check would not catch this, because it never judges what a look is; the readers would.
- **(c) A short page line: no.** The check counts a line as stating its rulings only if it has 2 words per number cited, and a line holds at most 600 characters, so each line can carry about 30 numbers. Keeping the multi-squadron rulings stated would need rewritten summaries. That is a rewrite with meaning risk, and it is not the word-for-word move he asked for. Padding pointer lines just to pass the count would be gaming the check.
- **(b) Recommended: a "Not built: [ITEM-ID]" mark** at the start of the full row's last cell, built the same way as "Look only:".
  - **While the item is in the backlog:** the item must name the number. The moved bullets do, so this costs nothing.
  - **Once the item has left:** the mark counts for nothing. The ruling must be stated on its page again, or held under Part B's `Held under D3380:` mark, or turned into "Look only:" with a test naming it if it really is a look. That is D3393's rule: a built ruling stays on its page until a test holds it.
  - **Archiving:** the archive script refuses to archive an item that still owes such a ruling, as it does for look-only today.
- **How it sits with Part B:** the two marks are separate. Part B's mark lives in the register of rules held by tests and counts a built ruling as homed. This one lives in the full row and counts an unbuilt ruling as homed in its item. In the page check's loop: held first, then look-only or not-built, then not stated. It must be built after Part B merges, because both change the same function and its self-test.
- **Cost:** about 2–3 hours, with failing tests written first, then Astra and a fresh Opus reading the code.
- **Scope of the new rule:** the rule wording says the mark is for the scheduler page's lines moved under D3397 only. New rulings for unbuilt work still go on pages as today; widening that would be a new ruling of his.

**Files the job touches**
- **The check:** `raptor-port/scripts/docsize-rulings.mjs` (the mark pattern and the page check), `docsize-selftest.mjs`, `docsize.mjs` (the debt's message, about line 940), `backlog-archive.mjs` (its archive refusal, about line 605).
- **The moved text:** `.claude/rules/decisions/scheduler.md`; `OUTSTANDING.md` (eleven items get an `#### [ID] — his rules, moved word for word from the scheduler page (D3397)` heading, then the block under it via `backlog-archive.mjs --move … --under`; plus the new [PLAN-AHEAD-ACTIVE] item and its priority line).
- **The rows:** `.claude/decisions-full/scheduler.md`. About 90 rows' last cells get "Not built: [ID] — …", and **97 rows' homes, which now say "§Not built yet"**, are made true (D201). Also 3 how-we-work rows and any people-accounts rows whose homes name the section.
- **Rule text:** `DECISIONS.md` (the look-only paragraph's last sentence, plus a companion sentence), `.claude/rules/record-decisions.md`, `.claude/rules/doc-structure.md` (its table row and its look-only bullet), and the how-we-work page's line "the lines already on the pages for work not yet built stay until [RULES-PAGES-TIGHTEN] moves them" rewritten. **That page is at its hard limit, 43,530 bytes exactly:** the rewrite must not grow it, or it needs his word to raise the limit.
- **Size limits:** `docsize.mjs`'s backlog line tripwire, set at 3,655 lines with the backlog at 3,649 now, needs a raise of about 70 lines, with its reason.
- **Pointers elsewhere:** `raptor-port/docs/superpowers/plans/2026-11-17-multi-sqn-build-batches.md` line 11 names "§Not built yet" as the source of the agreed lines, so it gets a pointer to the item. The design note gets the same if it says so.
- **Archive:** an archive file plus its README entry, for line 285.
- **Records:** `HANDOFF.md` (the block) and the [RULES-PAGES-TIGHTEN] item.

## 4. Order, checks, readers
0. **Before anything:** put question 1 to him. It is a reading, so it is his (D90, D201, D2611). D3243 (4 Dec) keeps who may do what, what is saved and how screens behave on the pages, even for unbuilt work. D3397 (8 Dec) moves "the lines for unbuilt work" and leaves D3394's stay-list standing "otherwise", so it does not clearly cover these lines.
   - **A (recommended):** a whole unbuilt feature's lines move, permission, OIL and published lines included, and come back to the page when built; the mark forces that. Lines that bind today's app stay (groups C and D).
   - **B:** every permission, saved, OIL or published line stays.
   - Also tell the chats that hold overlapping branches (D3352): the multi-squadron batch chat (`claude/msq-b1-screens-135`), A289 on the bell (`msq-s3-bell-next`) and chat 316 (`msq-s1-guard`).
1. **Wait for Part B to be live.** Then cut a branch from `main`.
2. **The mark:** self-test cases first, each shown failing (item names it; item doesn't; item gone with no page line; item gone but held under D3380; archive refused). Then the code.
3. **Move groups A and E** with `--move` (exact anchors, bytes unchanged, a SHA for each block). Mark the rows by a one-off script kept in `D:\raptor-work\<chat>\`, run against the analysis that lists which rulings would be left unstated. Run `npm run docsize` and `docsize.mjs --moves`.
4. **Move the multi-squadron group (B) only on the batch branch, in its words, or after the batch merges.** The batch branch rewrites about 25 of these lines and adds rulings D2298, D2842 and D2846, and it brings `main` in every day or two (D3003). A move from `main`'s copy would clash on every one of those lines, and settling the clash could drop his newer wording. So it is its own commit, coordinated with that chat.
5. **The rule text** (four files).
6. **Readers, each blind to the other, on exported copies:**
   - **The check's code:** Astra and a fresh Opus; each claim written as a failing test first.
   - **The move:** Astra and a fresh Opus (D1738, D1739). Brief: "did any meaning leave a loaded page that a builder of another feature needs?" They get the before and after page, the block list with SHAs, the lines that stay with their reasons, and the changed row cells. D56's exclusion goes in the brief.
   - **The rule-text change:** the narrow guide-change brief.
7. **Then:** fix what they find, the pull request, GitHub green, his "merge live". None of it can merge as notes only, because always-loaded rule files and the check change.

**Bug-check tier: NONE for the app.** No file under `raptor-port/src` changes and nothing he sees changes, so there is no walk. The proof is the failing-first tests and the document check.

## 5. Time and risks
- **Time:** about 6–8 hours of agent work.
  - Question card 0.3 h, the mark 2.5 h, groups A and E plus the rows 2 h, rule text 0.5 h, readers 1.5–2 h, fixes 1 h.
  - The multi-squadron step about 1.5–2 h more, with the batch chat.
  - About 3–5 GitHub runs.
  - Very roughly 0.8–1.2 million tokens; measure it (D3394).
- **Risks:**
  - The batch-branch clash above is the biggest.
  - Chats building multi-squadron and bell work now lose the loaded copy part-way through a build.
  - The mark could let a built rule slip off the page. It falls back to the normal check once the item leaves, and the archive script refuses, which guards this.
  - The how-we-work page is at its limit.
  - The backlog's line tripwire needs a raise.
  - About 90 row edits made by script; the reader checks them.
- **Lines whose move would leave another feature's builder unwarned:** all of group C (221, 230, 238, 252, 281, 283, 286) and group D. All of these stay.

## 6. Stale or contradictory things found
1. **Line 285 ([END-TIME-GUARD]) and line 272 (D2112)** are built, but sit under "Not built yet".
2. **Eight lines (group D) are built in part by batch 1 but read as unbuilt.** Line 214 says the batches are built now; nothing marks which lines landed.
3. **[PLAN-AHEAD-ACTIVE] was never filed** where it survives (D2344, D2345). The rows point to a handoff block that is gone.
4. **`main`'s multi-squadron lines are behind the batch branch:** about 25 rewritten there, one new line for D2298, and new citations of D2842 and D2846. Line 226's "(the agent's reading)" is replaced there.
5. **About 20 other "not built", "design only" or "drawn first" lines sit outside this section,** in Crew and pucks, Inputs on the schedule, Warnings, Publishing, History and undo, and Insights. D3397 says "the lines for unbuilt work … scheduler's page only"; plan §6 says the section. Whether those are covered is his reading: question 2, recommended "the section only, those listed for later".
6. **D3243's sentences still say the lines for unbuilt work "stay until [RULES-PAGES-TIGHTEN] moves them":** in the head of `DECISIONS.md` and on the how-we-work page. Both are rewritten by this job.
7. **[ALL-AVAIL-WINDOW-FLAGS]'s title is about a different flag fault** (D2331) from line 211's amendment-colour rule. Line 211 names the item itself, so the move follows it, but the readers should confirm it is the right home.

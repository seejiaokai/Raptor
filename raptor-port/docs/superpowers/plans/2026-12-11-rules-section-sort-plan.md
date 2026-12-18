# [RULES-SECTION-SORT] — the new rules sorter: plan (chat 347, 11 Dec 26)

**The item:** `OUTSTANDING.md` [RULES-SECTION-SORT] (filed by chat 342 on the multi-squadron batch branch; not yet on
`main`). His words, 11 Dec 26: *"when we will fix that new rules are sorted appropriately once there's a new one so that
we don't need to Keep sorting them when we bring in main"*; then to build it, in parallel with [CI-SPEED].

**The problem.** Since 10 Dec 26 (D3475, D3481) a new general ruling of one of the when-needed sections — the rules
diet, the platform and the database, overnight runs, compaction, design jobs, secrets and the repo, multi-squadron reads
and one-offs, order of work — is stated in full in `raptor-port/docs/how-we-work-when-needed.md` (the guide) and only
cited on the general rulings page's line for that section (`DECISIONS.md`, the steps for a converted area). Nothing
checks it. A line put on the page instead passes every check until the page reaches its hard limit (D1932). At chat
342's bring-in of `main` into the batch, the batch's lines took the page about 3,400 bytes over, and they had to be
sorted into the guide by hand.

## What is built (first version, red first — 23 tests)

1. **The sort check** — `docsize-rulings.mjs` `sortProblems`, run by `docsize.mjs` in the inventory (so the end-of-turn
   check catches it as the ruling is recorded, and GitHub's Docs guard too). A ruling is the check's only when it is
   **new on the page** (cited nowhere on the page at the base — the fork point from `main`) and **stated nowhere in the
   guide** (any D-number anywhere in it, its opening paragraph included). For such a ruling it looks for clues tying it
   to a guide section:
   - **Strong (fail):**
     - S1: its line on the page points to §X — names `how-we-work-when-needed.md` §X, or reads "Of §X:", or is a follow-on
       line ("Of that section:", "Also of it:", "Also stated there:", "Of the diet…:") right after one that does.
     - S2: most of its line's other cited rulings are §X's own — at least 2, and more than half. A section's own ruling is
       one stated in that section of the guide and, on the base page, cited only on §X's pointer lines.
     - S3: its full row's last cell ("where it lives") names `how-we-work-when-needed.md` §X.
     - S4: it changes a §X-own ruling — its full row says "narrows / amends / replaces / extends … D<n>" (the existing
       back-mark verbs), or that older row carries a mark naming it (NARROWED … BY D<new>).
   - **Weak (a note only, printed by `npm run docsize`):** S5, its line uses that section's own words — a short list per
     section in `SECTION_WORDS` (e.g. "multi-squadron", "section chat"; "overnight", "unattended"; "database step",
     "Dataverse", "M365"). A test fails if the guide gains, loses or renames a section without the list following.
   - The failure names the section(s), the clue, what to do (state it in full in the guide, cite it on the page's line
     for that section) and the way out: a ruling that truly binds every chat is declared in the commit with
     `Docs-guard-allow: every-chat:D<n>`.
2. **The room left** — every run of `docsize.mjs` (both the full run and the inventory) prints, for every page with a
   hard limit, its bytes, its limit and the room left; under 600 bytes (one full line) it says a new line may not fit
   and what to do (for the general page: state a section's ruling in the guide, or ask him for a raise, D1932).

**Why words are only a note.** Replayed over the page's 49 changes on `main` from 24 Nov to 11 Dec 26 (the guide's
life), the first version fired 8 times. Words alone named a section 6 times, all wrongly ("M365" in the chat-numbering
line, "rules diet" in the coordinator line, "unattended" in a line on answering him, "Power Apps" in the app-speed job).
Of the layout clues: D2460 was a false alarm, now fixed (it is cited in the guide's opening paragraph); D3471 was right —
the guide states it today, added by hand later. On the batch branch's history the layout clues named only the batch's
D3432 (rules diet, 8 of 10 cited rulings), also right.

**What it cannot catch (said to him).** A new bullet citing only new rulings, with no line it joins, no full-row clue
and none of the section's words. One that speaks the section's words is only noted. The real cases of 11 Dec were
mostly lines added onto a section's pointer line (the overnight 30-minute rule, security on the database line), and
those fail. The batch's new multi-squadron bullets were noted, not failed.

## Fable's review (11 Dec 26, on his word) and what changed

A fresh Fable helper read this plan and the first version (commit f7fab5a2a), blind to the replay's reasoning. The host
reproduced each finding acted on: the three multi-squadron bullets went to §Order of work by hand; a branch citing a
ruling `main` has since archived read it as new; a renamed section switched the layout clues off. Each fix has a
test that failed on the first version (6 tests; 28 now).
1. **Most of the real case was only noted** (15 of 21 hand-sorted rulings sat in three new bullets with no layout
   clue). → A new line (fewer than half its rulings on the base page) whose first ~80 characters hold a section's
   words now **fails**, worded "a section of the guide, likely §X — pick it by the rule's subject", since the word can
   pick the wrong section. Words elsewhere stay a note.
2. **Notes and room lines are not seen at the end of a turn** (the end-of-turn guard is silent on a pass and shows only
   failure lines). → The guard now says plainly, for a sort failure, that nothing was lost and what to do. Notes still
   show only in `npm run docsize`: a passing turn cannot print without stopping the chat, and a note must not stop it.
3. **GitHub could fail a ruling the branch never touched** (D569: archived on `main` 9 Dec, still cited on a branch
   forked before). → A ruling that had a row at the base, the archive's included, is never new.
4. **A renamed guide section switched the clues off without a sound.** → The check fails when the page points to a §
   the guide lacks, or a guide section has no pointer line (`pointerProblems`; today all eight meet).
5. **An unreadable base page made every ruling look new.** → Skipped, with a printed note.
6. **"Ask him for a raise" will be wrong once the batch's D3600 lands.** → "raise the limit as the page's limit rule
   allows (D1932)"; and where `main` has moved on since the fork, the room once it comes in is printed too.
7. **A comma before §, or words before a follow-on's colon,** made a pointer line read as general. → Both read now.
8. **"Stated in the guide" is any mention anywhere** (a passing "narrowed by D<n>" passes it). Low; not changed —
   filed as [RULES-SORT-STATED-LOOSE].
- The escape was judged sound (trailers read from the base to the branch tip; `main`'s never leak in); the failure now
  says a renumbered ruling needs its new number declared, and every run prints each declaration with its page line.
- Replayed again over `main`'s 49 changes to the page: it fails once (D3471 — right: the guide states it today) and
  notes six.

## The code reads (11 Dec 26) and what changed

Astra (`gpt-6-astra`, an exported copy of 8667f29e5) and a fresh, blind Opus read the code under one brief
(`D:/raptor-work/347/read-brief.md`). The host reproduced each finding acted on; each fix has a test that failed
first (9 more, 37 in all). The fix commit (50a77f6f3) has its own narrow read by a fresh Opus (§5, "a fix is new code").
- **A ruling `main` brought in failed every turn of an open merge** (Opus F1) — the base is still the old fork point
  while MERGE_HEAD exists. → What the merge brings — its page lines, rulings and every-chat declarations — counts as
  old. Reproduced in a throwaway clone: failed before, clean after.
- **"New line" was decided by how many of its rulings were old** (Astra 2, Opus F2): swapping an old line's rulings made
  it "new"; citing one older ruling beside a new one made it "old". → A new line is one whose words, numbers taken
  out, are on no line of the base page.
- **A replacement of an archived section ruling slipped through** (Astra 1). → Archived rows are read, and the base
  guide's sections too.
- **An empty guide switched the check off; a hidden comment counted as stating a ruling** (Astra 3, Opus F5). → Both
  fail.
- **A bare "§Compaction" was not read as a pointer** (Opus F3). → Read, when it names a section's heading whole.
- **The room once `main` comes in was projected mid-merge, and on `main` itself** (Astra 5, Opus F6). → Not then; a
  shrink is said as one.
- **The end-of-turn guard's advice** (Astra 6, Opus F4): a pointer mismatch gets its own; "restore it from the base"
  only when another failure is there.
- **Not changed:** no `main` to measure from (Astra 4) — true of the whole gate, not new; GitHub always has it. About 2%
  of today's general lines would fail if written new (Opus F7) — the every-chat escape covers them; the replay of
  `main`'s 49 changes found one failure, rightly.
- **Two fix rounds more** (the order's cap, about three): a fresh Opus read 50a77f6f3 — rewording a general line had
  become "new" (8 lines), a trailing bare § made a general line a pointer; a second fresh Opus read 4d49a121d — a
  "most rulings are old" test let new lines through, and the bring-in fix needed `main`'s exact tip. All fixed with
  tests (40 in all). **The final replay of `main`'s 49 changes** fails twice: D3471 (right) and D3076 — a line rewritten
  to replace D1682 with the hosting trial's start, opening on "M365"; defensible today, since the guide's §The platform
  and the database now holds the hosting trial; the escape covers it otherwise.
- **Not held by a test:** the merge-in-progress wiring in `docsize.mjs` (tried by hand only, as above); the gate's own
  self-test builds such repos, but each case adds to its run, which [DOCS-GUARD-SELFTEST-TIME] already watches.

## Steps left

1. A fresh Fable review of this plan and the code, on his word (11 Dec 26) — its changes made before anything else.
2. `DECISIONS.md` §the steps for a converted area: one sentence naming the check and the way out. That is a rule line,
   so a fresh Fable helper reads and adjusts it (D3473).
3. `.github/workflows/docs-guard.yml`: one step running `docsize-sections.test.mjs` (chat 346 told first — it owns
   [CI-SPEED]).
4. `raptor-port/docs/file-map.md` (the new test file), `gates-and-deploy.md` if a trap is met, the failure footer in
   `docsize.mjs` naming `every-chat:D<n>`.
5. Reads: Astra, and beside it a fresh, blind Opus reader of the code (a check script: a guide change's two readers,
   D1734, D1738). Then the pull request, GitHub's run green, his "merge live" (a check script, never notes-only).
6. Tell chat 344: once this is live, the batch's next bring-in of `main` will fail on any batch ruling still on the page
   that belongs to a section — the failure names the section.

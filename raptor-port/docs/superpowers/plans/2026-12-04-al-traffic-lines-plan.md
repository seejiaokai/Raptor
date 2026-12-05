# [AL-MARK-GAPS], the traffic part — each changed line marked inside the Traffic window, a removed line a dot in the gap (his D3279, with his answers D3283–D3285, D3332–D3336)

Chat 268 planned it, 4 Dec 26, on D3278; at his look (chat 277) he replaced the kept row with a dot, D3279; chat 287
(5 Dec 26) recorded his answers to the look page's last round, https://claude.ai/artifact/VmWyZSs6nunD37jskS59Sb. This
top states the plan as it now stands; the first top, under D3278, is kept whole at the end.

## The rule (D3279, restating D3278 in full; his answers of 5 Dec 26)
Inside a wave's Traffic window each line an amendment changed wears that amendment's colour and underline, as a changed
word does anywhere on the day; a removed line leaves the list, which closes up, and a dot in its amendment's colour marks
the gap it left — a hollow ring while waiting, filled once out; several in one gap side by side; on every page and look
that shows the window, a draft or a plan none (D3279). The colours and underline are the amendment look's own (D3016).

## The readings, as they stand
1. An edited line is CHANGED (its new words coloured), never removed + added (D3279 point 1).
2. A removed line takes no row: its dot sits in the gap between the two lines it stood between (D3279 point 2). A line
   typed or loaded back between the same neighbours takes the dot's place, the later amendment's; at the list's foot,
   where Add row only appends, the dot stays with the line under it (D3285).
3. Where lines were both removed and changed (or added and changed) between the same two unchanged lines, each changed
   line pairs with the most alike old line, so a dot stays where its line went; equally alike, the pairing in order
   wins; a swap of two lines' words and two equal lines read as built (D3283) — save an identical twin under the
   removed line: the changed line then pairs with an old line just as alike, the dot staying where its line went (D3336). "Most alike": the share of letters two
   lines have in common in order — a technical choice.
4. A line removed and one added in the same amendment read as one changed line; across two amendments, the first one's
   dot and the second one's added line (D3284). A line typed back to its original words is still marked changed (D3332).
5. The dot alone says a line went — no bubble, no tap target, no hover words; the earlier version opens from the day's
   version list (D3334).
6. The same marks wherever the window opens (Edit Schedule's typing boxes, the working Scheduler Board, View-only Sched's
   issued and working-draft faces, a look back on Edit Schedule); a look back on the board shows the word, not a button
   (D3279 point 3, D3014). No marks on a draft day or a saved plan (point 4). Nothing new is saved (point 5).

## Look only (kept here and in the backlog item; each held by a test naming its ruling)
- The dot 6px across, at the words' start (22px in the typing list, 15px in the read list), in the middle of the 6px gap
  above the next line; side by side 10px apart; in the read list a thin 10px row of its own, shared by a run; no box, no
  ✕ (D3279 — `src/ui/traffic-gone-row-css.test.ts`, `src/ui/traffic-marks.test.tsx` M1).
- Every line removed: the dots start where the sentence under them starts, on both lists, and the typing list reads
  "No traffic booked. Add a row." — one sentence whether or not traffic was ever booked (D3335 —
  `traffic-gone-row-css.test.ts`, `traffic-marks.test.tsx` M17). The words saying nothing is booked still show under
  the dots, on every face (D3333 — M17).

## How (engine, as built — `src/engine/trafficmarks.ts`)
- `trafficRows(di, ver, rid, gi, shown)`: the day's Original, then each issued amendment up to the version the window
  shows (AIRVER — never the page's face), then, on a published day's live working copy, the working copy as the waiting
  amendment. The wave is followed by its hidden id; a version without it carries nothing forward.
- `trStep`: lines lined up by the longest run left exactly as they were (of those, the one leaving the fewest lines added
  or removed; of those, where two keep as many lines and a changed line is still to come, first the one reading the fewest lines
  as added above an old line — Add row only appends — then the one whose changed lines are the more alike — D3336); between two such lines the old and new lines are paired — in order, or by likeness where that pairing is
  more alike (D3283) — each pair one changed line; an old line left over is removed (its place kept), a new one added.
- Worked out afresh on each paint of the window, a handful of lines — no memo (the fresh Opus S10).
- [TRAFFIC-DRAG] (D3280–D3282): a dragged line reads as the dot where it left and its colour where it went — so a moved
  line's dot cannot be told from a removed one's; that job's drawing names it.

## How (the window — `src/ui/Modals.tsx` AirPop, as built)
- Read list: a marked line's words in a span with the amendment look's attributes; a removed line a `div.trgone` holding
  the dot. Typing list: the `<input>` carries the attributes; a removed line a `div.airrow.trgone` with no box and no ✕;
  marks written in place on a repaint, the boxes never rewritten (the caret and half-typed words survive).
- No screen-reader words (D3071). CSS: `src/ui/scheduler/08-windows-tools.css`, the D3279 and D3335 rules.

## Checks still owed for this round (chat 287)
- Unit tests red first: the engine's D3283 cases (and a 3000-amendment break test), the window's M17, the stylesheet's
  D3335 rule. The drawing check at 100% and 125% on a desktop and at his iPhone's size for the all-removed look.
- Re-walk what the fixes touched: X11b, X13, X15 (the C case and its neighbours), the all-removed case on Edit Schedule
  and View-only, phone 402 WebKit and desktop 1536; a fresh read of the change by Astra and a fresh, blind Opus.

## Files (send to the coordinator before touching)
- New: `src/engine/trafficmarks.ts`, `src/engine/trafficmarks.test.ts`, `e2e/traffic-marks.spec.ts`.
- Changed: `src/ui/Modals.tsx` (AirPop only), `src/ui/scheduler/08-windows-tools.css` (one rule), docs —
  `docs/ui-contracts.md` (the Traffic window), `docs/feature-impact.md`, `docs/file-map.md`, `OUTSTANDING.md`
  ([AL-MARK-GAPS]), `HANDOFF.md` (this chat's block), `.claude/rules/decisions/scheduler.md` only if a reading changes.
- Overlap found 4 Dec 26: chat 266's branch changes one line of `Modals.tsx` (who may edit traffic:
  `isAdmin` → `canEditSched`). Pull request 886 changes `html.ts` and `frozen-traffic.test.tsx` but not the window.

## Checks (the bug-check order, opened at build time — not from memory)
Tier FULL (set at build time from the order's §5: question 2, the published record — the marks say which amendment
changed an issued line, and a wrong mark misreports the issued programme; question 4, a mark drawn wherever the window
opens). Plan red team: Astra and a fresh Opus, blind. Scenarios: Astra and a fresh Fable, blind, combined. Unit tests red first (the chain: changed, added, removed,
re-added in place, wave reordered, wave added in an AL, a look back, a draft day, a saved plan, a line containing ' · ',
a line with `<`). Browser: iPhone WebKit 402 and desktop 1536 — each page and look, the caret kept while typing,
Undo/Redo with the window open repainting marks, row heights unchanged. Code read: a fresh, blind Opus and Astra.

## Build state — chat 268, 4 Dec 26 (at 76% full; the HANDOFF block points here)
- **State — BUILDING, tier FULL (the order's §5, question 2):** his "Go" is D3278 (range D3278–D3285, coordinator 269); 886 merged, `main` brought in. NO app code changed yet (readers were reading the worktree). Evidence sheet laid down: `raptor-port/docs/handpass/2026-12-04-traffic-marks.md`. Plan: `raptor-port/docs/superpowers/plans/2026-12-04-al-traffic-lines-plan.md`. Brief and code drafts: `raptor-port/docs/superpowers/briefs/2026-12-04-al-traffic-lines/` — `drafts/trafficmarks.ts.txt` → `src/engine/trafficmarks.ts` (trStep: a new line fills a removed line's kept place only BETWEEN two kept lines, never at the end — the approved drawing keeps AL1's removed helo above AL2's added trainer; trafficRows(di, AIRVER, rid, gi, shown)), its unit test, and `traffic-marks.test.tsx.txt` → `src/ui/` (M1–M8 through the real window).
- **Readers (blind, started 4 Dec 26):** Astra (plan red team + scenarios, exported copy `C:/x268`, report `astra-report.md`, log `astra.log`) and a fresh Opus (plan red team, report `opus-redteam.md`) — both in chat 268's scratchpad `C:/Users/User/AppData/Local/Temp/claude/s/620396502434/scratchpad/`; Fable's scenarios DONE there (`fable-scenarios.md`, 28 ranked). Astra's log already confirms: the window must pass its OWN version (AIRVER) into the marks, never the page's draw-time face — the draft does. Copy the three reports into the evidence sheet's §5/§12 once all are in (not before — blindness).
- **To build (AirPop in `src/ui/Modals.tsx`, a few lines clear of `airEditable()`):** rows from trafficRows; read list wraps only a MARKED line in a span (unmarked markup byte-identical); boxes carry the mark on the `<input>` (`alemp` class when its words are empty — Fable F5); a removed line `<div class="airrow trgone"><span class="adot"></span><span …mark…></span></div>` (no box, no ✕); `data-airi` counts lines only (Fable F3); on a repaint with the boxes unchanged, write marks onto the boxes IN PLACE by line index and rebuild kept places only when no box has the keys (Fable F2, F4); CSS `.airrow.trgone{min-height:34px;align-items:center}` in `08-windows-tools.css`; NO screen-reader words (D3071).
- **For his look (lesson 32):** Fable's F1 — through the window a removed line's place is never filled (Add row adds at the end); ✕ + Add row inside ONE amendment reads as one changed line, across TWO as a kept place + an added line. Show both side by side (Fable S3, S4) with a recommendation to keep as drawn.
- **Branch** `claude/al-traffic-lines-268`, folder `.claude/worktrees/al-traffic-lines-268` (node_modules a junction to the main folder's), NO upstream — `git push origin HEAD:refs/heads/claude/al-traffic-lines-268`. **Adjacency:** chat 266's `airEditable()` line on the multi-squadron batch — left alone, named in the pull request. **Next:** read Astra's and Opus's reports, fix the plan, move the drafts in red-first, build, the pull request, the walk (combine Fable's S1–S28 with Astra's), the reads (Astra + a fresh Opus on the code), his look; tell coordinator 269 before taking the merge lock.
- **The fresh Opus's plan red team — DONE (`briefs/2026-12-04-al-traffic-lines/opus-redteam.md`): sound approach, three must-fix.** M1 the "fill" rule vs the drawing — already settled in the draft (a carried kept place is never filled by a line added at the list's end; add its golden test replaying the drawing on the live face, the issued face and a look back at AL1). M2 the window's own version and the face's own wave — already in the draft's signature (`trafficRows(di, AIRVER, rid, gi, shown)`, attributes built from seq, never alcAttr); add tests: a look back at AL1, the issued face with a wave added in front, the Original, a saved plan. M3 a commit can move a kept place while a box has the keys — work out the full layout each repaint; marks only → attributes in place; kept places moved → insert/remove those rows by moving nodes, never rewriting the boxes; while a box has the keys lay out from its committed words. Should-fix S1–S10 there too (ties broken earliest-first with Add row's identical placeholders; `alemp` on an emptied box; "No traffic booked." dropped when any kept place shows — draw it first, D1625; clear stale attributes in place; the existing `frozen-traffic.test.tsx` row reader skips kept places; the mark on a truly empty span). Owner's O1/O2 = Fable's F1 — put to him at his look.
- **Fable's scenarios — DONE (`briefs/2026-12-04-al-traffic-lines/fable-scenarios.md`, 28 ranked; S1, S2, S5 first). Astra's — still running at this save (its report `astra-report.md` in chat 268's scratchpad, its log `astra.log`; it already confirmed M2).**
- **Astra's plan red team and scenarios — DONE (`briefs/2026-12-04-al-traffic-lines/astra-report.md`).** Its F1 = Opus M2 (the window's own version — in the draft); F2 = Opus M1 / Fable F1 (fill vs Add row — as drawn); F3 = an emptied box (`alemp`, Opus S4, Fable F5); **F4, the owner's: the versions keep words, not which box held them — a swap of two lines' words ([A,B] edited to [B,A]) reads the same as one removed and one added; duplicates likewise. Astra recommends keeping "nothing new saved" and his approval of one stated comparison rule (whole lines, in order, earliest-first ties, gaps paired in order); the ambiguous walk cases are RECORD, never PASS, until he answers** (lesson 32); F5: drop the plan's "button marked, lines plain" exception — restoring the issued list removes the waiting marks and keeps the issued attribution (the app already reconciles), test it from the Original and from a version with older marks. Its scenarios S01–S… (rank 1: a look back at AL1 with a different live wave order).
- **All three reads are in — the plan's red team is complete.** Next chat: fold the must-fixes into the plan (Opus M1–M3, Astra F1–F5), combine the scenario lists (Fable S1–S28, Astra's), then build red-first from the drafts. **Put to him at his look, each with pictures of the built app and a recommendation (lesson 32; via coordinator 269):** (a) a removed line's mark is never filled through the window (Add row appends) — keep as drawn; (b) ✕ + Add row inside one amendment reads as one changed line, across two as a kept place + an added line; (c) Astra F4's swap / duplicate convention; (d) "No traffic booked." hidden when kept places show (draw it first — D1625).

## Build state — chat 273, 4 Dec 26
- **Built (pull request 896, branch `claude/al-traffic-lines-268`):** `src/engine/trafficmarks.ts` (from the draft), AirPop in
  `src/ui/Modals.tsx`, `.airrow.trgone{min-height:26px}` (a box row measured 26px at 402 and 1536) — changed to 34px after the walk (W1: the approved drawing draws the row 34px, an unnamed departure, D1424; held by `traffic-gone-row-css.test.ts`). Red first: the engine's
  25 tests and the window's 11 (M1–M11) failed before the code, pass after; the older window suites green.
- **The readers' must-fixes, as built:** Opus M1 / Astra F2 / Fable F1 — a kept place is filled only BETWEEN two kept lines,
  never at the list's end (the drawing's case is a unit test and M1). Opus M2 / Astra F1 — the window's own version
  (AIRVER) and wave (AIRRID) are passed in; marks built from the step numbers, never alcAttr (M2, M3, M4, M8, M11). Opus
  M3 / Fable F2, F4 — every paint works out the whole layout; marks written onto the boxes in place (each box first loses
  every mark attribute and `alemp` — Opus S6), a moved kept place is removed and re-inserted between rows, a box never
  rewritten; while a box has the keys the layout comes from the list as last committed (TRWAS) (M9, M10). Opus S4 /
  Astra F3 / Fable F5 — `alemp` on a marked box whose words are empty (M10). Fable F3 — `data-airi` counts lines only (M1).
  Opus S1 — whole raw lines, ties broken so an old line is left unmatched only when it must be (a deliberate change from
  the draft's tie rule: `[X, A] → [A, A]` reads as one changed line, not a removal and an addition). Opus S2 — the four
  carried-place cases are unit tests. Opus S7 — `frozen-traffic.test.tsx` reads lines as `.airview > div:not(.trgone)`.
  Opus S9 — the kept place's mark span holds no whitespace. Opus S10 — no memo (worked out each paint). Astra F5 — the
  "button marked, lines plain" exception dropped: the app already reconciles a list put back to its issued words (M6).
- **Found while building:** the draft's `trStep` could put two new lines out of order in a stretch holding a kept place and
  an old line (`[A, (B), C, D] → [A, X, Y, D]` gave Y before X, and the rows then fell back to no marks); fixed by taking
  the new lines strictly in order (a unit test).
- **Readings put to him at his look (lesson 32; via coordinator 269), each with pictures of the built app:** (a) a removed
  line's place is never filled through the window (Add row appends) — keep as drawn; (b) ✕ + Add row inside ONE amendment
  reads as one changed line, across TWO as a kept place + an added line; (c) READING D3278, OPEN — the swap / equal-lines
  convention as built; (d) with every line removed, the kept places show and "No traffic booked." stays under them (built
  so — nothing new drawn; the alternative, the sentence hidden, needs a drawing first, D1625).
- **Next:** the walk (fresh Opus walker, brief `briefs/2026-12-04-al-traffic-lines/walk-brief.md`, the two scenario lists
  merged there), then the code reads (Astra and a fresh, blind Opus), fixes, re-walk, his look.

## Build state — chat 277, 4–5 Dec 26 (his D3279: the removed line becomes a dot)
- **His look changed the design.** At the look page (https://claude.ai/artifact/VmWyZSs6nunD37jskS59Sb) he proposed, and
  ruled, that a removed line take no row: **D3279** (restating D3278 in full, its open reading carried) — the list closes
  up on ✕, and a dot in the removing amendment's colour marks the gap the line left, a hollow ring while waiting, filled
  once out; several in one gap side by side ("i mean 2 dots"). Questions A and E of the page fall away; B, C, D, F stay his.
- **Look only (D3279), held by `src/ui/traffic-gone-row-css.test.ts`:** the dot 6px across, at the words' start (22px in
  the typing list, 15px in the read list), in the middle of the 6px gap above the next line; side by side 10px apart
  (`--trk`); in the read list, whose lines have no gap, a thin 10px row of its own, shared by a run (`trrun`); no box,
  no ✕ (held by `src/ui/traffic-marks.test.tsx` M1).
- **Built, red first:** `Modals.tsx` (each removed line's element carries its place in its run, `trRuns`; markup otherwise
  unchanged), `08-windows-tools.css` (the 34px row rule replaced by the dot rules). Tests: the CSS test rewritten (5),
  `traffic-marks.test.tsx` M15 (two removed in one gap, Edit Schedule and the working draft) — each failed before the
  change, 57/57 after, with the engine and frozen-traffic suites; build, rulecheck, readings and the code check clean.
- **Not yet done — the next chat:** the bug check of this change (its tier from the checklist; RW-W17 and W1 no longer
  apply as written — the dot replaces the row; re-walk the removed-line scenarios W1, W5, W10, W11, S27, the plain-user
  round, phone 402 WebKit and desktop; scenarios by Astra and a fresh Fable, code read by Astra and a fresh blind Opus);
  the fresh reader's check of the D3278 → D3279 pair, then D3278 marked replaced and archived (`backlog-archive.mjs
  --rulings`), the scheduler page citing D3279 alone; his look page: A and E taken off, B, C, D retaken on the built dot
  (`scripts/handpass/traffic-marks/tm-look.mjs`).
- **Also ruled (chat 277):** drag-and-drop of traffic lines, D3280, a job of its own after this one goes live (D3281),
  a moved line reading as the dot where it left and the colour where it went (D3282) — filed as [TRAFFIC-DRAG].

## The plan's first top, under D3278 — moved here whole by chat 287 (5 Dec 26), replaced by the top above (D3279, D3283–D3285, D3332–D3335)

# [AL-MARK-GAPS], the traffic part — each changed line marked inside the Traffic window (his D3278, restating D3277)

Chat 268, 4 Dec 26. Drawn on the real app (iPhone WebKit 402, desktop Chromium 1536) and put to him:
https://claude.ai/artifact/HtoiLoikgpopSF5s4k8ZUK. Built only after chat 263's banner (pull request 886) merges, from
`main`, the coordinator (chat 267 or its successor) clearing each file first.

## The rule (D3278, his "Go" of 4 Dec 26 on the drawing — restating in full D3277, which widened D3014 and D2976)
Inside a wave's Traffic window each line an amendment changed wears that amendment's colour and underline, as a changed
word does anywhere on the day; a line it removed keeps the short deleted mark an emptied box keeps (D3018) — on every page
and look that shows the window. The same marks the amendment look already draws (D3016, D3018): nothing new invented.
The drawing is approved as drawn (D3278) — the build matches its pictures. Look only (D3278): on Edit Schedule's typing
list a removed line's row keeps its bullet, has no box and no ✕; a test names D3278.

## The readings (named on the page, settled by his go — D3278)
1. An edited line is CHANGED (its new words coloured), not removed + added.
2. A removed line keeps its place in the list: its bullet and the short mark (solid newest, dotted waiting), then the older
   dot (D2975, D3061 — every emptied place keeps its mark). A later amendment putting a line in that place replaces it.
3. The same marks wherever the window opens: Edit Schedule (typing boxes), the working Scheduler Board (the same window),
   View-only Sched (issued face and working-draft face), a look back on Edit Schedule (that version's own changes the
   newest, D2970). A look back on the board shows the word, not a button (D3014) — no window there.
4. No marks on a draft day or a saved plan (alAttr's own rules); the button's "new to you" tag on a draft day is unchanged.
5. Nothing new is saved: each line's amendment is worked out from the versions the day already keeps.

## How (engine)
New `src/engine/trafficmarks.ts`, one function: `trafficLineMarks(di, gi)` → for the list the window shows, per line
`{seq, kind:'newest'|'older'|'waiting'}` or none, plus the removed places (index in the list, the same mark).
- The chain: the day's Original snapshot → each issued AL snapshot up to the version on screen (faceSeq, a look's FACE),
  then — on a working face of a published day only — the live working copy as the waiting amendment (nextSeq).
- The wave is matched across versions by its hidden id (`rid`); a wave absent from a version is all-new when it appears.
- Lines matched in order by the longest common run of equal words; in each gap the unmatched old and new lines pair up
  in order as CHANGED lines, extra new lines are ADDED, extra old lines are REMOVED (a place kept at that position).
  Each step carries the earlier attribution forward; a removed place is replaced by a line the later step puts there.
- newest / older / waiting by alAttr's rules (D2618, D2970, D2971): the version on screen's own seq is the newest.
- Remembered once per day and face per paint (passMemo), never walked per line (performance.md Part 1).
- Consistency: the button's mark (the book, `tr:<day>.<wave>`) and the lines' marks come from two sources; a test holds
  that the button is marked whenever a line is, with the same newest seq. Where the book marks the button but no line
  differs (a change made and undone within one amendment), the lines stay plain — said in the plan, put to the readers.

## How (the window — `src/ui/Modals.tsx` AirPop)
- Read list: each line's words in a `<span>` carrying `alcAttr`-shaped attributes (`data-alc`, `data-alo`, or
  `data-alp data-aln`); a removed place `<div class="trgone"><span class="adot"></span><span …mark…></span></div>`.
- Typing boxes (admin, Edit Schedule live): the `<input>` carries the attributes; a removed place is a row with no box
  and no ✕; `data-airi` numbering unchanged (removed places are not lines). Marks are written onto the boxes IN PLACE on
  a repaint (attributes only), never by rewriting the markup, so the caret and the half-typed line survive
  ([INNERHTML-REPAINT-SWEEP]); after a line's blur commits, its mark turns waiting.
- No screen-reader words: no new screen-reader work anywhere in the app (D3071, D3072), so the lines carry the marks
  only — the words already built on pucks and emptied places stay as they are.
- CSS (`src/ui/scheduler/08-windows-tools.css`): only the removed row's height in the typing list. Colours and lines are
  the existing amendment-look rules (04-pucks-sections.css), which already cover span, div and input.


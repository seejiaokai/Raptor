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

# Red team of the plan — [AL-MARK-GAPS], the traffic part (D3278) — fresh Opus, blind, PART 1 only

Read: the brief and jobs whole; the five pictures (opened); the plan
`raptor-port/docs/superpowers/plans/2026-12-04-al-traffic-lines-plan.md`; the full rows D3278, D3277, D3014, D2970,
D2971, D2975, D3016, D3018, D3061, D3134, D3141; the scheduler page's Traffic lines; the code: `src/ui/Modals.tsx`
(AirPop, airGo, airEdit, airEditable, the repaint effect), `src/ui/pops.ts` (AIRKEY/AIRRID/AIRVER, airWaves, setAirKey),
`src/ui/html.ts` (withDaySnap, airFaceVer, issuedFaceVer, the Traffic button), `src/ui/board.ts` (the board's button),
`src/engine/publish.ts` (markEdit, withFaceVer, faceSeq, alcAttr, alAttr, passMemo, daySnap, daySnapIn, dayCurVerIn,
dayVersions, alIssue, unpublishDay, retireIssued, nextSeq), `src/engine/drafts.ts` (rebaseDayPending,
reconcileIssuedMarks), `src/engine/restore.ts` (dayKeys `tr:`), `src/engine/rowids.ts` (`tr` anchors on the wave),
`src/state/view.ts` (afterSchedMutate), the stylesheets (`04-pucks-sections.css` word/emptied rules, `08-windows-tools.css`
the window), and the existing window tests' row readers. No HANDOFF.md, no handpass folder, nothing else in the scratchpad
was opened. No file in the repository changed; nothing run.

Verdict: the approach (replay the kept versions step by step, match lines in order, wave by hidden id, waiting step only
on a working face) is right and fits what the app keeps. Three things must change before building: the rule for when a
later line "fills" a removed place contradicts the approved drawing; the engine function as specified would use the
wrong version on a look back and can read the wrong wave on a frozen face; and "attributes only" on repaint cannot move a
removed place that a commit re-pairs. The rest is specification the build needs so the tests have exact expected answers.

---

## MUST FIX before building

### M1. The "fills it" rule, as written, contradicts the approved drawing (phone-B-*, desk-B-*)
- **Setup (the drawing's own data):** Original `[TRANSPORT FL240, FIGHTER 0945-1100(old time), TANKER, HELO]` → AL1
  `[TRANSPORT FL240, FIGHTER (new time), TANKER]` (helo removed) → AL2 `[…, TANKER, TRAINER]` (trainer added by Add
  row, which only appends — `Modals.tsx` `gg.traffic.push`) → working copy `TRANSPORT FL260` (AL3 waiting).
- **What the plan's algorithm gives:** step AL1→AL2: LCS matches TRANSPORT, FIGHTER, TANKER; the gap after TANKER has
  old `[]`, new `[TRAINER]` → TRAINER is ADDED at the position after TANKER — exactly where AL1's carried removed place
  sits. The plan says "a removed place is replaced by a line the later step puts there", so the helo's dot is replaced
  by the trainer.
- **What the approved drawing shows:** the helo's older dot STAYS, and the trainer sits below it (phone-B-edit,
  desk-B-edit, phone-B-view: bullet + yellow dot, then the orange trainer line). The plan also says "the build matches
  its pictures". The two cannot both hold.
- **Cause:** "there" is undefined. Add row only appends, so every later added line lands in the end gap — the same
  structural place as any removed place left at the end. Any reading of "there" that fills on the end gap contradicts
  the drawing; a reading that never fills a carried place makes the ruling's "until a later amendment fills it" never
  happen through the app's own controls (no box, no ✕ on a removed row; no way to insert between lines).
- **Reading to name:** "until a later amendment fills it" (D3278 main text and reading 2). Supported by the drawing:
  *an appended line does not fill an older removed place*. What does fill one is **the owner's to decide** (see O1).
- **Fix instructions for the plan:**
  1. Replace the sentence "a removed place is replaced by a line the later step puts there" with an exact rule. The one
     the drawing supports: *a removed place carried from an earlier version is never paired with, nor replaced by, a
     line a later step adds or changes; in its gap it stays before any line the later step adds there. It leaves the
     list only when (owner's answer to O1).* Until he answers, build the drawing's behaviour and say so.
  2. Keep the same-step rule separate and say it: inside ONE step, an old line with no match and a new line with no
     match in the same gap pair up as one CHANGED line (this is what makes "✕ the last line, then Add row" read as one
     changed line — see S3).
  3. Add a golden unit test that replays the drawing exactly — the four lists above — and asserts, on each face:
     Edit Schedule live (AL2 current, AL3 waiting): TRANSPORT waiting 3; FIGHTER older 1; TANKER none; removed place
     older 1 at display index 3; TRAINER newest 2 at display index 4. View-only issued at AL2: the same without the
     waiting mark on TRANSPORT. Look back at AL1: FIGHTER newest 1; removed place newest 1; no TRAINER line.
     phone-A-view-proposed (AL1 current): FIGHTER newest 1, removed place newest 1 last. A test naming D3278.
  4. State the expected answer for the plan's own "re-added in place" test (it has none now): under the drawing's rule,
     HELO typed back in AL2 shows `…, TANKER, [removed HELO older 1], HELO newest 2`. If O1 is answered "the same words
     fill their own place", the expected answer becomes `…, TANKER, HELO newest 2` — the test follows his answer.

### M2. `trafficLineMarks(di, gi)` uses the wrong version on a look back, and can read the wrong wave on a frozen face
- **Setup A (look back):** Edit Schedule, Monday at AL2, look back (the eye) at AL1, press Traffic on wave 1 (AL1
  changed its fighter line).
- **What goes wrong:** the window is a React component painted outside any snapshot swap — `withDaySnap` /
  `withFaceVer` set `FACE` only inside the week's string build and restore it in `finally` (`html.ts` withDaySnap,
  `publish.ts` withFaceVer). In AirPop `faceSeq(di)` therefore answers `dayCurVer` = AL2, not AL1. The plan names
  "faceSeq, a look's FACE" as the version on screen, so the chain would run to AL2 (showing AL2's lines inside a window
  titled for AL1's face) or, if the list is taken from AIRVER but the newest from faceSeq, the AL1 fighter line would
  draw colour-only "older" where D2970 needs the solid line. The same happens if the window builds its attributes with
  `alcAttr(di, n)` ("alcAttr-shaped attributes"): alcAttr reads faceSeq.
- **Setup B (frozen face, wave index):** View-only Sched, issued face at AL1; in the working copy a new wave has been
  added in front of wave 1 (waiting). The issued face's "WAVE 1" button carries `data-air="di|0"` and
  `data-airver="<AL1>"`; the live day's wave 0 is the new wave. A function keyed `(di, gi)` that finds its wave in the
  live day — or uses gi as an index into any list other than the face's — reads the new wave: exactly the D3141 trap
  `pops.ts` airWaves was written to close.
- **Cause:** the signature carries neither the face's version nor the wave's id; the plan leans on faceSeq, which is
  only right inside a swap.
- **Fix instructions for the plan:**
  1. Change the signature to `trafficLineMarks(di, rid, gi, faceVer)` (rid = `AIRRID`, gi = the index in the face's own
     wave list as a fallback for a rid-less wave, faceVer = `AIRVER`, null meaning the live working copy). The window
     calls it with `AIRRID`, the current gi from AIRKEY (after airGo's re-key) and `AIRVER`.
  2. State the version rule inside the function, not by faceSeq: `faceVer` is a plan (`isDraftVer`) → no marks;
     `faceVer` is a version id → chain Original … that version, its seq the newest, no waiting step; `faceVer` null →
     if `!dayApproved(di)` no marks, else chain Original … `dayCurVer(di)` (its seq the newest, D2971 — never the
     highest seq among the lines) then the live list as the waiting step numbered `nextSeq(di)`. Seq 0 (a look at the
     Original) marks nothing.
  3. The list the function's last step ends on must be the very list the window draws (`airWaves(di)[gi].traffic`);
     assert it in a unit test (marked indexes all within that list plus the removed places).
  4. Build the attributes from the returned `{seq, kind}` directly — `kind:'newest'` → `data-alc="n"`; `'older'` →
     `data-alc="n" data-alo="1"`; `'waiting'` → `data-alp="1" data-aln="n"` — and never call `alcAttr`/`alAttr` from
     the window (or, if the build prefers them, wrap the window's paint in `withFaceVer(di, AIRVER, …)` and say so).
  5. Add unit tests: look back at AL1 while AL2 is current (AL1 lines solid); View-only issued face with a wave added
     in front in the working copy (the issued wave's lines and marks, not the new wave's); a look at the Original (no
     marks); a saved plan look on a published day on Edit Schedule (no marks).

### M3. "Marks written onto the boxes in place, attributes only" cannot move a removed place that a commit re-pairs
- **Setup:** Edit Schedule live, a published day, wave traffic issued `[X, Y]`. Press ✕ on X (full redraw: box Y, and
  X's removed place above it, dotted). Now type into Y's box until it reads exactly `X`, and tap outside (blur commits).
- **What goes wrong:** the live list is `[X]`. Re-worked from the versions: X matches X (plain), Y is the removed line
  → the removed place must now sit BELOW the box, and the box must turn plain. But the repaint effect's early return
  (`boxes.length === traffic.length` and every value equal — `Modals.tsx` the [INNERHTML-REPAINT-SWEEP] guard) holds,
  so under the plan only attributes change: the box turns plain and the stale removed place stays on top, naming the
  wrong position until something forces a full redraw. Smaller cousins: any commit whose words make the in-order match
  change sides (duplicate lines, a line retyped to another line's words) moves removed places without changing the
  number of boxes.
- **Cause:** the plan treats the removed rows as fixed once drawn; they are re-worked on every repaint and can move
  while the boxes stay the same.
- **Fix instructions for the plan:**
  1. On every repaint compute the full row layout (lines and removed places, in order, with their marks). Keep the early
     return for the boxes, but compare the removed-place layout (count and position in the row order) with what is on
     screen.
  2. If only marks differ: update attributes in place (S6 says which to clear).
  3. If the removed-place layout differs: re-order the rows by moving DOM nodes — insert or remove the removed-place
     rows (`.trgone`) between the existing `.airrow` nodes, never touching the `<input>` elements — so a box that holds
     the focus keeps its caret and half-typed words. Only when a box count changes does the full rewrite run (today's
     behaviour).
  4. While a box inside the window holds the focus, never move or remove a removed-place row next to it on account of
     that box's half-typed words (a repaint can come from elsewhere mid-typing, and the typed words are already in the
     list — `onInput` writes `gg.traffic` on each key): compute the layout from the list as committed (TRWAS for the
     focused index) until its blur, then re-layout.
  5. Unit test (red first): the setup above — after the blur the removed place is below the box and the box carries no
     mark; and a second test that a focused box keeps its node, value and caret through a repaint that moves a removed
     place.

---

## SHOULD FIX

### S1. The matching rule is underspecified — duplicates are common here, and a wrong tie-break misplaces marks
- "Lines matched in order by the longest common run of equal words" can be read as word-level matching inside lines.
  The drawing colours whole lines. And Add row always pushes the same placeholder (`'1 X … / … / … / …'`), so two
  presses give two identical lines — ties are routine, not rare.
- **Failure:** issued `[A, P, P]` (two untouched placeholders went out), AL2 edits the second to Q → `[A, P, Q]`. An LCS
  that matches old P#2 with new P#1 reports old P#1 REMOVED and Q ADDED: a removed place appears and Q is "added"
  where the scheduler only edited one line.
- **Fix:** write: "lines compared whole and exactly — the same raw strings the book compares (`restore.ts` dayKeys
  `tr:` is `JSON.stringify(w.traffic||[])`, no trimming or case folding), so the button and the lines can never
  disagree on whether something changed; longest common subsequence of whole lines; among equally long matchings take
  the one that pairs each line with the EARLIEST possible partner on both sides (a deterministic backtrack preferring
  the diagonal)." Unit tests: `[A,P,P]→[A,P,Q]` gives Q changed, no removed place; `[A,P,P]→[A,P]` gives one removed
  place, its position stated (it will be after the remaining P whichever ✕ was pressed — say so as a known limit).

### S2. Where carried removed places sit, step after step, is not specified
- **Needed answers (each a unit test):** (a) Original `[A,B,C,D]`, AL1 removes B, AL2 removes C → `A, [B older 1],
  [C newest 2], D` — order kept, each its own seq. (b) AL1 removes B (between A and C), AL2 removes A → `[A newest 2],
  [B older 1], C`. (c) AL1 removes B, AL2 changes A to X → `X newest 2, [B older 1], C`. (d) AL1 removes B, AL2 changes
  C to X → `A, [B older 1], X newest 2`.
- **Fix:** add to the plan: "a removed place is anchored to the line that preceded it (or the top); it follows that
  line through each later step's matching and pairing; when that line is itself removed, its own removed place takes
  its spot and the older place stays right after it; within one gap, carried places keep their order and stand before
  any line the step adds (M1)." Then the four tests above.

### S3. Inside one amendment, "✕ then Add row" reads differently depending on which line was removed
- **Setup:** issued `[A, B, C]`. Case 1: ✕ C (the last), then Add row → `[A, B, P]`. The step pairs C with P → P shows
  as a CHANGED line (dotted), C's removed place vanishes. Case 2: ✕ B, then Add row → `[A, C, P]` → B's removed place
  stays between A and C and P shows as ADDED. Same two presses, two different pictures; the scheduler sees the dotted
  mark of the line he just deleted disappear in case 1.
- **Cause:** nothing new is saved (reading 5), so a removal and an add in the same gap are indistinguishable from an
  edit (reading 1 only rules the other direction).
- **Fix:** write it into the plan as a known limit of reading 5, with both cases as unit tests, and put it to the walk's
  scenario designers so the walker pictures it. If the coordinator wants it put to him, it is a one-line question; my
  recommendation is to accept it (it is what any change-by-position mark in the app already does).

### S4. A line emptied in a typing box shows no mark at all on Edit Schedule
- **Setup:** issued `[A, B]`; on Edit Schedule select all of B's words, delete them, blur. The list is `[A, '']`; the
  step pairs B with '' → CHANGED, waiting.
- **What goes wrong:** the `<input>` gets `data-aln`, but its words-underline has no words to sit under, and an `<input>`
  draws no `::after`. The app's answer for an emptied typed box is the `alemp` class (`04-pucks-sections.css`
  `:is(input,textarea).alemp:not(:focus)` — D3018, the short line, dotted while waiting, then the older dot); the plan
  does not add it. On the read list the empty `<span data-…>` does draw the short line (`:empty::after`) — so the same
  change is marked on View-only and invisible on Edit Schedule.
- **Fix:** in the typing list, put `class="alemp"` on the box whose committed line is empty and marked (written in place
  like the attributes, S6). Unit test: emptied line → the box carries `alemp` plus `data-aln`; after publishing,
  `data-alc`; after the next AL, `data-alo`. Note in the plan that on the read list an emptied line and a removed line
  look the same (bullet + short mark) — that is D3018's mark; name it so a reader does not call it a fault.

### S5. A wave whose every line was removed has no drawn answer
- **Setup:** issued `[A, B]`; AL1 removes both. Read list today prints "No traffic booked." when the list is empty
  (`Modals.tsx`), the typing list "No traffic booked yet — add a row.". The removed places must still show (D3061:
  every emptied place keeps its mark).
- **Fix:** specify: the removed places are drawn, and the empty sentence (a) still shows under them, or (b) is dropped
  when any removed place shows. This is something new a person sees, not in the drawing — per D1625 it is drawn and
  shown before it is built, or folded into a picture he has already approved. Recommendation: (b) on the read list
  (the places say what happened), keep the typing list's "add a row" hint as is. Unit test either way.

### S6. "Attributes only" must also take attributes away
- **Setup:** the window open on Edit Schedule live; a line just committed shows dotted (waiting); press Undo in the top
  bar → the list is back to the issued words. Or: Undo of a publish with the window open (the bar's Undo works over the
  window) → every newest mark of that AL turns waiting, and the AL before it turns newest.
- **What goes wrong if not specified:** an in-place writer that only sets attributes leaves `data-aln` (or `data-alo`,
  `title`, `alemp`) behind; the box stays dotted after the Undo.
- **Fix:** write: "in place, each box first loses `data-alc`, `data-alo`, `data-alp`, `data-aln`, `title` and `alemp`,
  then gets its new set". Unit tests: Undo after a commit → box plain; Undo of the publish → solid becomes dotted and
  the earlier AL's colour-only becomes solid, all with the same box node in the DOM.

### S7. Existing tests read every `div` of the read list as a line
- `src/ui/frozen-traffic.test.tsx` reads the read list as `#airBody .airview > div` (its row reader). A removed place
  drawn as `<div class="trgone">` inside `.airview` is counted as an extra empty line wherever a fixture has a removed
  line on the face, and its comparisons with the version's list will fail.
- **Fix:** name it in the plan's Files list: the helper reads `.airview > div:not(.trgone)` — a reader fix, not a
  weakened check — or draw the removed place so it is not a direct `div` child. Search the e2e specs for the same
  shape before the walk.

### S8. The look back on View-only Sched for everyone (D3134, [SEL-JUMP], not yet built) is a face the plan does not list
- D3134 (3 Dec) lets members and admins open older versions on View-only Sched, read only. When [SEL-JUMP] builds it,
  the Traffic window there must mark that version's changes as the newest (D3278 "on every page and look showing it").
  Today `html.ts` airFaceVer on View-only answers only the issued version or the working draft.
- **Fix:** add a line to the plan: "with M2's explicit face version, a View-only look back works as soon as its button
  carries `data-airver` and airFaceVer returns the look's version; [SEL-JUMP]'s plan and backlog item get a line saying
  so, with a test there." Check the open [SEL-JUMP] branch (chat 239's) before building.

### S9. The removed place's mark must be on an element that is truly empty
- The emptied-mark rules need `:empty` (`04-pucks-sections.css`, the 34px line, the dotted variant, the older dot). The
  window's current markup is built from template strings with line breaks inside rows. A newline or space inside the
  mark span, or the attributes put on the row `div` (which has the bullet as a child), draws nothing.
- **Fix:** write the exact markup: `<div class="trgone"><span class="adot"></span><span data-…></span></div>` with no
  whitespace inside the second span; marks only on that span. A unit test reads `span:empty` with the attributes.

### S10. The memo
- `passMemo` is keyed `kind + day` and only works inside `publishReadPass`; AirPop is painted outside any pass, so it
  computes afresh each repaint (fine for a handful of lines). If the build does memoise, the key must hold the face
  version and the wave id, or two faces/waves share an answer. Write it so, or drop the memo claim for the window.

---

## THE OWNER'S TO DECIDE

### O1. What "until a later amendment fills it" means for a traffic line (from M1)
- Today the app gives no way to put a line into a removed line's place: the removed row has no box and no ✕, Add row
  appends at the end, and the approved drawing shows a line appended later NOT replacing the older removed place.
- Choices to put to him (with a picture of the end of a wave's list): A — an older removed place stays for the rest of
  the day; a removal and an add only become "one changed line" inside the same amendment (what the drawing shows;
  recommended). B — the same words typed back in a later amendment fill their own place (one dot fewer when a line comes
  back). C — any line added later right where the place is fills it (contradicts the drawing he approved — the trainer
  would have replaced the helo's dot).

### O2. (Only if he picks A) whether a line removed in one amendment and typed back with the same words in a later one
shows both the removed mark and the line. Under A it does; worth one picture with O1.

---

## CHECKED AND FOUND SOUND (explicit negatives)

- **The button and the lines agree on whether traffic changed.** The plan's worry — "the book marks the button but no
  line differs (a change made and undone within one amendment)" — does not arise in the app as built: every edit's
  epilogue (`state/view.ts` afterSchedMutate → `drafts.ts` reconcileIssuedMarks) and the publish command
  (`sched-commit.ts`, reconcile before publishALDay) drop a waiting `tr:` mark whose list equals the issued one
  (`dayKeys` `tr:` JSON compare). With S1's exact comparison the two agree; make the consistency test two-way (a line
  or removed place marked ⇔ the button marked, same newest seq, removed places counted) on the live face, the issued
  face and a look back.
- **Wave identity.** `tr:` keys are anchored on the wave's hidden id (`rowids.ts`: `case 'tr': return [W]`), so the
  button's mark follows a reordered wave exactly as matching lines by the wave's id does. A wave whose id changed (a
  copied day, a template wave) reads as a new wave both in the book (reconcile: "live only → genuine add") and in the
  lines (all new) — consistent.
- **Unpublish / correcting.** An unpublished AL is removed from the list of issued versions (`retireIssued`), its marks
  re-open as waiting, `cur` falls back, and `nextSeq` reissues the same number — the chain Original … current … waiting
  stays right with no special case.
- **The issued face and the waiting marks.** `withDaySnap` empties `SCHED.pending` for the issued face; with M2's rule
  (a version id → no waiting step) the window agrees with the button there. View-only's working draft and Edit
  Schedule / the board live get the waiting step, as D2982 and the drawing show.
- **Who sees which list.** `data-airver` is put on the button only on a frozen face (`html.ts`), the board draws no
  button on a look back or read-only board (`board.ts` mvRO → the word only), and `airEditable` keeps typing to Edit
  Schedule/board live — so reading 3's list of faces matches the code (plus S8's future face).
- **Other places traffic lines appear.** Searched every reader of `traffic`: the history and changes lists show only
  "WAVE n · traffic" and a count (`editlog.ts`, `pendlist.ts`); nothing else draws the lines. The window is the only
  surface that needs line marks.
- **Styles.** The plan's claim holds: the word rules cover `span`, `div` and `input` (`04-pucks-sections.css`), and
  their weight beats `.airrow input{color}` and `.airview`; the removed-place short line, its dotted form and the older
  dot exist for an empty `span`. Only S4 (`alemp` on an emptied box) and S9 (truly empty span) are missing.
- **`data-airi` stays the line index** — the typing, ✕ and Add row handlers index `gg.traffic` by it, so removed-place
  rows without it break nothing; the keys (Tab order) skip them, having no control.
- **Screen-reader work:** none planned, as D3071/D3072 require.

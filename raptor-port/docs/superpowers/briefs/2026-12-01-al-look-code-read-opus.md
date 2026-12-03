# [AL-LOOK] the final code read — opus, blind (chat 229, 1 Dec 26)

Read on a blind copy of 28733673b (this round's reports, the walk's sheet and the handoff block removed), the brief `2026-12-01-al-look-code-read-brief.md`; each reader blind to the others and to the walk. Its output, whole:

CODE-READ-OPUS

Scope: everything was read in C:\al229\read\raptor-port. Nothing was run or changed. Line numbers are from that copy.

## Verdicts on the brief's seven questions

- **Q2, "newest" from the version on screen: holds.** `publish.ts faceSeq` takes the version from the snapshot swap (`withFaceVer`, set per day and restored in `withDaySnap`'s finally). Otherwise it uses `passMemo('fs',di)`, which is keyed by the day and by the day object. `inpAlAttr`'s memo is keyed by day, by version and by whether a look is open. `changedInHTML` is handed the version on screen. I found no path that reads the live day inside a look. Plans and draft days give null, so no mark.
- **Q4, the hot path: holds.** `alAttr` adds one `keyDay` plus one Map lookup, and only for published marks. `rowGone` and `upto` add one call to `alAttr` per list past its end. Every caller sits inside `publishReadPass`.
- **Q5, parity: holds.** With an empty book every new call site emits '' (the `goneTail`, `lCell`, desk, Traffic, `changedInHTML` and `unavMarkAtt` paths). The "OG" tag cannot reach the new sites: `newToMe` answers only for person keys, and `goneAttr` filters it out.
- **Q7, the `slots.ts txtSet` change: neutral.**
  - The pending count, the "To go out" list, publish eligibility and the AL's `diff` all read `dayDelta`, which never reads the pending map.
  - History still logs under `.who`, because `noteChange(label)` passes no before/after and `logEdit` returns early.
  - Typing the name back to what was published drops the waiting mark and puts back the issued colour (`reconcileIssuedMarks` compares the label record, which holds `who`).
  - The only visible effect is the one the contract names: a label mark also colours the crew name, and the reverse. No screen writes `sr:…who` today (al-gaps.test says so), so the branch is reachable only through the funnel.

## Findings

**F1 (medium). The in-time strip marks the whole block, including the red fault note under it.**
- Failing case: Monday published, wave 1 has three in-time lines, and only line 2 is edited.
  - On Edit Schedule, View-only Sched and the board, all three lines take the colour and the line.
  - If the wave also has a reporting fault, its red note (`.reporting-feedback`) is underlined in the amendment's colour too. The CSS restores only the note's text colour.
- Cause: `html.ts` (line 2032) and `board.ts` (line 271) put `alAttr('it:di.gi')` on the `.intimes` container. The generic line rule underlines that container, and because it is a flex/grid container the underline reaches every child.
- Fix:
  1. Add `itLineMarks(di,gi)`, computed once per wave and only when the `it:` key is marked. It compares the lines index by index against the version before: the issued copy for a waiting mark, AL(n−1)'s copy for a published AL n.
  2. Pass a per-line attribute array to `intimesInner`, which puts the mark on the changed `.itline`/`span` only.
  3. Leave the container unmarked, or exclude `.intimes` from the word rules.
  4. Minimum fallback: exclude `.intimes` from the line rule and draw the line on the line spans, so the red note is never underlined.
- Test first: in the case above, assert line 1 has no `[data-alc|aln]` and line 2 has one. Assert `.reporting-feedback` has no ancestor `.intimes[data-al*]`.

**F2 (medium). A cleared area has no mark on a read-only board or a board look-back.**
- Failing case: a formation with a typed area, no area codes on its jets and no area time. Clear the area and publish AL1. In a look at AL1, or on a non-editing board, the AREA strip is not drawn, so there is no mark. The week draws it, because line 2171 checks `goneAttr`.
- Cause: `board.ts boardHTMLBody`, line 385, `if (roleAccess || !(mvRO && !areaTxt && !timeTxt))`.
- Fix: add `|| (!oilm && (goneAttr('ar:…') || goneAttr('at:…')))`, importing `goneAttr`. Keep it off in OIL mode (D3019).
- Test first: `withDaySnap(MON, alId(1), () => boardHTML(MON,true))` contains `.areacell[data-alc="1"]`.

**F3 (medium). On the board, an emptied box with a hint draws nothing once its amendment is older.**
- The boxes affected: the sim label ("EP SIM"), the Ground item name ("OCU PROGRESS REVIEW"), the duty block label, the day-note box, and R or B showing a suggestion or the standby dash.
- Failing case: an AL1 clears a B that had a suggestion behind it, then AL2 goes out. On the board AL1's emptied B shows nothing. The week shows the dot (`:empty[data-alo]`). The contract's "then the older dot" is missed.
- While newest or waiting, the whole hint is underlined (if the placeholder takes the underline at all), not D3020's short mark.
- Cause: `04-pucks-sections.css` lines 731–737 cover only `textarea.rmkin` and `textarea.nts`. `alEmp` leaves out hinted boxes (al-emptied.test pins "never .alemp").
- Fix: widen the `:placeholder-shown` rules to `:is(input,textarea):placeholder-shown:is([data-alc],[data-aln]):not(.tg-miss)`, with the `input` background-position the `.alemp` input rules already use.
- (reading) That the short mark rather than the full underlined hint is wanted while newest or waiting.
- Test first: a CSS-rules test (as in `al-colours-css.test.ts`) that a rule for `input:placeholder-shown[data-alo]` and `textarea.ain:placeholder-shown[data-alo]` sets a background-image.

**F4 (low; reading). Stores chips look the same when newest and when older.**
- `:is(.rmkcell,.sb-rcell):is([data-alc],[data-aln]) :is(.stchip,.stcfg){color;border-color}` also applies with `data-alo`. A stores change from AL1, seen on a day now at AL3, shows the same coloured solid edge as an AL3 change. That breaks D2618's newest/older split for this kind of mark.
- Fix: `[data-alo] :is(.stchip,.stcfg){border-color:<the chip's own edge>}`, so older is colour only.
- Test first: a CSS rule test for that selector.

**F5 (low; reading). On the board, the missing-time outline hides the amendment mark instead of holding it inside.**
- `input.alemp:not(.tg-miss)` drops the waiting and newest line on an emptied time the outline marks. The week keeps the dotted line inside the outline (`#eWeek .tg-miss[data-aln]:empty`). The brief's Q6 asks for the mark inside the outline on both.
- Fix: allow the background line on `input.alemp.tg-miss` for `[data-aln]` and newest. The inset shadow stays outermost.

**F6 (low). A Common Programme sub-line emptied by an amendment draws no element on read-only faces.**
- Failing case: clear a row's sub-line, publish AL1. View-only Sched's issued face draws nothing for it.
- Cause: `html.ts` line 1994, `(x.sub||ed)?ted(…):''`.
- Fix: `(x.sub||ed||goneAttr('ap:…sub'))`.
- Test first: the issued face has `[data-alc="1"]` for that sub.
- (reading) A cleared public note (`blkNoteHTML`, `if(!pub||!v)return ''`) has the same gap. Whether it should keep a mark is his.

**Not findings, for the walk to look at:**
- A `.algone` place adds a puck-wide inline box to a people cell that still holds people. On a narrow phone cell it may wrap onto a second line, against "no row grows". Only a picture can settle it.
- Hovering the crew name shows the label's history, not the `.who` lines.

## Tidiness note (filed, not fixed)

1. **Repeated code that one helper or class would serve:**
   - The chain `:not(.seat):not(.algone):not(.rmkcell):not(.sb-rcell):not(.verchip):not(.dip-al):not(.al-tag):not(.alk)` is repeated about seven times, and the copies have already drifted: `.sbi-ty` and `:not([contenteditable])` each appear in only some of them. One class on version labels (for example `.allabel`) would serve.
   - The declaration "underline solid/dotted var(--alc) 1px offset 0 skip-ink none" is repeated about eight times.
   - `.algone[data-*]::after` copies `.seat[data-*]::after`. Use `:is(.seat,.algone)`.
   - The read-only branch of `gap` in `board-html.ts` rebuilds `goneSpots([g])`.
   - `upto` repeats `rowGone`'s scan past the end of a list.
2. **Misleading comments:**
   - `changedInHTML`'s comment and `boardSignBody`'s say the board's strip is built outside the snapshot swap. `SchedBoard.tsx` (lines 487–488) builds it inside the swap. The code is right either way.
   - The 16 in `rowGone` and `upto` is unexplained.
3. **Dead code:** `.seat[data-alp]{position:relative}` looks redundant now that `data-aln` sets the position itself. Worth a check.
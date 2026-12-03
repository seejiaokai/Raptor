# [AL-LOOK] the final code read — fable, blind (chat 229, 1 Dec 26)

Read on a blind copy of 28733673b (this round's reports, the walk's sheet and the handoff block removed), the brief `2026-12-01-al-look-code-read-brief.md`; each reader blind to the others and to the walk. Its output, whole:

CODE-READ-FABLE

Read only, in `C:\al229\read`; nothing was run, so every finding below is from reading and needs its failing test before it counts. Paths are under `C:\al229\read\raptor-port\`.

## Findings

**F1. Scheduler Board: an emptied time inside the missing-time outline loses its waiting mark (brief point 6).**
- Case: Monday published. On the working board, clear the START of a duty row that has a man on it. The box gets the grey outline (red after a refused press) and nothing inside. Edit Schedule's week shows the dotted line inside the outline for the same change.
- Cause: `src/ui/scheduler/04-pucks-sections.css`, the `.alemp` rules (lines 746–753) all carry `:not(.tg-miss)`. `src/ui/timegap-paint.ts` line 111 puts `tg-miss` on `#schedBoard input[data-bfld]`. The box's own underline has no words to sit under, so no amendment mark is left. Before this build the board drew its dotted box beside the outline.
- Fix: (1) drop `:not(.tg-miss)` from the `[data-aln]` `.alemp` rules for `input`, so the dotted background line sits inside the inset outline; (2) leave `#schedBoard input.tg-miss` untouched; (3) picture it grey and red.
- Test first: in `al-colours-css.test.ts`, assert a rule matching `input.alemp.tg-miss[data-aln]` sets a `background-image`; an e2e on the board asserting both the outline's box-shadow and a non-`none` background image on that input.

**F2. The in-time strip is marked whole, and an emptied strip keeps no mark (points 3 and 1).**
- Case A: wave 1 has two in-time lines; change one and publish AL1. Every line of the strip is coloured and underlined on every face, including the line that did not change.
- Case B: delete the wave's last in-time line on a published day. No element is drawn, so no waiting, newest or older mark appears on any face, Edit Schedule included.
- Cause: one key `it:<day>.<wave>` for the whole list (`restore.ts dayKeys` line 74). `html.ts` line 2031 and `board.ts` line 208 put `alAttr` on the wrapping `.intimes` and draw it only `if(w.intimes&&w.intimes.length)`.
- Fix A: when the strip's key is marked (only then, so off the hot path), compare the lines with the issued snapshot once per wave (the version before `n` for a published mark, the current version for a waiting one) and put the mark attributes on the changed line's span instead of the wrapper.
- Fix B (reading): if he counts the strip as an emptied place under D3018 rather than a deleted row under D3012, draw an empty marked `.intimes` when `goneAttr('it:…')` answers. This needs his word.
- Test first: `al-gaps.test.tsx` — two lines, change line 2, expect line 1's span unmarked and line 2's W1/N1/O1 on the four faces; delete the only line, expect a marked place.

**F3. Two typed boxes an amendment empties draw nothing on a read-only face (D3018).**
- Case: (a) a Common Programme row's sub-line cleared, out as AL1 — `html.ts` line 1994 `(x.sub||ed)?ted(…):''`; (b) a public block note cleared — `blkNoteHTML` line 922 `if(!pub||!v)return ''`. View-only Sched and a look back show no mark; Edit Schedule shows one.
- Fix: in both, read-only and empty, emit the empty marked element when `goneAttr(key)` answers (as `plRmk` line 899 does); otherwise the old output byte for byte.
- Test first: `al-emptied.test.tsx`, W/N/O on the issued face and a look back for `ap:…sub` and `pn:<day>`.

**F4. A sim row's label and its typed crew name share one mark (a mark on a neighbour) — reading.**
- Case: rename a sim row "EP-4" to "EP-5": the unchanged crew name "EXT SQN" is coloured and lined too. A CX or flag on the row does the same, and a crew-name change colours the label.
- Cause: `slots.ts txtSet` line 413 files `.who` under `.label`; `html.ts` line 2232 and `board-html.ts` line 599 read that key for the crew name.
- `ui-contracts.md` states this as built; I found no ruling of his for it. Put it to him, or compare label and crew name separately against the issued row when drawing. The test's own note says "no screen types it", so the engine change serves no reachable screen today.

**F5. Working board, a cleared area or area time: probably two marks — reading, needs a picture.**
- `board.ts` lines 390–391 add `alemp` to an editable empty span. The word rule underlines its grey "—" (`10-board-history.css` line 360) and `span.alemp:empty::after` adds a 34px line beside it. The week draws only the underlined dash.
- Fix: keep one of the two (drop the `span.alemp` rules, or switch the underline off on `span.alemp:empty`).

**F6. An older late request on the board shows nothing — the builder's reading of D3013, named in the contract ("the builder's reading").** The pill keeps its colours and the line is the newest's only, so once older it is indistinguishable. Not a code fault; it must go to him as a reading (D2611).

## Checked, no finding

- **Point 2 (newest from the version on screen):** `withDaySnap` hands its version to `withFaceVer`, held per day and restored in `finally`. `faceSeq` skips the per-pass memo inside a swap. `inpAlAttr`'s memo is keyed by version and by look. `changedInHTML` is handed the version on the week and on the board. A plan gives null. I found no path reading the live day inside a look.
- **Point 3:** puck, emptied place, word, stores, Traffic, request and key rules each have the three states. The exceptions are F1, F2 and F5.
- **Point 4:** no per-cell walk of the amendment list. `faceSeq` and `inpAlAttr` are once per day per pass, and both builders run inside `publishReadPass`. Cost note: `html.ts` line 2171 and `board.ts` lines 346–347, 390–391 call `alAttr` twice per box, and `rowGone` / `upto` add one look per list per row.
- **Point 5:** `bookEmpty()` still precedes every new attribute; `goneAttr`, `rowGone`, `storesGone` and `alEmp` return nothing on an empty book; the key line needs an amendment or a waiting change.
- **Point 7:** the pending count and what an amendment carries come from the day's comparison, which already filed `who` inside the label entry — unchanged. The history line keeps `.who`. Typing back clears the mark through `reconcileIssuedMarks`. The only visible effect is F4.

## Tidiness note (filed, not fixed)

1. **Duplicated:** the corner-mark `::after` trio is written twice (`.seat` and `.algone`); the nine-part `:not()` chain is repeated about ten times; the short-line and dot `::after` appear in both the `:empty` rules and the `span.alemp` rules; `alAttr(key)` is asked twice per box where `alEmp` needs it.
2. **Misleading:** `board.ts` `boardSignBody` and the plan say the strip is "built outside the snapshot swap", but `SchedBoard.tsx` line 488 builds it inside. The `.alemp` comment says the outlined time "keeps that rule's own look as on the week", but the week keeps the dotted line (F1). `board-html.ts` `gap()` emits two `title` attributes when marked, so the "tap or drop a puck" hint is lost. Two CSS comments still say "not measured in a browser yet".
3. **Dead:** `.seat[data-alp]{position:relative}` adds nothing beside the `data-aln` rule; `rmk-e` and `rk-e` have no style rule (kept as hooks, by their comments).
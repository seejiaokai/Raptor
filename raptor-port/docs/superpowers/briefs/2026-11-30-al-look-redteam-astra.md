Exported copy of branch `claude/al-look-221` at commit `1370e08df`; pictures left out.

1. **ruling — Empty-place marks need rendering work, not just new styles.**  
   On Tuesday, remove Cinch from the published SXO desk, publish AL1, then publish an unrelated AL2. D2975/D2980 require a hollow number, solid number, then dot, on every surface. Steps 3–4 mostly change styles, but empty list seats return no marked element; read-only desks have no “+ ADD” target. The board’s empty cockpit branches also emit no amendment attributes. See [html.ts:672](/D:/rr/al-rt2/raptor-port/src/ui/html.ts:672) and [board-html.ts:925](/D:/rr/al-rt2/raptor-port/src/ui/board-html.ts:925).

   Cleared remarks have the same gap: [html.ts:835](/D:/rr/al-rt2/raptor-port/src/ui/html.ts:835) omits the marked text element on read-only faces. Q5 still recommends **nothing once older**, directly contradicting D2975.

   **Plan fix:** add an explicit rendering step for empty seats, desks, remarks and areas; correct roll-call 13 and Q5; test waiting → issued → older → restored on all faces, alongside never-occupied controls. Give this added logic its Fable checkpoint, and include AM19 in step 8.

2. **missing — The key still lacks a complete source-of-truth contract.**  
   On Monday at Original, change only OIL. D2982 requires “AL1 waiting” even though no field carries a mark. Step 5 leaves its source unspecified, and the try-out gathers visible attributes. Raw pending marks are also insufficient: the actual pending list includes changes calculated separately by [publish.ts:243](/D:/rr/al-rt2/raptor-port/src/engine/publish.ts:243).

   Separately, preview Monday AL3 while AL6 is current. The board’s sign strip is drawn **outside** the snapshot swap ([board.ts:449](/D:/rr/al-rt2/raptor-port/src/ui/board.ts:449)); a key using live defaults can show AL4–AL6 or live waiting changes beside AL3.

   **Plan fix:** specify issued versions bounded by the version being viewed, plus a waiting entry derived from the canonical pending list only on working-copy faces. Pass the viewed version explicitly. Add tests for OIL-only waiting, Unavailable-only waiting, amendments with no surviving marks, and board AL3/current AL6. Remove the obsolete marks-only alternative.

3. **ruling — The board’s word-length line is recorded but not carried into the build or drawing checks.**  
   A scheduler changes Monday’s wide remark box to “CHECK” while AL1 waits. Porting the try-out as step 3 instructs draws a line across nearly the whole box: its rule uses `calc(100% - 12px)`. D2977 requires a line under “CHECK” only.

   **Plan fix:** replace that rule explicitly in step 3; name the implementation for measuring and updating the line as text, wrapping, font and box width change. Measure its endpoints in the browser tests and drawing comparison. Update the reference before comparison. Include an explicit D2981 exception preserving the Unavailable pill’s own text and background colours; the original try-out’s generic recolouring rule does not preserve its text colour.

4. **wrong — Two walk expectations still demand incorrect amendment behaviour.**  
   Monday’s time changed in AL2. Edit it again, then type its published value back. Scenario 8 expects “no mark”; today the pending mark disappears and the issued AL2 mark returns ([drafts.ts:803](/D:/rr/al-rt2/raptor-port/src/engine/drafts.ts:803)).

   Likewise, load AL2 onto a Monday whose AL3 differs in one remark. Scenario 10 expects “everything waiting”; only actual differences become pending.

   **Plan fix:** replace those expectations with “published mark restored, no pending change” and “only differences from the current issued version waiting”. Assert unchanged fields retain their issued marks. Do not change publishing logic to satisfy the present walk.

5. **ruling — “Publish ALn” is explicitly excluded from the colour change he approved.**  
   With Monday at AL6 and AL7 waiting, D2982 requires “Publish AL7” in the new colours. Roll-call 39 says it **must not change**, and step 6 checks only rows 31–38. The buttons currently use general button styling, without amendment-colour attributes: [html.ts:1742](/D:/rr/al-rt2/raptor-port/src/ui/html.ts:1742), [ALPanel.tsx:60](/D:/rr/al-rt2/raptor-port/src/ui/ALPanel.tsx:60).

   **Plan fix:** separate Publish buttons from toast/history sentences in row 39. Assign their colour change to step 6, retaining their words and disabled state. Check the week, board and Amendments box at AL1, AL6 and AL7+.

6. **missing — Removing the last store still loses its visible amendment mark.**  
   Publish Monday with TPOD and an unchanged remark. Remove TPOD and issue AL1. On View-only Sched, `storesView` returns nothing ([html.ts:1037](/D:/rr/al-rt2/raptor-port/src/ui/html.ts:1037)); the proposed styles remove the container’s mark and colour only chips. The unchanged remark means a wholly-empty-cell fallback would also miss it.

   **Plan fix:** add “stores changed to none, remark still present” to the roll-call, drawing and scenario 17. Draw the removal marker for his decision; test waiting, newest and older states on editable and read-only week/board faces. Preserve the remark, cancellation, flag and standalone badges.

7. **question for him — Crowd and sim removals need worked cases; a deleted whole row is a separate decision.**  
   On Tuesday AL1, remove one person from a three-person programme row, leaving two. There is no existing empty box at that person’s position: [slots.ts:215](/D:/rr/al-rt2/raptor-port/src/engine/slots.ts:215) preserves internal positions but trims trailing blanks, while the drawers omit empty people. The same issue arises with a sim passenger. D2980 explicitly leaves their appearance open, yet scenario 20 prescribes a number on the added man **only**.

   Row 26 also includes “a removed row”, while Q2 and scenario 6 say a deleted wave leaves nothing marked. D2975’s emptied-place examples do not settle where a wholly deleted row would leave its mark.

   **Plan fix:** split these cases. Put separately drawn crowd and sim examples to him, including removal with other occupants remaining. Recommend retaining a small marked place for the removed occupant. Separately confirm whether whole-row deletion remains represented by the key/history alone. Replace scenario 20 only after those answers.

8. **question for him — The Traffic mark has no target in a board preview.**  
   Change Monday’s Traffic in AL3, then preview AL3 on the board while AL6 is current. Adding attributes to the existing button cannot show the mark: [board.ts:192](/D:/rr/al-rt2/raptor-port/src/ui/board.ts:192) omits that button on read-only faces.

   **Plan fix:** split Traffic into editable week, View-only Sched and board-preview rows. Put the missing preview case to him with a drawing; recommend a marked, non-editing Traffic label there. Test the rendered result in both current and older issued previews, rather than only attributes on the editable button.

9. **wrong — The OIL-mode roll-call still omits its replacement names and pucks.**  
   On Monday AL2, replace a cockpit occupant or change a ground-row name, then enter OIL mode. Those names and real-person pucks use different drawers that bypass amendment attributes ([board-html.ts:329](/D:/rr/al-rt2/raptor-port/src/ui/board-html.ts:329), [board-html.ts:907](/D:/rr/al-rt2/raptor-port/src/ui/board-html.ts:907)). Row 15 records only the Unavailable absence.

   **Plan fix:** enumerate these existing absences, including the different ALL/ALL AVAIL placeholder path. Preserve them explicitly and test entering/leaving OIL mode. Under D2982 the key may still list amendments whose field marks are absent; do not rebuild it from the mode’s visible marks.

10. **order/test — The test instructions contain a guaranteed conflict and false “fails today” claims.**  
    After Monday AL1 and AL2, the required key contains both names. Yet [html.test.ts:718](/D:/rr/al-rt2/raptor-port/src/ui/html.test.ts:718) rejects `>AL1<` anywhere in the day, and the plan says that suite passes unchanged. Making it pass by omitting AL1 would violate D2982.

    The proposed palette-equality test also passes today: the two old palettes already agree. The cleared-remark test’s claimed failure contradicts Q5’s observed dotted “Remarks” hint.

    **Plan fix:** move the version-tag assertion to the rewrite list and scope it to the day head, preserving its original purpose. Label existing invariants as guards. Make the removal tests assert the actual missing issued and older states, rather than merely “some mark exists”.

11. **missing — Hover can put a misleading line back under an older change.**  
    Monday is at AL6; a time last changed in AL2 should have colour only. Hovering its editable text adds the existing cyan bottom shadow ([12-schedule-editing.css:10](/D:/rr/al-rt2/raptor-port/src/ui/scheduler/12-schedule-editing.css:10)). The current hover scenario checks words/history, not this competing line.

    **Plan fix:** add newest, waiting and older hover/focus comparisons to scenarios 21/24 and the drawing measurements. If the editing cue reads as an amendment line, show the proposed distinction before changing that existing cue.

12. **wrong — The key still cannot identify individual older pink changes.**  
    Monday is at AL9. One word last changed in AL7, another in AL8: both are plain pink, and both key entries are pink. Risk 9 says the key answers which amendment each belongs to, including on a phone; it cannot make that association. Older puck dots have the same limitation.

    **Plan fix:** retain the approved palette and shapes, but correct §1.6 and risks 9–10. Distinguish listing the versions from identifying a particular word’s version. Add two older pink changes to scenario 13; describe the available history/hover route accurately without inventing a new phone interaction.

13. **order/test — The FULL check still omits the explicit rules sweep.**  
    A Tuesday desk-removal check on Edit Schedule can pass while the issued member face remains blank—the concrete gap in finding 1. The order in §4 proceeds from the roll-call to the door check without the required per-ruling, per-surface sweep ([bug-check-order.md:570](/D:/rr/al-rt2/raptor-port/docs/bug-check-order.md:570)).

    **Plan fix:** add that sweep, including D2970–D2982, before walk completion. Map each applicable ruling to working, issued, historical and parked-plan faces. Also correct the staging description: the study scripts use direct `txtSet`/`fillSlot` calls for many edits. Keep those as fixtures, and name the real-control journeys that independently prove editing, removal, cancellation and publishing.

Source review only; no app or tests run. No files changed.  
Rulings: none this session.

Round-one findings:

| Finding | Disposition |
|---|---|
| Astra 1 — board empty-seat ruling | **answered (§1.7, D2975)**: the owner reversed the old absence. Implementation remains incomplete; finding 1 above. |
| Astra 2 — D98 walk expectations | **open** — finding 4. |
| Astra 3 — parked-plan marks | **answered (§2 row 10; §3 parked-plan guard)**. |
| Astra 4 — last store removed | **open** — finding 6. |
| Astra 5 — OIL replacement drawers | **open** — finding 9. |
| Astra 6 — Traffic in board previews | **open** — finding 8. |
| Astra 7 — pink ambiguity | **open** — finding 12. |
| Opus 1a — View-only working-copy marks | **answered (§1.7 D2982; row 8; step 3 test; scenario 9)**. |
| Opus 1b — board empty-seat ruling | **answered (§1.7 D2975/D2980)**; remaining rendering gap is finding 1. |
| Opus 1c — version-label decision | **answered (§1.7 D2982)**; Publish-button implementation conflicts remain in finding 5. |
| Opus 1d — members looking at older versions | **answered (Q1; row 9; scenario 9)**. |
| Opus 1e — recommended answers treated as settled | **answered (§1.7 D2970/D2971/D2974)**. |
| Opus 1f — newest-with-no-mark question | **answered (§1.7 D2971)**. |
| Opus 2a — key’s source | **open** — D2982 supersedes the visible-marks-only recommendation; the waiting source remains unspecified. Finding 2. |
| Opus 2b — board key reads live version | **open** — finding 2. |
| Opus 2c — parked-plan newest | **answered (row 10; step 2 face rule and parked-plan guard)**: parked previews have no marks. |
| Opus 2d — key without Signed line | **open** — fallback remains unspecified. Missing historical signers are excluded by D56; detachment Close is a future integration case, not a demonstrated current fault. |
| Opus 2e — OIL-mode coverage | **open** — finding 9. |
| Opus 2f — hover/focus collision | **open** — finding 11. |
| Opus 2g — stores colouring warning badges | **open** — chip-only styling is specified, but the requested mixed-cell preservation check is absent. Add it under finding 6. |
| Opus 2h — empty-remark premise | **answered (Q5’s recorded running-app observation)**; its test table remains stale, finding 10. |
| Opus 2i — parsing amendment attributes | **answered (step 2’s additive attribute design)**. The note toggle matches `data-alp=`; attribute order is not significant to that caller. |
| Opus 3a — version-tag test conflict | **open** — finding 10. |
| Opus 3b — rules sweep | **open** — finding 13. |
| Opus 3c — missing scenarios | **open** — member working-copy coverage was added; key-preview assertions, OIL replacement drawers, hover-line checks and mixed stores-cell checks remain incomplete. |
| Opus 3d — Unpublish upper-bound guard | **open** — the Unpublish case exists, but the explicit assertion that no published mark exceeds the current version is absent. |
| Opus 3e — readings-branch dependency | **answered (§0.1)**: records are already on the build base. |
| Opus 3f — words review | **answered (§1.7 D2982; §4 Readers)** for the stated scope: visible key wording is now approved, the new screen-reader sentence has a Fable read, and hover wording stays unchanged. |
| Opus 3g — repeated newest-version calculation | **answered (step 2 constraints; risk 2)**: one value per day per paint, with the viewed version supplied explicitly. |
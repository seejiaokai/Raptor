# [AL-LOOK] the final code read — astra, blind (chat 229, 1 Dec 26)

Read on a blind copy of 28733673b (this round's reports, the walk's sheet and the handoff block removed), the brief `2026-12-01-al-look-code-read-brief.md`; each reader blind to the others and to the walk. Its output, whole:

CODE-READ-ASTRA

Read-only review. No files changed; no other readers’ reports or app walk consulted. These are static findings, not reproduced test failures. Paths below are relative to `raptor-port/src`.

1. **Removed extra crew can disappear without a mark (reading).**  
   **Case:** Publish Original with extras `['', B]`; remove B. Trimming leaves `[]`, with an amendment mark at `x1` but none at `x0`. The week and board can omit B’s emptied place, including issued and historical views.  
   **Cause:** `ui/html.ts:rowGone` and `ui/board-html.ts:upto` stop searching at the first unmarked position; both also impose a 16-position limit.  
   **Test first:** That exact sequence, checking waiting, newest and older marks on both views.  
   **Fix:** Build an index of marked positions once per paint; select the row’s actually empty positions; render all of them without assuming contiguous marks or imposing an arbitrary limit.

2. **An empty required time loses its amendment indication on the board (reading).**  
   **Case:** Clear a published occupied row’s end time, then blur. Its grey missing-time outline remains, but no dotted amendment line appears inside; attempting sign-off changes the outline to red without restoring the amendment indication.  
   **Cause:** `ui/scheduler/04-pucks-sections.css` excludes `.tg-miss` from every `.alemp` background mark. Text underlining cannot mark an empty input.  
   **Test first:** A browser assertion showing both the internal dotted line and outer grey/red outline, with unchanged dimensions.  
   **Fix:** Allow the empty-time background mark; position it inside the existing inset outline; preserve the outline’s priority and red/grey behaviour.

3. **Cleared board fields with hints lose their older mark (reading).**  
   **Case:** Clear a sim label, issue AL1, then issue an unrelated AL2. The editable board shows “EP SIM” without AL1’s required small dot.  
   **Cause:** `ui/board-html.ts:alEmp` excludes any field with a hint. The placeholder background rules cover remarks and notes only.  
   **Test first:** Clear the label and check its waiting line, newest line and older dot while the hint stays neutral.  
   **Fix:** Identify empty marked fields independently of whether they have hints; extend the short-line/dot treatment to these fields; keep placeholder text in its ordinary colour.

4. **Changing one in-time line marks its unchanged neighbours (reading).**  
   **Case:** A group has two reporting lines. Change only the second: both inherit the amendment colour on the week and board, including issued looks. Separate amendments to separate lines also collapse into one displayed state.  
   **Cause:** `ui/html.ts:dayHTML` and `ui/board.ts` put `alAttr` on the whole `.intimes` container; `intimesInner` supplies no individual line attributes. The colour rule explicitly inherits through children.  
   **Test first:** Two lines, one edited, then different amendments to each; assert each line’s own state.  
   **Fix:** Derive line-level changes once from the relevant snapshots; attach marks to individual lines; remove the container mark while preserving unchanged HTML for an unamended group.

5. **A legitimately refiled request loses its issued amendment colour (reading).**  
   **Case:** Leave record A goes out in AL1. An identical refile replaces it with B, creating no substantive pending change. An unrelated AL2 then freezes B. B loses AL1’s colour on working, issued and historical AL2 views.  
   **Cause:** `engine/publish.ts:inpAlAttr` maps amendment records by request ID. Its aliasing bridges only the current frozen/live pair, not identity changes between earlier issued snapshots. The source explicitly acknowledges this loss.  
   **Test first:** Extend the identical-refile test through unrelated AL2 publication and its historical look.  
   **Fix:** Build request identity continuity across the snapshots up to the displayed version; propagate the carrying amendment across equivalent replacements; cache that result per day and displayed version.

6. **Typed sim crew and the row label mark each other (reading).**  
   **Case:** Change only the typed crew name: the unchanged sim label is marked too. Change only the label: the unchanged crew name is marked. Clearing the crew text removes its text element, leaving the mark on the label instead of its emptied place.  
   **Cause:** `engine/slots.ts:txtSet` redirects `.who` to `.label`; the week and board read that same composite key for both pieces of text.  
   **Test first:** Crew-only, label-only and crew-clearing edits across waiting/newest/older states on both views.  
   **Fix:** Preserve canonical amendment accounting; derive separate display marks for the label and crew field from their actual changes; retain an empty crew-text marker after clearing.

7. **The sim-key change alters draft pending counts (reading).**  
   **Case:** On a never-published day, edit a sim’s label and typed crew name. Both now occupy one pending key, so the displayed count is one rather than the previous two. This breaks the plan’s unchanged-count promise.  
   **Cause:** `engine/slots.ts:txtSet` merges the keys; `engine/publish.ts:dayShownPendCount` counts raw pending keys for draft days.  
   **Test first:** Assert the draft count after those two edits, alongside published-day count and history checks.  
   **Fix:** Preserve separate draft edit tracking; restrict the canonical-key mapping to published amendment marking; keep one history entry per actual edit. I found no corresponding duplication of history or published canonical items.

8. **Pending marks still scan the amendment list per cell (reading).**  
   **Case:** Paint a published week containing many pending cells and many issued amendments. Each pending `alAttr` call walks the amendment list again.  
   **Cause:** `engine/publish.ts:alAttr` calls `nextSeq`, whose body scans `SCHED.als`; only the displayed-version lookup is memoised.  
   **Test first:** Instrument list traversal during one render and require at most one next-sequence calculation per affected day.  
   **Fix:** Cache next-sequence results within `publishReadPass`, keyed by day; retain fresh calculation outside that pass and preserve the existing sequence-validation rules.

The displayed-version selection in `withFaceVer`/`faceSeq` appears sound. I cannot certify byte-identical unamended HTML from this static review; the parity tests were not run.

**TIDINESS NOTE — filed, not fixed**

- **Duplication:** `rowGone` and the board’s `upto` duplicate emptied-tail discovery; one shared helper would prevent their common gap error.
- **Misleading comments:** `alEmp` implies all hinted fields receive stylesheet treatment, which they do not. The CSS also cites `e2e/al-look.spec.ts`, absent from this copy.
- **Dead additions:** No clearly dead added code identified.

Rulings: none.
# GPT-6 Astra's read — report (5 Dec 26)

Read an exported copy of `28f6d6536` (the branch's handoff block, the round's sheet, briefs and walk scripts taken out), read-only, blind to the walk and to the other reader; `codex exec -m gpt-6-astra -c model_reasoning_effort=high -s read-only`.

I reviewed the exported copy of **28f6d6536**, following the brief’s scope. **No concrete defect found in this change.** This is a source review, not a runtime pass.

No files were changed. No other reader’s report of this change was opened. The branch’s handoff block was redacted.

The reset in [UsersPanel.tsx](D:/wt/a278-read/raptor-port/src/ui/UsersPanel.tsx:2353) follows the squadron displayed by Users, regardless of which route changed it. It clears the search, all Filter ticks and search-specific fold choices. The landing logic receives the cleared values immediately, so a simultaneous bell landing cannot decide which group to open using the previous squadron’s ticks.

**Ranked failure scenarios checked**

These are verification scenarios, **not reproduced failures**. I could not run them in the read-only sandbox; there is no test output.

| Priority | Setup and action | Expected result; observation that would disprove correctness |
|---|---|---|
| 1 | Narrow 142’s Users, open another Admin card, then press an access-request bell for 149. | Users opens on 149 with blank search and no ticks, showing its waiting requests. Retained narrowing would disprove D3315. This route matters because it has no person-ring landing to perform the reset. |
| 2 | With WSOs ticked on 142, press a bell line about a 149 WSO. Repeat with a target under Outgoing, Incoming, another squadron’s fold or Archived. | Every tick clears even though WSOs would allow the target; the target’s necessary folds open and its row is ringed. A retained tick, closed target fold or missing target would disprove correctness. |
| 3 | Find another squadron’s person, open the short row and press “Edit on …”. | Destination search and ticks clear; the permitted full row opens and is ringed. A reset overwriting the landing’s fold or row opening would disprove correctness. |
| 4 | Narrow Users, change squadron while another Admin card shows, then return. Separately, leave Admin entirely, change squadron and reopen Admin. | Both paths open Users without the old narrowing. Retained state on either return would disprove correctness. |
| 5 | Attempt a switch with a changed row or typed Add form. Then cancel the unfinished work and repeat the switch. | The refused attempt preserves the squadron, search, ticks and typing. The successful attempt clears the narrowing. Clearing on refusal would be a fault. |
| 6 | Narrow the list, then cause a squadron change without a picker press. Repeat with Undo/Redo around ordinary saved changes. | A genuine squadron change clears the narrowing; ordinary redraws and same-squadron changes preserve it. Undo/Redo must not restore old search or ticks. |
| 7 | Repeat successful switches through the desktop picker and phone menu, including rapidly returning to the original squadron. | The first painted destination list is already unfiltered; search, Filter count and Showing line agree. Any briefly narrowed destination frame would disprove correctness. |

**Explicit negatives**

“Sound” below means sound on source inspection.

- I checked the **access-request bell**: sound because it enters the request’s squadron before opening Users; the reset does not depend on a person being ringed.
- I checked **ordinary cross-squadron bell lines**: sound because the destination is entered before the landing is delivered, and the landing reads the cleared filter.
- I checked **“Edit on …”**: sound because it uses the guarded picker, then requests the destination row only after successful entry and a fresh permission check.
- I checked the **desktop picker and phone menu**: sound because both use the same guarded squadron-switch action.
- I checked **Users hidden behind another Admin card**, including the phone category list: sound because Users remains mounted and its reset is not conditional on being shown.
- I checked **Admin unmounted while another main page shows**: sound because reopening creates fresh, empty search and Filter state.
- I checked **master admins and admins holding Plan**: sound because the displayed Users squadron follows their permitted selection.
- I checked **members, member view and View-only destinations**: sound because they do not retain a usable foreign Users page; the existing page gates remove it.
- I checked **refused, delayed and cancelled switches**: sound because clearing depends on an actual squadron change, not an attempted press.
- I checked **People, Outgoing, Incoming, From other squadrons, View only, other-squadron folds and Archived**: sound because their lists share the same filter model. Waiting requests remain independent of search filtering.
- I checked **search text, Filter highlighting/count, Showing line and “Nobody matches.”**: sound because the committed render derives them from the reset state.
- I checked **same-squadron bell landings**: sound because the new reset does not run; D3007’s existing hidden-target decision remains.
- I checked **same-squadron jumps**: sound because D3305/D3289’s distinction remains—jumps on Users preserve ticks; jumps from another Admin card clear them only when they hide the entire target group.
- I checked **landing folds and jump highlighting**: sound because functional fold updates preserve the landing’s openings, while the jumps separately release their old squadron’s held selection.
- I checked **Undo/Redo**: sound because this reset changes local display state and creates no saved command or undo step.
- I checked the **adjusted older tests**: they find the person again after the newly required search clearing and retain their checks for closed rows, restricted controls and unchanged saved data.

**Proof tests and limits**

There is no finding for which I can supply an honestly failing proof test or an exact corrective patch. I could not run the supplied regression tests, browser checks or first-frame checks.

The new tests cover direct picks, hidden Users, a cross-squadron ring, non-hand entry, return picks and unchanged-squadron controls. Their bell and non-hand cases simulate the destination change; they do not prove the complete production bell or midnight journey.

Transfer remains outside this change’s built scope. Other pages’ filters under D3316 are also excluded.

Clearing search-specific fold choices while preserving ordinary fold choices matches the host’s stated reading. I have not treated that reading as an additional owner requirement.

**Tidiness, changed lines only**

- **Needed:** yes—the reset and the cleared values supplied to the landing each serve a distinct purpose.
- **Clear:** yes—the condition and assignments express D3315 directly.
- **Repeated:** clearing search-specific fold choices repeats the existing search-change operation. Minor maintenance note only; no restructuring recommended for this change.

**Walk:** not done—read-only review.  
**Rulings:** none this session.


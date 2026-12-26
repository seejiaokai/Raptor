# Blind code read — GPT-6.3 Astra (Codex, reasoning high, read-only), on the blind copy D:/raptor-work/379/rc (3260c6e86), chat 379, 13 Dec 26; its -o file word for word (log: D:/raptor-work/379/reads/astra.log)

# Blind code review — DRAFT-COUNT-HANDOVER

**Verdict: return for repair before acceptance.**

The ordinary cases work through a substantially better counting model. The remaining problems include changes a scheduler can make without the next person receiving any indication, changes that continue to count after being put back, and genuine moves counted incorrectly.

The most important repairs are the missing history writers, the published-day boundary, and the handling of people moving between places.

This was a read-only review of the supplied export. I read the brief, patch, applicable rulings, design, contracts, drawing source, production code and relevant tests. I did not inspect another reader's findings or a walk report. No removed handoff block appeared after compaction.

All screen results below are predictions from the production code. I did not run the app or tests, measure a browser rendering, create files or change the project.

## 1. Ranked findings

### 1. High — A red flag or information-only change can be completely silent

A scheduler flags an ordinary programme row for the next scheduler. The second scheduler opens the unpublished day.

**Predicted result:** No new count, gold dot or history entry for the flag. The same problem affects information-only changes, which can change which checks apply to a row.

**Expected:** One new change, with a history entry. Switching it back before the other person sees it should leave zero new and retain both entries.

**Cause:** `ui/board.ts`, `boardMbtn`, particularly `lflag`, `pflag`, `drflag`, `srflag`, `grflag`, `pinfo` and `grinfo`. These mutate the object and call `markEdit` without before and after values. `engine/editlog.ts`, `logEdit`, consequently writes no change. The new count cannot reconstruct an event it never receives.

Input-backed ground rows have a separate working route through `rowMark` and `inputLines`.

**Repair**

1. Capture the old flag or information-only value before changing each ordinary row.
2. Write one dated history action carrying its stable row identity, the field being changed and both values.
3. Give flags and information-only their own places, separate from the row's title and remarks.
4. Register the new dated places in `changesmodel.ts`.
5. Associate each action with its existing Undo step. Leave the input-backed route alone.
6. Test every row family, its reversal, Undo, reload and a second person's view.

**Main:** Same missing writers.

### 2. High — Another publication can disappear from the count

Saber has seen Friday's Original. Hunter unpublishes Friday, signs it again and publishes it again without changing its contents.

**Predicted result:** Saber receives zero new. The current publication stack ends in the same word, `Original`, that Saber previously knew.

**Expected under D3957:** One new publication. Saber needs to know the day went out again. The supplied ruling did not separately ask about a reused version label, so this specific interpretation should be confirmed with him.

There is a second failure that needs no reused-label interpretation. Once enough newly generated history has pushed the original publication out of the retained history, an unseen withdrawal can compare an empty stack with an empty stack and disappear.

**Cause:** `ui/changesmodel.ts`, `newPlaces`, `verPush`, `verPop`; `state/changelines.ts`, `boundaryLines`; the history retention limit in `engine/editlog.ts`. The calculation identifies an issue by its displayed version label and reconstructs its starting state from the retained events.

**Repair**

1. Give every actual issuance a durable identity distinct from its displayed version.
2. Save the issued state immediately before and after each publication or withdrawal, including the identity removed by a withdrawal.
3. Preserve these values through saving and loading.
4. Compare the last-known issued state with the current state.
5. Make Undo restore the original issuance identity.
6. Test publish then withdraw unseen, withdrawal after a seen publication, republishing the same label, and withdrawal after the initial publication has aged out.

**Main:** Different. The previous calculation over unread lines does not collapse a withdrawal followed by a new publication in this way.

### 3. High — Loading the issued day can leave discarded edits showing as new

Saber knows a published day. Hunter changes a remark. Before marking anything seen, Saber chooses **Load onto working copy** for the issued version and confirms.

**Predicted result:** The working copy is back to the issued content and pending is zero, but Hunter's discarded remark can still count as new to Saber.

**Expected:** Zero new for that place. Saber put it back himself.

**Cause:** `ui/interactions.ts`, the `data-restore` route, and `engine/drafts.ts`, `loadVersionToWorkingCopy`. The replacement writes a general history sentence without updating the places whose values it replaced. The same underlying weakness applies to plan switches and template replacement where existing identities survive.

**Repair**

1. Capture the affected day's actual content immediately before and after the replacement.
2. Compare stable row identities, fields, people, structural existence and warning hides.
3. Attach the resulting reversible place changes to the single replacement history action.
4. Replay those changes through the same last-known calculation used for ordinary edits.
5. Count the replacement action according to the agreed plan/template policy without counting the same effects twice.
6. Test loading, switching, applying a template, Undo and Redo with another person's unseen changes already present.

**Main:** Same underlying omission.

### 4. High — Two moves can count three, and a crowd replacement can count one

Two related counting errors are present.

| Starting position | Other scheduler's actions | Predicted | Expected |
|---|---|---:|---:|
| A at X, B at Y, Z empty | Move B to Z, then A to Y | 3 | 2 |
| Programme crowd containing A alone | Remove A and put B into the vacated list position | 1 | 2 |
| Two people in a crowd | Change their order | Can count 2 | One order change where applicable |

The first example leaves one occupied-to-occupied place between two move endpoints. The second is explicitly covered by D113's distinction between a seat and a crowd.

**Cause:** `ui/changesmodel.ts`, `unitsOf`. Every occupied-to-occupied person key is immediately charged as a replacement. Only empty endpoints are subsequently available for move pairing. Programme lists are treated as seats at their numbered positions.

**Repair**

1. Classify person places using the same seat and crowd distinctions as `engine/canonical.ts`, `canonicalUnits`.
2. Compare crowd membership by person identity, separately from surviving order.
3. Split occupied-to-occupied differences into outgoing and incoming people.
4. Pair movements of the same person across different places on the same day.
5. Collapse the remaining unmatched halves at a genuine single seat into one replacement.
6. Count unmatched crowd additions and removals individually.
7. Use stable person identities throughout. Translate to callsigns for display only.

**Main:** Partly different. The previous calculation explicitly preserved the first departure and last arrival at an intermediate place, allowing two consecutive moves to pair correctly. Crowd counting was already dependent on how the edits were recorded.

### 5. High — A real change of input can compare equal to what the reader knew

Two new-data examples demonstrate the problem.

- Move an appointment from 14 July 2026 to 14 July 2027, leaving its other details unchanged.
- Change a two-day duty's OIL answers from Saturday yes and Sunday no to Saturday no and Sunday yes.

**Predicted result:** Zero new for the changed detail. Both date descriptions can read `14 Jul`. Both OIL summaries can read `earns part OIL`.

**Expected:** One changed input, on the applicable days.

**Cause:** `state/changelines.ts`, `inputLines`, `spanWords`, `dayWord` and `oilWords`. The new reader falls back to comparing the words written for the person. Those words discard information. Documents already have a separate comparison value, demonstrating the available solution.

**Repair**

1. Save complete ISO start and end dates in the date place's before and after values.
2. Save the complete sorted per-day OIL answer map, including zero answers.
3. Keep the short readable descriptions in the history.
4. Compare the saved complete values in `newPlaces`.
5. Test a year-only change and the two opposite partial-OIL allocations, including reversal and reload.

This concerns an input's recorded OIL answers. The separately identified OIL Earn switches have their own policy question below.

**Main:** The loss of the new count through equal descriptions is introduced by the rebuilt comparison.

### 6. High — An intermediate day can light up after the input has left it

Saber knows a Monday appointment. Hunter moves it to Tuesday, then to Wednesday before Saber looks.

**Predicted result:** Monday, Tuesday and Wednesday can all show one new.

**Expected:** Monday and Wednesday show the change. Tuesday is in the same state Saber knew. Both moves remain in history.

A related case is an input newly filed and subsequently taken off the programme before the reader sees it. The record survives with a taken-off status. The new count can remain one even where the published comparison treats the absent and taken-off states as equivalent.

**Cause:** `ui/changesmodel.ts`, `placeOn`, uses the union of every unseen line's current and former dates. `state/changelines.ts`, `inputLines`, represents existence independently from filing. The pending calculation in `engine/publish.ts`, including `filingSame`, distinguishes these states more carefully.

**Repair**

1. Reconstruct each input's last-known and current date coverage.
2. Compare presence and applicable details separately for each day.
3. Exclude intermediate dates absent from both endpoints.
4. Keep the full sequence available to the history window.
5. Apply the agreed filing-equivalence rules to the endpoint comparison.
6. Test Monday–Tuesday–Wednesday, a moved input subsequently deleted, and filing followed by removal before and after marking seen.

The final filing case extends the pending comparison to drafts. That extension is consistent with the requested parity and deserves an explicit decision.

**Main:** Intermediate touched dates could already contribute. The new design was intended to resolve this class of problem.

### 7. High — A person can re-sign a visibly empty box without anyone being told

Hunter signs a box. Saber marks it seen. A content edit invalidates the signature. Saber marks the edit seen while the box visibly stands empty. Hunter signs the same box again using the same person.

**Predicted result:** Zero new for the re-signing.

**Expected:** One new. The box Saber last knew was empty.

**Cause:** `ui/changesmodel.ts`, `newPlaces`, reads the currently displayed sign-off through `signShown`, but the last-known sign-off is reconstructed from explicit sign-off lines. An automatic invalidation need not write such a line. The old signed name therefore remains the comparison value.

**Repair**

1. Record the displayed sign-off state before and after content or binding changes that invalidate a box.
2. Treat automatic invalidation as quiet state information, avoiding a second count for the content edit.
3. Advance the reader's known box state when the relevant change is marked seen or made by that reader.
4. Compare a later explicit signature against the displayed state the person knew.
5. Preserve the four-box clearing behaviour at publication and its Undo.
6. Test invalidation, re-signing by the same person, re-signing by another person and putting the content back.

**Main:** Different. An unseen explicit re-signing could survive the old unread-line calculation.

### 8. High — Changing the cancellation reason can disappear

Hunter cancels a programme item for weather. Saber marks it seen. Hunter opens the cancelled item and saves a different reason.

**Predicted result:** The new reason appears in history, but the day can show zero new.

**Expected:** One new. Putting the reason back unseen should leave zero.

**Cause:** `ui/board.ts`, `cxCommit`, always supplies the same transition from empty to `cx` when saving a cancellation. It neither records the previous cancellation reason nor distinguishes an already cancelled item.

**Repair**

1. Read `cx` and `cxr` before modifying the object.
2. Construct the before and after values from cancellation state and trimmed reason.
3. Use empty only for an uncancelled item.
4. Write the actual pair to the existing cancellation place.
5. Suppress a no-op and preserve the actual inverse for Undo.
6. Test reason-only edits, restoration, cancellation again and reason-only Undo.

**Main:** The reason was a separate action in the old count. The new comparison introduces the disappearance.

### 9. Significant — A shared input's people can disagree with the pending count

Start with a known input belonging only to A. Add B, then remove A before the reader looks.

**Predicted result:** Two new people changes. A direct replacement of A with B can instead count one. Replacing B with A directly after the two-step sequence can leave phantom changes despite returning to the starting membership.

**Expected:** The same final membership should produce the same result regardless of how it was reached. A sole-person replacement is one under the existing pending calculation.

**Cause:** `state/changelines.ts`, `inputLines`, uses `:whose` for a direct sole-person replacement and `:p:<person>` for additions and removals. `newPlaces` treats them as unrelated places.

**Repair**

1. Record the full before and after membership list using stable person identities.
2. Reconstruct one membership state per input.
3. Compare the two lists using the people rules in `engine/publish.ts`, `dayPendingItemsIn`.
4. Count a sole-person replacement once, other membership differences individually, and unrelated changed details once.
5. Keep a newly filed input and its initial people together.
6. Test direct and indirect replacement, returning to the original membership and an accompanying time edit.

**Main:** The underlying separation already existed. The rebuilt model still fails to reconcile the two routes.

### 10. Significant — A row someone knows can disappear without a new count

Hunter adds a blank row. Before marking it seen, Saber types its title. Hunter deletes the row.

**Predicted result:** Zero new to Saber.

**Expected:** One removal. Saber demonstrated that he knew the row existed by editing it.

The equivalent problem can occur when somebody edits an input that was newly created by another person.

**Cause:** `ui/changesmodel.ts`, `newPlaces`, `dropped`. Row existence is independent of its field places. A known field edit does not establish known existence. Deletion then suppresses the field places and cancels the original unseen addition.

**Repair**

1. When a person makes or acknowledges an edit on a row, advance that person's known existence for its enclosing row and necessary parents.
2. Do the same for a known input detail.
3. Do not advance unrelated fields.
4. Suppress child changes only after comparing the parent's known existence with its current existence.
5. Test own title followed by another person's deletion, unseen add/delete, and deletion of an already seen row.

**Main:** Different. The previous unread removal line could still count.

### 11. Significant — Accepted-input pucks can miss their OG tags

A known meeting is on an unpublished ground programme. Another scheduler adds a person through the input-backed row's own people controls.

**Predicted result:** One new can appear while the new person's puck has no OG corner.

**Expected under D172:** The changed occupied puck carries OG on the live unpublished schedule.

**Cause:** `ui/reqdoor.ts`, `rowPut`, records the change through the input. `ui/changesmodel.ts`, `freshOf`, builds the OG map exclusively from ordinary keyed person cells. The input's people places have no such cell key.

**Repair**

1. Retain each newly added or replaced input person's identity in the fresh result.
2. Resolve the input's current standing ground row and the person's current puck position.
3. Use stable input and person identities so a re-landing or reorder carries the tag correctly.
4. Feed the resolved place through the existing `HOOKS.newToMe` and `alAttr` route.
5. Exclude removals, unchanged people, the reader's own edits, issued days and frozen looks.
6. Test week, Board and live View-only working draft before and after marking seen.

**Main:** Same omission.

### 12. Significant — A change of programme order can be silent

Hunter moves an existing programme row above another using the Board arrows or row drag. The starting and ending rows both remain.

**Predicted result:** No new history entry or new count for the changed order. A section's automatic sort can do the same.

**Expected:** One changed order where the equivalent published comparison counts one. Moving it back unseen leaves zero.

**Cause:** `engine/reorder.ts`, `done` and the callers of `applyMove`, including `ui/rowdrag.ts` and `boardMbtn`'s section sort, do not supply the relevant order transition to history.

**Repair**

1. Capture the stable ordered row identities for the affected container before movement.
2. Capture the displayed order afterward, including ground order where it is derived.
3. Compare surviving rows separately from additions and removals.
4. Write one reversible dated order place for an actual order difference.
5. Reuse the same place across arrows, dragging and sorting.
6. Prevent double counting the existing Sort All sentence or independently changed in-times.

**Main:** Same omission.

### 13. Significant — An unrelated edit can hide a standby change

Hunter changes MAIN to SPARE. Saber edits that aircraft's remarks without first acknowledging Hunter's change.

**Predicted result:** Saber's remarks can become the last known event at the shared place and hide Hunter's role change.

**Expected:** The role change remains one new.

**Cause:** `ui/interactions.ts`, the `data-sarole` and `data-safly` routes, use the same `fr:` address used for remarks by `engine/slots.ts`, `txtSet`. The history display distinguishes the words, but the new count groups them together.

**Repair**

1. Give standby role, Flies and remarks distinct permanent field identities.
2. Keep the existing address for navigation where appropriate.
3. Include the field identity in the counted place, as already done for the public-note switch.
4. Save and reload the discriminator.
5. Test all three fields changed independently by two people.

**Main:** Different for the own-edit masking case. The previous count filtered the reader's lines before comparing.

### 14. Significant — A warning's wording is being used as its identity

Hide an overlap warning. Change a time while retaining the same overlap, show the warning again and restore the time before the reader looks.

**Predicted result:** The original hide and subsequent show can remain as two new changes because their descriptions differ. Two separate warnings with identical descriptions can also collapse.

**Expected:** Zero for the put-back. Separate warnings retain separate identities.

**Cause:** The `woff` interaction already has the stable mute identity. `state/changelines.ts`, `changeLinesFor`, constructs `hide:${h.words}` instead. `engine/hidedetail.ts` does not carry the mute identity through.

**Repair**

1. Pass the actual changed mute key through the command detail, or derive it from the before and after mute sets.
2. Preserve the person and row identities required by D2001 and D2943.
3. Use that key for the dated place.
4. Retain the warning words only for display.
5. Test changed wording during a hide, two identically worded warnings and Undo.

**Main:** The old count could already retain both actions. The rebuilt place identity does not resolve it.

### 15. Significant — Deleted day notes can leave phantom changes and damage another week's navigation

Hunter adds a day note, types its contents and deletes it before Saber looks.

**Predicted result:** The note's addition and deletion cancel, but the typed line can remain as one new.

There is an additional risk when deleting a note at the same weekday and position as a note in another week. Its historical navigation address can be remapped too.

**Cause:** `ui/board.ts`, `boardMbtn`'s `ndel`, calls `shiftKeys`. `engine/editlog.ts`, `elogRemap`, remaps matching positional keys across history. Day-note addresses remain positional under `engine/rowids.ts`. Removing the address leaves the line without its counted identity.

**Repair**

1. Give each note's text and public switch a stable note identity.
2. Save that counted identity independently of its positional navigation address.
3. Restrict any remaining positional remap to the affected calendar date.
4. Resolve the current note position from its identity when jumping.
5. Preserve that identity through deletion and Undo.
6. Test note add/type/delete, deletion of an earlier note, and matching positions in neighbouring weeks.

**Main:** Same underlying address problem.

### 16. Moderate — Two history entries can become a move from a place to itself

Remove a person and put the same person back into the same place within 1.5 seconds.

**Predicted result:** The count correctly returns to zero, but the window can combine the actions into a single move from that place to itself.

**Expected:** Both history entries remain available under D3461 and D3462.

**Cause:** `ui/changesmodel.ts`, `linesOf`, requires adjacent events, matching actor, person, day and time. It does not require two different places.

**Repair**

1. Reject a move pair whose source and destination identities are identical.
2. Where gesture identities are available, require compatible gesture steps.
3. Retain the existing pairing for genuine movement between places.
4. Test a rapid same-place return alongside an ordinary move and a move back.

**Main:** Same.

## 2. Heading, overlay and keyboard findings

### 17. Moderate — Edit Schedule's older-version look can lose its entire action line

On a published day, compare the live Edit Schedule heading with a look at an issued version.

**Predicted result:** The older-version heading loses the line whose height is held by Templates. The content below it moves vertically.

**Expected under D3498:** The heading keeps its height across states on both phone and desktop.

**Cause:** `ui/html.ts`, `dayPreviewHTML`, passes editing off. `dayHTMLBody` consequently omits Templates. In `ui/scheduler/29-day-head-places.css`, the line break and height depend on `:has(.dhbtn)` and the button itself.

**Repair**

1. Make the Edit Schedule heading reserve its action line using the heading's own layout.
2. Give the line the applicable desktop and phone minimum height.
3. Keep editing controls absent in a frozen look.
4. Measure live, issued-look and saved-plan headings at the approved widths and immediately either side of the breakpoint.

**Main:** The omission existed. This branch's new fixed-height promise makes the remaining discrepancy material.

This is a strong source-level prediction. Actual pixel heights remain unverified.

### 18. Moderate — Day details can report live changes over a saved plan

On View-only Sched, select a saved plan for an unpublished day whose live working copy has another person's unseen change. Open Day details.

**Predicted result:** The heading is quiet for the saved plan. The panel can show the live day's new count and information.

**Expected:** The panel reads the plan currently displayed.

**Cause:** `ui/Modals.tsx`, `DayPop`, explicitly resolves the issued face and certain Edit Schedule version looks. Saved-plan looks fall through to live `dayInfoHTML`. The existing `airFaceVer` helper already resolves these cases for another window.

**Repair**

1. Resolve the actual displayed face, using the same face selection as `airFaceVer`.
2. Render the panel through `withChipWorld` for a saved plan with official warnings disabled.
3. Preserve the appropriate official-warning behaviour for issued versions.
4. Handle a disappearing version without silently substituting live content.
5. Test saved plans on View-only, Edit Schedule and Board alongside their live and issued counterparts.

**Main:** Same face-selection omission.

### 19. Lower — Phone Board keyboard order differs from its visual order

On a phone-width Board with a visible count, the count appears before the selector. Keyboard focus reaches the selector and details first.

**Cause:** `ui/board.ts`, `boardSignBody`, emits desktop order. The phone stylesheet visually moves the count forward without changing focus order.

**Repair**

1. Decide whether D3496's promised keyboard order applies at both widths.
2. If confirmed, generate the phone controls in their visual sequence while retaining the desktop sequence at desktop widths.
3. Ensure each control exists once and that a width transition retains focus.
4. Check keyboard traversal in both directions, including days without a count and days with Unpublish.

**Main:** The old Board had a different arrangement. This mismatch concerns the new arrangement.

The keyboard point was an interpretation recorded alongside D3496. I would obtain the owner's answer before treating it as an independently ruled visual requirement.

## 3. Readings requiring a decision

| Reading | Verdict | What the code actually does |
|---|---|---|
| **(a) “Not looked at since” means until Mark all as seen** | **Supported** | Opening the day or window alone does not acknowledge anything. D170 supports explicit acknowledgement. |
| **(b) One input counts once, initial people included, later membership changes individually** | **Supported in principle, incomplete in implementation** | D3956 and D736 support the proposed units. The different membership-writing routes, date coverage and values described above prevent consistent results. |
| **(c) Seat to input, or input to input, is one same-day move** | **Supported for an unambiguous move. His decision for ambiguous combinations.** | The implementation pairs matching names across eligible places without requiring one clear source and destination. This is broader than the specific examples. |
| **(d) A new row and its typed cells count separately** | **Contradicted by pending parity** | A new row plus its title can count two. The published comparison suppresses the new row's constituent fields. Conversely several structural rows sharing one history sentence can count only one. |
| **(e) Pending takes precedence in Day details, with the gold dot only on the heading** | **His to decide** | Existing pending precedence is retained. D3960 expressly removes the plain total and describes showing new items. It does not explicitly settle the mixed pending/new panel. |
| **(f) Sign-offs compare callsigns, so a rename can count as a change** | **His to decide** | The recorded signer's displayed callsign is compared with the current callsign. A rename can affect the answer with eligible unseen sign-off history. Stable person identity would avoid that ambiguity. |
| **Leave War, Quals, postings, sorting, templates, plans and OIL Earn have independent action lines** | **His to decide** | Unplaced actions count separately unless their Undo is replayed. An unseen OIL Earn off/on sequence can therefore count two. This is a deliberate exception to the general put-back behaviour and needs explicit approval. |

### Additional readings the implementation makes

- **D3964 — colours.** Supported. The heading receives the light amber treatment. The window's NEW tags, top-bar number and pending dot retain their separate treatments. Retaining the dot is consistent with D3501.
- **D3960 — empty panel space.** Supported. The quiet panel loses the plain total and its unused space. The mixed pending/new case remains open above.
- **D3957 — earlier changes survive publication.** His decision. The new model carries unknown content changes across publication and adds the publication itself. The specific question answered covered publication with nothing else changed.
- **D3494 — scope of fixed height.** Supported by D3498. The fixed heading ends at the controls. Signed, amendments and the sign-off section below retain their own heights. The version-look omission still requires repair.
- **An untouched day has no clock.** Supported by the recorded D3501 reading. In practice, the condition means a retained history line exists. A published day whose lines have all aged out can also lack the issued-face clock. D3959's broader wording leaves that exception worth confirming.
- **The clock alone.** The new button has the clock without a word or number. It also inherits the general button's small caret. The approved drawing source uses that styling. I have treated “alone” as excluding a label and count. A literal prohibition on the caret requires his decision.
- **A structural action is counted by its representative history line.** His decision, and currently inconsistent with pending units. Several independent sibling rows can be grouped together because one sentence or Undo represents them.
- **A frozen Board look omits the live controls.** Supported for preventing edits. Its separate History access remains. Whether every reserved control position must remain visually occupied in a look needs checking against D3496 and D3498.
- **History retention defines the oldest reconstructable state.** The existing cap also matters for fresh data generated after this build. A reversal whose source action has already been discarded cannot always be reconstructed. The publication example in finding 2 demonstrates a practical consequence.

For the structural counting repair, use the stable hierarchy from the published comparison, suppress the constituent fields beneath a genuinely new parent, preserve movements from surviving rows, and count independent sibling rows by identity. Keep the original history sentences intact.

## 4. Coverage and explicit negatives

I started with the specialised and frozen surfaces, then traced the shared readers and writers.

| Area checked | Production sign or gesture | Result |
|---|---|---|
| Member on View-only issued face | Quiet clock opens the day's full history | I found no defect in the ordinary route with retained history. |
| Admin on View-only issued face | Same clock, without live counts or editing | I found no additional defect. |
| View-only working draft | Pending, new or clock according to state | I found no additional routing defect. |
| View-only desktop and phone | Pending moves between the amendment line and heading | I found no additional defect in the responsive visibility rules. |
| Saved-plan and older-version overlays | Read the displayed document | Findings 17 and 18. |
| Scheduler Board | Selector and publishing controls above Signed, amendments and boxes | I found no additional ordering defect in the live desktop markup. Phone keyboard order is finding 19. |
| Edit Schedule | One heading count or History door | I found no second visible plain change total in the new heading path. |
| Pending button | Opens To go out | I checked the delegated click route and found nothing wrong. |
| New button | Opens New to you | I checked the delegated click route and found nothing wrong. |
| History button | Opens All changes for that day | I checked the delegated click route and found nothing wrong. |
| Admin top-bar clock | Loaded-week count on Edit Schedule | I found no separate competing count calculation. |
| Day details | Shared new count, with pending precedence | I found no additional live-day discrepancy. |
| Changes-window day picker | Gold dots from the shared fresh result | I found no independent counting defect in the consumer. |
| Changes-window entries | Retain individual history and NEW indicators | I found no deliberate removal of net-zero history. The rapid same-place pairing is finding 16. |
| Ordinary seat and text changes | Other-person unseen, seen, own and subsequently reversed | I found no defect in the basic last-known comparison. |
| Ordinary move, swap and return | One move, two for a swap, zero for an unseen return | I found no defect in the simple cases. The intermediate occupied place fails in finding 4. |
| Own edit of an already changed place | Clears that place's new state while preserving an untouched departure | I found no defect for independent ordinary cell identities. |
| Ordinary row addition and deletion | Structural history survives, unseen cancellation nets away | I found no additional defect in the simple case without intervening known child edits. |
| Blue/Red mission roles | Per-formation comparison | I found no additional defect in the dedicated place path. |
| Input date, times, remarks and documents | One input unit for ordinary combined edits | I found no additional defect in the ordinary combined-save route. |
| Input-backed flags and information-only | Changed through the input's own writer | I found no matching missing writer there. |
| Ordinary cancellation and restoration | One place, unseen return to zero | I found no additional defect when the reason itself is unchanged. |
| Initial publication | One new, four spent signatures suppressed | I found no defect in the ordinary first-publication case. |
| Publication followed by unseen withdrawal | Zero new with both entries retained | I found no defect while the relevant publication remains available. |
| Four sign-offs and working-copy marker | To sign until valid, then To publish | I found no separate marker-validity defect. |
| Issued-face marker suppression | No working-copy marker | I found no defect. |
| OG on ordinary occupied cells | New person's puck, cleared after own edit or acknowledgment | I found no additional defect on the ordinary keyed route, including stable-row translation. |
| Per-person acknowledgement | Mark all as seen affects the reader's view | I found no new cross-person acknowledgement defect. |
| Sign-out and Undo ownership | Undo remains personal and clears at sign-out | I found no change weakening D148. |
| Saving and loading | New place and comparison fields survive normal reload | I found no missing ordinary reload path for those fields. |
| Memoisation | Reader, week, history, acknowledgement and sign-off state | I found no additional invalidation defect in the ordinary paths examined. |

One important distinction is intentional. The changes window can continue showing individual unread entries even when their net effect leaves the heading at zero. That is consistent with the retained-history ruling.

## 5. Exact proof tests I would run

I have written these out instead of creating or executing them, as requested.

The first file uses the same history fixture pattern as the existing count tests.

**Proposed file:** `raptor-port/src/zz-proof-blind-1.test.ts`

```ts
import { beforeEach, it, expect } from 'vitest'
import {
  ELOG, elogClear, type ELogRow,
} from './engine/editlog'
import { setCurWeek } from './engine/waves'
import {
  dayCounts, weekNew, linesFor,
} from './ui/changesmodel'

const MON = '2026-07-13'
const TUE = '2026-07-14'
const WED = '2026-07-15'
const ME = 'stiff'
const OTHER = 'rocky'

let seq = 0
let seen = new Set<number>()

const unread = (r: ELogRow) =>
  !!r.pid && r.pid !== ME && !seen.has(r.seq)

function add(x: Partial<ELogRow>) {
  const n = ++seq
  ELOG.rows.push({
    seq: n,
    lineId: `proof.${String(n).padStart(6, '0')}`,
    t: 1_000_000 + n * 500,
    who: 'Hex',
    pid: OTHER,
    di: 1,
    date: TUE,
    key: '',
    lbl: '',
    from: '',
    to: '',
    ...x,
  } as ELogRow)
  ELOG.next = n + 1
}

const fresh = (date = TUE) =>
  dayCounts(unread)[date]!.fresh

const markAll = () => {
  for (const r of ELOG.rows) seen.add(r.seq)
}

beforeEach(() => {
  elogClear()
  seq = 0
  seen = new Set<number>()
  setCurWeek('13/07/2026')
})

it('two moves through an occupied middle place are two', () => {
  add({ key: 'a:1.5.0', from: 'bane', to: '—', step: 's1' })
  add({ key: 'a:1.7.0', from: '—', to: 'bane', step: 's1' })
  add({ key: 'a:1.3.0', from: 'ace', to: '—', step: 's2' })
  add({ key: 'a:1.5.0', from: '—', to: 'ace', step: 's2' })

  expect(fresh()).toBe(2)
  expect(weekNew(unread)).toBe(2)
})

it('one person off and another on a crowd are two', () => {
  add({ key: 'a:1.3.0', from: 'bane', to: '—' })
  add({ key: 'a:1.3.0', from: '—', to: 'ace' })

  expect(fresh()).toBe(2)
})

it('a same-place put-back retains both history entries', () => {
  add({
    key: 'a:1.3.0',
    lbl: 'Programme · MET',
    from: 'bane',
    to: '—',
    step: 'remove',
  })
  add({
    key: 'a:1.3.0',
    lbl: 'Programme · MET',
    from: '—',
    to: 'bane',
    step: 'replace',
  })

  expect(fresh()).toBe(0)
  expect(linesFor([TUE], unread)).toHaveLength(2)
})

it('an intermediate appointment day is quiet', () => {
  add({
    iid: 'i1',
    pl: 'inp:i1:dates',
    date: TUE,
    wdate: MON,
    from: '13 Jul',
    to: '14 Jul',
  })
  add({
    iid: 'i1',
    pl: 'inp:i1:dates',
    date: WED,
    wdate: TUE,
    from: '14 Jul',
    to: '15 Jul',
  })

  expect(fresh(MON)).toBe(1)
  expect(fresh(TUE)).toBe(0)
  expect(fresh(WED)).toBe(1)
  expect(weekNew(unread)).toBe(1)
  expect(linesFor([MON, TUE, WED], unread)).toHaveLength(2)
})

it('my title edit means I knew the row existed', () => {
  add({
    pl: 'row:r123',
    pv: ['', '1'],
    lbl: 'Programme row added',
  })
  add({
    key: 'ap:1.r123.prog',
    pid: ME,
    who: 'Saber',
    from: '—',
    to: 'BRIEF',
  })
  add({
    pl: 'row:r123',
    pv: ['1', ''],
    lbl: 'Programme row removed',
  })

  expect(fresh()).toBe(1)
})

it('own remarks do not acknowledge an unseen standby role', () => {
  add({
    key: 'fr:1.2.3.0',
    from: 'MAIN',
    to: 'SPARE',
  })
  add({
    key: 'fr:1.2.3.0',
    pid: ME,
    who: 'Saber',
    from: '—',
    to: 'Check crew',
  })

  expect(fresh()).toBe(1)
})

it('a known Original withdrawn and published again is new', () => {
  add({ lbl: 'Published — Original', sect: 'day' })
  markAll()
  add({ lbl: 'The Original withdrawn', sect: 'day' })
  add({ lbl: 'Published — Original', sect: 'day' })

  expect(fresh()).toBe(1)
})

it('a retained withdrawal still matters after its issue expires', () => {
  add({ lbl: 'The Original withdrawn', sect: 'day' })

  expect(fresh()).toBe(1)
})
```

The last publication tests should also be exercised through the real publishing commands. The purpose of the last test is to reproduce the retained history after normal operation has displaced its earlier publication.

The second file exercises production controls with the existing scheduler-world fixture.

**Proposed file:** `raptor-port/src/zz-proof-blind-2.test.tsx`

```tsx
// @vitest-environment jsdom

import { beforeEach, it, expect } from 'vitest'
import {
  useMsqWorld, signInAs, PID,
} from './test-support/msq-world'
import { DAYS } from './engine/data'
import { ELOG, elogLoad } from './engine/editlog'
import {
  SCHED, dayApproved,
} from './engine/publish'
import {
  setPage, setBoardDay, VWORK, DPREV,
} from './state/view'
import { markSeen } from './state/changes'
import {
  commitSetDayApproved, commitUnpublish,
} from './state/sched-commit'
import { boardMbtn, cxCommit } from './ui/board'
import { writeSign } from './ui/oilsign'
import {
  chgDayNew, weekRows, weekNew,
} from './ui/changesmodel'

const WEEK0 = JSON.stringify(DAYS)
const FRI = 4

beforeEach(() => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}
  SCHED.orig = {}
  SCHED.cur = {}
  SCHED.sign = {}
  SCHED.signBind = {}
  SCHED.als = []
  SCHED.pending = {}
  SCHED.changes = {}
  SCHED.added = {}
  VWORK.clear()
  DPREV.clear()
})

useMsqWorld()

function as(who: 'hunter' | 'saber') {
  signInAs(who)
  setPage('editsched')
  setBoardDay(FRI)
}

function row() {
  const i = (DAYS[FRI] as any).allhands
    .findIndex((r: any) => !r.who)
  expect(i).toBeGreaterThanOrEqual(0)
  return `${FRI}.${i}`
}

function press(data: Record<string, string>) {
  const b = document.createElement('button')
  b.className = 'mbtn'
  Object.assign(b.dataset, data)
  document.body.appendChild(b)
  boardMbtn({ target: b } as any)
  b.remove()
}

async function settle() {
  await Promise.resolve()
  await Promise.resolve()
}

function publish() {
  for (const role of ['cur', 'sked', 'plan', 'appr']) {
    writeSign(FRI, role, PID.saber)
  }
  expect(
    (commitSetDayApproved(FRI, true) as { ok?: boolean }).ok,
  ).toBe(true)
  expect(dayApproved(FRI)).toBe(true)
}

it.each(['pflag', 'pinfo'])(
  '%s writes history and reverses through the Board',
  async field => {
    as('hunter')
    const address = row()
    const n = ELOG.rows.length

    press({ [field]: address })
    await settle()

    expect(ELOG.rows.length).toBe(n + 1)

    as('saber')
    expect(chgDayNew(FRI)).toBe(1)
    expect(weekNew()).toBe(1)

    elogLoad()
    expect(chgDayNew(FRI)).toBe(1)

    as('hunter')
    press({ [field]: address })
    await settle()

    as('saber')
    expect(chgDayNew(FRI)).toBe(0)
    expect(ELOG.rows.length).toBe(n + 2)
  },
)

it('saving another cancellation reason is new', async () => {
  as('hunter')
  const address = row()

  press({ pcx: address })
  cxCommit(true, 'WX')
  await settle()

  as('saber')
  expect(markSeen(weekRows())).toBe(true)
  expect(chgDayNew(FRI)).toBe(0)

  as('hunter')
  press({ pcx: address })
  cxCommit(true, 'CREW')
  await settle()

  as('saber')
  expect(chgDayNew(FRI)).toBe(1)

  elogLoad()
  expect(chgDayNew(FRI)).toBe(1)

  as('hunter')
  press({ pcx: address })
  cxCommit(true, 'WX')
  await settle()

  as('saber')
  expect(chgDayNew(FRI)).toBe(0)
})

it('a fresh publication of the same Original is visible', async () => {
  as('hunter')
  publish()
  await settle()

  as('saber')
  expect(chgDayNew(FRI)).toBe(1)
  expect(markSeen(weekRows())).toBe(true)

  as('hunter')
  expect(
    (commitUnpublish(FRI) as { ok?: boolean }).ok,
  ).toBe(true)
  await settle()

  publish()
  await settle()

  as('saber')
  expect(chgDayNew(FRI)).toBe(1)
  expect(weekNew()).toBe(1)

  elogLoad()
  expect(chgDayNew(FRI)).toBe(1)
})
```

The intended individual commands, from `raptor-port/`, are:

```text
npx vitest run src/zz-proof-blind-1.test.ts
npx vitest run src/zz-proof-blind-2.test.tsx
```

Neither command was executed. These are proposed failing tests, with no claim that they have compiled or passed. The tests for the disputed publication interpretation assume the recommended answer.

## 6. Tidiness note — filed only

**Is anything repeated?** Yes. Ordinary key parsing, structural-place parsing and people identification are repeated across the new count, grouping and OG paths. The heading also retains older explanatory blocks immediately above the replacement logic. The pending and new colour declarations are repeated across presentation contexts.

**Is anything named unclearly?** Yes. `pl`, `pv`, `of`, `rep`, `sg`, `cc` and `DATED_PL` require repeated consultation of surrounding code. Short saved-field names are understandable for storage. The calculation would benefit from readable internal names for known value, current value, unseen events, representative line and sign-off.

**Is any comment out of step with the code?** Yes.

- The heading's earlier description still promises a quiet plain change total.
- The earlier pending-button description excludes View-only, while the production condition admits members on the working copy.
- The Board's older comment still places publishing after sign-off names.
- The top-level changes-model description still describes the new count in terms of history lines.
- The claim that every surface cannot disagree overlooks the saved-plan panel and input-backed OG path.
- The claim that Board Tab order follows the displayed order holds for desktop and needs qualification for phone.

## 7. Recommended acceptance order

1. Repair the missing writers and ensure every consequential scheduler change reaches history.
2. Repair publication, sign-off and whole-day replacement comparisons.
3. Bring movement, crowd, structural and input counting into agreement with the published comparison.
4. Repair the remaining place identities, OG coverage and history preservation.
5. Obtain the outstanding reading decisions.
6. Run the targeted failing tests, followed by the existing regression checks and real phone/desktop walks. Include saved plans, older issued versions, two-person action sequences, reload and history retention.

**I would withhold acceptance until the high-priority findings are resolved and the repaired surfaces have been independently checked.** The ordinary happy paths alone do not establish that the new count is trustworthy.

No files changed. No commands that install or run packages were issued. No commits or pushes.

**Rulings: none this session.**
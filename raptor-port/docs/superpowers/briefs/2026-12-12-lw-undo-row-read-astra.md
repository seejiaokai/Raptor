# Astra — independent code review

**Status — CHANGES NEEDED**

Reviewed the exported copy of `5edc2a912`, against its parent `985ba66d1`. Blind read. I saw no walk report, other reader's report or handoff block.

The ordinary case works in the code. A bid for someone far down the grid now asks for both the right day and the right row. But I found four failures in the row landing, and three older gaps in reaching the right day.

I reproduced the first four using the production functions with controlled inputs and screen measurements. These were in-memory checks, not browser observations.

## 1. Findings

### F1 — High. An award or approved leave can land in the wrong period

**Setup.** As admin, have 2026 and 2027 periods, with the same person on both. Give him an OIL award on 10 February 2026. Select 2027 without making another edit.

**Action.** Press Undo. Repeat from Inputs. Try Redo after switching periods again. Repeat with Auto-approve LL on an empty day.

**Expected.** The 2026 grid comes forward on his February date and his row.

**Failure.** The landing asks the 2027 grid for his 2026 date. His row can come into view in the wrong year, with no matching day to show.

I reproduced that result in both directions for the award and approved leave. The comparison case, an ordinary bid, correctly selected 2026.

**Cause.** `deriveContexts` recognises the period from a war record or cell. A ledger-only award and an approval that leaves only an Input have neither. The period in the step's scope does not supply that missing context. `snapView` sends the date and row without checking which period is showing.

**Fix**

1. Resolve the actual landing date before asking the grid to move.
2. Find the period holding that date in the authorised squadron, using the existing period lookup.
3. Where the grid is meant to come forward, select that period before issuing the final soft day-and-row request.
4. Do not send a person's row to an unrelated period when no period holds the date. Preserve the local Approvals and Balances exceptions.
5. Test awards, direct filings, approved additions, removals and moves across periods, in both directions.

This also needs a check on holiday imports spanning periods. Several period records can be restored, while the holiday's landing names the earliest date.

### F2 — High. A block deletion can show one man's row on another man's day

**Setup.** On a clean grid, Auto-approve LL for A on 26 February first, then B on 9 February. Put B sufficiently far below A. Delete the rectangle containing both in one operation, with no other records inside it.

**Action.** Move away from February and from both rows. Undo, then Redo.

**Expected.** Show an intersection actually changed by that operation.

**Failure.** The code requests **A on 9 February**. That cell was empty throughout. With the two people and dates sufficiently far apart, neither changed cell need be visible.

I reproduced that exact pairing in both directions, including the production change-order calculation.

**Cause.** `lwPersonOf` takes the first qualifying Input's first person. `lwDateOf` independently takes the earliest changed date across all the Inputs. The comment saying that they identify the same change is incorrect.

**Fix**

1. Replace the two independent searches with one landing calculation returning a date and optional person together.
2. For approved Inputs, associate each added or removed date with the named person on the corresponding image.
3. Choose the earliest changed date and retain its person. Resolve equal dates consistently in record order.
4. Preserve the existing words-only distinction and the no-person handling for holidays and events.
5. Test the two-person deletion in both filing orders, and assert the actual changed intersection in the browser.

### F3 — Medium. Undo moves a row that is already wholly visible

**Setup.** Put the changed row four pixels below the pinned dates, with the changed day visible.

**Action.** Undo or Redo.

**Expected.** Neither axis moves.

**Failure.** The page moves up four pixels. The equivalent bottom-edge case moves down eight pixels when the row is already eight pixels clear of the window's foot.

My controlled measurements gave these results.

| Row position | Expected movement | Actual request |
|---|---:|---:|
| Four pixels below pinned dates | 0 | 4 px up |
| Eight pixels below pinned dates | 0 | 0 |
| Eight pixels above an unobstructed foot | 0 | 8 px down |
| Exactly at the foot | 0 | 16 px down |

**Cause.** `rowBand` adds eight pixels above and reserves sixteen below before deciding whether the row is visible. There is a further fixed allowance of 76 pixels for slim Approvals.

**Fix**

1. Calculate the actual visible bounds from the top bar, date heading and applicable fixed bottom bars.
2. Test whole-row containment against those bounds.
3. Return immediately if contained.
4. Apply any desired breathing room only when movement is necessary.
5. Test exactly on each edge, one pixel inside and outside, both directions, with and without slim Approvals.

This directly contradicts D672.

### F4 — Medium. An old Undo can move the page after someone opens a folded group

**Setup.** Change a person near the bottom of a large group. Fold it, leaving its heading visible and the changed date on screen.

**Action.** Undo, then unfold the group within four seconds.

**Expected under the host's reading.** Undo leaves the folded group alone. Opening it later is a separate action.

**Failure.** The old Undo is still looking for the row. Once it appears, it can scroll the page. Opening the same group after the search has expired gives a different result.

I reproduced the delayed search with a missing row followed by a row below an 800-pixel window. It requested a 296-pixel scroll.

**Cause.** `bringRowIntoView` retries every frame for four seconds without distinguishing a deliberately absent row from a month still being drawn. Folding, leaving the page and quiet focus requests do not themselves end that search.

**Fix**

1. Distinguish a folded or excluded person from one awaiting the destination month's drawing.
2. Drop the former immediately if the host's reading stands.
3. Keep the latter request tied to its date, period, squadron and grid visit.
4. Cancel it on departure, replacement or a newer unrelated request.
5. Test unfolding immediately and after four seconds, rapid Undo/Redo, and leaving and returning during the wait.

Whether Undo should deliberately unfold remains the owner's decision. The present timing-dependent result is unsuitable under either answer.

## 2. Older landing gaps found while checking the promise

These are separate from the new vertical calculation.

### F5 — A moved event supplies no landing date

Move a February event or event band to another February date, scroll to September, then Undo and Redo. Both should reveal the affected February date. Neither requests a day.

The event move is recorded as an ordinary `lw.edit` containing the period change. The landing understands the dated event Save and Remove commands, but cannot recover a date from this move.

**Fix.** Give the move a dated command containing both ends, register its permissions and description, then select the appropriate restored date for each direction. Test a single event and a band. Neither should request a person's row.

### F6 — A day's flying class can change off screen

Change 5 November's flying class through Days, stand on the Leave War in February and Undo.

The grid stays on February. I reproduced the absence of a day request in both directions. A Required figure on the same date correctly requested 5 November.

The landing recognises the Leave War as another page showing a day's class, but only sends the grid a date when the Leave War is the primary destination.

**Fix.** When the chosen destination remains the Leave War for a day-class change, send the same soft date request used for Required figures. Preserve the existing calendar behaviour and test an already visible day, an off-screen day and a weekday rule.

### F7 — The first visit can replace a holiday's requested date

Start a fresh session without visiting the Leave War. Through Inputs → Days → Holidays, add a holiday far from the war's normal opening date. Close the window and Undo.

The holiday requests its date, but the Leave War's first-visit effect subsequently requests its default opening date. Only the separate bell request explicitly suppresses that default.

**Fix.** Carry an explicit pending external landing through the first visit, consume it once and suppress the default when present. Test both a pre-warmed desktop and a first phone visit, then an ordinary return.

The competing calls are present in the code. Their visible timing needs the browser check.

## 3. The host's five targets

| Target | Ruling | What the code does |
|---|---|---|
| **(a) Clear the pinned dates** | **Supported, with F3** | Accounts for the original date heading and the pinned copy beneath the top bar. The additional clearance causes unnecessary movement. |
| **(b) Folded groups and SANS off** | **Contradicted as stated. Owner to decide unfolding.** | Neither is opened automatically. A missing row initially makes no vertical movement, but a search continues. The day can still move sideways. See F4. |
| **(c) Approvals or Balances in front** | **Supported for that press** | The person is consumed before the early return. That press does not leave its row waiting for the grid. An older outstanding search is a separate F4 concern. |
| **(d) First man named** | **Supported for one group Input, contradicted as a general landing rule** | Takes the first named person, excluding placeholders. Multiple changed Inputs can give the wrong pairing. See F2. |
| **(e) Other obstructions** | **Mixed** | Detailed below. |

**Slim Approvals.** A fixed 76-pixel allowance plus the bottom margin is reserved. The actual bar is not measured. Its desktop and phone positions differ, including the phone's safe area.

**Passing note.** No allowance. A 30-pixel row moved to end 16 pixels above the foot can be partly covered by the Undo note ending 26 pixels above the foot. The note later disappears. Whether temporary coverage counts is the owner's decision. If it does, move the note away from the changed cell or account for its actual rectangle when landing.

**Manning bubble.** No measurement. An ordinary tap elsewhere normally dismisses it. Its own Show action and any fresh bubble are independent of the row search.

**Open windows.** No general obstruction check. The existing guards govern which actions can proceed. The known OIL tracker case remains — leave it up, go to Inputs and Undo a dated war change. Bringing Grid forward clears Approvals and Balances but does not dismiss that tracker. Use the existing explicit Grid request that the bell uses, and test the tracker left open. Already filed separately.

## 4. Every war step

| Writer and working gesture | Person and visible destination |
|---|---|
| `lw.edit` — bid, replace, clear, range, pending request | First changed cell's person and date. Correct for an ordinary cell. Approved-only deletions fall through to Inputs and F2. |
| `lw.placeApproved` — Auto-approve | First changed cell if present, otherwise first qualifying approved Input's person. F1 and F2 apply. |
| `lw.file` — CSE, OD, OTH, ATCH | First qualifying named person on an Input counted by the war. No row for an Input the war does not display. |
| `lw.decide` — approve, refuse, restore a bid, individual or group decision | First changed cell, otherwise qualifying Input. The grid shows the decision or restored request. Multiple changes need F2's pairing. |
| `lw.reqmeta` — remarks, documents, end condition | Pending cell names its person. Approved Input words alone deliberately give no local day movement. From elsewhere their first day can be requested. |
| `lw.move` — move requests or approved leave | First changed cell, otherwise approved Input. A source cell can be chosen in both directions. It is still changed, subject to F2. |
| `lw.ack` — acknowledge a replacement | First affected cell's person and day. |
| `lw.award`, `lw.ledger` — grant, change or remove credit | Ledger person's identifier from the new image or deleted image. A dated correction also supplies a person even where no award appears on the grid. F1 applies. |
| `lw.clear` — delete a block including awards | First qualifying changed cell or ledger entry. Otherwise approved Input. |
| `lw.event.save`, `lw.event.remove`, `lw.holiday.add/change/remove/import` | Date from the command's note, no person. Correct distinction. Event dragging is F5. |
| `lw.open` — open or close bidding | No person. The landing does not use the opening range as a day request. |
| `lw.balance`, `lw.grade`, `lw.grades`, `lw.balLock`, `lw.availrow`, `lw.reqname` | No dated grid row. The existing page stands. |
| Other `lw.edit` settings — order, labels, groups, policies, thresholds, period configuration | No row without a qualifying changed cell, ledger or Input. |
| Required figure or run, flying class and weekday rule | No person. Required dates reach the grid. F6 covers the missing class request. |

The registered approval, approved-removal and approved-move names have no separate production gesture that I found. The actual enclosing commands above carry those changes. Synchronisation and notice projections do not create separate user steps. Period selection is navigation. Posting changes remain outside this Undo history.

A single approved leave's own remarks can also be saved through the Inputs editing door. Such an Input step can remain on the war without reaching the new row calculation. The block remarks door uses the war command instead. That distinction should be retained in the host's checks.

I checked the normal first-person lookup, deleted ledger images, ordinary cell identifiers, exclusion of placeholders, and no-person holiday and event handling and found nothing else.

## 5. Pages, roles, rendering and order

- **Leave War Grid.** The top pair issues the soft request. The real person row is the lookup target. The separately drawn frozen name band does not duplicate its identifier. The date heading retains its existing outline. No new person outline is introduced.
- **Inputs, Quals, Edit Schedule, its board, Admin and Logic.** The available global Undo/Redo controls share the same landing. A dated war step brings Grid forward. The board uses its own visible buttons wired to the same history. F1 and F7 qualify the result.
- **Approvals and Balances.** A local soft request is consumed without moving their hidden grid. An ordinary return from Balances retains Balances and its search. An arriving dated Undo from another page brings Grid forward.
- **Events window.** Its deletion note calls the global Undo. Its keyboard return goes to the restored event control.
- **Tracker.** Separate history. View-only Schedule, Help and other pages without the global pair are not additional war Undo doors.
- **Roles.** Members have their permitted own-row changes. Admins have the decision, award, holiday and configuration doors. Scheduler access adds its permitted page and board controls. Existing account, squadron and permission checks still govern the step. OIL Earn's boundary press can leave that mode without undoing.

I checked the shared buttons, board buttons, ordinary same-day repeated requests, ordinary Undo followed by Redo, the saved vertical position on return, the hidden-grid handover, the day clock's quiet request, account and squadron eligibility, and the separate Tracker history and found nothing else in those paths.

I checked reload and sign-out and found nothing that would persist the new row request. Undo history is session-bound.

I checked newer ordinary jumps and found nothing wrong with their cancellation of an earlier row search. Quiet requests, disappearance of the grid and deliberate row exclusion remain the F4 exception.

### One further browser risk

The grid recalculates which people belong to the visible months after horizontal movement settles. The new row search finishes at the first non-zero rectangle.

Use a fully drawn desktop year with three June joiners above a person present throughout. Change that person in September, move to February and leave his row near the foot. Undo.

The old row can measure at 720–750 in an 800-pixel window, pass the test and finish the search. Three new 30-pixel rows then place it at 810–840. I reproduced that calculation using the production month filter and row search.

Browser scroll anchoring might compensate. **This is a browser test required, not a confirmed visible failure.** If it fails, complete the row check after the destination month's roster has settled, subject to cancellation by a newer action.

## 6. Checks and exact host inputs

The export had no installed app dependencies. I used Node's TypeScript support to exercise the actual landing, context, change-order, month-filter and row-scrolling functions in memory. I did not write a proof file or change the export.

The added unit tests establish individual person lookups. The browser test establishes the intended lower-row journey, settled Redo and return from Inputs. It does not cover the upper edge, near-edge stillness, unrelated changed intersections, another period, delayed unfolding or roster reflow.

Run from the app folder with the normal dependencies:

```powershell
npm test -- src/state/undo-wire.test.ts src/leavewar/undoland.test.ts
npm run test:e2e -- e2e/leavewar.spec.ts --project=lw-desktop --project=lw-phone -g "Undo and Redo (bring|leave)"
```

Then run F1–F7 and the roster-reflow case above on both sizes. For each, check the changed cell itself, the date outline, actual top and bottom obstructions, and both scroll positions before and after. Repeat the fast cases with two different people, Undo–Undo–Redo, leave and return within four seconds, and after four seconds.

**Changes:** None. Read-only review.  
**Walk: NOT DONE — blind code review only. No browser pictures or physical phone verification.**  
**Rulings: none this session**  
**Lessons added:** None.

## 7. Tidiness — filed, not fixed

- **Duplicated?** Yes. The person and day searches repeat the record traversal and can disagree. The 76-pixel slim-bar allowance is repeated. The browser test reconstructs much of the production heading calculation.
- **Misleading?** Yes. The comment saying both searches name the same change is disproved by F2. The date-extraction comment now sits above the person extractor. The description of an undrawn row moving nothing omits the delayed search.
- **Doing nothing?** The row-boundary helper is exported without an external caller. Starting a new row search increments the cancellation counter again immediately after some callers have already incremented it. Keep cancellation for jumps without a row. I found no evidence that the hidden-grid row handover itself is dead.
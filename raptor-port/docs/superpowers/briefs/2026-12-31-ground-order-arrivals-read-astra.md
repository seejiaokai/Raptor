# D4882 — independent design review

**I would stop this design before the build.** The arrival number is a good way to distinguish a standing meeting from one that has come back. It does not, by itself, tell the app why a row is missing, restore a place lost through Undo, or preserve the identity of a published row.

I found three blocking cases, followed by six further faults or risks. This is a read of the proposed design against the starting code. I have distinguished what follows directly from that code from what needs a failing test to establish.

## 1. Trying to break the rule

### F1. Undo can restore a meeting to Inputs and leave it off the programme

**Blocking. Worked through in the code.**

1. Put EARLY at 08:00 and LUNCH at 11:00 on Friday.
2. Drag LUNCH above EARLY. Publish.
3. Delete LUNCH on Inputs.
4. Change EARLY to 07:00.
5. Undo twice.

**What the design can show:** EARLY alone. LUNCH is back on Inputs, with its original number, but missing from Ground.

The first Undo restores a day that already lacked LUNCH. That becomes the saved basis for working out the day. The second Undo restores the input. Its number matches the published row's number, so door 6 refuses to put it back.

On an unpublished day the meeting can instead return at its original filing place, losing the drag.

**Required:** LUNCH above EARLY, exactly as published, zero pending.

The existing code explicitly guards this case. Removing its `out` distinction reintroduces it.

Evidence in `overlay.ts:614–626`, `holderbase.ts:149–171,228–230`, `sched-commit.ts:133–155,628–641` and `undo/timeline.ts:1054–1134`. An existing example is `ground-order.test.tsx:551–553`.

**Change needed:** Undo and Redo must preserve the saved day and its marks from before a day was taken up into the working copy. This includes a plan or sign-off change that saves the day without visibly editing its Ground list. Keep that information in Undo's records. A meeting that has left needs no reserved place in the live programme.

### F2. A deliberate omission and a fresh arrival are indistinguishable

**Blocking. Worked through in the code and the design's own table.**

1. Publish Friday with BRIEF at 10:00.
2. File REVIEW at 09:00, drag it below BRIEF and copy the plan.
3. Publish that amendment.
4. Load the Original, which has no REVIEW.

The design gives two incompatible instructions here.

- Delete the arrival number when REVIEW leaves Ground.
- Keep REVIEW off because its present number matches the row in the amendment that went out.

Delete the number and the comparison fails. REVIEW can come straight back, undoing the load.

Keep the number and there is a second fault. Press Accept, then pick the other plan. Its old dragged row can still match, so REVIEW stays below BRIEF. The existing test for a change of programme regards an unplaced ordinary activity and an accepted one as being on the same programme.

**Required:** The load leaves REVIEW off. Accept brings it above BRIEF, including on the other plan. Moving it away and back also brings it on automatically.

Evidence in `inputs.ts:761–769`, `slots.ts:642–668`, `sched-commit.ts:525–555`, `drafts.ts:782–805` and `overlay.ts:622–626`.

**Change needed:** Record the deliberate omission separately from a position. Keep no neighbours for it. An explicit Accept must always start a new arrival when the row is absent, even when the input's ordinary destination has not changed.

That also resolves D2 without making every missing published row wait for Accept.

### F3. Moving away and back can manufacture two pending changes

**Blocking. Worked through in the code if the proposed removal and landing use the existing landing route.**

1. Publish Friday with REVIEW at 09:00 in its correct place.
2. Move it to Thursday on Inputs.
3. Move it back to Friday without saving either day's list.

The saved Friday row has its old arrival number. The design removes it. But the working-out has already reserved its row identity before removing it. The replacement therefore receives a different identity.

The published comparison can read that as **one removal and one addition**, even though the schedule looks identical.

**Required:** Zero pending and the original sign-offs standing. If the return genuinely changes the order, only that order change should remain.

Evidence in `overlay.ts:267–276,634–646`, `canonical.ts:209–229`, `units.ts:447–483` and `publish.ts:2154–2159`.

The Accept route already protects against this exact mistake in `slots.ts:554–599`.

**Change needed:** Give a returning meeting a new arrival number while retaining its own usable row identity on that day. Check for a genuine collision elsewhere. Preserve the published ordering of the same participants too.

### F4. One drag can put an arrival on the wrong side of a briefing

**Worked through in the starting code. The proposed replacement leaves the deciding sequence unspecified.**

1. Arrange Ground as BRIEF 10:00, then LUNCH 08:00.
2. Have SAFETY 09:00 on Common with ALL AVAIL and a named person.
3. Drag ALL AVAIL from SAFETY onto LUNCH.

SAFETY comes onto Ground. LUNCH leaves it.

If the app finds SAFETY's place using the old displayed rows, BRIEF followed by LUNCH gives two equally good outer gaps. The lower gap wins. Once LUNCH disappears, SAFETY is below BRIEF.

**Required:** SAFETY, BRIEF. The only other line that counts is BRIEF.

The existing position finder refreshes the starts of the rows, but it does not first remove every row leaving Ground in that command.

Evidence in `reqdoor.ts:357–389`, `sched-commit.ts:538–585` and `overlay.ts:533–550`. The existing A12 example exercises this kind of drag.

**Change needed:** Remove all departures first, refresh the surviving lines, then insert the arrivals one at a time. Use the same sequence on a week that is not open.

### F5. A version can place a meeting using an obsolete time, or defeat its own filing instructions

**Worked through in the code. Which failure appears depends on where door 4 is implemented.**

**First case**

1. Publish REVIEW at 09:00.
2. Change REVIEW to 14:00.
3. File LUNCH at 11:00.
4. Make a further day edit and load the published version.

If LUNCH is inserted against the version's 09:00 REVIEW before that row is refreshed, the result is REVIEW 14:00, LUNCH 11:00.

**Required:** LUNCH, REVIEW. The load keeps REVIEW's place in the version, but LUNCH must arrive against the starts that actually show.

**Second case**

1. Publish a version with REVIEW taken off.
2. Accept REVIEW.
3. Load the version which had it taken off.

Putting REVIEW into the incoming day before the filing decision can make that decision refuse to take it off, because a row is already standing.

**Required:** The version restores the rejection, with nothing pending.

There is also a separate existing refusal for a request that was rejected at issue. A scheduler changing its kind so it becomes live again must not be defeated by that old refusal. A member's change remains subject to D1399.

Evidence in `drafts.ts:60,204–232,782–805`, `publish.ts:1354–1396,1440–1474` and `overlay.ts:625`.

**Change needed:** Decide what the load actually restores first. Resolve other-day exclusions, filing and kept rows, refresh current input details, then stamp and place. The confirmation's discard count must use the same result.

### F6. A stale row on another week can prevent the new arrival

**Worked through in the code. The exact ordinary calendar presses across the week boundary need proving.**

Take a meeting covering Monday and Tuesday with a saved Monday row. Change its first day to the preceding Sunday, still covering Monday. Open Sunday first.

The saved Monday row is currently recognised as standing because the input still covers Monday. That can prevent the Sunday landing. When Monday is opened, the proposed mismatch rule removes Monday's old row.

**Possible result:** No row on either programme.

**Required:** One live row on the correct day. A genuine acceptance onto another covered day must still be respected under D175.

Evidence in `overlay.ts:296–316,378–403,609–613` and `weekstash.ts:260–289`.

**Change needed:** Apply the same arrival check wherever the app asks whether a row stands, including the duplicate check, saved-week search, Accept and version-load exclusions. Search the target squadron's weeks and exclude the week being worked out, regardless of which week is open.

The existing earlier-start problem is already recorded under `[INPUT-SPAN-EVERY-DAY]`. This design must not turn it into a missing meeting or a duplicate.

### F7. The wrong scheduler can be named for an order change

**Worked through in the attribution code. The exact displayed name needs a test.**

1. Publish BRIEF 10:00 followed by REVIEW 09:00, deliberately dragged down.
2. Saber drags REVIEW above BRIEF.
3. Saber signs out. Hunter signs in and moves REVIEW away and back through Inputs.
4. Open **To go out**.

REVIEW now stands above BRIEF because Hunter brought it back at its time. The earlier drag can still be credited to Saber. Its recorded reversal takes precedence over the later input-only arrival.

A plan pick can similarly receive credit for an order caused by somebody else's acceptance.

**Required:** Hunter for the surviving reversal in this example. A later genuine drag or sort takes precedence. Where the evidence cannot establish the maker, say “earlier”.

Evidence in `waiting.ts:596–631`, `pendlist.ts:286–299` and `changelines.ts:1367–1374`.

**Change needed:** The history must recognise the latest actual arrival of each surviving input, including a return from Common. Compare that act with the acts that changed the pair's order. A removal alone turns no surviving pair.

### F8. The older Undo list can restore the wrong picture

**Worked through in the code. No ordinary button uses this older list.**

File an input, change its time, then restore the filing step and redo the time change through the older list.

Its snapshot can be taken before the programme has been worked out. The saved input and the row displayed can consequently disagree. The older restore puts the snapshot back directly.

The third judge also recorded the old-time case.

Evidence in `store.ts:615`, `sched-commit.ts:467–476,628–641` and `history.ts:65–93,104–150`.

**Required:** Each step restores its completed display and matching inputs. Redo does likewise.

**Change needed:** Complete the existing history step after the programme has been worked out, or capture the completed state once. Do not add an extra step, erase Redo or record a refused command.

### F9. The cyan ring misses a return from Common

**Worked through in the code.**

File SAFETY for ALL AVAIL and a named person. Remove ALL AVAIL, leaving the named person.

SAFETY appears on Ground, but the existing ring check can see the same input on the same day before and after. It includes Common rows in its starting list.

**Required:** A cyan ring for about six seconds on the newly visible Ground row.

Evidence in `inputedit.tsx:1542–1554,2516`, `reqdoor.ts:357–389` and `slots.ts:599–616`.

**Change needed:** Compare actual Ground membership across the successful command. Include Accept, + Inputs, moves and Common-to-named changes. No renewed ring for a changed time, a preview or Undo.

## The remaining roads

| Road | Result of the read |
|---|---|
| A member writes an input without saving the day | The neighbour idea works provided the arrival is captured against the correct visible list. A member must never have to save the day. |
| Two people, one after the other | The second must see the first person's completed arrival. Signing out and in must preserve it. F7 concerns who is credited. |
| Several arrivals together | Needs the sequence in F4. Mint each number once for the whole command, even if its saving steps run more than once. |
| Split | The surviving input keeps its number if it stays. The new piece receives its own number if it comes onto Ground. Never copy the original's placement into the new piece. |
| Automatic posting | The existing command route includes a posting run on its date. Keep it included. Its automatic consequences have no individual maker and no separate personal Undo. |
| Week off screen or another squadron | Use the correct squadron and date throughout. The current off-screen route can read a week already worked out using the command's final inputs. It must not mistake those provisional arrivals for previously standing rows. |
| Copy, pick and look at plans | The proposed matching rule is sound after F1, F2 and F7 are addressed. A look works on a copy. An actual pick or copy brings all parked sheets level together. |
| Delete a plan and reuse its name | Safe if the existing plan identity and parking history survive. Never identify a plan by its displayed name. |
| Load the current or an older version | F2 and F5 apply. A present row takes the version's order. A missing eligible row arrives against the final visible contents. The published version itself stays untouched. |
| Day template | Apply only where currently allowed. Its copied lines are typed lines. The day's actual inputs arrive at their times once. Do not reuse the previous day's neighbours. |
| Reload from storage | Safe only if numbers, saved rows and unsaved placements survive consistently, including the weeks not open. The cached week comparison needs the new placement information too. |
| Old records without numbers | Both absent is sufficient for a genuinely saved standing pair. It is insufficient for an input whose position exists only in the worked-out display. |
| Personal Undo and Redo | Preserve the exact prior and subsequent states for all of these routes. F1 prevents the present design from guaranteeing that. |

One further safeguard for the off-screen read is in `overlay.ts:684–705`. Its cached request comparison currently omits arrival information. A return with unchanged date, words, people and time can otherwise look identical to the old visit.

## 2. Answers to all eight points under “To settle”

| Point | Answer and deciding case |
|---|---|
| **1. Who made the turn?** | The latest act responsible for the surviving reversal. Hunter's return in F7 supersedes Saber's earlier drag. A later drag supersedes Hunter's return. An unrelated departure changes nobody's credit. |
| **2. Several arrivals** | Yes, replay in arrival order against a single growing list. When two unsaved meetings are each other's only neighbour, the first must already be present when the second lands. At equal starts, use original filing order, never the new arrival number. |
| **3. A neighbour leaves and returns** | Its old name alone is insufficient. REVIEW arrives at 09:00, LUNCH at 09:30, BRIEF stands at 10:00. LUNCH is retimed to 14:00. REVIEW leaves and returns at 16:00. LUNCH must remain above BRIEF. It must neither follow the returned REVIEW nor be repositioned using 14:00. Recognise surviving neighbours by their original arrival, or guarantee this by replaying only earlier surviving arrivals. |
| **4. Re-made rows and splits** | A re-made standing row keeps its number. A new split record starts without the original's number or neighbours and receives its own when eligible. A change from Common to Ground is a new arrival even if the underlying input survives. |
| **5. Published record** | Keep the number on the frozen day row if door 6 still reads it. Exclude the input's placement from frozen input details. The number itself must remain outside signing and counting. F3 is the separate row-identity problem. |
| **6. Kept rows** | Preserve D363. A deleted meeting deliberately restored from an old version remains visible as a historical row. It cannot establish a live placement, block a fresh landing elsewhere or lend its old position to a new arrival. |
| **7. Demo filings** | Number them once, including unsaved arrivals, before establishing the initial history and storage baseline. The deciding case is Vegas's 20 July appointment changed from 10:00 to 17:00 with that week open or closed. It must stay relative to AIRCREW ADMIN. The existing test is `ground-order-week.test.tsx:61–76`. |
| **8. Ring on Undo** | No. Undo restores the old picture. Redo also restores the recorded step without starting a fresh arrival timer. A genuine subsequent Accept does start one. |

For older stored data, leave matched unnumbered rows alone. For an eligible input with no saved row and no recorded placement, establish its initial placement once through a controlled conversion. A normal look at another week must remain read-only.

## 3. What can actually go

| Proposed removal | Verdict |
|---|---|
| `gwas`, `GoneFrom`, `visits`, `Visit`, `withOff`, `noteOff`, `noteGone`, `setNote` | **Remove** the machinery remembering positions of departed lines, once F1 and F2 have replacements. |
| `standsIn` | **Still needed in substance.** `overlay.ts:474–477,543` uses it to collect neighbours for an unsaved live arrival. Replace it with the drawn-list equivalent. |
| The `out` note | **Its distinction is still needed.** `overlay.ts:620–625` prevents F1. Remove the note only after the saved-state Undo repair and separate deliberate-omission rule exist. |
| `gbase`, `groundKeys`, `pendingPlacement`, `ViewDayInfo.placement`, `carryGroundBase`, `withPlacement` | **Can go** if the new arrival comparison replaces their job everywhere, including off-screen reads, plan changes and restores. Preserve the actual saved-day machinery in `holderbase.ts`. |
| `snapshotDay` | **Its special handling can go.** Complete day copies must remain in the history, command, holder and load-preview paths. |
| `historyContent` and the completion branch | **The old field-stripping code can go.** The obligation to finish the same history step remains. See F8. |
| `Leaving.starts`, `Leaving.issued` | **Can go from plan positioning.** Retain the published-row lookup for identity, filing and load decisions elsewhere. |
| Reorder and waiting changes | **Remove the invisible-line reconstruction.** Keep existing row-address remapping, Common filtering and genuine order attribution. F7 needs an additional change in waiting. |

Keep `nameOf`, `placeBack` or their equivalents as long as the design records neighbour placements for live unsaved arrivals. Keep the existing D175 information about rows left on another day.

## 4. Can the number leak?

**Directly into the signed or printed schedule, I found no route through the existing selected-field comparisons. Indirectly into pending changes and sign-offs, yes.**

| Destination | Finding |
|---|---|
| Signed content | `restore.ts:137–141`, `canonical.ts` and `publish.ts:2117–2127` select schedule content. An additional row field is not automatically included. |
| Pending count and sign-offs | F3 changes the row identity. `canonical.ts:209–229` and `publish.ts:2154–2159` then treat it as a real difference. |
| Published input details | `publish.ts:925` already excludes `came` and `visits`. Preserve that exclusion for the replacement placement information. |
| Printed programme | No direct printing route found for an additional field beside `srcv`. The displayed times, people and order must still agree. |
| Human-readable history | `waiting.ts:139` and the input change descriptions use selected differences. F7 remains an attribution risk. `changelines.ts:1313` also needs checking for comparisons involving kept rows. |
| Templates | **Concrete omission.** `daytpl.ts:146–155` explicitly removes `src`, `srcv`, `kept` and `srcg`. Remove `arr` there too, and protect application of an older saved template. |
| Internal storage and Undo | They must retain the number. Whole-record comparisons in `history.ts`, `sched-commit.ts` and `drafts.ts:229` will see it. A number-only difference must not become a visible edit. |
| Member permissions | `perms.ts:997–1033` compares other input fields when deciding whether a member changed only his own part. Test derived placement changes against that check. Do not broadly exempt user-editable fields. |

I would require a test with visually identical days differing only in the arrival information. Compare the printed output, pending count, four sign-offs, discard count, named history and stored template. The internal saved state should differ. Those seven visible results should agree.

## 5. Is there a simpler complete design?

Yes. Keep the arrival number, but separate the load decision and Undo from ordinary placement.

1. Every actual Ground arrival gets one new number, scoped to its squadron and day.
2. A matching saved row stands. A stale row loses its place but retains its usable identity.
3. Remove all departures and refresh surviving details before placing any arrival.
4. Place arrivals by the visible rule, in command order, recording neighbours only for unsaved live arrivals.
5. Replay unsaved arrivals against surviving earlier neighbours. Never borrow another plan's order.
6. A deliberate load records an omission without a position. Accept or a genuine fresh arrival ends it.
7. A plan keeps matching rows in its own order and places missing or stale live rows by time.
8. A load resolves filing and exclusions first, then restores its rows and places eligible additions.
9. Undo and Redo restore the saved basis, marks, inputs and sheets belonging to the step.
10. Only a successful new arrival starts the ring. Placement information remains outside visible comparisons.

This removes the need for a general published-row refusal during every ordinary working-out. The published version still supplies the evidence needed to decide omissions **at load time**.

---

**Rulings:** None made in this review. D4882 is the governing change, including its narrowing of D98.

**Walk:** NOT DONE — design review only, as requested.

**Not checked:** No browser, executable tests, random rounds, storage round trips or rendered output. The replacement has not been built. I changed nothing and made no Git writes.

```text
FIND 1 | TODAY | Hunter (142's second admin) ; Scheduler Board and Inputs ; publish LUNCH dragged above EARLY, delete LUNCH, change EARLY, Undo twice | D4882: ruled, not built
FIND 2 | TODAY | Saber (142's master admin) ; Scheduler Board ; publish BRIEF, file and drag REVIEW below it, copy the plan, publish the amendment, load Original, Accept REVIEW, pick the other plan | D4882: ruled, not built
FIND 3 | TODAY | Saber (142's master admin) ; Inputs and Scheduler Board ; publish Friday with REVIEW in time order, move it to Thursday and back, read Friday's pending changes | D4882: ruled, not built
FIND 4 | TODAY | Saber (142's master admin) ; Scheduler Board ; put BRIEF 10:00 above LUNCH 08:00, drag ALL AVAIL from SAFETY 09:00 with another person onto LUNCH | D4882: ruled, not built
FIND 5 | TODAY | Saber (142's master admin) ; Scheduler Board and Inputs ; publish REVIEW 09:00, retime it to 14:00, file LUNCH 11:00, edit a note, load the published version | D4882: ruled, not built
FIND 6 | NO PRESSES KNOWN | Change a saved Monday-Tuesday request to Sunday-Monday with the preceding week open, then read both weeks
FIND 7 | TODAY | Saber then Hunter (142's admins) ; Scheduler Board and Inputs ; publish REVIEW dragged below BRIEF, Saber drags it above BRIEF and signs out, Hunter moves it away and back, open To go out | D4882: ruled, not built
FIND 8 | NO PRESSES KNOWN | Restore a filing and a later time change through the older history list, then Redo
FIND 9 | TODAY | Saber (142's master admin) ; Scheduler Board ; remove ALL AVAIL from an input which also names a person, look for the cyan ring on Ground | D4882: ruled, not built
```

**NOT SOUND — the proposed number cannot on its own distinguish a deliberate omission from a lost row, restore a dragged position after an intervening day save, or preserve the published comparison when a meeting returns. Resolve F1–F3 in the design before building.**

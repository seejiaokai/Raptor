I read an exported copy of commit c893bf8d3.

I found **three wording defects**. These are code-traced findings, not browser reproductions. No file was changed, no build was run, and I did not seek the removed records or read another reader’s report. OIL here means earned leave.

**1. P2 — OIL puck hovers still falsely identify who answered No**

**Setup → action → result:** A member files a weekend Duty for ALL AVAIL. An admin answers its OIL question No. Open its “Who earns OIL” window and hover an unlit puck.

The window’s foot correctly says “The OIL answer for this Duty is No…”, but the puck’s hover still says:

> “…whoever filed this Duty answered No to OIL; tap to credit him anyway”

For a one-person input, the sibling hover says that the named man answered No. Either claim can be false when an admin supplied the answer.

**Expected:** Describe the input’s answer without attributing it to anyone, as D2802 requires. D2856’s corrected sentence should not be contradicted by the pucks beside it.

**Cause:** [oilmode.ts:795](/D:/rc214a/raptor-port/src/ui/oilmode.ts:795) and [oilmode.ts:805](/D:/rc214a/raptor-port/src/ui/oilmode.ts:805) retain the attribution. The change updates only `oilHeldClaimHint`. These titles are also used on named pucks on schedule rows. Existing assertions in [oilplaceholderclaim.test.tsx:356](/D:/rc214a/raptor-port/src/ui/oilplaceholderclaim.test.tsx:356) still require the incorrect wording.

**Exact fix steps:**

1. Add cases where an admin answers No for a member-filed placeholder input, shared named input and one-person input.
2. Assert both the window foot and each applicable puck title; reject “whoever filed … answered No” and “〈callsign〉 answered No”.
3. Replace both attribution branches in `oilSeatHTML` with answer-only wording, retaining the instruction for crediting that puck. Put the exact replacement sentences through the required wording approval.
4. Update the old title assertions. Keep the unanswered, scheduler-denied, masked and already-earning cases distinct.
5. Verify the window and schedule-row hovers, including crediting someone and switching him off again.

This is an older defect left beside the corrected sentence; newly filed inputs still reproduce it.

**2. P2 — An input refusal names its suspended owner as someone who can act**

**Setup → action → result:** An admin files a Meeting for Hex, then suspends Hex through Admin → Users. Outlaw opens that input.

Its foot says:

> “Only Hex or an admin can change this.”

The calendar’s Delete/Backspace refusal similarly names Hex as able to delete it. Hex cannot sign in to do either.

**Expected:** Name only people who can currently act. D280 makes suspension prevent sign-in; F3/D2944’s refusal is meant to identify who can change the input.

**Cause:** [inputedit.tsx:2217](/D:/rc214a/raptor-port/src/ui/inputedit.tsx:2217) checks account availability for the **filer**, but inserts the **owner** unconditionally. The actual access checks reject suspended accounts in [accounts.ts:485](/D:/rc214a/raptor-port/src/state/accounts.ts:485) and [accounts.ts:817](/D:/rc214a/raptor-port/src/state/accounts.ts:817).

**Exact fix steps:**

1. Add a fresh-input case with an active owner, then suspend that owner through the account writer.
2. Assert the input-window foot and calendar keyboard refusal after suspension and again after enabling him.
3. Use one shared account-availability check for both the owner and any separately named filer.
4. Construct the sentence from the eligible names. With an admin filer and suspended owner, the proposed forms are “Only an admin can change this.” and “Only an admin can delete this input.”
5. Also cover a suspended owner with an active eligible member filer: retain that filer’s name. Put these additional sentence forms through the wording approval before building them.

The refusal remains enforced; the defect is the misleading advice about whom to approach. This also affects newly created inputs followed by suspension.

**3. P3 — The member’s closed-day award sheet retains the old source sentence**

**Setup → action → result:** Give a member a manual OIL award on a day closed for bidding. Sign in as that member and tap his award.

“Where it came from” says:

> “Given by an admin — only an admin can change it.”

Opening a manual award through the normal bid window instead gives the new sentence.

**Expected:** “Awarded by hand by an admin.” D2940/D2941 require the short source sentence; D261 explicitly keeps this member-only reading door available outside bidding.

**Cause:** [BidPicker.tsx:1397](/D:/rc214a/raptor-port/src/leavewar/ui/BidPicker.tsx:1397) remains hard-coded. `oilSourceLine` is used by the bid window and automatic-credit sheet, but not `AwardSheet`. The production route is [Matrix.tsx:4463](/D:/rc214a/raptor-port/src/leavewar/ui/Matrix.tsx:4463).

**Exact fix steps:**

1. In `ownaward.test.tsx`, extend `expectReadOnlyAward` to require `award-note` to equal “Awarded by hand by an admin.”
2. Replace `AwardSheet`’s literal with `oilSourceLine(false, undefined)`.
3. Retain its existing reason, giver, amount and read-only controls.
4. Check the existing outside-open-dates, closed-date and past-date cases, then compare with the bid-window award.

This is a missed renderer, not a problem confined to old stored awards.

**Coverage and explicit negatives**

The inventory started with the specialised award sheet and then followed the shared renderers and their consumers.

| Object and production door | Visible sign / working gesture checked | Result |
|---|---|---|
| Member’s manual award on a closed day | Tap own FO/HO → read-only source line | Finding 3 |
| OIL Earn placeholder window and named row pucks | Open count; hover unlit puck; credit and remove credit | Finding 1. I checked the changed foot sentence itself and found nothing wrong. |
| Automatic OIL and manual awards in the normal day window | Tap credit → source, reason, giver and amount | I checked these and found nothing wrong with `oilSourceLine`’s three branches. |
| Automatic-credit source writer | Published evidence → credit’s `via` → displayed source | I checked input-only, schedule-only and combined work and found nothing wrong with the changed classification. Combined work retains the established schedule classification. |
| Day list holding several records | Tap mixed day → individual earned/awarded entries | I checked its separate detail rendering and found no old “change the schedule and the OIL follows” sentence. |
| One-person input window | Open another person’s input → refusal foot | Finding 2 |
| Input save, delete and calendar move | Refused action → shared one-person sentence | I checked these call sites and found no remaining old “your own inputs” or “Only a scheduler can move someone else’s input” sentence. |
| Calendar Delete and Backspace | Focus input card → refusal | I checked both keys and found the new helper wired in. |
| Eligible filer selection | Switch on/off; allowed/disallowed kind; admin/member; suspended/archived filer; scheduler-changed people | I checked these branches and found nothing additional. The unchecked owner is finding 2. |
| Shared inputs and ALL/ALL AVAIL | Shared refusal rather than treating a placeholder as a person | I checked these routes and found nothing additional. |
| Hidden conflicts and “Overlaps standby” | Hover hide control; hide; change times; flag again | I checked `keptByItems`, warning producers, both warning lists and the shared click handler and found nothing wrong with the changed selection. |
| Other hidden warnings | Existing hover and after-hide note | I checked these and found their wording preserved, including input-versus-flight warnings without the two-item key. |
| Four overlap labels | Both Legends, Logic names/key, warning headings, puck hovers and shared downstream readers | I checked these and found no remaining old label in production rendering. |
| Logic’s input explanation | Read “An input closes its hours” | I checked the exact D2942 sentence and the relevant rejected, cancelled, Info-only, SANS and upchit paths and found nothing additional. |

**Remaining interpretation:** D2946’s “on 2 items” still means **the same two items** in the implementation. Its full ruling explicitly leaves that reading open. I have not treated it as settled or reported the approved hover wording itself as a defect.

**Tidiness note — reported, not changed**

- **Duplication:** The new filer sign-in check duplicates account-availability conditions already maintained in the account code. A shared check would prevent drift.
- **Untrue names/comments:** The warning-hide header still describes every hide as keyed by words, although two-item hides are not. Comments and test names around OIL still attribute No to the filer/member despite D2802.
- **Unused code:** I checked the added helpers and changed imports and found no newly unused helper or import. I made no tidiness recommendation about rules-engine bodies.

**Checks:** Source tracing and inspection of the existing tests only. The export has no local Vitest executable; I installed nothing and ran no unit tests. The exact assertions and reproduction steps above are for the host to run. The tracked working tree remained unchanged.

**Walk:** NOT DONE — read-only code-reader assignment. This report is not a completed FULL bug check.

**Rulings:** none this session.
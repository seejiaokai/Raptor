# A by detail · What “N new” means at handover

Chat 414 · Astra's independent revision for the host · 15 December 2026 · branch for 965, not live. Design only. The findings table distinguishes code checks from tests still to run. Sections 2–9 describe the proposed implementation. §10 separates decisions from readings. The questions in §12 are for review before the host shows them with pictures.

## 1. The rule

Since you last pressed “Mark all as seen”, how many details on this day did other people touch?

Hex moves Tally from SODB to MASS BRIEF. Before marking it seen, Saber puts Viper into MASS BRIEF. **SODB and MASS BRIEF both still have Hex's change. The heading says “1 new”.** Saber's work adds nothing. Even if she puts Tally back, his move still counts. If she first marked it seen, her put-back leaves nothing new.

Count a start time once however often people type it. A remark beside it is another detail. A brand-new item counts once with everything on it. A move counts once, a swap twice. A hand return still counts. A change and its own Undo that you saw neither of can cancel. Publication has one proposed exception below.

Read the same history the window can list. Keep every line. Each person has their own bookmark in each squadron. Opening, looking, jumping and editing move no bookmark. The button marks only what that day's or week's window lists as new for that person.

## 2. What a line names

An **address** says which detail this is. Work inside one squadron and one ISO date. Prefix each address accordingly. Use typed tuples or unambiguous encoded parts. A weekday number, a callsign, a label or a step alone is never an address. Keep the id of the original line, the unseen line that explains why it counts now, and all places it touches, even when several lines count once. These are temporary.

Use the first applicable rule, in this order. A chain lists an item's hidden row ids, outermost first. Read it from the recorded key with rowIdsOfKey or from the marked line. A missing chain prevents a fold, never a count. New uses of the existing place field are proposals in §5.

| Line | Recognition and address |
|---|---|
| Undo or Redo | rv and steps. Apply §3.5 first. Never add a second charge for the reversal itself. |
| New or deleted item | Each row: chain in pl, separated by a vertical bar. The item's address is its last id. Retain all ancestors. See §3.3. |
| Template and copied role | Template action identified in pl, one by original line id. Its own copied mission-role lines belong with it by step. |
| Blue/Red answer | fld mission-role, sub formation id. One answer per formation. Keep wave and formation in its chain. |
| Programme note's public setting | Dedicated note-public place plus the specific note field key. No fold into a movable note merely because the words match. Check before text. |
| Day note's words | pl `note:<rid>`. Use the note id, even if the positional dn key moves or goes blank. |
| Input added or removed | pl exactly `inp:<iid>`. Its own id. Includes an approval or its removal recorded this way. |
| One-person handover | fld whose before the people branch. The line also has sub and `inp:<iid>:people`. Read the old and new ids from pv, one replacement if neither moves. |
| Membership on a shared input | `inp:<iid>:people`. One endpoint for the named sub in this input, with direction from the old and new id lists. A line per person can repeat both lists. Never emit the whole difference per line. |
| Remaining input details | `inp:<iid>:field`. One non-person address per input for kind, title, destination, dates, times, half day, remarks, till, filing, OIL answer, documents, CX, red box, Info only, LATE and availability. Includes edits through its row. |
| Leave War decision with input ids | iid and any iids, including a move, approval, back to bid or deletion without pl. One decision for its named pieces on its exact days. See §3.4. |
| Individual sign-off or clear | `sign:<role>`, one box per date and role. See §3.7. Signer's name differs from actor. |
| Publish or Unpublish | ver:publish or ver:withdraw in pl. One version address per day. |
| Cancel, reason or restore | `cx:<stored key>` in pl. One cancellation on that item, with the key's chain. Input CX already went through the input rule. |
| Warning hidden or flagged again | hide: or hide-row: in pl. Use the warning identity, including the person and both items where present. Treat the owner part separately. A real single owner can fold. A star or shared issue has no single owner. |
| Order | `order:<list identity>` in pl. The list kind, parent ids and sim kind where needed. The in-time box keeps its own key for a drag. |
| Named fields sharing a box | key with role, fly, wave, flag or info in pl. Use the pair. Wave title and kind edited as one composite count once. A jet's remark, MAIN/SPARE, Flies and red box are separate. |
| Person on schedule | Nonempty person key. Read from and to as stored person ids. Blank and the empty dash mean no one. Use §3.2. |
| Ordinary typed detail | Recognised box key, including callsign, label, mission, remark, role text, start, end, rally, brief, area, area time, stores, Traffic and in-times. One per anchored key. |
| Quals | sect quals, person sub and detail fld, excluding roster add. One per person and field on the date made. |
| No identified detail | One per original line id. Never group by blank key, common words, step or section alone. |

Last row includes a plan created or selected, a version loaded, Sort all, all sign-offs cleared, calendar notes and their people, day or event OIL Earn switches, a person's OIL switch, Leave War entries without an input address, grants, balances, grades, locks, postings, a roster add, a person's cleanup summary and any unknown kind. It also covers a template with no copies. A real person must have made the change. A system-only history marker has no viewer for whom it is new. A user command that loses its actor fails the audit.

## 3. Counting

### 3.1 Which days, which lines

1. Take the retained rows in history order. Use the current unit, viewer and loaded week's seven real dates. For each line compute unseen once, by the same predicate as the window. A seeded account can see all other people's retained lines as new. A later account starts at its access boundary. An existing cursor uses its ordered prefix and extra marked ids. Guard the empty key before isPersonKey, which accepts keys without a colon. No signed-in viewer means no news.
2. Index a row on D exactly when rowTouches says so. Use days if present, otherwise date through end inclusive. Union with wdays if present, otherwise wdate through wend. Never fill a hole or double a common date. Index originals by step and reversals by the steps they name. Do this in one scan of the loaded rows.
3. Within each date decide which originals contribute by §3.5. Call these the surviving edits. Keep the actual reason each is unseen. A later edit of yours does no filtering. Then decode addresses, pair moves and fold (§§3.2–3.4, 3.7). A detail counts once when its group is nonempty.
4. Derive the week from these groups (§6.1). Do not run the Undo test again on a larger set of days.

### 3.2 One person moving

The window has a useful shortcut for displaying a quick move. It needs neighbouring rows, the same day and actor, within 1.5 seconds, and a plain departure and arrival. Leave it there. A count also has to handle two replacements, the people on a meeting and a move made slowly.

* For each surviving person change make an off end for the old person and an on end for the new one. Keep date, person, place, source, step and order on each. A replacement can yield both. For an Undo reverse the original directions. Use stored ids, never the live callsign that elogVal prints. Match ALL only with ALL, ALL AVAIL only with ALL AVAIL. Never expand the crowd behind them.
* A cockpit seat, sim front or back, desk holder or manually typed Ground head is fixed. For a programme crowd, extras or sim passengers use the list and person. Ignore the slot number. Use the pure placeOf and isList grammar. An input's Ground head is part of the input's list. The request door must produce input membership lines. If any other route writes an ordinary person key for it, fix that writer at source before integration. No live set of input rows in the count.
* Match one off with one on for the **same person on the same day in different places**. First use ends from the same action, including absorbed steps identifiable together. Then use the remaining ends across actions, whoever made them. At each pass process in event order, breaking ties by original line order. Take the earliest unmatched opposite end at a different place, in either write order. Consume each end at most once. No elapsed-time limit. A same-list slot shuffle gives no move between lists.
* Join a pair by its two (place, person) ends. Join repeated touches to the same person at the same place, including a residual end at a place already in that person's move. A → B → C, a move by hand back to A, or adding Bane at A before moving him to B all give one connected move. Separate routes with no shared end stay separate. Different people never join through a move.
* **Only after that**, count the remaining changes of a fixed seat once by seat, including off followed by on. Do the same for a one-person handover within its own input. A residual crowd member counts by list and person. A bare seat never joins a move. Bane put on seat 1, moved to SODB, Ace put on seat 1 gives **2**. Swapping Bane and Hex between lists or occupied seats gives **2**. Changing a holder while moving the previous holder away likewise leaves the incoming person separate.
* Keep the contributing lines and both affected places even when a move counts once. Same-day only. A move to another date by separate seat writes is one on each date. Where the lines cannot establish intent, see §7.3.

### 3.3 New and deleted items

Collect the structural roots of **surviving** actions, even when the removal comes last. Under a matching chain take the outermost root, once. Treat one structural action naming several chains as one item, e.g. a formation and its first jet, or one AMT block inserted together. Map its named children to that root. A later deletion of the same root still counts once. A new wave owns lines added under it. A jet alone removed from an existing formation does not own the formation's start. A single-owner warning follows its row. A shared warning stays separate. A role answer follows its formation and wave even after removal.

A template counts once with only its own copied answers. Require the template marker and matching step. An answer changed later is independent. No plan switch or template erases preceding edits. Your own addition or deletion is never a folding root for someone else's work.

For a move touching a folded item, place the whole move under that item, keeping the other end for History and OG. If both ends belong to different new or deleted items, keep both item roots, put the evidence under both, add no third charge and never merge the items through a person. This is my reading of the two “once” rules.

### 3.4 Inputs

A filing or deletion that counts includes its people and edits. Otherwise one changed input is one, plus one per named membership change, paired across places as above. Two edits to one member are one. “Whose” alone is one handover. A meeting's changed time, title and remark give 1. Add Pike and remove Rune too and it gives 3. A shared filing for four gives 1. The same input routed through the schedule keeps its identity.

A Leave War action can re-file a leave under different ids. Treat the ids **on that action's line** as names of the one affected input group. Associate its own touched input details on that date. Do not infer links from similar names or from where leave stands now. A bare decision with no input id counts on its own. Treat a grouped decision's several pieces as one for that operation. This last choice is a reading.

### 3.5 Undo and Redo

Apply this to **each original line on each date**, even two lines from the same move. Only actual reversal lines covering that date and naming that step are events there. A missing event is absent, never evidence somebody saw it. Process the original then those events in saved order. A person's Undo acts on that person's own steps. Keep D148's refusals. A blocked press changes nothing.

| What the viewer has marked or already knew on this date | Rule for that original |
|---|---|
| No event known | If the last event is the original or Redo, count the unseen change. If it is Undo, cancel that ordinary change with its Undo. Both stay NEW in the list. |
| Original or any reversal known | If a later reversal is unseen, count the original's detail once using that reversal as the witness. If the last event is known, nothing remains from that sequence. A seen move followed by an unseen Undo and Redo gives 1, proposed Q3. |
| Publish followed by its Undo, both unseen | Count the version once, proposed Q5. Pulling a publication back clears signatures, even on parked plans. The Undo need not put the day back. |
| Unseen reversal with no original retained for this date | Count the reversal itself once as an unplaced line. Never cancel orphan presses by guessing from odd or even numbers. |

Known means acknowledged or predating access. Own sequences contribute nothing. A seen original supplies addresses only. It cannot become new by itself. The unseen reversing line supplies the reason. Use the newest unseen event in a contributing sequence for order. Preserve direction and all details, including two independent fields restored by one Undo. When the original was never known and the final event is Redo, use the original forward detail once. An explicit Unpublish is a hand change to the version, not Undo.

One reversal may name several absorbed steps. Apply it once per linked original, deduplicating repeated step ids. An unrelated date's step id in the same list does not trigger an orphan. Use the fallback once per otherwise unexplained local reversal, never once per missing id. A truncated group can lose detail (§8). In the ordinary complete history, the latest local event and whether any earlier reversal was known suffice per step and date. Each original supplies its own known bit. No replay of every line against every press.

**Writing the press.** Keep the actual coverage of each step's kept lines by original unit in memory for the life of Undo. Include both exact date sets or ranges, even after a week switch. Combine with the semantic days of its forward records before and after, by their own unit. Preserve the original filing home, including an edit made while viewing another squadron. Resolve undated roster changes by their dated lines. A sparse record must use its actual dates. No product of all units and all days. Emit one Undo or Redo line per continuous run per home, with the full reversed step ids. Compare these sets in the audit. A changed day lacking its original line is a writer fault, never a reason to omit the Undo too.

**Two checks.** Pike leaves a Tuesday–Wednesday meeting for a Tuesday meeting. Saber marks Wednesday. She knows the departure. Hex undoes the move. On Tuesday the unseen arrival cancels with its Undo, the known departure returns, **1**. Now take a move of a meeting from Tuesday to Thursday. Saber marks it, Hex undoes it, Saber marks Tuesday only, Hex redoes it. Tuesday has **1**, the week has **1** for the meeting. Computing one “seen” flag for the step would lose evidence.

### 3.7 Signatures and publication

Count the box named by an explicit sign or clear. Repeating a role on one day counts once. A later edit invalidating the signatures adds its own details, never four invented clears. “Sign-offs cleared” is its own action. A later signature never vanishes because its box is empty. A publication alone is 1. Your own publication adds zero and leaves other people's signatures alone.

**Q2 switch OFF.** Four unseen boxes and someone else's publish give **5**. Keep five lines. No speculative fold. If he chooses 1, add a final grouping only for that effective, unseen publication and its actual signings. Use the publication command's plan lineage and the exact originating sign events. First prove those links from line history, including creation of A/B by copying a day, clearing, re-signing, switching, withdrawal and Undo. Today's sign line knows the role and value, without a plan. A match by day, words, signer or latest role alone is unsafe.

If needed, return for approval of the identification before enabling that choice. A candidate to prove first is a structural plan marker in pl on the current sign, plan and version lines. Trace sign actions by (day, plan, role) in event order. On the first duplication let A inherit the original lineage, give B a copy with separate ownership. A copied signing is never consumed from its source by issuing the copy. Follow subsequent selections by stable id. Clear, re-sign, deletion and reversals change that lineage only as their real command does. At publication use the action ids still effective for that plan, then intersect with the viewer's surviving signing contributions. Do not absorb clear actions, copied ancestors still owned elsewhere or uncertain matches. Test sign A, switch to signed B, publish B, including the same signer on both. A's line must still count. Treat an inability to distinguish signatures on the approved examples as a block on the fold. Do not overload reversal steps or quietly add saved data. If provenance cannot be shown under D4073, leave separate groups and report the conflict. Group before merging repeated roles so an unrelated Plan A contribution survives even if its role also appears on B. A seen, withdrawn, undone or own publication folds nothing. Test separate plans before enabling it.

## 4. What stays and what goes

Keep the window's records, order, actors, units, row ids, input ids, steps, place and value fields, including pv for membership. Carry that reading from D4048. Use the existing fields to say which action the history already describes. No new saved counter, copy of the schedule, sign-off image, seen flag, bookmark field or index. Remove the history-only boxes field at changeover. Leave the actual sign-off records and their Undo protection alone.

Drop D4048's “one Undo, one acknowledgement” **across separate lines**. Carry D338(5) for a single shared line. One Monday–Tuesday run is one line, so pressing Monday clears it on both dates. Monday and Wednesday with a gap are two lines. Monday leaves Wednesday until its own line is marked. The week can mark both. This is my reading of D4047.

## 5. History writers

### 5.1 Lines to add or correct

Every quoted name below is a **placeholder only**. Every new line, changed listing, dot, bubble, item heading, accessible existing label affected or changed tap result **needs his look first**. Opus drafts the app's words. A fresh Fable reviews and adjusts them before he sees them. Show the real app at both sizes, including the opposite direction and Undo. No new public text is approved here.

All rows carry the real actor, time, permitted squadron, original command step and relevant ISO dates. “Old/new” means what the person changed, never an image of the day. Each successful real edit gets one line as specified. No line for a failed or unchanged attempt. The evidence below is from the source, for the host to reproduce through the controls.

| Id | Placeholder and record | Where and how |
|---|---|---|
| W1 | “Jet red box” · jet, off/on both ways | board lflag, fr key, pl flag |
| W2 | “Programme red box” · item, old/new state | pflag, ap programme name, flag |
| W3 | “Programme Info only” · item, old/new state | pinfo, same anchor, info |
| W4 | “Duty red box” · duty row, old/new state | drflag, dr role, flag |
| W5 | “Sim red box” · sim kind and row, old/new state | srflag, sr label, flag |
| W6 | “Ground red box” · manually typed row, old/new state | grflag, gr programme, flag |
| W7 | “Ground Info only” · manually typed row, old/new state | grinfo, same anchor, info |
| W8 | “Row moved” · item and list, old/new positions | board mvup/mvdn if invoked, shared path with W9. Never add buttons. |
| W9 | “Order changed” · item, list and old/new positions | rowdrag and applyMove. Waves, formations, aircraft, duty, sim, Ground, programme and notes. Exclude an in-time drag. |
| W10 | “Auto sort” · section, order changed or Ground returned to time order | sortsec. Wave includes formation and in-time effects. One line for that press, stating which changed. One for a real manual-mode reset even if positions agree. |
| W11 | “Calendar note moved” · note, former and new dates | Correct the existing noteLines moved line. Add wdate to its destination date. Keep from/to. No second line. |
| W12 | “Plan renamed” · which plan, old/new name | DraftsModal rename, after normalisation, current or parked. Address plan name by stable plan id. |
| W13 | “Plan deleted” · alternative removed and its name | DraftsModal successful delete. One for the plan, include its rename under the removal. Do not charge a second change for housekeeping on the survivor. |
| W14 | “Line added” · new formation and first aircraft under their wave | board addLine bridge lacks the normal gline call to logRow. Reuse that existing pattern if called. No second line on gline. |
| W15 | “Calendar day remark” · day, old/new words including add and erase | InputsCal setDayRemark, plan `dm:<iso>`. Emit from the committed record and include its ISO date in Undo. |
| W16 | “People reordered on calendar note” · note, who moved and old/new positions | movePuckPerson changes ordered ids with unchanged membership. One line for the swap or move into a gap. |
| W17 | “Calendar notes reordered” · day, note and old/new positions | movePlanSection. One per real change of the day's order, ignoring renumbering on other dates. |

W1–7 call markEdit without both values. logEdit returns early. Use its existing anchored translation and explicit field or an equivalently anchored action. A Ground row from an input already writes its own flag or info line through inputLines. Do not add a board copy. In the window and bubble explicitly name the field. Do not print bare “off → on” as a new remark, title or role. A key can now have its first gold History dot. Check all readers, including the pending line's author and jump target. Use the approved existing display of a non-cell action for order and plan management.

### 5.2 Order and calendars

W8–10 use one address per list across drags, nudges and section sorts. mv:ac within a formation means aircraft, across formations means the wave's formation order. A wave's combined sort is one press under the wave's order address. mv:it already writes the before and after in-time box. Keep exactly that one. sortInTimes currently calls markEdit without values. Sort all already has one action line. Never log its component sorts too. Ignore the automatic placement of a new wave and the scheduler's display-only panel arrangement.

For W15–17 use the actual calendar's unit, including the calendar edited while a different schedule is in view. Existing pp lines cover note creation, removal, text, moves between days and membership by set difference. They cannot tell a swap within an unchanged set or an order-only edit. Detect genuine relative-order changes of surviving notes on the same date, without charging an insertion or deletion too. A day remark and a day list's order have addresses. A note's ordinary unaddressed lines still count one apiece. Audit bulk cleanup for the summary and the actual dated removals.

### 5.3 Existing writers to protect

Cover text, accepted suggestions, seat edits, moves, cancellation reasons, input filing and approval, warning mutes, signs, blanket clears, Publish, Unpublish, loading a version, creating and switching plans, templates, Sort all, OIL Earn and ALL AVAIL, roster edits, Leave War decisions, postings, ledger, grades and locks. Check the callers too. The OIL setters alone are not proof of a missing line. The Board's act and the ALL AVAIL window write them. Keep the existing date and ownership rules. Assert that “Cleared … old clutter” in a user batch has a real actor. Keep system-only lines readable without counting them.

### 5.4 Identify an action without reading its words

Use pl on the existing publish and withdrawal lines in boundaryLines, on the note-public switch, and on template application and copied roles. For mission-role use the formation id already in sub. Carry the owning wave id in pl from the command's formation context, looking before removal if necessary. Use the command kind and provenance for copies. Never infer “copied” from a missing label. Identify the normal template line as one action even if no roles came with it. No need to mark a plan as a barrier. Keep place and value pairs on reload. W12–13 use a plan identity (rename by plan id, delete by that root), W15 a day remark, W16–17 an order identity (people by note id, notes by date). No new columns. If a genuine additional silent route appears in the audit, give it the same treatment and his look before enabling it.

## 6. What each person sees

### 6.1 Heading, Day details, clock and OG

* Draft on Edit Schedule, the Board and View-only Sched, including phone. Show the approved “N new” chip if positive, otherwise the quiet History clock where history exists. No empty count or plain “N changes”. Untouched day as drawn. Day details uses that same new number or no count. Keep the approved positions and heights.
* Published working copy. Pending first, with the heading's existing gold dot when there is news. Day details shows what waits without a competing new number. With nothing waiting use this same fresh result, proposed Q11. Never change pending, sign validity, issued content or the amendment marks. On View-only's issued face keep the clock alone opening All changes. A saved-plan or version look must not acquire the live count or OG.
* The picker's day dots use the day results. For the admin's week number combine **surviving groups**. Give each day group its own node. Link repeated occurrences of the same original contribution, including its person/endpoint distinction, and the same input detail or membership across dates. Use stable input ids and person ids, never a shared reversal id alone. A shared reversal of two independent details still gives two. A meeting moved on one line gives one for the week. Distinct seat changes on different dates stay separate. Count nonempty components. A fold on one date can unite components for the week, never erase the last one.
* A changed puck on a draft wears the plain white dotted OG. My reading for Q8 is that a fixed place with an unseen change keeps OG on the puck there even if you replace it. For lists match by person in that list, never a slot inherited by Viper. Keep both ends of the move for History. An empty place has no puck. For input membership use its id and the affected people, including those put on when filed. A filing today can have just a lead id and a presence value. Treat the filing as a row candidate. Exclude subsequent own additions when drawing by consulting the recorded membership changes on that input since filing. Never reconstruct identities from printed names or infer a new count from today's occupants. Resolve current key, occupant, presence and preview only when drawing. Do not put NEW on Saber's own change in a drawer.
* A member has the same rules and an independent bookmark. No admin clock is added to a member. A scheduler is an admin.

### 6.2 Window and button

**Q1 switch OFF.** “New to you” shows the number of new display lines. All changes counts the full display lines. One paired display line may appear under both items. Keep both groups, Who, the phone bar and the full record. The NEW predicate on each raw line is unseen **and** touches a selected date. A pair is new if either qualifies. The count of details never drives NEW or enables the button. Two unread lines may cancel in the heading.

If he picks matching numbers, replace only the number on that tab by the selected day or week result. Leave the list and the button tied to the qualifying lines. Show him the 0 above two entries and 2 above one Undo before he chooses.

On press take the distinct ids of just the qualifying raw rows represented by the displayed list, including folded groups. Guard against a stale unit, viewer or selection. Do not mark a context-only partner or an arrival after the displayed list. Advance the existing bookmark on success only. Recompute all surfaces together.

### 6.3 An input moves

Keep earlier details as context in All changes where the meeting now stands, including the existing related reversal context. A prior Tuesday remark can be read on Thursday without being NEW there. Thursday's button cannot clear that remark. Tuesday's line takes you to the meeting on Thursday if present in the loaded week. Keep the actual date test on input History bubbles. A gold History dot means history is available. It is separate from the heading's news dot. Keep existing navigation limits where no row in the loaded week is available. Neither the jump nor the contextual list feeds the count.

## 7. The two promises

### 7.1 Why no change is hidden

The proof is for in-scope user edits whose history is retained, correctly dated and ordered. §8 names the limits. It depends on the writer audit, including both dates, the correct actor, reversals and the effects of a multi-change save. A count cannot repair an absent line.

Take any such change by somebody else that is due to count. There is a line on the day. If still unread, it survives unless its own unseen Undo cancelled it. That exception is safe for an ordinary reversal because neither event was known and the operation was taken back. If the viewer knew the original or an intervening reversal, a later unseen reversal supplies a new reason even when the final value looks familiar. Publication's different after-effect is covered separately. A hand return never qualifies for cancellation. No edit of the viewer can remove this evidence.

Every surviving change produces an address, or its own line if none fits. Splitting a replacement preserves both ends. Pairing and folding keep the contributing ids and places in nonempty groups. They can reduce a number, never remove the last representation of an edit. The week is made only from those nonempty groups. Thus a day with a qualifying change has a positive result and at least one listed unseen line explaining it. The stronger test compares the membership of groups so that another positive change cannot mask an omission.

### 7.2 Why the button clears it

Each counted group needs at least one unseen **local** original or reversal. The window includes every such row by the same date test, even when no current place remains. The button marks their union, not just a group's lead line. An acknowledged prefix cannot pass someone else's unlisted unread row. The extra set covers marked rows beyond a gap. After a successful press, for this viewer and selection, no original or reversal in that history remains unseen. No group can form, even from a known original. Pairing, folding and the week operation create no evidence. Therefore the count is zero. Another viewer, another squadron, pending changes and All changes are untouched. A refusal or a later arrival is outside this proof.

### 7.3 Where a positive number can read high or low

Compared with what a person might count, including pending or the window. These are the known differences. The zero for a wholly unseen ordinary Undo is intentional (§3.5). Lost history is a separate limit, never excused as rounding.

| Example | Number and reason |
|---|---|
| Time typed back, crowd member out and back, CX restored, a warning shown again, an input moved back, a row or input added then removed | 1 above a quiet pending list. A hand return counts, D4073. Same for publish and manual withdrawal on one version address. |
| Your overwrite, return, deletion or publication after their edit | Their 1 stays though you acted last. Their four signatures can remain 4. D4074, Q6. |
| Seen move then unread Undo and Redo | 1 though the move stands again. Q3 reading of D4073. |
| Publish undone, neither seen | 1 version though nothing went out in the end. Cleared boxes, Q5. |
| Sign, clear or re-sign the same role | 1 box despite several presses. A later edit plus that box gives 2. Four boxes plus blanket clear give 5. D4049, D4073. |
| Four signatures plus publication | 5 until Q2, four above the proposed single issue alternative. D4049, D3957, D4073. |
| OIL off/on, two award corrections, two unaddressed calendar actions, repeated plan switches, two Sort alls | 2 even if one thing changed. A line with no address counts once each, D4073. |
| Bulk cleanup and dated removals | Summary once on its own day plus each recorded removal on its date. Reading of D4073. |
| Fixed replacement, one-person handover, or crowd replacement | 1 in a seat or for “whose”, 2 in a shared list. Q10, D113 and D736 by analogy. |
| Two unrelated placements that look like a slow move, repeat visits through one place, identical placeholder pucks | 1 instead of two possible intentions when paired or joined. Lines give person and places, no unique journey, §3.2 reading of D109. A partial mark can leave two disconnected routes instead of one. |
| Two separate rows added and a move between them | 2 roots and no third move. A move into one new item can read 1 for both. §3.3 reading of D4073. |
| New wave and lines, AMT block, formation and jet, deletion with Blue/Red or a single-owner hide, template with copied answers | 1 including children. Q9 reading of D4073. A shared hide stays independent, so a deletion plus that hide gives 2. |
| Changed start and remark | 2 on a typed row, 1 on an input, plus people. D3956, D736. Grouped Leave War pieces can read 1 for several ids, §3.4 reading. |
| Several in-times, stores, Traffic lines or wave settings edited in the same box, repeated changes to one list order | 1 per recorded box or list, §2 reading. In-time drag and a wave sort use different addresses and may give 2. |
| Two plans share an address, such as a role or a copied row id | Same detail can read 1 across plans. Separate unaddressed plan actions still add one each. §3.7 reading, no invented plan identity. |
| One slow move, or a meeting move over two membership lines | 1 over 2 listed lines. Conversely one Undo restoring two boxes gives 2 over 1 listed line. D109, D3958, D4073. |
| Shared dates, split runs and overlapping input folds | 1 week group can stand for several day counts, even two separate Undo lines on one input. A day-only press may leave another run. D338(5), Q7. |
| Part of a group falls outside retention | A surviving unmatched reversal gives 1 per line. It can represent several lost details, or several presses can read high. §8, conservative reading of D4073. |

## 8. Limits

**2,000 lines.** The browser loads up to the newest 2,000 in the selected history. An unseen line outside it can disappear from both list and number. A missing source cannot be reconstructed. Clearing history likewise removes evidence. D56 does not justify a new loss. No migration of prior demo data. Document the limit. At the database step request the unread rows for the selected dates **and** the earlier sources and event links needed to interpret them, including a seen original for an unseen Undo. Fetching only rows newer than a bookmark would lose those addresses.

**Order.** Today the cursor uses time then line id. Check a local tie across reload and a clock moved backwards. Maintain increasing order at local write, including a new page id behind an earlier one. A later arrival from a different clock behind a cursor cannot be made safe by the counter. Use store-assigned sequence and matching bookmarks at the database step. No claim of cross-device ordering today.

**Quals.** The change is dated the day made, D338(7). It is not charged to every day on which a puck might change. Pending remains independent. Derived flags, display preferences and background maintenance do not themselves create user edits.

## 9. Phone cost

One history scan per changed input to the calculation. Build the extra-id Set once per cursor revision, share it across heading, window and mark, then use membership lookups. Index original lines and reversal references by date and step, keep last event and known-event summaries. Use bounded work per recorded field, date membership and reference, plus deterministic queue operations for ambiguous moves. No all-pairs scan, long-range day expansion in the reader or repeated scan per puck. Count payload size too, including repeated member lists.

Cache by history revision, unit, viewer, access boundary, seen revision and week. Bump on keep, eviction, clear, load, sweep, rollback and in-place remap. Discard parsed keys with that revision. Neither next plus length nor object identity suffices. Bind rendering and All context separately from this pure result.

Test empty history and 2,000 lines with (a) empty cursor, (b) oldest Monday unread and the next 1,999 Tuesday lines marked via Tuesday's actual button, (c) long reversal and membership histories. Verify the hole and extra length before timing. At phone widths 390 and 402 compare like production runs before and after, cold computation, window open, marking, warm draws and puck paints. Record machine, browser, throttling at 4× and 8×, median and high percentile. Distinguish emulation from a phone. Use work counts as the automated gate, not a brittle 15 ms cutoff. No speed measurements were made in this revision.

## 10. What he decided and what I read into it

| Decision | Authority and boundary |
|---|---|
| Details others touched, history only, no extra saved state. Hand returns count. One new or deleted item. One per unnamed line. Close every missing writer. | D4073, 15 Dec. Supersedes the old comparison, narrows D3461 and D3462 of 9 Dec and the earlier hand-return treatment in D118 and D338. |
| Your later action never marks another person's work seen, even on the same detail | D4074, 15 Dec, replaces D3955 of 12 Dec. It narrows D4049 and D4073 of 15 Dec and D3466 of 11 Dec. A put-back you make adds nothing of its own. D3954 still covers another person putting your work back. |
| Each change on its original day, sign-off remains news when cleared | D4049 as narrowed. D4073 keeps one per sign-off box. |
| A move once, swap twice, meeting once plus people, input and row together | D4073, D109, D736, D3956. D113 distinguishes fixed seats and crowds for pending. |
| Cancel an unseen change with its own unseen Undo. Another person's Undo or Redo of work you knew counts. | D3462, D3466, D4073. See Q3 and Q5 for the two compound cases. |
| Button only, each viewer, all qualifying lines in scope. Members too. | D4047, D4074, D338, D3466. One shared line clears everywhere. |
| Pending first, then new, then History. Approved clock and chip, issued exception, panel, dotted OG. | D3501, D3502, D3959, D3960, D3962, D3964, D172. Preserve D3493, D3496–98 and D3961. No heading redraw here. |
| Publish alone 1. Tab counts lines pending another answer. | D3957, D3958, D4073. Neither decides Q2. |
| People and timing of checks | D4070, D4075 for this revision, D2441 for words, D1625 for his look. |

**My readings, not his decisions.** Q1–Q12 below identify the screen choices and interpretations. The address grammar, extending existing place meanings, keeping pv, the pairing tie-break, parent ownership, one-group treatment of a multi-piece decision, calendar order, what a retained orphan can tell us and week deduplication are design choices. Counting a publication as unread until the button follows D4047. Matching site and person at paint time to draw OG is outside the count. I read “save nothing extra” as permitting the requested history lines and precise identification on those lines, never a new field or saved comparison. If a reader finds an additional behaviour choice, hold that part for the host. Do not silently turn it into a rule.

## 11. Cases for the tests

Saber looks. Hex acts unless named. Other history is excluded from the figures. A quick seat move is one displayed line, under both items. An input move can have two membership lines. New and All below count display lines with Q1 off. Heading is the fresh result, including on the working copy if pending takes its place. Zero means no new count. Pending is an independent comparison with the issued day. M is a reported measurement in D4073, R a pending rule, “check” means measure independently, and — means no comparison here. These are expectations for tests, not claims of a run.

| # | Action | Pending | Heading | New | All |
|---|---|---|---|---|---|
| 1 | Add programme row, start, end, pilot, remark | 1 M | 1 | 5 | 5 |
| 2 | Existing row, start, pilot, remark | 3 M | 3 | 3 | 3 |
| 3 | Start 09:00 → 10:00 → 09:00 by hand | 0 M | 1 | 2 | 2 |
| 4 | Bane MET → SODB | 1 R | 1 | 1 | 1 |
| 5 | Then drag him back | 0 R | 1 | 2 | 2 |
| 6 | Instead Undo, neither seen | 0 R | 0 | 2 | 2 |
| 7 | Mark move, then Hex undoes | 0 R | 1 | 1 | 2 |
| 8 | Mark both, then Hex redoes | 1 R | 1 | 1 | 3 |
| 9 | Mark only move, then Hex undoes and redoes | 1 R | 1 Q3 | 2 | 3 |
| 10 | Swap Rune and Tally in occupied seats | 2 R | 2 | 2 | 2 |
| 11 | Rune off a seat, Tally on it separately | 1 R | 1 | 2 | 2 |
| 12 | Bane off MET, then Ace off the place he slid into | 2 R | 2 | 2 | 2 |
| 13 | Bane off the crowd, Saber adds Viper at the reused slot | — | 1 | 1 | 2 |
| 14 | Re-time and edit a meeting remark, one save | check | 1 | 2 | 2 |
| 15 | Re-time, add a man | 2 R | 2 | 2 | 2 |
| 16 | File one meeting for four | 1 R | 1 | 1 | 1 |
| 17 | Hex changes input start, Saber changes end | — | 1 | 1 | 2 |
| 18 | Hex changes start, Saber overwrites the same start | — | 1 | 1 | 2 |
| 19 | Tuesday remark, Saber moves meeting to Thursday | — | Tue 1, Thu 0 | 1, 0 | 2, 2 Q4 |
| 20 | Sign four separate boxes | — | 4 | 4 | 4 |
| 21 | Sign and clear CUR CK | — | 1 | 2 | 2 |
| 22 | Four signed, then published | — | 5 Q2 off | 5 | 5 |
| 23 | Mark four signatures, then publish and Undo | — | 1 Q5 | 2 | 6 |
| 24 | Select a different saved plan | check | 1 | 1 | 1 |
| 25 | Programme red box on | check | 1 | 1 | 1 |
| 26 | Drag a programme row twice in its list | check | 1 | 2 | 2 |
| 27 | Tally SODB → MASS BRIEF, Saber replaces him with Viper | — | 1, both places | 1 | 2 |
| 28 | Hex moves Tally, Saber moves him back, unseen / marked first | 0 R | 1 / 0 | 1 / 0 | 2 |
| 29 | Saber moves Tally, Hex puts him back | 0 R | 1 | 1 | 2 |
| 30 | Hex edits remark, Saber deletes the row | — | 1 | 1 | 2 |
| 31 | Hex signs four, Saber publishes | — | 4 | 4 | 5 |
| 32 | Hex signs four, Saber marks them, Hex publishes | — | 1 | 1 | 5 |
| 33 | Sign four then use “Sign-offs cleared” | — | 5 | 5 | 5 |
| 34 | OIL Earn item off then on | check | 2 | 2 | 2 |
| 35 | Add then remove row by hand | 0 R | 1 | 2 | 2 |
| 36 | Cancel then restore by hand | 0 R | 1 | 2 | 2 |
| 37 | Bane added at seat 1, moved to SODB, Ace added at seat 1 | check | 2 | 3 | 3 |
| 38 | Two existing shared meetings, transfer Pike | check | 1 | 2 | 2 |
| 39 | Answer Red, then delete the wave | check | 1 | 2 | 2 |
| 40 | Day template with two copied answers | check | 1 | 3 | 3 |
| 41 | Drag two distinct in-times into reverse order | check | 1 | 1 | 1 |
| 42 | Hex makes notes public, Saber edits text | — | 1 | 1 | 2 |
| 43 | Hex adds night setting, Saber types label back | — | 1 | 1 | 2 |
| 44 | Hex extends meeting to Monday, Saber extends end to Friday | — | Mon 1, Fri 0 | Mon 1, Fri 0 | Mon 2, Fri 2 with context |
| 45 | Hex changes Friday start on B, Saber selects A, edits start, selects B | — | 1 | 1 | 4 |
| 46 | Hex signs on A, Saber selects already signed B and publishes | — | 1 | 1 | 3 |
| 47 | Change two independent boxes in one step, mark, Undo | check | 2 | 1 | 3 |
| 48 | One calendar note moved Tue → Thu | — | 1 each, week 1 | 1 each | 1 each |
| 49 | Change start, Saber overwrites and undoes her own edit | — | 1 | 1 | 3 |
| 50 | Mark a move Tue → Thu, Hex undoes, mark Tue only, Hex redoes | — | 1 each, week 1 | Tue 1, Thu 2 | Tue 3, Thu 3 |

Repeat the matrix with a member looking, using an admin for scheduler actions and another person for edits wherever the member cannot make them. For a member's own edit use an allowed input. In the seeded example of the old unit test the move, Pike out after being put on by hand, and the time now give 3. T-C3, Saber herself puts Bane back on a crowd after Hex takes him off, gives 1 before marking and 0 if she marked first. T-S5 is case 45, a control to check. T-N1 tests each unaddressed kind in §2 individually. T-K4 pins disappearance from both surfaces when the oldest unseen entry falls past the cap.

Also require the split Pike case of §3.5, consecutive versus separated runs, one move over a long pause, crowd swap, a new wave plus three added lines, separate text and audience edits by Hex, multi-day leave with gaps, a member's own cursor and later access. For every W route check the window, count, press, Undo, Redo and reload where available. For cases 27–30 check every intermediate state, including after a partial mark, and the two local places independently. A person deleted from a row cannot carry a puck tag. After each successful press check the selected count is zero.

## 12. Questions for the owner

For the host's question rounds. Each asks one thing. Show the worked cases on the real app with the proposed changes marked before seeking approval. Recommendations here are mine. Q1 and Q2 remain off. Hold any disputed reading before building that behaviour.

**Q1. Should “New to you” keep counting the entries it lists?** At handover Hex has added Tuesday's row and filled four boxes. Saber sees “1 new” and five entries. I recommend **keep 5**. Matching the heading would also mean showing 0 over two unread entries after a change and Undo. He leaned toward grouping. This keeps the item groups either way.

**Q2. Should four unseen signatures followed by someone else's publication read 5 or 1?** Hex signs all four and publishes Monday while Saber is away. I recommend **5**. She can account for each box and the publication. A quiet issue after she marked the signatures reads 1. Choosing 1 for both would combine only the signatures used to publish.

**Q3. Should Undo followed by Redo still count after you marked the move?** Saber marked Tally's move before lunch. Hex undoes and redoes it while she is away. I recommend **1 new**. She knew the move and missed both later actions. Both entries stay visible.

**Q4. Should the meeting's earlier entries stay in All changes where it is now?** Hex adds a Tuesday remark. Saber moves the meeting to Thursday. I recommend **yes**. Thursday shows the remark for context, Tuesday alone says “1 new”. Tuesday's entry takes her to Thursday.

**Q5. Should an unseen publication and its Undo still read 1?** Saber saw Friday's four signatures. Hex publishes and immediately undoes it. The boxes are empty when Saber returns. I recommend **1 new** so she knows to check them.

**Q6. Should your own publication leave other people's signatures new?** Hex signs four boxes. Before marking them, Saber publishes. I read his latest decision as **yes, 4 new**. She added no new entry for herself. This is separate from Q2.

**Q7. Should one press clear just the Undo entries it lists?** Hex undoes a change Saber saw on Monday and Wednesday. Monday's press leaves Wednesday at 1. An Undo covering Monday and Tuesday together has one entry, so Monday clears both. I recommend **yes**, follow the entries shown.

**Q8. Should OG stay on a fixed seat when you replace its occupant?** Hex puts Tally in a seat. Saber replaces him with Viper before marking it seen. I recommend **yes**, keep OG on that seat's puck. In a crowd Viper does not inherit Tally's mark merely by sliding up the list.

**Q9. Should a new wave and all the lines added under it count once?** Hex adds a wave and then three lines before Saber returns. I recommend **1 new** for the wave. She can open it to read every entry.

**Q10. Should replacing one person in a crowd count twice?** Hex drops Ace onto Bane in a programme crowd while Saber is away. I recommend **2 new**, one out and one in. A fixed seat with a different holder reads 1.

**Q11. Should the same count apply to a published day's working copy?** After Monday goes out, Hex changes a time and types it back. Nothing is pending. I recommend **1 new** for Saber on the working copy. The issued face keeps its clock.

**Q12. Should changing the sole person on an input count once?** Hex hands Ranger's one-person meeting to Pike before Saber returns. I recommend **1 new** for the handover. This is the one “whose” entry. Adding or removing people on a shared meeting still counts each person.

> # One question for Astra: is the whole approach to Undo right? (chat 603, 27 Dec 26)
> Begin by quoting this brief's first line and its last sentence, and the copy's commit line.  
> `3eff09b6 copy` — export of `8f70903c3d` as supplied.  
> **1. Sound except for deciding which changes can still be undone or redone.**  
> **4. Keep the foundation. Build D4590 before going live, with D4613’s fallback. No wholesale redesign.**

## 1. Why the same kind of fault keeps coming back

The good part is worth keeping. Raptor remembers who changed what, keeps related changes together, checks permission again and can refuse the whole reversal without leaving half of it saved. Undo itself already makes a new, recorded change. [Undo 442–459, 1100–1135](raptor-port/src/undo/timeline.ts#L442) · [Saving 313–354](raptor-port/src/command/commit.ts#L313)

**The mistake was promising independent Undo on each squadron for things the squadrons share.** D2593 puts a change on the squadron where it was made. A man's rights, sign-in and callsign can affect several squadrons.

To reconcile those promises, the app tries possible future presses to discover what would let today's press succeed. It limits how far it looks and sometimes checks several presses as though they were one. Neither guarantees the right answer. Increasing the limits will buy another version of the same problem. [Undo 1264–1344](raptor-port/src/undo/timeline.ts#L1264)

There is a second mistake. Redo survives a new change if the two appear to touch different records. Different records can still describe the same day or overlapping leave periods.

**I reproduced all four cases below using the app's code in memory.** The explanations come from reading the indicated lines.

FIND 1 | TODAY | Saber (master admin) ; Admin → Users ; on 142 end Hunter’s Plan of 149, give it back on 149, return to 142, Undo.

A vague refusal. Undo on 149 followed by Undo on 142 succeeds. Tried together, the two Plan changes cancel out, leaving a notice the app refuses to remove. [Undo 1323–1328](raptor-port/src/undo/timeline.ts#L1323) · [Permissions 5176–5180](raptor-port/src/state/perms.ts#L5176)

FIND 2 | TODAY | Saber (master admin) ; Edit Schedule, 142 ; change Monday’s note twice, Undo, sign and publish Monday, Redo, Undo twice.

Both presses refuse. Undo orders the note by when it came back, while publishing judges it by when it was first written. [Undo 485–490, 952–957, 1207, 1449](raptor-port/src/undo/timeline.ts#L952)

FIND 3 | TODAY | Saber (master admin) ; Leave War, 142 ; create January–June 2028, Undo, create April–September 2028, Redo, reload.

Both periods initially stand. The second disappears on reload, although still saved. Redo bypasses the ordinary overlap check. [Leave War 1003–1007, 1594–1599, 6908](raptor-port/src/leavewar/state/store.ts#L1594) · [Redo 693–702](raptor-port/src/state/undo-wire.ts#L693)

FIND 4 | TODAY | Saber (master admin) ; 142 ; write Monday’s note, give Ranger View of 149, archive Ranger, Undo twice.

Both presses stop at View. The unrelated note is unreachable. Archive cannot be undone under D350, yet the refusal keeps its place. [Undo 599–605, 980, 1381–1385](raptor-port/src/undo/timeline.ts#L980)

## 2. Is D4590 the right cure?

**Yes, provided the search goes.** Once an access change on 149 permanently ends earlier access Undo and Redo on 142, the app need never work out a route back through those changes. Looking elsewhere ends nothing.

The surprise is substantial. Add 150 from 142, then correct an unrelated man's callsign on 149. Even if you undo that correction, you cannot undo adding 150. There is currently no other way to remove it.

D4590's **other half** cures cases 2 and 3 by ending Redo after genuine new work on that squadron. Publishing must also end Redo for that day's changes. Even editing Tuesday costs you Monday's Redo.

It leaves case 4, the need to protect newer work on the same person, and D4249's check that a squadron is empty before removing it. An ended change must still protect what it saved. Ordinary Quals ticks must not count as access changes merely because they share a person's record. [Undo 1248–1249](raptor-port/src/undo/timeline.ts#L1248)

## 3. Would a different whole be better?

| Approach | What you gain and give up | Work and risk |
|---|---|---|
| **D4590 as ruled** | Keep each squadron's arrows. Remove the search and unsafe Redo. Lose earlier access reversals. Fits D4611. | Medium, high risk around shared rights and accurate explanations. |
| **No access Undo** | Always correct access by hand. Removes the entire access reversal problem. Loses even immediate corrections and removing an empty new squadron. Changes D350, D4249 and D4590 unless temporary under D4613. | Smaller, still significant risk keeping ordinary Undo safe. |
| **One time order across all squadrons** | Always reverse the latest change. Removes competing orders. Yesterday's unrelated work on 149 may have to go before today's mistake on 142 can be reached if 149 was edited last. Overturns D2593, D4248 and D4590. | Medium to large, high risk of confusing people about what they are changing. |
| **Write the opposite ordinary change** | Giving Plan becomes taking Plan away; creating leave uses the normal checks. Less danger from restoring whole records. Still needs ordering, permissions and linked effects. Counting each reversal as fresh work would destroy Redo under D4590. | Very large, highest risk. Every kind of change needs a trustworthy opposite. |
| **My alternative — keep D4590, restore only what changed** | Undo a qualification without putting back an old callsign. Check the resulting change against the ordinary rules. Keep linked effects together. Preserves the rulings where safe. | Large, high risk, but can be introduced one kind of change at a time. |

## 4. My recommendation

**Give D4590 its one try.** Decide what this press can safely do now. Remove the search. Explain an ended change once, then let the next press reach older independent work. Keep the approved grey-arrow explanations.

Before going live, case 2 must be closed even if access Undo is switched off. Cases 3 and 4 are older faults and do not independently hold this build under D4613.

Keep the agreed one full check, one fixing round and one short check. If serious access faults remain, switch off access Undo and Redo with the explanation. Keep ordinary Undo working. Put any other serious new failure to the owner or disable the affected action.

After launch, introduce narrower reversals where restoring whole records causes real trouble. **I would not replace Undo across the app.**

## 5. What I did not check

Rulings: None made in this review. No files changed. Neither independent design encountered.

Not checked: Real screens, phone behaviour, browser storage, Tracker presses, shared-database operation or performance. I supplied the sign-offs in code and reloaded Leave War from memory. The longer search failures were read from the seven reports, not rerun.
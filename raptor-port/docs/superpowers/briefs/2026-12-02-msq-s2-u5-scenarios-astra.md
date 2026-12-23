Model: GPT-6 (Codex); the exact model ID is not exposed to me in this session.

Read: the scenario brief; build brief and its overriding answers; reports 0, A, B1, B2, C and D; the named rulings; the question drawings and their report; the named earlier drawings; the changed page, list, filter, posting and styling code; the test cast and sign-ins; the platform and access guidance; U4’s format and world-building instructions; and the walk lessons. No file named `*u5-scenarios*` was opened. **My reading filter failed and exposed part of the excluded handoff block, so I cannot claim the requested handoff blindness.**

These are proposed scenarios, not executed checks. No files changed. Rulings: none.

A01. **Build and verify the starting world**  
**Signed in:** Saber; both—desktop 1536 wide at 125%, and phone 402 wide with touch. These sizes apply wherever “both” appears below.  
**Set-up:** In Admin → Squadrons, make 150 with Kestrel as its first admin. Pick 150; use “+ Add a person” to add Mako, initials MK, Pilot, CAT C, sign-in `mako`, Role Admin. Set Kestrel’s access to 150 to None. On 142, give Hunter Plan of 149 and View of 150; give Ranger View of both. Use the test browser’s starting day, 15 Jul 26. People take turns by signing out and in, in one tab. Each independent case starts from this position, rebuilt or returned to through app controls; permanent-delete cases run last in their world.  
**Presses → EXPECTED:** Open each page and clear its search and Filter. “People · 61” on 142, “People · 10” on 149, “People · 1” on 150. No Outgoing, Incoming, Archived or waiting request. “Nobody is waiting for access.” appears. Check the six named people and their sign-ins on their own pages. Mako is CAT C, matching the test world rather than U4’s illustrative CAT B.  
**Checks:** Brief’s cast and ordinary-control limits; test world; U4’s world-building route.  
**Lessons:** 1, 25.

A02. **Who can reach Users on each squadron**  
**Signed in:** Saber, Hunter, Kestrel, Mako, Ranger and Osprey in turn; both.  
**Set-up:** A01. Close work before changing person.  
**Presses → EXPECTED:** Use the squadron picker and ordinary navigation. Saber reaches Admin → Users on 142, 149 and 150. Hunter reaches it on 142 and 149; his View of 150 does not give him its Users page. Kestrel reaches 149’s Users; Mako reaches 150’s. Ranger has no Users page on 142 or either squadron he views. Osprey has no Users page on 149. A previous admin’s groups, counts, search results and open editor must not remain visible after signing in as a member. For any refusal or unavailable destination whose wording is not specified, **RECORD exactly what it says**.  
**Checks:** D2625, D2629, D2730; app roles, not database enforcement.  
**Lessons:** 1, 10, 22, 33.

A03. **Read the three pages before touching anything**  
**Signed in:** Saber on all three pages; Hunter on 142 and 149; Kestrel on 149; Mako on 150; both.  
**Set-up:** A01; no search or ticks.  
**Presses → EXPECTED:** On 142, “People · 61”, then the open “From other squadrons” heading without a count and “Nobody from another squadron plans or views 142.”; no View only. On 149, “People · 10”, then open “From other squadrons · 3”: Hunter and Saber, in that order, followed by closed “▸ View only · 1 person”, containing Ranger when opened. On 150, “People · 1”, then “From other squadrons · 3”: Saber, followed by closed “▸ View only · 2 people”, containing Hunter then Ranger. The other-squadron folds follow: 142’s count 61, 149’s 10, 150’s 1, omitting the page’s own squadron. Open and close every available fold. No person from the block stands in People.  
**Checks:** D2641, D2650, D2652 N3–N4/N13; brief R1–R3.  
**Lessons:** 1, 9, 17, 25.

A04. **The foreign row stays short, whoever reads it**  
**Signed in:** Kestrel, Hunter and Saber on 149; Mako on 150; both.  
**Set-up:** A01.  
**Presses → EXPECTED:** Open Hunter, Ranger and Saber wherever each reader may. Foreign rows show callsign, grey home number outside the home fold, seat, CAT, role in words and the right on this page. They show no sign-in, sign-in/roster dots, posting tag or held-posting explanation. Their editor has only this page’s access line and its permitted actions: no sign-in box, Role box, Suspend, Enable, Archive or Delete. Under “142 · 61 people”, the heading supplies the number, so the row does not repeat it. Hunter’s own row says “you” and cannot open, in either copy. Saber’s own foreign row is likewise protected. Kestrel opening Saber sees “149 Full access”, without None/View/Plan choices. **SHOW HIM:** the inherited Save button with nothing to save; press it and record its result.  
**Checks:** D2625, D2629, D2652 N4, D2730; short-row contract and the recorded master-admin Save reading.  
**Lessons:** 1, 12, 23, 32, 33.

A05. **Everyday add, give sign-in and edit—on each page**  
**Signed in:** Hunter on 142, Kestrel on 149, Mako on 150; repeat as Saber; both.  
**Set-up:** A01, independently for each page. Use a new person called UfiveOne.  
**Presses → EXPECTED:** Open “+ Add a person”; fill callsign, initials, Pilot and CAT C, leaving sign-in blank. Cancel, reopen and confirm the cancelled values were not saved. Fill again and press “Add person”. People increases by one—62, 11 or 2—and UfiveOne has “no sign-in”, a grey sign-in dot and a green roster dot. Open him, expand and collapse “What each role allows”, enter `ufiveone@mail`, choose Member and press “Give sign-in”. Reopen: the sign-in and member role are present. Change the sign-in, Cancel, reopen: the saved name remains. Change it again and Save; reopen and sign in as that person to verify the saved result. Suspend, check the sign-in cannot resume its old access, then Enable and verify access returns. Counts and group membership do not change merely through Suspend or Enable.  
**Checks:** One-door contract; D2625, D2730; brief’s plain-user round.  
**Lessons:** 3, 12, 14, 17, 23b, 25, 33.

A06. **Answer requests without the search hiding them**  
**Signed in:** New applicants, then the page’s own admin; repeat on 142, 149 and 150; both.  
**Set-up:** Through “+ Add a person”, make UfiveRoster without a sign-in. Through the sign-in screen’s “Request access”, submit three requests to that squadron: one asking as UfiveRoster, one as UfiveNew and one as UfiveRefuse. Sign out between applicants.  
**Presses → EXPECTED:** Type `zzqq` and tick Personnel. “Waiting for access” still shows all three requests, with their sign-ins and Give access/Refuse controls; beneath it, one “Nobody matches.” for the searched lists. Open Give access; switch “On the roster” → “New person” → back, open and close its picker, then Cancel. Reopen and link the first request to UfiveRoster: one existing person gains the sign-in, with no duplicate roster row. Approve UfiveNew using a future “Post in” date: one Incoming row is added; the person is not also in People. Refuse the third: its request disappears and no person is added. Other squadrons’ requests never appear here. **RECORD exactly what each receipt says.**  
**Checks:** D2647, D2652 N13; waiting-list contract; brief’s ordinary-control setup.  
**Lessons:** 1, 3, 12, 14, 16, 19, 25.

A07. **Archive, rename, restore and delete through the everyday door**  
**Signed in:** Hunter on 142, Kestrel on 149, Mako on 150; both.  
**Set-up:** Independently add UfiveOne with a member sign-in on each page.  
**Presses → EXPECTED:** Archive him. People returns to its starting count; “▸ Archived · 1” appears. Open it and his row. Change the callsign to UfiveReturn; press “Save name”: he remains archived. Change it to UfiveBack, choose a future Post in date and press “Restore as UfiveBack”. Archived disappears; “Incoming · 1” contains his full row, and People stays at its starting count. His sign-in works before the post-in date; the displayed note distinguishes that from when the Leave War counts him. Reopen, press Delete once, then Cancel: he remains. Reopen and confirm the two-press delete: Incoming disappears, no Archived row remains and the old account no longer gives access. **RECORD exactly what the receipts say.**  
**Checks:** One-door archive/restore/delete contract; D3081–D3082; brief’s everyday tasks.  
**Lessons:** 1, 3, 14, 16, 17, 19, 25, 33.

A08. **A Plan holder cannot give Plan or make the squadron’s admin**  
**Signed in:** Hunter, then Kestrel and Saber on 149; both.  
**Set-up:** A01. Give Mako Plan of 149 as Kestrel, then return as Hunter.  
**Presses → EXPECTED:** Hunter opens Mako’s foreign row: he cannot lower or end its Plan; the explanation reads “Only 149's own admins or a master admin can give or end Plan of 149.” Hunter can give or end View for an eligible foreign member, but cannot give that member Plan; “Plan is for admins only.” applies. Open Osprey’s own row and the add/request forms: making a 149 admin is unavailable, with “Only 149's own admins or a master admin can make an admin of 149.” Kestrel and Saber can perform those permitted admin actions. Attempt to remove Kestrel as the last own admin: the refusal must name Kestrel and 149, with the appropriate “Make another…” or “Only 149's own admins…” ending for its reader. No partial change saves.  
**Checks:** D2730 Q8/Q10, D2806, D2816, D306.  
**Lessons:** 1, 16, 23, 32, 33.

A09. **Save a changed right from either copy**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** A01. Run each change once from the block and once from the open 142 fold, restoring the starting right between runs.  
**Presses → EXPECTED:** Hunter: choose View, then Save. “From other squadrons · 3” remains; Saber is its only named row; “View only · 2 people” contains Hunter and Ranger. Choose None and Save: block count becomes 2, with Saber and “View only · 1 person” for Ranger; Hunter remains available under 142. Give Hunter Plan again: block count returns to 3, with Hunter then Saber. Give Mako View from the 150 fold: block count 4, View only count 2. Raise Mako to Plan: named rows Hunter, Mako, Saber; View only count 1. End his right: return to the starting counts. Reopen after each save; the saved choice, not a discarded draft, is selected.  
**Checks:** D2641, D2652, D2730; brief R2/R8.  
**Lessons:** 1, 3, 17, 25.

A10. **Suspension, archive, demotion and master access change membership differently**  
**Signed in:** Saber, then Kestrel and Mako; both.  
**Set-up:** A01; independent branches for each ending.  
**Presses → EXPECTED:** Suspend Hunter on 142, then inspect 149 and 150: he remains a named Plan holder on 149 and a View holder on 150, with unchanged block counts and no suspension detail exposed there. Enable him. Archive him on 142: he leaves both foreign blocks; their counts become 2. Restore him: neither right returns automatically. Separately, make Hunter a member: his Plan of 149 ends, so 149’s block becomes 2; his surviving View of 150 still places him under View only. Separately, make Hunter a master admin: each foreign block still counts him once; 150 now names Hunter and Saber above “View only · 1 person” for Ranger. His foreign editor reads Full access. **SHOW HIM:** the builder’s reading that a suspended foreign master remains named in the block; exercise with a second master so no last-master protection is bypassed.  
**Checks:** D2641, D2730, D2311; brief R2 and Pass 0’s membership reading.  
**Lessons:** 1, 10, 25, 32, 33.

A11. **Search finds each foreign person once**  
**Signed in:** Kestrel on 149, Mako on 150, Saber on 142; both.  
**Set-up:** A01. The checked starting-world strings are `hun`, `rang`, `sab`, `mako`, `nt`, `ger`, `rav`, `heron`, `osprey`, `hex`, `ad2`, `us`, `us9`, `zzqq`. Recheck after adding people.  
**Presses → EXPECTED:** On 149, `hun` shows only Hunter under “From other squadrons · 3”; `rang` shows only Ranger beneath that heading and open “View only · 1 person”; `sab` shows only Saber in the block. Their home fold disappears when it has no other match. `mako` shows only “150 · 1 person”, opened on Mako. On 150, `hun` opens the block and “View only · 2 people”, showing Hunter once. On 142, `hun` shows Hunter in “People · 61”. Search is case-insensitive and surrounding spaces do not change the result. Clear it: the normal page and its original fold choices return.  
**Checks:** D2647, D2652 N13 d/j, D3084, D3086; brief R5–R7.  
**Lessons:** 1, 17, 25.

A12. **An open Plan holder follows the search and comes back with his draft**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** A01. Close the block; open “142 · 61 people”, open Hunter and choose View without saving.  
**Presses → EXPECTED:** Type `hun`. Only “From other squadrons · 3” appears, opened on Hunter’s editor, grey “142” beside his name and View still selected. The descriptive line still says he plans 149 until Save. No second Hunter and no second editor appear. Clear the search: Hunter’s editor returns under open 142, without the repeated grey number, retaining View; the block returns to its prior closed choice. Cancel, reopen: Plan remains saved. Repeat with Save during the search: Hunter becomes a View holder and is not lost between groups.  
**Checks:** D3084; D2652 N4/N13 d; brief R8.  
**Lessons:** 1, 3, 8, 17, 23.

A13. **The same journey for View only—and a home fold with other matches**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** A01. Open Ranger under 142; choose None without saving.  
**Presses → EXPECTED:** Type `rang`: the block and “View only · 1 person” open together; Ranger’s sole editor retains None. Clear: the editor returns under 142, still unsaved. Repeat with `ger`: Ranger is shown only under View only, while “142 · 61 people” remains open on Ledger, without a second Ranger. Repeat Hunter’s A12 journey with `nt`: Hunter appears only in the block; 142 remains open on Saint and Trident. Whole heading counts stay unchanged. Clear, then Cancel: no right changes.  
**Checks:** D3084, D2652 N13 d/j; brief R6/R8.  
**Lessons:** 1, 9, 17, 25.

A14. **One search-opening rule for every fold**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** Make A20’s posting groups; additionally archive Condor. Close Outgoing, Incoming, the block, View only, Archived and 142.  
**Presses → EXPECTED:** Search, separately, `rav`, `heron`, `hun`, `rang`, `condor` and `ger`. Each matching heading opens; Ranger opens both nested headings. Other unmatched groups disappear. Clear after each: every heading returns to its prior closed choice. While `rang` is present, close View only; it stays closed for that unchanged search. Change to `range`: it opens on the new match. Clear: its pre-search choice returns. Repeat with the block and an own moving group. No search or fold press saves an access change.  
**Checks:** D3086, D2647, D2650; brief R7/R10.  
**Lessons:** 1, 17, 27.

A15. **Folding over a changed row cancels it—Archived keeps its separate rule**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** A01 plus an archived disposable person; use A20 for moving rows.  
**Presses → EXPECTED:** Open Ranger under View only, pick None, close View only, reopen it and reopen Ranger: View is still saved; the draft is gone without a note. Repeat by closing the outer block instead. Repeat Hunter in the block and under 142; repeat an unsaved sign-in change in Outgoing and Incoming. Only the editor enclosed by the pressed fold is cancelled. Repeat while searching, then clear: the heading deliberately folded over the editor stays folded. In contrast, type UfiveRename in the archived person’s callsign box, fold Archived and reopen it: its held typing returns. Cancel it explicitly.  
**Checks:** D2654 E9h; brief R7 and red-team A2/A4; Archived’s preserved contract.  
**Lessons:** 1, 17, 23, 27, 32.

A16. **Only one person’s editor, even when two copies are visible**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** A01; block and 142 open.  
**Presses → EXPECTED:** Open Hunter in the block, choose View unsaved, then press Hunter under 142. Only the latter editor remains, freshly showing saved Plan. Repeat in reverse. Open Ranger, choose None, then open Osprey: only Osprey’s editor remains, and Ranger still holds View when reopened. Repeat between People, Outgoing, Incoming and a foreign row. Open Give access while a row is changed: check the ruled cancellation, then reopen the person to verify nothing silently saved. Open “+ Add a person” alongside changed work and **RECORD exactly what remains open and what it says**; do not invent a new rule from the older one-editor rule.  
**Checks:** D2730 Q6, D2821; brief R8; recorded add-form reading.  
**Lessons:** 1, 4, 17, 23, 32.

A17. **An empty block differs from a block emptied by Filter**  
**Signed in:** Kestrel on 149, Mako on 150, Saber on 142; both.  
**Set-up:** A01.  
**Presses → EXPECTED:** On 149 tick WSOs: “People · 10” shows “Showing 5 of 10 · Clear”; the open “From other squadrons · 3” keeps its count and shows “Nobody matches.” beneath its heading. “View only · 1 person” stays; opening it shows no rows and adds no second empty message inside it. On 150 the same tick leaves “People · 1”, “Showing 0 of 1 · Clear” and People’s own “Nobody matches.”, plus the block’s separate “Nobody matches.” and View only count 2. Clear all. On 142, whose block is genuinely empty, the heading has no count and says “Nobody from another squadron plans or views 142.” A Filter tick must not turn that into a claim that foreign rights exist.  
**Checks:** D3085, D2652 N13 e; brief R2/R7.  
**Lessons:** 1, 9, 17, 33.

A18. **Filter combinations and the People-only figures**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** A01.  
**Presses → EXPECTED:** Tick Pilots: “People · 10”, “Showing 5 of 10 · Clear”. Add WSOs: “Showing 10 of 10 · Clear”; the two Seat choices combine. Add Role Admin: only Kestrel remains in People; Hunter remains in the foreign block, Saber does not pass ordinary Admin, and Ranger does not pass it. Clear; tick “Plans 149”: People shows 0 of 10 and “Nobody matches.” under its column headings; Hunter is the block’s matching named row, never counted in People. Clear; tick Pilots and search `osprey`: “People · 10”, “Showing 1 of 1 · Clear”. **SHOW HIM:** that search-narrowed denominator. Open every Seat, CAT and Role choice; a CAT held only in a folded squadron must still be available. Test Clear beside Showing and “Clear all” in the panel separately.  
**Checks:** D3081, D3085; Pass 0 answer D8; filter contract.  
**Lessons:** 1, 4, 9, 17, 32.

A19. **No-match wording with requests and an add form present**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** A01; first no requests, then create A06’s requests.  
**Presses → EXPECTED:** Type `zzqq`: with no requests, all list headings disappear and one “Nobody matches.” stands below the top row. Open “+ Add a person”: the form is visible, and the no-match result remains below the form; it must not become a second empty list. Cancel. With requests waiting, repeat: “Waiting for access” and all its requests remain, then one “Nobody matches.” for the searched groups. Type `hun`: Waiting remains; below it only the block’s matching Hunter appears. A request’s own callsign or sign-in is not treated as a roster search result. Clear the search and ticks; restore the normal groups.  
**Checks:** D2647, D2652 N13; brief R1/R5; preserved U4 search contract.  
**Lessons:** 1, 3, 17, 23b.

A20. **Four posting-out outcomes and one returning person**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** Starting 15 Jul 26, use each person’s Leave War day window → “⋯” → “Post out”, set “PO from”, then confirm: Harrier 20 Jul 26 with no outcome—tap the selected Overseas Sqn chip off; Raven 4 Jan 27, Overseas Sqn; Shrike 11 Jan 27, SANS; Merlin 18 Jan 27, Delete, including its confirmation card. Archive Heron in Users, then Restore with Post in 14 Dec 26.  
**Presses → EXPECTED:** Return to Users. “People · 5”: Condor, Falcon, Gannet, Kestrel, Osprey. Open “Outgoing · 4”: Harrier, Raven, Shrike, Merlin, in that date order. Open “Incoming · 1”: Heron. Their full rows show the correct amber posting words; only Merlin says “auto delete”. No one appears in People as well. The unchanged block follows, count 3. No Archived fold remains. **SHOW HIM:** the counts excluding movers, beside the unchanged whole 149 roster count on another squadron’s page.  
**Checks:** D3081–D3083, D303; brief C1/C2/C5 and R4; Pass 0 D7.  
**Lessons:** 1, 8, 9, 23, 25, 32.

A21. **Date order, tied dates and a person arriving before departing**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** A20. Change Merlin’s posting date through its existing posting sheet to 4 Jan 27. Add UfiveZulu and UfiveAlpha with Post in 16 Jul 26, and UfiveBeta with Post in 4 Jan 27. Give UfiveAlpha a later posting out, 20 Jul 26, through the Leave War.  
**Presses → EXPECTED:** Outgoing remains count 4, ordered Harrier, Merlin, Raven, Shrike: date first, then callsign for Merlin/Raven’s tie. Incoming is count 4, ordered UfiveAlpha, UfiveZulu, Heron, UfiveBeta. People remains count 5. The year boundary must not put January 27 before July/December 26. **SHOW HIM:** UfiveAlpha appears once under Incoming while his post-in is ahead, with the incoming tag; his later departure does not create a second Outgoing copy. After his arrival day passes, examine the corresponding Outgoing placement separately.  
**Checks:** D3081, D3083; the one posting reader and brief R4; incoming-first reading.  
**Lessons:** 1, 9, 25, 29, 32.

A22. **Every ordinary control survives in Outgoing and Incoming**  
**Signed in:** Hunter on 142, Kestrel on 149, Mako on 150; both.  
**Set-up:** Independently on each page, add a disposable UfiveOne without a sign-in. Put him in Outgoing through the posting sheet. In a separate run add him with a future Post in date for Incoming.  
**Presses → EXPECTED:** Open him in his group: the full Sign-in and Role fields, access lines, “What each role allows”, Give sign-in, Archive, Delete and Cancel are present as appropriate. Give sign-in, reopen, change and save its name; suspend and enable it; change the permitted role; open and close the role explanation. Search for him between actions: he remains one full row in his group. Archive removes him from that live group and puts him in Archived. Restore to a future date puts him in Incoming. Cancel an armed delete, reopen and verify it is disarmed; finally confirm deletion. Each last-member removal removes the empty moving heading entirely. **RECORD exactly what each action’s receipt says.**  
**Checks:** D3081–D3082; full People-row contract; brief’s plain-user round.  
**Lessons:** 1, 3, 12, 14, 17, 19, 23, 25.

A23. **Filter empties all three new groups without erasing their headings**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** A20.  
**Presses → EXPECTED:** Tick Pilots: “People · 5”, “Showing 3 of 5 · Clear”; Outgoing count 4 shows Harrier and Merlin; Incoming count 1 shows “Nobody matches.”; block count 3 still has its pilot rows. Tick WSOs instead: People shows Falcon and Gannet, “Showing 2 of 5”; Outgoing shows Raven and Shrike; Incoming shows Heron; the block keeps count 3 with “Nobody matches.” and its empty-opening View only count 1. Tick Personnel alone: People shows 0 of 5; Outgoing · 4, Incoming · 1 and From other squadrons · 3 each have their own “Nobody matches.” under the heading. Opening 142 reveals Cotter, Ratchet and Widget. Type `zzqq`: unmatched headings disappear and only the single global no-match message remains. Clear the search, then Clear all: all rows and correct whole counts return.  
**Checks:** D3081, D3085, D2647; brief R4–R7.  
**Lessons:** 1, 9, 17, 25.

A24. **Searching a mover does not change who counts elsewhere**  
**Signed in:** Kestrel on 149, then Saber on 142; both.  
**Set-up:** A20; record Harrier’s presence and the relevant available-person counts before setting his future posting.  
**Presses → EXPECTED:** On 149, `rav` shows only open “Outgoing · 4” and Raven’s full row; `heron` shows only open “Incoming · 1” and Heron’s full row. Open and close each editor. On 142, the same searches find their short rows only under “149 · 10 people”; neither creates 142’s Outgoing or Incoming, and neither exposes a posting tag or sign-in. Clear: the 149 fold still counts all ten live people. On dates before Harrier’s posting, the Leave War, schedule’s available-person reading and an ordinary ALL AVAIL use give the same people/counts as before that posting was saved. **RECORD the actual figures beside their before values.**  
**Checks:** D3081; Pass 0 D7; D2625, D2730 Q9; brief C5.  
**Lessons:** 1, 9, 23, 25, 32.

A25. **Midnight moves a live editor from Incoming or Outgoing into People**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** Independent runs: Harrier posted out with no outcome from 16 Jul; Shrike posted out as SANS from 16 Jul; Osprey archived then restored with Post in 16 Jul. Give a sign-in first where needed. Open the moving row and type an unsaved sign-in change.  
**Presses → EXPECTED:** Pass midnight **by the test browser’s clock, as a stand-in for the day passing**; leave the page open and allow its ordinary clock/focus wake. Before: People · 9 and the relevant moving group · 1. After: People · 10; that moving heading disappears; the one editor follows its person into People with the unsaved typing retained. Harrier now has the posted-out tag; Shrike’s tag also names SANS; Osprey’s incoming tag disappears. Cancel and reopen to verify the draft did not save. Repeat with the row closed, and with a matching search left typed. No reload is used to obtain the new day’s result.  
**Checks:** D3081; brief R4/R8 and day-passing requirements.  
**Lessons:** 1, 3, 10, 17, 29.

A26. **Midnight archives or deletes instead of returning a row to People**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** Separate runs: give Raven a sign-in and an Overseas Sqn posting from 16 Jul; give a disposable person a sign-in and a Delete posting from 16 Jul. Leave each Outgoing editor open with an unsaved change.  
**Presses → EXPECTED:** Pass midnight by the browser’s clock. Raven leaves Outgoing and remains absent from People; “Archived · 1” contains him, and his account is suspended. His old live editor closes; **SHOW HIM** the row-changed note and verify the draft did not save. In the delete run, the person leaves every live and archived list and the old account gives no access. **SHOW HIM:** the builder’s silent closing of the deleted row, rather than inventing a required note. Repeat after leaving Users hidden beyond idle, then returning without reloading: no obsolete moving row or editor should flash back.  
**Checks:** D3081, D2730 Q13; brief R8; posting outcomes and recorded closing readings.  
**Lessons:** 1, 3, 10, 22, 29, 32.

A27. **Kestrel posts himself out, but the last-admin rule holds the outcome**  
**Signed in:** Kestrel, then Saber; both.  
**Set-up:** A01. Kestrel uses the Leave War to set his own Overseas Sqn posting from 16 Jul. Repeat separately for Delete.  
**Presses → EXPECTED:** Before confirming, the sheet explains that the posting waits for another 149 admin. Saving the future posting is allowed: People · 9, Outgoing · 1, Kestrel’s full row marked “you”; he cannot open his own account editor. Pass midnight by the browser’s clock. Kestrel remains live and able to sign in; he is neither partly archived nor partly deleted. His row says “Kestrel is 149's last admin. The posting waits until 149 has another admin.” **SHOW HIM:** the passed-date row returns to People · 10 and Outgoing disappears. As Saber, make Osprey a 149 admin. The held posting then completes without being re-entered: overseas produces Archived · 1 and People · 9; Delete leaves People · 9 without an archived Kestrel. Record the Leave War’s held-date reading alongside these results.  
**Checks:** D306, D2806, D2816; brief’s last-admin case and posting-reader reading.  
**Lessons:** 1, 3, 25, 29, 32, 33.

A28. **A visible right changes while its editor stays open—ordinary Undo route**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** For the View branch, save Hunter as View, then save Plan as Kestrel’s latest change. For the None branch, save None, then Plan. Open Hunter and pick a different unsaved value. Repeat from the block and under 142.  
**Presses → EXPECTED:** Press Undo. View branch: block count remains 3; Hunter belongs under View only · 2. A block-opened editor follows him there, retaining a different unsaved choice. A home-fold editor remains under 142 while that copy still exists, with its draft retained. None branch: block count becomes 2; a block-opened editor follows Hunter under 142; a home-fold editor remains there. No duplicate editor. Repeat untouched, then with a draft equal to the restored right: the editor must show the current right and must not later resurrect an old draft on Redo. **SHOW HIM:** these visible-regrouping readings beside their before/after pictures.  
**Checks:** Brief R8/R8a; D3084; preserved live-choice contract.  
**Lessons:** 1, 3, 17, 25, 32.

A29. **A hidden editor returns differently after its standing changes**  
**Signed in:** Kestrel on 149; both.  
**Set-up:** As A28, with Kestrel’s latest saved change giving Hunter Plan. Open him and pick View. Run from both copies.  
**Presses → EXPECTED:** Hide him first with `zzqq`, then Undo the Plan. Clear the search: the relevant current groups return, but the old editor stays closed and no draft has saved. Repeat using a WSO tick to hide him, and by leaving Users for another Admin section before Undo. **SHOW HIM:** the silent closing when the person’s standing changed while hidden. Control run: hide and reveal him without any intervening change; the held editor and draft return. Keep page-leaving behaviour that KR would change as **RECORD**, separate from the unchanged-page search/tick cases.  
**Checks:** Brief R8/R8a; D2825; hidden-row reading.  
**Lessons:** 1, 10, 17, 32.

A30. **Save or choose after another admin’s unseen change—explicitly owed coverage**  
**Signed in:** Kestrel as the editor, Saber as the changer; both.  
**Set-up:** First establish whether the ordinary one-tab sign-out/sign-in route can preserve Kestrel’s original editor. Do not inject a change or suppress a redraw.  
**Presses → EXPECTED:** If the original editor is lost on changing actor, mark these cases **NOT EXERCISED under the brief’s one-tab restriction**, not passed. The owed cases are Hunter Plan→View and Plan→None, from both the block and 142; Mako View→Plan, from View only and 150; Mako None→View/Plan from 150; and Ranger View→None from both copies. If an ordinary route does leave the old screen present, press Save and, separately, an access choice. **SHOW HIM:** the intentional result is one note—“Hunter’s row changed while it was open, so nothing was saved. Open it again.”, with the actual person’s name—editor closed and no write. A fresh redraw followed by a new edit is the control, not evidence of an unseen-save check.  
**Checks:** Brief R8a; Pass 0 D5 and B1’s refused-press change; D2730 Q13; D2955.  
**Lessons:** 1, 3, 25, 32.

A31. **A bell landing opens the right folds and rings the current row**  
**Signed in:** Saber to make changes, Kestrel to read his bell; both.  
**Set-up:** Saber ends then gives Hunter Plan of 149, producing a genuine “Given Plan of 149” line for Kestrel. In separate runs leave Hunter at Plan, lower him to View, or end his right. As Kestrel close both block folds, type `zzqq` and tick Personnel.  
**Presses → EXPECTED:** Open the bell and tap the genuine line. Hiding search and ticks clear. At Plan, the block · 3 opens and Hunter’s named row is ringed. At View, block · 3 and View only · 2 both open, and Hunter is ringed there. At None, block · 2 retains its current membership; 142 · 61 people opens and Hunter is ringed there. A plain bell landing does not itself open an untouched editor. The ring appears on one copy only and is visible clear of the bar. A later search and clear must retain the fold choices the landing opened. **RECORD** any KR-dependent refusal when other unsaved work is deliberately left open.  
**Checks:** D2730 Q4, D3005/D3007; brief R9; s2-34.  
**Lessons:** 3, 5, 8, 10, 12, 22, 23, 28.

A32. **“Edit on 142 →” reaches the full row in its actual group**  
**Signed in:** Hunter and Saber on 149; control as Kestrel; both.  
**Set-up:** A01. Open Ranger’s short row with no unsaved choice. Repeat after giving Ranger a future posting out on 142; separately, after restoring him to 142 with a future post-in and re-giving View of 149.  
**Presses → EXPECTED:** Hunter/Saber press “Edit on 142 →”. The picker changes to 142, search and ticks clear, and Ranger’s full editor opens and is ringed. At baseline it is in People · 61. With a future departure it is in Outgoing · 1 beside People · 60; with a future arrival, Incoming · 1 beside People · 60. It is never opened in an empty old location. Kestrel sees no Edit on 142 control. Repeat using a foreign person without a sign-in: the destination offers Give sign-in. With an unsaved foreign choice, **RECORD exactly what the guard says and does**; KR is not a pass/fail expectation.  
**Checks:** D2652 N5, D2730, D3081–D3082, D2825; brief’s landing requirement.  
**Lessons:** 3, 5, 10, 12, 23, 28, 32.

A33. **Keyboard closing and the heading fallback**  
**Signed in:** Kestrel on 149; desktop, with phone tap counterparts.  
**Set-up:** A01; use A20 for own moving rows.  
**Presses → EXPECTED:** Reach each new heading using Tab; Enter and Space open/close it with a visible focus ring. Open a row, change a value, press Escape: it cancels without saving. With Filter open above an editor, the first Escape closes Filter and returns focus to Filter; the next closes the editor. For the fallback, close the block and View only, search `rang`, open Ranger, then clear the search while his row holds the folds open. Escape closes the row and releases those holds. **SHOW HIM:** focus returns to the block heading when the nested row and pill have disappeared. Repeat with the outer block already open: the surviving View only pill is the fallback. Repeat after A12’s editor has travelled between copies.  
**Checks:** Brief R7/R8; intentional Escape change; keyboard contract.  
**Lessons:** 1, 14, 17, 19, 32.

A34. **The first heading is 18px below the top row**  
**Signed in:** Saber on 142, 149 and 150; both.  
**Set-up:** A01. Through ordinary controls, make one outgoing, incoming and archived disposable person on each page. Give Kestrel View of 142 to obtain a foreign-block-only search there.  
**Presses → EXPECTED:** Measure with no search, then with a search matching only: an ordinary own person, the outgoing person, the incoming person, an archived person, a foreign block member, and nobody. The first visible heading or global “Nobody matches.” stands 18px below the bottom of the top control row; on the phone that includes its full-width Add button. No leftover invisible group adds a second gap. Open Add and repeat: do not incorrectly demand that the later list remain 18px below the top controls through the intervening form. Compare the heading’s box separately from the visible letters. **SHOW HIM:** the corrected People gap and the Archived-heading interpretation.  
**Checks:** D3004/D3006; brief R7 and Pass 0/B1 gap decisions.  
**Lessons:** 8, 9, 17, 23b, 27, 32.

A35. **Compare every required drawing with the built page**  
**Signed in:** Kestrel, Hunter and Saber as the drawing requires; both.  
**Set-up:** Use A01, A09, A12–A14, A20, A23 and A31 to make the pictured states through the app.  
**Presses → EXPECTED:** Compare desktop and phone pairs for s2-23, s2-08, s2-09, s2-13, s2-14, s2-37, s2-06 and s2-34, including its bell and landing; compare j6’s 149, 142 and folded-block views. Then compare the overriding q57-rec1, q59-rec, q59-rec2, q60-rec1 and q61-rec1 pairs. Measure headings, fold marks, rules, row heights, dot alignment, editor spacing and grey squadron numbers; annotate any difference exceeding 2px. Use actual world counts: baseline block 3, not the drawings’ 4. Keep the latest one-place/full-row answer over older duplicated or short moving rows. Exclude the transfer examples, foreign Incoming row and U6 jump controls. **SHOW HIM** deliberate departures, including the existing landing-ring difference; do not silently redesign them.  
**Checks:** Brief C6/decision 9, D3081–D3086; named drawings.  
**Lessons:** 8, 9, 22, 23b, 32.

A36. **Open and fold near the phone’s foot**  
**Signed in:** Kestrel on 149; phone 402 touch, with desktop measurements alongside.  
**Set-up:** A20; open 142 to lengthen the page. Put each new heading and a row near the visible foot in turn.  
**Presses → EXPECTED:** Tap the row once. Picture the result within about 100ms of lifting, pointer left in place, and again settled—**before scrolling or pressing a newly opened control**. Record whether the editor and its actions are actually in sight. Repeat for People, Outgoing, Incoming, named foreign rows and View only. Close/reopen each heading slowly, quickly and again before settling; measure the heading and neighbouring controls before and after. **SHOW HIM:** the already-recorded below-screen editor and foot-of-page heading movement, rather than presenting either as a newly discovered U5 rule. Flick to the very foot and back. Check the real iPhone’s keyboard, bounce and folding browser toolbar separately; desktop touch emulation cannot prove them.  
**Checks:** Brief’s phone-foot requirement; existing U3/U4 leads; standing layout rules.  
**Lessons:** 2, 3, 5, 6, 17, 20, 21, 24, 26, 27, 28, 30, 32.

A37. **Every box, calendar, picker and way out**  
**Signed in:** Kestrel on 149; repeat the available controls on 142 and 150 as their admins; both.  
**Set-up:** A05–A07 and A22 provide the add form, own editors, moving editors, archived editor and Give access form.  
**Presses → EXPECTED:** Tap each actual field: search; callsign/name; initials; Pilot/WSO/Personnel; CAT; sign-in; Role; Post in; and each access choice. Open the date calendar, month and year choices; close their inner layer before closing the enclosing form. Open the person picker and role explanation from every place they occur. Test Cancel, Escape and the offered outside-close route separately. An inner close must not unexpectedly close the editor beneath it or save typing. After a validation warning, tap away, return and enter the same displayed value, then a valid value; **RECORD exactly what the warning says and whether it clears**. Check all side-by-side boxes at desktop width and with iPhone letters, including the long seat label.  
**Checks:** Full-row/add/request contracts; brief’s everyday-control requirement.  
**Lessons:** 4, 5, 6, 12, 14, 16, 19, 23b, 28, 30.

A38. **Leave, wait and return by every ordinary route**  
**Signed in:** Kestrel and Saber; both, WebKit included.  
**Set-up:** Make a future own posting due tomorrow; leave Users showing its moving group. Also prepare a genuine bell landing.  
**Presses → EXPECTED:** Leave through another Admin section, another top-level page and the phone’s back control, separately. Wait beyond idle. While Users is hidden, pass midnight by the browser’s clock or perform an ordinary own Undo that changes its displayed membership. Return through Users, the bell and Edit on where offered. Capture the first frame before touching or scrolling: current counts, membership, labels and editor state must agree with the current day and saved rights. Repeat after sign-out/sign-in as a less privileged person: no prior admin content is exposed. For dirty forms, hidden drafts and squadron changes governed by unbuilt KR, **RECORD exactly what it says and retains**, without a pass/fail ruling.  
**Checks:** Brief R8/R10; D2825; midnight and app-role requirements.  
**Lessons:** 1, 10, 12, 22, 29, 32.

A39. **Try to learn a foreign sign-in through the new groups**  
**Signed in:** Kestrel on 149, Mako on 150, Hunter/Saber on 142; both.  
**Set-up:** A01; repeat with the relevant person suspended, and with a pending future posting made on his own page. Make any additional sign-in through an own-page editor, not storage.  
**Presses → EXPECTED:** Search `ad2`: Hunter appears only on his own 142 page; on 149 and 150, no Hunter row, foreign heading, count change, opened fold or editor may reveal a match. Search `us9`: only 149 finds Osprey. Search `us`: 142 finds Ranger, 149 finds Osprey, 150 finds neither. Compare each foreign result with `zzqq`, with every relevant fold open/closed and with Seat, CAT and Role ticks. Clear, then search the callsign as a positive control: membership and whole counts return correctly. Repeat after changing a test person’s sign-in to a unique full mail string; only his own page matches that string. Inspect foreign rows and landings for sign-in text, account identifiers, dots, posting detail or other-squadron access lines. **SHOW HIM:** what the existing Role ticks and words reveal about account existence/type; distinguish that recorded reading from exposure of the sign-in itself. No developer-tools route counts.  
**Checks:** D2625, D2629, D2730 Q9, D2955–D2956; brief R5 and privacy requirement.  
**Lessons:** 1, 10, 17, 25, 32, 33.

Lesson coverage:

- **1:** A02–A39, covering empty/populated, open/closed, searched/filtered, visible/hidden and before/after-date states. **2:** A36. **3:** A05–A10, A20, A25–A32, A36. **4:** A16, A18, A37. **5:** A31–A32, A36–A37.
- **6:** A36–A37; actual iPhone keyboard, bounce and toolbar remain a real-device check. **7:** No new frame-by-frame phone-motion mechanism in U5; any inherited keyboard-motion claim remains unproved by a stand-in. **8:** A12, A20, A31, A34–A35. **9:** A03, A17–A24, A34–A35.
- **10:** A02, A26, A29, A38–A39. **11:** No U5 count or selected group is determined by how much fits onscreen; year-boundary date order is A21. **12:** A04–A07, A22, A31–A32, A37–A38. **13:** Users has no pinch-controlled list; the Leave War is used only to create postings, not to judge its pinch.
- **14:** A05–A07, A22, A33, A37. **15:** A36’s scrolling checks include opaque top bars; U6’s pinned jumps are excluded. **16:** A06–A08, A37. **17:** A03, A11–A19, A22–A25, A33–A39. **18:** U5 adds no print or download.
- **19:** A06–A07, A22, A33, A37. **20–21:** A36. **22:** A02, A26, A31, A35, A38. **23:** A04, A12, A15–A16, A20, A22, A24, A31–A32. **23b:** A05, A19, A34–A35, A37.
- **24:** A36. **25:** A01 and the app-made setups throughout. **26–27:** A36, with fold/adjacent-control checks also in A14–A15 and A34. **28:** A31–A32, A36–A37. **29:** A21, A25–A27, A38. **30:** A36–A37 and the same immediate/settled phone pictures after every scenario’s tap.
- **31:** Check any actual inner scrolling surface encountered in A36–A37 in real 125% desktop windows at neighbouring heights; if Users scrolls only as the outer page, record that this lesson’s fitted-inner-list condition does not apply. **32:** Every explicit SHOW HIM/RECORD case, especially A28–A30. **33:** A02, A04–A05, A07–A08, A10, A17, A27 and A39; read every pictured explanation as the person seeing it.
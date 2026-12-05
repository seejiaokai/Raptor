Scenario design only, from the exported copy. Nothing was run or changed. Rulings: none this session.

**Common setup and evidence**

Run every MUST scenario at **1536 desktop** and **402 phone width with the iPhone lettering**. Make all people, requests, permissions, inputs and squadrons through the app’s controls. Use a fresh browser profile with ordinary browser storage, never the “start fresh” address. Keep the clock running.

The demo already contains **142 and 149**. Its sign-ins include Saber, master admin of 142 (`ad` / `a`); Hunter, admin of 142 (`ad2` / `a2`); Kestrel, admin of 149 (`ad9` / `a9`); Ranger, member of 142 (`us` / `us`); and Osprey, member of 149 (`us9` / `us9`). Merlin is on 149’s roster without a sign-in. Do not try to give Osprey a first sign-in: he already has one.

For the **three-squadron world**, Saber uses Admin → Squadrons → **+ New squadron**, enters **150**, selects Home base and Hunter as First admin, then saves. Saber picks 150 and uses **+ Add a person** to make Mako, with an admin sign-in and home squadron 150. Once Mako’s own admin access is established, Saber changes Hunter’s access to 150 from Plan to View, and gives Hunter Plan of 149. Create additional people without sign-ins when a fresh counterpart is needed. Verify each setup step on screen before continuing.

Use one tab for people acting in turn. Two live tabs do not provide shared, up-to-date data in this prototype. Signing out also clears Undo: the exceptions below explicitly account for that.

For every bell press, capture **what opened before pressing anything inside it**, then inspect what happened to the list, unread marks, selected squadron and originating page. Read every message as its recipient: who changed what, whose squadron it concerns, and what “you” means. Record passing messages as well as settled screens.

**Control run C:** the host runs the same ordinary-address actions on the build immediately before these changes, using separately recreated data. “As today” below means comparison with that named run, not an assumption.

**MUST scenarios**

1. **Ordinary address: establish the control.**  
   **Who/setup:** Fresh profiles; Saber, then Ranger; ordinary address on both builds.  
   **Presses:** Sign in → change a distinctive input remark → leave its window → reload → sign in again → reopen that input → sign out and sign in as the other person.  
   **EXPECTED:** The saved remark survives; each person lands as themselves. Sign-in, saving, reload and sign-out match control C. Source: D1666, **“without it the app saves as always, and nobody else is touched.”** This is the reference for scenarios 10–14.

2. **Give an existing man his first admin sign-in.**  
   **Who/setup:** Kestrel; Merlin’s row visibly says no sign-in.  
   **Presses:** Admin → Users → Merlin → type a new sign-in → Role: Admin → Give sign-in → close and reopen his row → sign out → sign in as Merlin → bell → tap his account line → reopen the bell. Repeat independently with a hurried double press on Give sign-in.  
   **EXPECTED:** His row and actual access agree; his own bell tells him he was made an admin, naming Kestrel. A tap on his account line opens nothing. Sources: D2952, **“A man already on the roster given a new sign-in as an admin is told on his bell”**; D2309, **“a tap on it opens nothing.”**  
   **Reading (c), shown to him:** **RECORD exactly what it shows**, including whether it says “Made an admin” or “Made an admin of 149”, and whether the double press creates any duplicate result.

3. **Approve a request onto an existing man as Admin.**  
   **Who/setup:** In a fresh repetition, sign in with an unknown address; request access to 149 using Merlin’s name. Sign out; Kestrel signs in.  
   **Presses:** Bell → prove it opens 149’s Waiting for access → Give access → On the roster → Merlin → Role: Admin → Give access → inspect the waiting list and Merlin’s row → sign out → requester signs in → bell. Repeat with Cancel before confirmation, then reopen; separately double-press the final Give access.  
   **EXPECTED:** The approved address signs in as Merlin; the request and his row agree; Merlin receives the admin announcement naming Kestrel. Cancelling creates no sign-in. Sources: D204’s approval-and-linking rule and D2952.  
   **Reading (c), shown to him:** **RECORD exactly what it shows** for the announcement’s complete wording.

4. **Member twins of both first-sign-in doors.**  
   **Who/setup:** Kestrel; two fresh roster men without sign-ins, made through + Add a person.  
   **Presses:** Give one a sign-in with Role: Member; approve a request onto the other with Role: Member. For each, inspect the row, sign in as him and open the bell. Repeat each with Undo, then Redo before signing out.  
   **EXPECTED:** Both are members, with no false “Made an admin” announcement; their final access matches their rows. Source: D2952 specifies **“as an admin”**; compare the remaining behaviour with control C. Record any other line rather than assuming the entire bell is empty.

5. **Who may give the admin sign-in.**  
   **Who/setup:** Three independent repetitions with Merlin still lacking a sign-in: Saber on 149, Kestrel on 149, and Hunter holding Plan of 149.  
   **Presses:** Open Merlin’s row and inspect Role; attempt the Admin choice only through the offered control. For allowed saves, sign in as Merlin and read his bell. Repeat the check on a waiting request.  
   **EXPECTED:** Saber and Kestrel can make him an admin; Hunter cannot do so through his Plan right. The permitted announcement names the person who pressed, not Merlin or the selected squadron’s other admin. Source: D2730 Q8, **“only a squadron’s own admins or a master admin make a man its admin, no Plan holder.”**

6. **Unread first-sign-in announcement: Undo and Redo.**  
   **Who/setup:** Kestrel; repeat separately for Give sign-in and approval onto an existing roster man. Do not sign out between the action and Undo/Redo.  
   **Presses:** Create admin sign-in → Undo → inspect his row and, for approval, Waiting for access → Redo → inspect both again → only now sign out and enter as the recipient → bell. Use a separate repetition ending immediately after Undo to inspect the attempted sign-in.  
   **EXPECTED:** Undo restores the previous visible account/request state; Redo restores the approved account state. After Redo, the recipient’s announcement agrees with the restored role. Source: the account Undo contract and D2952.  
   **Limit:** A man whose sign-in has been undone has no bell he can enter. Do not claim to have visually proved the absence of a notice inside that inaccessible bell.

7. **Read announcement, then Undo: distinguish the reading from an unreachable proof.**  
   **Who/setup:** Both first-sign-in doors, plus Osprey’s ordinary Member → Admin role change as the comparison.  
   **Presses:** Make the change → sign out → recipient signs in and reads the line → sign out → original admin signs in and inspects Undo. Separately, keep the original admin’s tab open while the recipient reads in another tab, then inspect the original tab without injecting data.  
   **EXPECTED:** The ordinary single-tab route cannot retain the original Undo history across sign-out; a stale second tab is not proof that the first tab knows the notice was read. Source: D148’s session Undo rule and the walk guide’s two-tab warning.  
   **Reading (d), shown to him:** **RECORD exactly what it shows** for both the new-sign-in and ordinary-role-change cases. Mark the genuine “recipient read, original Undo still available and aware of that read” comparison **NOT WALKABLE through this copy’s controls** unless the host demonstrates that prerequisite. Do not manufacture the read mark.

8. **Brand-new person versus person already on the roster.**  
   **Who/setup:** Kestrel on 149.  
   **Presses:** Make Blaze through + Add a person with an admin sign-in in the same action; separately approve Wren using New person and Role: Admin. Contrast with Merlin’s two-step roster-then-sign-in route. Sign in as each and read the bell. Try the ordinary Undo control after each creation, recording any disabled explanation.  
   **EXPECTED:** Each person’s actual access agrees with the saved row; do not assume creating a person is undoable.  
   **Reading (b), shown to him:** **RECORD exactly what it shows** on each bell. Source boundary: D2952 says **“already on the roster”**; it does not settle the one-step creation case.

9. **A new sign-in versus moving an existing sign-in.**  
   **Who/setup:** Saber; Merlin without a sign-in, Kestrel with his existing one.  
   **Presses:** Inspect both opened rows; on Merlin’s row type Kestrel’s existing sign-in and attempt the ordinary save; then repeat with an unused sign-in.  
   **EXPECTED:** No screen control silently moves Kestrel’s sign-in to Merlin. Source: D2266, **“No control on Admin → Users moves a sign-in from one person to another, for now.”**  
   **Reading (a), shown to him:** **RECORD exactly what it shows** for the existing-name attempt and the genuinely new sign-in. The actual re-link-and-notify comparison is **not applicable to a controls-only walk**: no re-link control exists.

10. **`?savefail`: first-ever opening and first sign-in.**  
    **Who/setup:** A browser profile that has never opened the app; Saber.  
    **Presses:** Open the address with `?savefail` → inspect the sign-in card before typing → sign in as soon as the controls are usable → change an input remark → inspect the band → Retry. Repeat with an ordinary pause before sign-in and with Enter/double submission.  
    **EXPECTED:** The switch permits reaching the app to demonstrate failed saving; the person’s change produces the failed-save warning. Source: D1666’s stated purpose.  
    **Reading (e), shown to him:** **RECORD exactly what it shows** before any person’s change and after that first change. Record Retry’s actual result; D1666’s full row identifies repeated refusal while the switch remains on as the agent’s reading.

11. **`?savefail`: a browser that has opened the app before.**  
    **Who/setup:** Saber first saves a recognisable input normally and signs out.  
    **Presses:** Reopen with `?savefail` → sign in → prove the earlier input is present → edit it → inspect Not saved → Retry → visit the board and return.  
    **EXPECTED:** Previously saved information remains readable; failed saving is clearly shown without covering the working controls. Sources: D1666 and the failed-save contract: **“Not saved”**, **“keep this page open”**, Retry.  
    **Reading (e), shown to him:** **RECORD exactly what it shows**, beside scenario 10’s fresh-profile result.

12. **An access request that has not saved.**  
    **Who/setup:** Fresh profile, unknown sign-in; repeat on a previously opened profile.  
    **Presses:** Open `?savefail` → sign in → complete Request access for 149 → submit → read the pass and band → Retry → Sign out. Separately repeat without the switch.  
    **EXPECTED:** A failed request is not presented as sent: the pass says **“Not sent yet”** and the band remains visible on the access/sign-in surfaces. Source: D1657/D1664’s failed-request contract. The ordinary-address repetition is control C’s successful counterpart.  
    **Break:** Double-press the request submission and Retry; inspect the final pass rather than counting the presses as requests.

13. **Sign out and back in after a refused save.**  
    **Who/setup:** Saber has made a failed change under `?savefail`; Ranger is the next person. Also run a clean, no-change counterpart.  
    **Presses:** Logout → inspect the sign-in card and band → enter Ranger’s credentials → Sign in → Retry. Then end that test by opening the ordinary address afresh, acknowledging any browser leave warning.  
    **EXPECTED:** A real pending save must not be saved under the next person’s identity. Source: D2205, **“a sign-in on a tab whose last person’s save is still waiting is held until that save lands.”** Do not call the held sign-in a fault merely because the switch keeps refusing Retry.  
    **Reading (e), shown to him:** **RECORD exactly what it shows** in the clean-start and pending-person-save cases, including what is lost when the test address is left.

14. **The failure switch affects only its own tab.**  
    **Who/setup:** One `?savefail` tab and one ordinary-address tab, first in separate profiles, then as a deliberate same-profile two-tab break test.  
    **Presses:** In each tab sign in, change a different recognisable input and inspect saving; reload the ordinary tab and reopen its input.  
    **EXPECTED:** The ordinary-address tab saves as control C does. Source: D1666, **“in the one tab opened with it”** and **“nobody else is touched.”** Record stale-tab effects separately; neither tab is assumed to refresh itself from the other.

15. **Master admin: one, two and three Show buttons on.**  
    **Who/setup:** Saber; three-squadron world. Have Kestrel and Mako perform ordinary actions that tell Saber about their squadrons; Hunter supplies a 142 action.  
    **Presses:** Open the bell with its defaults → switch 149 on → switch 150 on → switch each off and on again → pick 142, 149 and 150 at the top, reopening the bell after each pick.  
    **EXPECTED:** With multiple squadrons on, each squadron line keeps its own number and colour regardless of the top-bar pick. Sources: D2624, **“whichever squadron is picked, so nothing changes meaning at a pick”**; D2638, **“the unread dot stays the app’s blue for every line.”**  
    **Readings (g)/(h), shown to him:** **RECORD exactly what it shows** on off buttons and after returning to one shown squadron.

16. **Only another squadron on—and every Show button off.**  
    **Who/setup:** Saber; ordinary squadron notices plus a personal input/account notice.  
    **Presses:** Leave only 149 on → inspect all surviving lines → turn 149 off too → inspect empty/non-empty result → turn 150 on → restore 142 and 149.  
    **EXPECTED:** List, unread marks and Mark all read must agree about which ordinary squadron notices are included. Source: the Show contract: an off squadron’s lines are kept, not deleted, and return as left.  
    **Readings (g)/(h), shown to him:** **RECORD exactly what it shows** for zero and one switched on, especially any personal line that survives from a different squadron. Do not assume all-off means an empty bell.

17. **Plan holder whose home is not the lowest number.**  
    **Who/setup:** Saber gives Kestrel Plan of 142 through Admin → Users; compare Hunter with Plan of 149.  
    **Presses:** Sign in as Kestrel → bell → inspect Show → pick 142 → reopen → switch 142 off/on. Repeat as Hunter, with 150 View only.  
    **EXPECTED:** Kestrel’s home 149 comes before 142; Hunter’s home 142 comes first. View of 150 alone does not add its admin notification switch. Sources: D2730 Q1, **“home squadron first in every list of squadrons”**; D2202’s Plan audience. Compare the order with the Schedules menu.

18. **One-squadron admin and member.**  
    **Who/setup:** Before extra grants, Kestrel; separately Osprey and Ranger. Create a home input notification for each through another authorised person.  
    **Presses:** Sign in → bell → tap a line → return → Mark all read if offered → reopen.  
    **EXPECTED:** A bell entitled to only one squadron has no Show row; member and admin access remain their own. Source: the bell’s Show contract, **“One squadron: no row.”**  
    **Reading (h), shown to him:** **RECORD exactly what it shows** beside the multi-squadron account with only one button on. These are different starting states.

19. **A personal line from another squadron.**  
    **Who/setup:** Ranger first has a newly filed 142 input about himself. Compare a freshly created cross-squadron personal line only if a real app control can create it.  
    **Presses:** Read the home line; inspect available cross-squadron input/person controls without bypassing them. If reachable, open the resulting other-squadron line as Ranger, then repeat for an admin with one Show button on.  
    **EXPECTED:** The opened input must be the input named by the message, not a same-day input of the selected squadron.  
    **Additional reading, shown to him:** **RECORD exactly what it shows** for the retained grey after-name number on a bell with no Show row, versus no number with one Show button on. The build treats those differently. If the cross-squadron input cannot be made through this copy’s controls, mark that half **NOT WALKABLE**, not passed using planted data.

20. **Own-account lines alone, then mixed with numbered lines.**  
    **Who/setup:** Hunter receives View/Plan changes from Saber; separately prepare ordinary notifications to Hunter.  
    **Presses:** Open a bell containing only his account lines with two squadrons on → inspect alignment → produce an ordinary line through the app → reopen → tap an account line → inspect it read.  
    **EXPECTED:** His account lines wear no squadron mark and open nothing. Sources: D2624 and D2309. In a mixed list their names align with the other names, as the approved own-account drawing shows.  
    **Additional reading, shown to him:** **RECORD exactly what it shows** when the list contains account lines only: the build removes the otherwise empty number column.

21. **Show, unread marks and Mark all read agree.**  
    **Who/setup:** Saber; identified unread ordinary notices from 142, 149 and 150, plus a personal account line.  
    **Presses:** Turn 149 off → Mark all read → close/reopen → turn 149 back on → tap one of its lines → reopen → Mark all read. Repeat with a read 149 line before switching it off.  
    **EXPECTED:** Off squadron notices are not marked read by Mark all read; they return in their previous read state. Reading a line changes its unread state, not its squadron colour. Sources: the Show contract and D2638.  
    **Break:** Rapidly toggle one Show button twice, then reopen and reload; compare the final choice with the final list.

22. **Admin view, member view and lost Plan.**  
    **Who/setup:** Hunter with Plan of 149, holding both personal and 149 admin notices.  
    **Presses:** Read the admin bell → switch to member view → inspect the bell → switch back. Separately sign out, have Saber end Hunter’s Plan, then sign in as Hunter again and inspect his bell and Show row.  
    **EXPECTED:** What the bell lists and what its taps can open agree with the rights currently shown on Users. Use control C for the unchanged member-view treatment. Source: the notifications contract for admin lines whose access has ended. Record personal lines separately from administrative ones.

23. **Long list, an unread notice outside the newest thirty, and an old OIL question.**  
    **Who/setup:** Hunter or Saber; through other people’s input edits create more than thirty distinct notices. Also create an unresolved holiday OIL line before the later notices.  
    **Presses:** Open → scroll to the bottom → inspect the holiday line → tap it and prove its destination → return → Mark all read → reopen.  
    **EXPECTED:** The bell contract limits ordinary displayed notices to the newest thirty, retains a live holiday OIL line, and makes Mark all read reach unread notices beyond the displayed thirty. “↓ N more” counts the displayed rows below the visible area, not undisplayed older history. Record actual totals from the created world; do not invent a badge count.

24. **Every ordinary input-message shape.**  
    **Who/setup:** Saber or Kestrel acts on inputs naming Ranger, Osprey or Hunter; the recipient reads each result.  
    **Presses:** In independent repetitions: file for him; add/remove him; add/remove another person; cancel with a reason; un-cancel; take off/put back on the programme; file under/take out of Unavailable; change dates, times and half-day; change kind; rename the title; change remarks; replace his pending leave bid with an input. Open each resulting bell line before touching its destination.  
    **EXPECTED:** Message, input window, calendar and relevant schedule row agree on the person, dates and change. Source: the notifications register’s input lines and D769’s **“what happened and who.”** Include one change with several facts and one wrapped title. Repeat the read state, not only unread.

25. **An input deleted after its notification was sent.**  
    **Who/setup:** An admin files an input for a member, then deletes it before the member reads the earlier notice; a second input remains live.  
    **Presses:** Member opens the bell → taps the deleted input’s line → inspects the list/message → taps the live input’s line.  
    **EXPECTED:** The deleted-input tap does not open another input; the bell contract says **“That input is gone”**, marks that line read and leaves the list open. The live twin opens the correct input. This also checks that a no-destination row keeps its number and alignment.

26. **Posting lines: live row, archived row, deleted row and take-back.**  
    **Who/setup:** Kestrel posts separate spare 149 people as SANS, Overseas Sqn and Delete; use today’s date and answer the actual confirmations. Saber has 149 on.  
    **Presses:** Saber taps each resulting posting line; prove the visible destination before continuing. For the reversible posting, Kestrel later uses its own Undo post out; Saber reads the resulting record.  
    **EXPECTED:** The bell and Users agree on the person and outcome; an archived person’s row can be found; a deleted person’s line opens no replacement row. Sources: D1691, **“a deleted man’s line opens nothing”**, and the posting notification contract.  
    Include a posting-failure line only if a legitimate controls-only sequence produces it. Do not corrupt data to force it; a last-admin warning is not automatically that line.

27. **Plan lines naming a man of another squadron.**  
    **Who/setup:** Saber gives and ends Hunter’s Plan of 149; Kestrel reads. In separate repetitions, make Hunter a member, suspend/enable him, archive/restore him, or make/unmake him a master admin where the actual controls permit.  
    **Presses:** After each relevant change, recipient opens the bell → reads the full Plan line → taps it → proves the Users row and squadron, or that no row opens → returns.  
    **EXPECTED:** A “Given Plan of 149” tap opens 149’s Users at Hunter’s row while that row exists. Source: D2730 Q4. With multiple squadrons on, 149 and Hunter’s home 142 wear their own colours; source: D2652 N1. Compare each ending with the access actually left on Users.

28. **Every own-account message family.**  
    **Who/setup:** Saber changes a spare person’s role, sign-in suspension, View, Plan and master-admin status through Users. Keep another master admin available when needed.  
    **Presses:** Perform one change at a time → recipient signs in when permitted → bell → read and tap the account line. For suspension, inspect its record after enabling again.  
    **EXPECTED:** The recipient is told what changed to their account; tapping opens nothing. Source: D2251, **“whenever his account’s status changes”**, covering admin/member, suspended/enabled, View/Plan and master-admin changes. Neither the selected squadron nor another person’s name may make “you” ambiguous. Record exact wording where it differs from the quoted examples.

29. **Holiday OIL list and the direct OIL-question route.**  
    **Who/setup:** An authorised admin files qualifying work on a working day, then makes that day a public holiday through the Leave War’s controls. Separately make an individual unanswered weekend/holiday input.  
    **Presses:** Open the recipient’s bell → tap the holiday line and prove the list’s squadron, dates and inputs → close → answer through the list → reopen the bell. Run the individual-question counterpart, including from another squadron’s page.  
    **EXPECTED:** The holiday line opens the relevant OIL list; the direct question opens the relevant input. Sources: D783, **“a tap opening the list”**, and D769’s direct OIL route. Once nothing remains to answer, the holiday line and bell’s unread indication agree. Repeat with matching dates in 142 and 149 to expose wrong-squadron landing.

30. **Leave War decisions, bidding lines and reversed decisions.**  
    **Who/setup:** An admin opens bidding; a member files bids. Through the war, approve/refuse, return to pending, move, delete, change kind, and place approved leave for the member in separate repetitions.  
    **Presses:** After each action, recipient opens the bell → reads the line → taps it → proves the relevant day/person on the war. Open/close bidding and let an open stretch end in separate cases. For Undo/Redo follow scenario 7’s reachability rule.  
    **EXPECTED:** The leave and bell agree on kind, dates and decision; moved leave opens at its resulting dates. Sources: the notifications register’s Leave War decision, bidding and take-back contracts. **RECORD exactly what it shows** for any read-then-Undo case whose awareness cannot be established through the controls.

31. **SANS reminder, struck wording and extra explanatory sentence.**  
    **Who/setup:** Admin makes a spare aircrew member SANS and plans that person on an eligible future flight/sim without matching availability. The member has a sign-in.  
    **Presses:** Member reads the reminder → taps it → proves the SANS calendar’s month/day → files availability → reopens bell. Admin then changes the SANS date/tick so previously filed days are hidden; member reads the resulting line.  
    **EXPECTED:** Reminder, planned event and availability calendar agree; its tap goes to the first relevant day. Source: the SANS notification contract, **“Tap to file for availability.”** Inspect title-only, struck and extra-sentence rows in both read states. Record words that are already listed as a later wording job without treating this build as having changed them.

32. **Access requests are a bell destination, not ordinary coloured list rows.**  
    **Who/setup:** New requests to 142 and 149; Saber’s 149 initially off, Hunter holds Plan of 149.  
    **Presses:** Sign in as each admin → bell → prove the actual waiting list/squadron and any count stated → inspect the request → cancel Give access → return → acknowledge or answer it → press bell again. Repeat with 149 on/off.  
    **EXPECTED:** The newest eligible unseen request takes the bell directly to its squadron’s Users page. Sources: D2325 and the access-request bell contract. Match any stated waiting count to that list. Do not demand a coloured notification row that this route does not draw.

33. **Bug-report route, including its current limits.**  
    **Who/setup:** Hunter switches to member view, files a report on Help, leaves Help while still in member view, then switches back to admin view. Separately Osprey files a report and signs out normally.  
    **Presses:** With an unread ordinary notice also waiting, press the admin bell → prove Help opened → read the report → return and press bell again. In the Osprey repetition, inspect what survives the real sign-out/reload.  
    **EXPECTED:** The existing bug-report route matches control C; D769 names it as a direct bell destination.  
    **RECORD exactly what it shows** for report survival, other admins’ acknowledgement and squadron labelling. Saved reports and each admin’s separate acknowledgement belong to the later bell-section step, not these colour changes. Do not substitute a sign-out that skips the app’s reload.

34. **Every page from which the bell can be opened.**  
    **Who/setup:** Saber and Hunter with a prepared, persistent list; Ranger on each page offered to him.  
    **Presses:** Visit Edit Schedule, View-only Sched, Inputs calendar/list/SANS/Medical, Quals, Logic, Leave War and its ordinary subpages, Tracker, Help, and every existing Admin section. Open the Scheduler Board and use its own bell. At each place open → close with bell → reopen → press outside → reopen → Escape. Then take one destination-opening line and return.  
    **EXPECTED:** The same person sees the same eligible list and colours; the list hangs from the bell actually on screen and destinations are not hidden behind the board. Source: the shared-bell contract.  
    Inspect full-screen OIL Tracker, Insights and other covering windows too: where they expose no bell, record **no bell available** and return through their own close control; do not click a covered bell underneath.

35. **New squadron, its first admin, Undo and Redo.**  
    **Who/setup:** Saber; first run creates 150 before further changes. Second run starts with the three-squadron world and creates **145**, so numerical sorting cannot masquerade as a stable colour choice.  
    **Presses:** Record existing bell colours → + New squadron → fill number/place/first admin → Cancel → repeat and Save → turn the new squadron on → inspect → Undo → inspect Squadrons, Show and existing colours → Redo → inspect again. Only afterwards sign in as its first admin and read their account line.  
    **EXPECTED:** New squadron and Show agree; the first admin retains the special first-admin notification behaviour. Sources: D2952, **“‘+ New squadron’s’ first admin keeps its own lines”**; D2652, **“each squadron starting on a colour of its own.”**  
    **Reading (f), shown to him:** **RECORD exactly what it shows** for colour stability, creation order and restoration. Do not expose an internal saved slot as an app control.

36. **Reload, another admin and a second browser.**  
    **Who/setup:** Three-squadron world; recreate it through controls in a second browser in the same order. Use Saber in one and Kestrel with the necessary Plan rights in the other.  
    **Presses:** Photograph matching numbered lines/Show buttons → change Show choices → reload → sign in again → revisit the same bell from several pages. Compare both browsers and both admins.  
    **EXPECTED:** Before anyone has chosen custom colours, each matching squadron has the same starting colour across screens. Source: D2731 Q3c, **“one starting colour on every screen.”** Show choices remain the signed-in person’s own saved choices.  
    **Reading (f), shown to him:** **RECORD exactly what it shows** for an additional repetition creating the later squadrons in a different order. Do not describe these separate browsers as synchronised.

37. **Measure every row shape against the approved drawings.**  
    **Who/setup:** Saber/Hunter; combine ordinary input, posting, Plan, own-account, holiday, Leave War and SANS rows produced above.  
    **Presses:** Open at the top → capture unread rows → read selected rows → reopen → scroll every remaining row into sight. Compare beside the approved two/three-squadron desktop and phone drawings, the read-line drawing and the own-account empty-column drawing.  
    **EXPECTED:** Every title/name starts in one column, including empty-number account rows; two-number Plan rows retain the home number after the name; number/Show colours match; unread dots stay blue. Sources: D2624, D2638 and approved section 3. Measure left edges, wrapping, number boxes and footer placement, with marked side-by-side pictures. A common three-digit width alone is insufficient: include scenario 43’s different-width numbers.

38. **Midnight while the bell remains open.**  
    **Who/setup:** Kestrel reads a freshly created Plan line about Hunter; use a running clock just before midnight in the app’s effective timezone. Include a bidding stretch that ends that night.  
    **Presses:** Open before midnight → leave open through midnight → capture before touching anything → close/reopen → inspect again after reload.  
    **EXPECTED:** No line changes which squadron it claims merely because today changed; dates and age wording must describe the same event. Compare the ended bidding line with its actual period.  
    **Reading (i), shown to him:** **RECORD exactly what it shows** before/after midnight. The discriminating counterpart is Hunter moving home after the line’s day. **That counterpart is not walkable through this copy’s controls:** Transfer to Sqn is deliberately absent. Ordinary midnight with an unchanged home does not prove the choice between historical and current home.

39. **Plain-user round: managing a sign-in from start to finish.**  
    **Who/setup:** Kestrel; one spare roster man, one waiting request and one brand-new person.  
    **Presses:** Enter Users through normal navigation → search → open/close Filter and use a relevant tick → open/close the row → type and Cancel → reopen and Give sign-in → inspect row → change Role and Save → Suspend → Enable. Exercise Give access/Cancel/Refuse on disposable requests; exercise + Add a person/Cancel and a completed addition. Inspect relevant roster/Quals entries, then sign in as each affected person and inspect their bell.  
    **EXPECTED:** Every completed result agrees across the row, actual sign-in, role and recipient’s bell; cancelled work leaves no completed change. Sources: D204, D2251, D2952 and the Users one-door contract.  
    **Breaks:** Duplicate sign-in, double final press, Enter while saving, and browser Back/Forward after completion. Record outcomes; no invented refusal sentence.

40. **Plain-user round: checking the bell and finishing the task it names.**  
    **Who/setup:** Hunter with a useful mixed list and 142/149 on.  
    **Presses:** Open bell → scroll → switch a squadron off/on → bring a partly hidden line wholly into sight → tap → prove the opened destination → complete the ordinary task → use that surface’s close/Done control → reopen bell → Mark all read → close by each supported route. Repeat from the board. Finally make a failed save under `?savefail` and try Show, a destination-opening line and Mark all read.  
    **EXPECTED:** The ordinary round reaches the named work and leaves bell, source record and unread marks consistent. Source: the bell contract and D1557’s end-to-end plain-user requirement. A destination blocked by a genuine failed save remains unread with its list open; source: D2594/D2627.  
    **Breaks:** Double-tap a line; tap Mark all read while a save is pending; use Back/Forward; repeat in a second stale tab. **RECORD exactly what it shows** where no ruling settles the outcome. Never treat an open-window refusal as part of this check.

**SHOULD scenarios**

41. **Keyboard use and visible focus.**  
    **Who/setup:** Hunter, mixed list; Kestrel, an editable sign-in row.  
    **Presses:** Use Tab/Shift+Tab and Enter/Space to open the bell, reach Show, a notice and Mark all read; Escape to close. Complete Give sign-in and Give access with the keyboard, including Cancel.  
    **EXPECTED:** Changed controls remain usable with visible focus; compare unchanged navigation with control C. Source: the design guide’s keyboard rules and the approved cyan focus ring. Record a missing pre-existing keyboard route separately from a regression.

42. **Desktop at 125% zoom.**  
    **Who/setup:** Saber; scenario 37’s mixed list, followed by a failed-save band. Start the browser at the intended scaling.  
    **Presses:** Open → scroll → toggle Show → read a wrapped line → reopen → Mark all read. Repeat on the board and Users.  
    **EXPECTED:** Names remain aligned; numbers, dates and actions stay readable and reachable; the band does not cover them. Sources: the bell layout and failed-save contracts. Measure the rendered result, not a screenshot enlarged after capture.

43. **Eight squadrons and different-width numbers.**  
    **Who/setup:** Saber makes additional squadrons through + New squadron, selecting an eligible first admin each time. Include a short and a long permitted squadron number, alongside 142/149/150.  
    **Presses:** Turn the relevant squadrons on → slide Show horizontally on the phone → create ordinary notices through their admins → scroll every row into sight → turn the widest-number squadron off/on.  
    **EXPECTED:** Show stays one sliding row. Source: D2321, **“one row that slides sideways.”** Names remain aligned to the widest number shown, including when that row starts below the fold.  
    **Reading (f), shown to him:** **RECORD exactly what it shows** for the fourth through eighth starting colours and their readability.

44. **Long names and words read by the actual recipient.**  
    **Who/setup:** Through controls create a permitted long callsign, a long input title and a meaningful cancellation reason; include a two-number Plan line and a SANS explanation.  
    **Presses:** Recipient opens each unread row → reads it aloud in plain terms → taps where applicable → returns and reads it muted.  
    **EXPECTED:** Name, squadron, date, change and actor remain understandable and agree with the destination. Source: D769’s message shape and the writing guide’s rule to preserve facts. **RECORD exactly what it shows** where wording depends on readings (b), (c), (h) or (i); do not rewrite it during the walk.

45. **His real iPhone look.**  
    **Who/setup:** His own phone, a prepared ordinary-address world and a separate `?savefail` run.  
    **Presses:** Sign in with the real keyboard → give a sign-in using the native Role picker → open a long bell → flick vertically → slide Show sideways → stop on a partly hidden row → tap it → return → inspect Retry with the keyboard open and closed.  
    **EXPECTED:** The visible result follows the approved phone drawings and the same account/save rules. Inspect actual finger targeting, Safari’s moving bars, keyboard movement, native picker, font rendering and whether dragging the bell’s footer moves the page behind it. These require **his look**; Windows phone emulation cannot certify them. No screen-reader work is included.

**State × reading coverage**

Every applicable bell state below is checked **unread and read**, at both widths, with the top bar on each permitted squadron. “—” means the reading does not govern that state.

| Account/save state | (a) New vs re-linked | (b) Existing vs brand-new man | (c) Announcement wording | (d) Read then Undo | (e) First write exemption |
|---|---:|---:|---:|---:|---:|
| Give first admin sign-in | 2, 9 | 2, 8 | 2, 5 | 6–7 | — |
| Approve onto existing man | 3, 9 | 3, 8 | 3, 5 | 6–7 | — |
| Member twins | 4, 9 | 4, 8 | 4 | 4, 7 | — |
| One-step new person, both doors | — | 8 | 8 | 8; heed Undo limit | — |
| Ordinary role change comparator | — | — | 2, 28 | 7 | — |
| First admin of new squadron | — | 35 | 35 | 35 | — |
| Fresh / previously opened profile | — | — | — | — | 10–12 |
| Clean sign-out / failed-save sign-out | — | — | — | — | 13 |
| Switch absent / another tab | — | — | — | — | 1, 14 |
| Actual re-link | No control: 9 | — | RECORD if ever reachable | — | — |

| Bell state | (f) Starting colour kept | (g) Off-button appearance | (h) One shown: numbers/column/home | (i) Subject’s home on line’s day |
|---|---:|---:|---:|---:|
| Master: three on | 15, 35–37 | 15’s off/on twin | 15–16 | 27, 38 |
| Master: two on | 15, 35–37 | 15, 21 | 15–16 | 27, 38 |
| Master: home only on | 35–36, then enable second | 15–16 | 15–16 | 27’s one-on twin |
| Master: other squadron only on | 35–36, then enable second | 16 | 16, 19 | 27’s one-on twin |
| Master: none on | 35–36, then restore | 16 | 16 | — unless a personal subject line remains |
| Plan holder, home not lowest | 17, 36 | 17, 21 | 17 | 27, 38 |
| One-squadron admin, no Show row | 36, after grant counterpart | No button | 18 | 27’s no-Show counterpart |
| Member, no Show row | No coloured Show row | No button | 18–19 | No Plan-admin line entitlement |
| Own-account-only / mixed list | 20, 37 | 20 with toggles | 20 | No subject-home mark |
| Empty / all read / hidden ordinary lines | 16, 21, 37 | 16, 21 | 16, 21 | Applies only if a subject line remains |
| Long list / partly hidden / beyond thirty | 23, 37, 43 | 21, 43 | 23 with one/two on | 27’s line placed below fold |
| Member view / Plan ended | 22 | 22 where row remains | 22 | 22, 27 where still entitled |
| Failed save / reload / second browser | 36, 40 | 36, 40 | 36, 40 | 38 after reload |
| Midnight; subject later moves | 38 | 38 if Show changes | 38 | 38; actual home-change half not walkable |

Access requests, bug reports and direct individual OIL questions are **separate bell destinations**, covered by 29, 32 and 33; they do not acquire list-row geometry merely because they light the bell. “↓ N more” is covered by 23, 37, 40 and 43. No new numeric unread badge is assumed: compare the existing bell light, row dots, any count actually stated, and Mark all read.

**The three scenarios most likely to fail**

1. **37 — Measured alignment across every row shape.** Empty account columns, two-number Plan rows, wrapped titles and rows initially below the fold exercise different layouts that three short sample lines would miss.
2. **19 — A personal other-squadron line with only one squadron shown.** The build distinguishes “no Show row” from “one button on”; that can leave the same kind of message labelled differently or ambiguous. Its controls-only reachability must be established first.
3. **10 — First-ever `?savefail` sign-in followed immediately by a change.** Starting the app and refusing the person’s saves now meet at a timing boundary. Both a stranded first sign-in and an accidentally successful first edit would defeat the switch’s purpose.
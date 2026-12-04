Model: GPT-6 Astra

Model id: `gpt-6-astra`.

I read the scenario brief first, then the required working rules, Codex guide, U6 build brief, Pass 0 and build reports, U5/U6 backlog entries, relevant full rulings, screen contracts, design practices, platform and access documents, world-building scripts, changed screen paths and tests, and §7.11’s full lessons. Source helpers checked the drawings, controls, permissions and world facts; they did not supply another scenario designer’s list.

I did not open a U6 scenario list, another designer’s folder, or a separate reader’s report or walk evidence sheet. Two exposure limits must be recorded: the supplied handoff still contained U6 build/night blocks; an allowed U5 setup read accidentally extended into the first eleven steps of its opening scenario. Those steps were excluded from this list’s reasoning. No handoff was read after compaction. The jump films were present but could not be played with the available local tools; their reached stills were inspected.

This export has no Git history or supplied change patch, so its exact walked revision could not be confirmed. These are proposed scenarios, not observed passes. No files changed, tests ran, or app walk took place.

Rulings: none this session.

The following conventions apply to every scenario:

- **PC:** Chromium started at 125%, real 1536×730 window, no emulated screen. **Phone:** WebKit 402×874, touch, density 3. **Small phone:** WebKit 375×667, density 2. Other sizes are named below. Simulated page zoom is labelled separately from real Safari zoom.
- Start each independent branch from a fresh copy of the named world, originally made through app controls. Actors take turns in one tab. Check each saved world after loading it, particularly WebKit; never keep restoring it over the running app.
- **`jump142`:** People 59; Outgoing 1, Cinch; Incoming 1, Basher; From other squadrons 1, Kestrel under View only. **`cards`, 149:** People 9; Incoming 1, Heron; From other squadrons 3; no Outgoing. **`cards`, 150:** People 0; Outgoing 1, Mako. A heading’s whole count remains the jump’s count through search and Filter.
- For each press, capture the visible result, including feedback outside the immediate work area. On phones take a picture within about 100 ms, with the pointer left where it pressed, and another after settling. Motion cases need a recording and inspected intermediate frames.
- Press visible controls at their actual positions. Do not let an automation helper scroll first, or disable smooth scrolling. Open every deciding picture. A measured box or requested scroll is not proof of painted pixels.
- Every builder reading below is **SHOW HIM — the reading’s case — shown to him**, never PASS. Where the result has no settled authority, **RECORD exactly what it says**. Missing real-device evidence remains missing.

**A01 · Add people and find the result elsewhere**

**Signed in:** Saber, `world`, viewing 149. **Size:** PC and Phone.  
**Set-up:** Confirm People 10 and From other squadrons 3. Reserve unique names and sign-ins through search.

**Presses → EXPECTED:** Press “+ Add a person” → the form opens visibly, its opener disappears, and the callsign box is ready. Enter a Pilot with initials and CAT, leaving sign-in blank; press “Add person” → People becomes 11, its jump says 11, and the form clears for another person. Check his Quals row, Leave War entry from today and Squadrons’ count of 11. Return; add a second person with sign-in and a later Post in date using “Add person and sign-in” → Role was offered only after entering a sign-in; Incoming appears with 1, People remains 11 and Squadrons still counts 11 today. Sign in as the new person, then return as Saber and reload → the same results remain. Picture each resulting list and the cleared form.

**Checks:** R1, R4, R8, R11; D1557, D3100. **Lessons:** 1, 3, 12, 14, 17, 25, 28, 33.

**A02 · An ordinary whole-row round**

**Signed in:** Saber, `world`, 142. **Size:** PC and Phone.  
**Set-up:** Add disposable people through the form: one with a sign-in and one without.

**Presses → EXPECTED:** Open the account row → sign-in, Role, access lines and Save/Cancel appear. Expand and close “What each role allows”; change a value, Cancel, reopen → the saved value remains. Change and Save → the closed row and later sign-in show the saved result. Suspend, inspect the sign-in result, then Enable → the row and sign-in agree. Open the person without an account and use “Give sign-in” → that person gains the account without gaining a second roster row. Archive, open Archived, change the name with “Save name”, then Restore using Post in → each list and count follows the action. Press Delete once → “Tap again to delete <callsign>” and its explanation appear; Cancel without deleting. Picture each editor, confirmation and resulting row.

**Checks:** R11; existing whole-row contract; D1557. **Lessons:** 1, 3, 12, 14, 17, 19, 25, 33.

**A03 · Waiting requests, both ways of giving access**

**Signed in:** New applicants during setup; then Hunter, `world`, 142. **Size:** PC and Phone.  
**Set-up:** Through sign-in → Request access, create distinct requests for an existing roster person, a new person and a refusal.

**Presses → EXPECTED:** Open Users → Waiting for access stands above People, without its own jump. Press Give access → “On the roster” and “New person” are available. Open each choice, cancel it and reopen. Link the first request to its existing roster person → “Give access” supplies a sign-in without increasing People. Complete the second through “Add person and give access” → exactly one new person and account appear; People and its jump increase together. Refuse the third → that request leaves the waiting list. Inspect each applicant’s next sign-in and the Admin waiting badge. At zero, picture “Nobody is waiting for access.” Record each receipt exactly.

**Checks:** R1, R11; D1557. **Lessons:** 1, 3, 12, 14, 17, 25, 33.

**A04 · Squadrons remains usable beside the persistent jumps**

**Signed in:** Saber, then Kestrel, `world`. **Size:** PC and Phone.  
**Set-up:** Start on Users, with all work saved.

**Presses → EXPECTED:** Press Squadrons → its page opens; on PC the Users jump list stays in place with nothing lit. Open a squadron, its Place list and “+ New place.”; fill the new-place fields, Cancel, reopen → the abandoned values were not saved. Save a deliberate place change → the page says “Saved at once. The new place applies from tomorrow.” Inspect the place editor and the squadron’s effective place before and after the date changes. As Saber, open “+ New squadron”, choose its number, place and first admin, then Save → the squadron appears once and is selectable. As Kestrel, inspect the controls and grey reasons actually offered. Picture every opener and closure; do not assume Escape closes the New squadron form.

**Checks:** R2, R3, R11; D3104, D1557; existing Squadrons contract. **Lessons:** 3, 12, 14, 17, 19, 23, 27, 29, 33.

**A05 · Squadron config and its three template windows**

**Signed in:** Hunter, `world`, 142. **Size:** PC and Phone.  
**Set-up:** Use disposable template names. For Day templates, first save a day through its ordinary Templates menu.

**Presses → EXPECTED:** Open Squadron config → the heading names 142; desktop jumps remain present and unlit. Move Section order up/down, reset it, change Flying-wave order and use “Turn off wave order” where offered → inspect the corresponding schedule result after each change. Open Duty templates, Day templates and Wave templates → their actual windows appear; the last is titled “Flying waves”. Exercise template selection, new template, names, role/line addition and removal, ordering and time boxes. Close each by Done, X, outside press and Escape in separate branches → the window closes by the existing rule and the page beneath stays where it was. Reopen and inspect the saved changes in the schedule. These windows save as used; Done is not Cancel. Picture the window and its result, including when opened while the column is internally scrolled.

**Checks:** R3, R11; D1557, D3104; existing config contract. **Lessons:** 3–5, 12, 14, 17, 19, 23, 25, 28, 33.

**A06 · Data dates and confirmation without clearing records**

**Signed in:** Saber, `world`. **Size:** PC and Phone.  
**Set-up:** Open Data after using Users’ jumps.

**Presses → EXPECTED:** In both Old clutter and Edit history, select “Anything older than a date”, “A specific date” and “A date range” → the appropriate date control appears. Open and close the calendar, month/year choices and range selection through their available ways. Press the clear action once on a nonempty period → it becomes “Tap again to clear …”; change the period or dates → that confirmation is disarmed. Use an empty period → “No old clutter in that period” or “No edits on record in that period”. Do not perform the second destructive press. Picture each state; all desktop jumps remain unlit, and date controls are not pushed down by Users’ old stopping space.

**Checks:** R3, R8, R11; D3104; existing Data contract. **Lessons:** 3, 5, 12, 14, 16, 17, 19, 23, 33.

**A07 · Every available jump from top, middle and foot**

**Signed in:** Hunter on `jump142`; Saber on `cards`, 149. **Size:** PC and Phone.  
**Set-up:** On 149, additionally post a spare person out on a future December date through Leave War, giving People 8, Outgoing 1, Incoming 1 and From other squadrons 3.

**Presses → EXPECTED:** From the page top, middle and exact foot, press each of the four jumps in separate runs → that jump lights immediately; its heading is reached below the pinned band with the small 8 px clearance where travel permits. At the page’s limit, the heading may remain lower, but stays visible and its pressed jump remains lit. After rest, only that heading turns white for about a second and then fades. Counts match the headings, not the drawing’s example numbers. Picture the press, stopping position, white and fade. **SHOW HIM:** the shared stopping line, white-after-rest and native duration.

**Checks:** R1, R5, R7, R8; D2652, D3102, D3103. **Lessons:** 2, 3, 5, 7, 8, 20, 22, 30, 32.

**A08 · Following the list without pressing a jump**

**Signed in:** Hunter, `jump142`; Saber, `cards`, 149. **Size:** PC, Phone, PC at 67% and 2560 wide.  
**Set-up:** Enter Users fresh so no press holds a jump. Keep foreign folds closed, then repeat with them open.

**Presses → EXPECTED:** Scroll slowly from top to bottom → the lit jump follows the heading at the stopping line, then advances through the final screen of travel so From other squadrons is lit at the foot. Scroll back → the changes reverse in the same order. Repeat with short groups and a window tall enough that the entire page cannot scroll → the first live jump is lit until a deliberate press holds another. Picture both sides of each change, including a heading still below the usual top line. Do not hard-code the drawings’ remaining-scroll distances. **SHOW HIM:** what “in view” means near the end.

**Checks:** R7; D3103. **Lessons:** 1, 2, 5, 11, 20, 22, 32.

**A09 · A jump opens a fold without moving the control under the hand**

**Signed in:** Hunter, `jump142`. **Size:** PC and Phone, including 200%.  
**Set-up:** Fold Outgoing, Incoming and From other squadrons through their headings. Repeat with a matching search active.

**Presses → EXPECTED:** Press each folded group’s jump → that group opens and the jump runs; it never toggles the group shut. Press it again while open → it remains open. Clear the search → the retained fold choices follow the same rules as pressing the heading. Compare with pressing the heading itself near the page foot. Picture the control before, immediately after and after rest; measure any movement under the pointer separately from the intended scroll. **SHOW HIM:** opening a fold as the heading would. Any unruled movement caused by opening it is **RECORD exactly what it says**, with the displacement pictured.

**Checks:** R5, R6, R9; D2652, D3086; U6 fold-movement lead. **Lessons:** 3, 17, 20, 26–28, 30, 32.

**A10 · Unsaved row work survives every jump**

**Signed in:** Saber, `jump142`, then `cards`, 149. **Size:** PC and Phone.  
**Set-up:** In separate branches open and change a whole row, a foreign short row in the block, its home-fold copy and an archived row. Record the last real Undo step.

**Presses → EXPECTED:** Press each live jump, scroll manually, wait through white/fade, then return to the editor → the same row remains open with exactly the typed or picked value. No save, changed-row note or new Undo step comes from jumping. Press the existing Undo once in a disposable branch → it undoes the recorded real change, not a navigation action. Picture the editor before and after; watch for caret, selection or native picker resets during scrolling. A heading’s own closing press is a separate action and must not be confused with a jump.

**Checks:** R5–R8, R11; D2821. **Lessons:** 1, 3, 4, 17, 20, 22, 25, 32.

**A11 · Add stays open while jumping and changing its height**

**Signed in:** Hunter, `jump142`. **Size:** PC, Phone and Small phone at 200%.  
**Set-up:** Open Add, type a unique person and leave it unsaved.

**Presses → EXPECTED:** Enter and clear a sign-in → Role appears and disappears, while the entered person details remain. Choose Personnel and then Pilot → CAT’s enabled state follows. Press each jump with Add still open → Add stays open, no person is added, and the pinned band is measured from its current contents. Return to Add → its fields remain reachable. Cancel → the full-width phone “+ Add a person” returns; on PC search returns to its normal width. Picture every height/width change and the first frame of the next jump.

**Checks:** R4–R8, R11; D3098 where search is used. **Lessons:** 3, 5, 14, 17, 23b, 27, 28, 30, 32.

**A12 · What does—and does not—end a settled hold**

**Signed in:** Hunter, `jump142`. **Size:** PC and Phone.  
**Set-up:** Press Incoming and wait until the run and white finish.

**Presses → EXPECTED:** Tap blank page; open a visible row; press search; open Filter; type a search that still includes Incoming → Incoming stays lit where none of those actions scrolls or hides it. At the page foot, turn the wheel without moving the page → it remains lit. Then make a real page scroll → the page position decides the lit jump. Repeat after a landing holds a group. Capture the page position as well as the light, so a browser-induced scroll is not misreported as “nothing moved”. **SHOW HIM:** both sides of the hold’s exact end.

**Checks:** R7; D3103. **Lessons:** 1, 3, 17, 20, 22, 26, 32.

**A13 · Interrupt a run with the page, but not with a nested control**

**Signed in:** Hunter, `jump142`. **Size:** PC at 125% and 200%; Phone.  
**Set-up:** Start a long jump from the opposite end.

**Presses → EXPECTED:** During the run, use a page wheel, finger movement or page-scrolling key → the held selection ends and no delayed white from that interrupted run appears. Pair this with a wheel during a run that cannot move farther at the foot → the builder still ends the hold; **SHOW HIM — the reading’s case — shown to him**. In separate runs scroll inside Filter or the left column, use arrows inside a select/text box, and use Space on a button → these are not page-scroll instructions. Picture the light and eventual heading, and record which action actually moved the page.

**Checks:** R5, R7, R10; named Pass B reading. **Lessons:** 2, 4, 14, 20–22, 26, 31, 32.

**A14 · The newest jump or landing owns every delayed effect**

**Signed in:** Hunter or Saber, using `jump142` and the bell setups in A28. **Size:** PC and Phone.  
**Set-up:** Prepare two distant targets and a real bell item before starting.

**Presses → EXPECTED:** Press a second jump during the first run, again during its white second, and again during its fade → only the newest target remains selected and receives subsequent white/focus effects. Repeat the same jump rapidly. Then replace a jump with a bell landing, and a landing with a jump → the newest action wins; an old heading never flashes afterwards and an old keyboard destination never steals focus. Leave Users during a pending run and return after its timers would have finished → no delayed white appears. Record first frames through at least the older run’s possible completion.

**Checks:** R5, R7, R10. **Lessons:** 3, 10, 20–22, 30, 32.

**A15 · Pointer and keyboard reach different focus destinations**

**Signed in:** Hunter, `jump142`. **Size:** PC; Phone with a hardware keyboard.  
**Set-up:** Start with no editor or popup open.

**Presses → EXPECTED:** Tab through every jump; press Enter and, separately, Space → the target opens if folded, the reached heading receives keyboard focus, and the next Tab enters that group. Repeat People, whose heading is not a fold button. Press a jump by mouse, then Space as named in the build brief → the page moves down without folding a group; pointer activation must not send keyboard focus to the destination heading. Repeat with a prior text selection and with grey jumps. Picture complete focus outlines, including within the short left column. **SHOW HIM:** keyboard destination and grey-button reachability.

**Checks:** R9, R10; D3162 excludes spoken checks. **Lessons:** 3, 5, 14, 22, 23, 31, 32.

**A16 · Search leaves grey places rather than rearranging the jumps**

**Signed in:** Hunter, `jump142`, 142; Saber, `cards`, 149. **Size:** PC and Phone.  
**Set-up:** Check unique strings against the current world.

**Presses → EXPECTED:** On 142 search `Cin`, `Bas` and `Kes` separately → only the corresponding group remains live, while the other existing jumps stay grey in their original places with whole counts. Press and keyboard-activate each grey jump → nothing opens, scrolls or lights. Search `zzqq` → “Nobody matches.” and all jumps grey. On 149 search `Bol` → Bolt appears only under 142’s fold and every jump is grey despite a real result. Search `Hun` → Others is live. Clear → groups return without reviving a hold whose group was hidden. Picture each search, including the unchanged widths.

**Checks:** R1, R7, R9; D2652, D3084–D3086. **Lessons:** 1, 3, 17, 22, 27, 30, 32.

**A17 · Filter-empty is different from search-hidden**

**Signed in:** Hunter, `jump142`. **Size:** PC and Phone.  
**Set-up:** Clear search. Use a combination such as Personnel plus a CAT that leaves the relevant groups empty; verify it from the current rows.

**Presses → EXPECTED:** Tick the combination → existing headings remain with whole counts and “Nobody matches.” under emptied groups; their jumps remain live. Press each → it reaches the empty heading. Add a search that finds none of the kept rows → the corresponding groups hide and jumps go grey. Clear the search → the empty headings and live jumps return. Press “Clear all”, and in another branch the separate “Showing … · Clear” → ticks clear and rows return. The panel stays open after ticking; outside press, Filter itself and Escape close it by their existing rules. Picture both empty states side by side.

**Checks:** R7–R9; D3085, D3099. **Lessons:** 1, 3, 17, 19, 23, 27, 32.

**A18 · Rejudge position after a redraw with no scroll**

**Signed in:** Saber, `cards`, 142 and 149. **Size:** PC and Phone.  
**Set-up:** Place a heading close to the selection boundary. Run each branch once without a hold and once with a live pressed hold.

**Presses → EXPECTED:** Open/close a fold, a whole row, a short row, role details and Add; tick/untick Filter; clear a search; Undo a change → where the page itself did not scroll, the unheld light follows the newly positioned headings immediately. A still-live held jump stays held. If its group disappears, that hold ends permanently. Picture the heading and selection in the first draw, not only after manually scrolling. Include editor expansion above the boundary and contraction below it, not just one fold.

**Checks:** R6–R9; D3103. **Lessons:** 1, 3, 17, 22, 27, 30, 32.

**A19 · Phone fitting in both directions**

**Signed in:** Hunter, `jump142`. **Size:** Phone and Small phone at 100%, 125%, 150%, 200%, plus intervening widths near each change.  
**Set-up:** Four jumps present; repeat at top and while pinned.

**Presses → EXPECTED:** Increase and decrease zoom/available width → the measured progression is equal shares with counts, widths suited to the words with counts, counts removed, two per row, then one per row only when half a row cannot hold the widest bare word. Counts return only where every button can show its count; no mixed count/no-count row, clipped word or sideways jump strip. Go back through every boundary → the earlier look returns without a transient squeezed frame. Search and clear → the chosen widths do not change merely because jumps become grey. **SHOW HIM:** all-or-none counts, one-column counts and the narrow-phone trade-off.

**Checks:** R4, R9; D3302; Pass C1 readings. **Lessons:** 1, 6, 8, 11, 17, 20, 22, 23b, 27, 30, 32.

**A20 · Counts and membership change the fitted row without resizing**

**Signed in:** Saber, `cards`, 149; Hunter, fresh `world`, 142. **Size:** Phone near a fitting boundary; Small phone.  
**Set-up:** On 149, use Add to take People from 9 to 10. For three digits, add 41 uniquely named people to `jump142`’s People 59 through Add. Separately, on fresh 142 archive/restore Basher with a future December date, then post Cinch out on a future December date as the latest action.

**Presses → EXPECTED:** Save the 10th and 100th People rows → heading and jump update together and fit is reconsidered immediately, without a resize. Undo/Redo → the fitting reverses. In the second setup, Undo the post-out, then the restore → four jumps become three, then two; no dead gap remains. Redo → they return in order. Hold the disappearing jump before Undo → it cannot remain lit or later flash. **SHOW HIM:** with three buttons in two rows, the third stands under the first; two buttons do not acquire an unnecessary empty second row.

**Checks:** R1, R4, R7; D3302. **Lessons:** 1, 3, 17, 22, 25, 27, 30, 32.

**A21 · Cross the desktop/phone boundary while work is open**

**Signed in:** Hunter, `jump142`. **Size:** 820/821/822 px, 1024 px, Phone landscape 874×402; PC started at 150% and 200%.  
**Set-up:** Scroll with Incoming held; open a row with an unsaved pick. Repeat with Add and Filter open.

**Presses → EXPECTED:** Narrow across the boundary and widen back → exactly one jump presentation exists: the desktop list or phone row. Counts and visibility agree with the current page, and no old copy later flashes or steals focus. Recheck the stopping position after each crossing. Turn the phone sideways → the desktop column appears and remains usable in the short height. Return upright → the phone row fits afresh. **RECORD exactly what it says** for any unruled preservation of the held selection across replacement; an invisible or wrong-squadron jump must never remain lit.

**Checks:** R2–R4, R7, R8, R11. **Lessons:** 1, 10, 17, 20, 22, 27, 30–32.

**A22 · Pinned fills, hairlines and the first row underneath**

**Signed in:** Hunter, `jump142`. **Size:** PC and Phone, 67–200%, including 2560 wide and 821 px.  
**Set-up:** Use long rows, an open editor, Add open/closed, search-empty and Filter-empty states.

**Presses → EXPECTED:** Scroll slowly across the point at which the controls pin, reverse, then flick through it → desktop search/Filter/Add remain below the top bar; phone search/jumps remain below it while Add and “< USERS” scroll away. At rest, “< USERS” is whole and pressable and the hairline is absent; when stuck, the hairline spans the band. At no intermediate frame may names, dots, focus rings or posting tags show through, beside or above the pinned fill. Inspect both edges and the seam under the main bar. Run the authorised visual spill probe separately; its result is valid only if it actually found the pinned parts. **SHOW HIM:** rest/stuck fill spacing and hairline trigger.

**Checks:** R8; D1518, D1519, D3006, D3102. **Lessons:** 5, 8, 11, 13, 15, 20, 22, 24, 30, 32.

**A23 · A taller top bar while the rows are already pinned**

**Signed in:** Hunter, saved `jump142`. **Size:** PC, Phone and Small phone at 200%.  
**Set-up:** In a disposable browser-storage copy, use the approved `?savefail` address switch. This is a failure stand-in, not a normal user action.

**Presses → EXPECTED:** While scrolled and pinned, make a small real saved change → “Not saved”, “keep this page open” and Retry appear. The column, pinned rows, hairline and stopping position move below the taller bar together, with no overlap or uncovered strip. Press a jump and focus a low field → both clear the current band. Press Retry → the failure remains while the switch is on; it does not falsely show success. Compare a fresh normal-link branch with no warning. Picture the band’s arrival, Retry and the next landing.

**Checks:** R3, R5, R8; D1666, D1518, D3102. **Lessons:** 3, 5, 15, 17, 22, 24, 30, 32.

**A24 · The left column’s own scrolling**

**Signed in:** Saber, `jump142`. **Size:** Real PC windows started at 125%, 150% and 200%; neighbouring short heights; landscape Phone.  
**Set-up:** Make the available height shorter than the four real Admin entries and Users’ jump list. Do not invent a fifth entry.

**Presses → EXPECTED:** Wheel and Tab inside the column → every entry, including Data, becomes reachable with its full focus ring. At its ends, continue with a real wheel → record whether movement leaks into the page or rebounds; the column must remain usable without hiding its last entry. Press each Admin entry and return → the Users card does not shrink and move the next entry under the pointer. Jumps stay present but unlit on other Admin pages. Repeat with a warning band and an editor open in the other page. **SHOW HIM:** internal scrolling and its available-height reading.

**Checks:** R2, R3, R10, R11; D3104. **Lessons:** 3, 4, 9, 17, 22, 27, 30–32.

**A25 · Filter’s own room, including the keyboard**

**Signed in:** Hunter, `jump142`. **Size:** PC short window; Phone; Small phone at 200%.  
**Set-up:** Run at rest, while stuck, and with only “Nobody matches.” shown.

**Presses → EXPECTED:** Open Filter → its foot fits within the visible screen with the stated clearance, measured from where the panel actually opens. Scroll inside it → every Seat, CAT and Role choice and “Clear all” is reachable without first scrolling the page underneath. Open the keyboard from search, then Filter; turn the phone and close/reopen the keyboard → the cap follows the visible room. Ticks keep the panel open; Clear all works; Escape returns focus to Filter. Picture first-open and bottom-of-panel states. **SHOW HIM:** desktop capping and the panel covering the jump row. Where almost no usable room remains, record it rather than claiming a usable fit from a nonnegative height.

**Checks:** R8; pinned-row contract and Pass C2 readings. **Lessons:** 4–6, 14, 17, 19, 22, 23b, 28, 30–32.

**A26 · Every actual input type under the pinned rows**

**Signed in:** Saber, `cards`, with fresh request/disposable-person setup from A01–A03. **Size:** Phone and Small phone; repeat deciding cases on a real iPhone.  
**Set-up:** Use the source-derived inventory: search; Add’s name, initials and sign-in; native Seat/CAT/Role selects; whole-row sign-in; archived name; request person picker and new-person fields; Post in calendar and month/year choices.

**Presses → EXPECTED:** Tap each field low on the screen, then one already visible near the pinned band → the active box is usable above the keyboard and below the pinned controls, with no extra lift for a box already visible. Move between fields, close/reopen keys and return from another app → no jump, shortening flash or abandoned spacer. Open the date calendar → it is the app calendar, not a typed date box; its own choices close in the proper order. For an editor taller than the remaining space, record the visible part and how its next control is reached. **SHOW HIM:** the lift’s added upper limit. Real Safari motion remains real-device evidence.

**Checks:** R8, R11; D1412; keyboard contract. **Lessons:** 5–7, 12, 14, 19, 21, 22, 28, 30, 32.

**A27 · Real finger motion, spring and browser bars**

**Signed in:** Hunter, `jump142`. **Size:** Real iPhone, upright and sideways, normal and enlarged page zoom.  
**Set-up:** Begin at top, middle and foot; repeat with an open row.

**Presses → EXPECTED:** Make slow drags, ordinary flicks, short/long holds and curling gestures; press a jump while the list is still gliding → record whether the first tap only stops the glide, then the next activates the jump. Pinch at top and midway, with fingers drifting → the ordinary page must not become stranded at a pinch zoom; inspect the pinned band throughout. Flick into the foot spring and back while Safari’s toolbar folds/returns → no list content leaks through the band. Keep the known Chrome top-bar exception distinct from leakage through Users’ own rows. Picture under the fingers, mid-gesture and at rest. No emulator substitutes for this result.

**Checks:** R5, R8; D1567, D1518, D1873, D2056. **Lessons:** 2, 6, 7, 13, 15, 20, 21, 24, 26, 30, 32.

**A28 · Real bell landings into every mapped place**

**Signed in:** Hunter and Saber taking turns, fresh `world` per branch. **Size:** PC and Phone.  
**Set-up:** Make the items through controls, never by inserting notifications:

- People: Hunter posts a spare 142 person to SANS today; Saber receives “Posted out · now SANS”.
- Archived: Hunter posts a spare person Overseas today.
- Incoming: restore that archived person with Post in 14 Dec; the earlier posting item remains.
- Outgoing: Saber first reads the SANS posting item; Hunter changes that already-run posting to a future date; Saber receives its taken-back item.
- Block: Saber gives Kestrel Plan of 142; Hunter receives “Given Plan of 142”.
- View only: lower that Plan to View; Hunter receives “Plan of 142 ended”.
- Home fold: end Kestrel’s right entirely; Hunter receives the ended-Plan item.
- Waiting: make a new request for 149; Hunter presses the bell before viewing its waiting list.

**Presses → EXPECTED:** Tap each item → People/Outgoing/Incoming holds its matching jump; block and View only hold Others; Archived, home fold and Waiting hold no jump, so position decides. A person landing shows its blue row outline, without a jump’s white heading or keyboard move. Waiting says “1 waiting for access to 149” and is not a ringed person. Picture the actual destination and band clearance. **SHOW HIM:** the landing mapping and its own scroll run. Future posting alone is not a bell-item setup.

**Checks:** R7, R8, R11; D2652; landing contract. **Lessons:** 3, 5, 12, 22, 23, 25, 28, 30, 32, 33.

**A29 · Landings through search, Filter and an already-open row**

**Signed in:** The receiving admin from A28. **Size:** PC and Phone.  
**Set-up:** Prepare a real item. In separate branches hide its person by search, by one of several Filter ticks, or by folding the group. Also open that person’s row, then a different person’s row.

**Presses → EXPECTED:** Tap the item → the target becomes visible and outlined. Where Filter hides him, every tick clears; where the ticks still include him, they remain. Search and folds follow the established landing rule. The jump mapping uses his actual new place, not the place named by an old item. Landing on the already-open person preserves the applicable open work; a different-person landing follows the existing row-replacement rule, without later restoring the older row. Picture the filters, target and open work before and after. Do not require every bell landing to open an editor: the blue outline and editor are separate states.

**Checks:** R7–R9, R11; D3005, D3007; existing landing contract. **Lessons:** 1, 3, 5, 12, 17, 22, 23, 28, 32.

**A30 · Every route uses one stopping space**

**Signed in:** Saber, `cards`. **Size:** PC, Phone and Small phone at 200%.  
**Set-up:** Repeat with one-row, two-row and one-button-per-row jumps; warning band absent/present.

**Presses → EXPECTED:** Reach content by a jump, bell item, “+ Add a person”, Quals’ Add-person opener, Tab, clearing search with an open row, and keyboard lift → the reached content clears the same current pinned band. No route stops a second band-height lower and none hides its important control behind the band. A target already in view is not unnecessarily relocated by a nearest-scroll route. Capture each route at rest with the band’s foot and reached control visible. **SHOW HIM:** one shared stopping space; the jump alone has its heading clearance and white.

**Checks:** R5, R8, R10, R11; D3098, D3102; pinned-row contract. **Lessons:** 3, 5, 12, 14, 22, 23, 28, 32.

**A31 · Users’ stopping space disappears on every exit**

**Signed in:** Hunter, `jump142`. **Size:** PC and Phone.  
**Set-up:** Pin Users, then leave by each available route with work saved.

**Presses → EXPECTED:** Open Squadrons, Squadron config and Data; use phone Back to categories; leave Admin for each available top-level page; enter member view and return; sign out and in → none of those destinations inherits Users’ extra empty stopping band or live jump effects. Use each destination’s ordinary focus/navigation control to expose a stale offset, rather than merely checking its top. Return to Users through its category, a desktop jump, Quals’ Add opener and a bell item → its current band is restored once. Picture the first return frame and the first focused/landed control.

**Checks:** R2–R4, R7, R8, R11. **Lessons:** 5, 10, 12, 17, 22, 23, 30, 32.

**A32 · Hidden Users, unseen requests and delayed returns**

**Signed in:** Saber or Hunter, `cards`, with a newly made request. **Size:** PC and Phone, especially WebKit.  
**Set-up:** Use phone Admin’s category screen to keep Users unseen; select another Admin page. Separately hide Users before an eligible Undo or a date change alters its data.

**Presses → EXPECTED:** While Users is hidden, wait beyond the white and row-outline lifetimes → no jump lights, scroll runs or old white reaches the visible page. A waiting request is not marked seen merely because the desktop jump list is drawn elsewhere. Return through each real opener → counts and fitted layout reflect current data in the first painted frame. If a setup necessarily exposes Users before the intended unseen-request step, record that branch as not established; do not claim its seen-state check. Picture before hiding, hidden page and first return.

**Checks:** R2, R4, R7, R11; D3104. **Lessons:** 1, 3, 10, 12, 17, 22, 29, 30, 32.

**A33 · Change squadron while scrolled**

**Signed in:** Hunter, then Saber, `cards`. **Size:** PC and Phone.  
**Set-up:** Scroll 142 with Incoming held; save or cancel work first. Repeat from another Admin category.

**Presses → EXPECTED:** Pick 149 in Schedules → the heading, counts, available jumps and phone fit become 149’s together; no 142 count or held Incoming survives merely because the old part remained mounted. Return to 142 and, as Saber, pick 150 → its People 0/Outgoing 1 state appears correctly. Repeat with search/ticks retained by the existing pick rules. With unsaved work, attempt the same pick → **RECORD exactly what it says** for the unfinished cross-squadron guard behaviour; do not turn KR’s future behaviour into a U6 expectation. Picture each first frame and retained or released work.

**Checks:** R1–R4, R7, R11; D2825, D3099. **Lessons:** 1, 3, 10, 17, 22, 23, 27, 30, 32.

**A34 · The complete viewer/squadron boundary**

**Signed in:** Every named actor, fresh `world`/`cards`. **Size:** PC and Phone.  
**Set-up:** Use only the squadron picker, normal navigation and member-view switch.

**Presses → EXPECTED:** Check these combinations: Saber has Admin on 142/149/150; Hunter on 142/149, never 150 through View; Kestrel on 149, never 142 through View; Mako on 150; Ranger and Osprey have no Admin. On every allowed combination, compare the desktop jump counts with that viewer’s Users headings. Switch to member view, leave/re-enter Admin, change squadron and return → no detached jump list exposes an unavailable Users page or opens its folds. On phone’s first Admin screen, no jump row appears until Users is opened. Picture both allowed and unavailable destinations; no manufactured “scheduler who is not an admin” role.

**Checks:** R1–R4, R7, R11; D2730; access documents. **Lessons:** 1, 3, 10, 12, 22, 23, 25, 32, 33.

**A35 · What the new counts and tags reveal about foreign people**

**Signed in:** Kestrel on 149, Hunter on 142, Mako on 150 and Saber, `cards`. **Size:** PC and Phone.  
**Set-up:** Open the same foreign person in the block and home fold where available.

**Presses → EXPECTED:** Compare the folded count, open names, short description, incoming tag and jump count → each conveys only the corresponding permitted page facts. Short rows do not reveal a sign-in address, editable Role, other squadrons’ access lines, Suspend, Archive or Delete. Search `ad2` on Hunter’s home 142 → it may find his sign-in; search it on 149 → it must not reveal him through that hidden field. Search his callsign → he can be found normally. Compare collapsed counts before/after search and Filter: they remain whole and do not become a second hidden-account search channel. Picture the same person as each viewer.

**Checks:** R1, R9, R11; D2730, D2652, D3128; short-row contract. **Lessons:** 1, 3, 9, 17, 22, 23, 32, 33.

**A36 · Clearing search brings the foreign editor back from the block**

**Signed in:** Saber, `cards`, 149. **Size:** PC and Phone.  
**Set-up:** Open Hunter under 142’s fold, pick View without saving, then search `Hun`, carrying the open row into From other squadrons.

**Presses → EXPECTED:** Clear using the displayed clear control where present; repeat using selection/Backspace → Hunter returns open under 142’s fold with View still picked, and the page brings that row into view below the pinned band after the redraw. It does not stop at the row’s former block position or scroll twice because the driver moved search first. Repeat with the row already visible → no unnecessary movement. Picture search, returned editor and pinned band together. **SHOW HIM:** instant nearest movement on the following frame.

**Checks:** R7–R9, R11; D3084, D3098. **Lessons:** 3, 5, 14, 17, 22, 28, 30, 32.

**A37 · Search-clear boundaries beyond Hunter’s short row**

**Signed in:** Saber, `cards`. **Size:** PC, Phone and Small phone at 200%.  
**Set-up:** Separate branches with a whole row, archived row and a tall editor open.

**Presses → EXPECTED:** Type a search, then replace it with spaces only → it counts as cleared and the open row is brought back by the builder’s reading. Pair with changing one nonempty query to another and with clearing while no row is open → there is no special open-row return to perform. Clear while Filter still excludes the person → **RECORD exactly what it says** and where the open work is; clearing search must not be reported as clearing Filter. Where the editor exceeds the available height, record which part is visible and how Save/Cancel are reached, rather than requiring the impossible whole editor. **SHOW HIM:** whitespace and all-row coverage.

**Checks:** R8, R9, R11; D3098; Pass E readings. **Lessons:** 1, 3, 5, 14, 17, 22, 28, 32.

**A38 · People 0 has three different causes**

**Signed in:** Mako and Saber, `cards`, 150; Saber on a newly created empty squadron. **Size:** PC and Phone.  
**Set-up:** Keep search and ticks clear for the first branch.

**Presses → EXPECTED:** Open 150 → “People · 0”, Sign-in and Roster remain, ending at their rule, with no “Nobody matches.” and no message-sized blank row; Outgoing follows at normal spacing. Apply a Filter that empties a populated People list → its “Nobody matches.” remains. Search for no match → the page’s single no-match state appears instead. On a newly created squadron with no home people, inspect the same zero-head arrangement. **SHOW HIM:** retaining column heads for a genuinely empty squadron. Picture all three causes side by side.

**Checks:** R1, R8, R9; D3099, D3303, D3006. **Lessons:** 1, 8, 9, 17, 22, 23b, 32, 33.

**A39 · Today’s count versus all listed names**

**Signed in:** Hunter on 142, Kestrel on 149, Saber and Mako, `cards`. **Size:** PC and Phone.  
**Set-up:** Today remains before 14 Dec.

**Presses → EXPECTED:** On 142 open 149’s fold → its heading says “149 · 9 people”, while all ten live names remain listed and Heron carries “Posting in 14 Dec”. Open Squadrons → 149 counts 9. View 149’s own Users → People 9 and Incoming 1; the incoming tag agrees. Inspect 150 → Squadrons counts Mako today despite People 0 and Outgoing 1. Search and Filter → whole counts remain whole. Picture each apparent mismatch with the names that explain it; do not assert that People must equal Squadrons.

**Checks:** R1, R11; D3081, D3100, D3128. **Lessons:** 1, 3, 8, 9, 17, 22, 25, 32, 33.

**A40 · Tag location, empty squadrons and all-incoming squadrons**

**Signed in:** Saber, `cards`, plus a new squadron made through Squadrons. **Size:** PC and Phone.  
**Set-up:** Give Heron a sign-in/View through allowed home-page controls if needed to show him in another page’s block. Add one person to the new squadron with a future Post in.

**Presses → EXPECTED:** Compare Heron’s home Incoming row, foreign home-fold row and foreign block row → the builder shows the tag in his home fold, not in the block; a departing man has no outgoing tag in that foreign fold. Picture both sides and the 8 px tag gap. The new squadron’s fold remains present as “0 people” while listing its future arrival; an entirely empty squadron has no live-person fold. **SHOW HIM — the reading’s case — shown to him:** tag placement, gap and zero-count-but-listed fold. Do not use U7 transfer wording or controls.

**Checks:** R1, R11; D3100, D3128; Pass E readings. **Lessons:** 1, 8, 9, 17, 23b, 25, 27, 32, 33.

**A41 · Arrival and departure dates change while the page stands open**

**Signed in:** Saber, `cards`; actors needed for ordinary posting setup. **Size:** PC and Phone.  
**Set-up:** Use the test browser’s clock explicitly as a stand-in. Keep separate copies before 14 Dec and before a departure date; include a visible Users page and one hidden behind another Admin page.

**Presses → EXPECTED:** Cross midnight, wake the page, then reopen it in a second branch → Basher and Heron leave Incoming for People; their incoming jumps disappear where empty, today-counts increase, and their incoming tags disappear. Counts, fit and lit selection update without a reload. For a valid departing non-last-admin, the departure reduces today’s count only on its date. Separately retain Mako as sole admin → **RECORD exactly what it says** about the posting hold; do not assume his count becomes zero. Include the year boundary before the January posting. Picture before, first wake and reopened states.

**Checks:** R1, R4, R7, R11; D3100, D3128. **Lessons:** 1, 3, 10, 11, 17, 22, 25, 29, 32, 33.

**A42 · Read the Plan words as the person using them**

**Signed in:** Saber, Kestrel and Hunter, `world`. **Size:** PC and Phone.  
**Set-up:** Open a foreign access line and a whole home row, in saved and unsaved Plan states.

**Presses → EXPECTED:** Select Plan where permitted → the line reads “Full access to 149, every page, except making its admins, changing their sign-ins or who has Plan.” Repeat for another squadron → its number is correct. Read it beside the Role control, existing-admin row, sign-in restrictions and other access lines. Jump away and back, search/clear, Save and reopen → the wording and permissions remain consistent. A Plan holder selecting Member must not unlock a Plan line he cannot change. Picture the sentence’s complete phone wrap and all sibling explanations. Where an existing unresolved role case goes beyond the ruled wording, **RECORD exactly what it says**.

**Checks:** R11; D3097, D2730; access contract. **Lessons:** 1, 3, 9, 17, 23b, 32, 33.

**A43 · Own Undo: pick before, pick after, and no pick**

**Signed in:** Saber, `world`, 149. **Size:** PC and Phone.  
**Set-up:** Save Hunter’s 149 access as None, then Plan. Open his short row. Use a fresh branch for each variant.

**Presses → EXPECTED:** Pick View, then Undo; or Undo, observe None, then pick View; or Undo with nothing picked. Before Save, open another fold and type/clear `Hun` → the row follows its live place and any valid pick remains. Press Save → the row closes, None remains saved, and the note is “Hunter’s row changed while it was open, so nothing was saved. Open it again.” Reopen, pick View and Save → this fresh edit succeeds. Picture all three refusal roads and the recovery. **SHOW HIM — the reading’s case — shown to him:** own Undo counts, a later informed pick still refuses, and no-pick Save still refuses.

**Checks:** R11; D3101, D2730. **Lessons:** 1, 3, 16, 17, 22, 25, 32, 33.

**A44 · Undo changes access the short row does not show**

**Signed in:** Saber throughout, `world`. **Size:** PC and Phone.  
**Set-up:** On 142, separately change Hunter’s 150 View to Plan, his role, and his enabled state. Then pick 149 and open Hunter’s short row without making another saved change.

**Presses → EXPECTED:** Pick a valid 149 change; press Undo → the earlier access change is undone while the 149 editor remains the current work. Repeat with no pick and with a pick after the visible change. Press Save → where the same-account pick remains valid, the changed-row note refuses the save even when the changed 150 line is absent from this editor. Verify the actual saved rights by returning to the home row and signing in as Hunter after closing work. **SHOW HIM:** “his access” includes every line, role and on/off state. If an existing guard prevents a particular UI setup, record that obstruction instead of replacing it with a storage write.

**Checks:** R11; D3101, D2730; whole-access reading. **Lessons:** 1, 3, 16, 17, 25, 32, 33.

**A45 · A sign-in disappears, and Undo/Redo returns opening values**

**Signed in:** Saber, `world`. **Size:** PC and Phone.  
**Set-up:** Give a 142 person without an account a sign-in; pick 149 and open that person’s short row under 142. Separately prepare a reversible access-line change.

**Presses → EXPECTED:** Pick View, then Undo the sign-in → the invalid pick cannot survive: the row closes with the changed-row note. Redo → the old pick must not reappear. In the no-pick branch, Undo → the open row follows to “No sign-in. Ask 142’s admin to give him one first.” with no Save. For the access-line branch, change by Undo and return by Redo to precisely the opening values, then Save → **RECORD exactly what it says**. Pair this with values still different at Save. **SHOW HIM:** whether “changed while open” means any intervening change or a difference still present at Save; do not silently decide that boundary from the comparison method.

**Checks:** R11; D3101, D2730; existing invalid-pick contract. **Lessons:** 1, 3, 16, 17, 22, 25, 32, 33.

**A46 · Actual second-admin change: coverage owed, not fabricated**

**Signed in:** Saber with Hunter’s short row open on 149; Kestrel as the second admin. **Size:** PC and Phone.  
**Set-up:** This requires shared updates reaching the open editor. Current separate tabs do not synchronise; signing out or reloading loses the required open work.

**Presses → EXPECTED:** When that facility exists, run: second admin ends the displayed right; changes another right; changes role/on/off/sign-in; first admin presses Save immediately, after a fold/search redraw, after making a new pick, and with no pick. The changed access must not be overwritten; show the applicable changed-row note and recovery. **SHOW HIM:** the broad cases versus the narrower “changed after my pick” interpretation. For this build, mark these exact concurrent roads **NOT RUNNABLE — shared updates absent**. A43–A45 exercise ordinary Undo relatives, but do not prove concurrent delivery.

**Checks:** D3101, D2730, D2955, D2956. **Lessons:** 1, 3, 10, 16, 25, 32, 33.

**A47 · One successful action changes another open piece**

**Signed in:** Applicant during setup, then Saber, `world`, 142. **Size:** PC and Phone.  
**Set-up:** Make a waiting request through sign-in. Open a roster person without a sign-in, keep Add open with unsaved details, and open Give access for that request.

**Presses → EXPECTED:** In Give access choose “On the roster” and link the open person, then approve → the receipt for giving access remains readable together with any changed-row sentence owed by the now-changed open person. Unrelated Add typing is not silently saved or erased. Picture the complete note, all surviving work and resulting roster/account. Repeat with new-person approval and a separate open row. **SHOW HIM:** how one press reports its own result and other changed work; **RECORD exactly what it says** where the wording’s scope is not settled. This is a natural companion to the next case, not proof of its remote condition.

**Checks:** R11; D2730; existing open-work and note-batch contract. **Lessons:** 1, 3, 4, 17, 25, 32, 33.

**A48 · D2730’s several-changed-pieces reading**

**Signed in:** An admin with a row, Give access and Add open; a second admin changes their underlying facts. **Size:** PC and Phone.  
**Set-up:** The exact case includes a request already answered elsewhere and another changed piece of open work. Shared updates are unavailable here.

**Presses → EXPECTED:** Specify both sides for the eventual walk: press the already-answered request’s own form; press a different open piece first. **SHOW HIM — the reading’s case — shown to him:** does the answered request speak only at its own press, or is every changed piece named at the first press? Record the complete combined note and which pieces close or remain, without allowing one sentence to replace another. For this build, mark the exact remote setup **NOT RUNNABLE — shared updates absent**. Do not create the state through developer tools or treat either reading as his settled answer.

**Checks:** D2730 open reading; D2955, D2956. **Lessons:** 1, 3, 4, 16, 32, 33.

**A49 · A refusal is followed by another ordinary attempt**

**Signed in:** Saber, `world`. **Size:** PC and Phone.  
**Set-up:** Use Add with a duplicate callsign/sign-in and an unchanged default Post in; prepare a separate form across an ordinary midnight.

**Presses → EXPECTED:** Submit the duplicate → nothing is added; **RECORD exactly what it says**. Tap away, return and type the displayed value again → the control remains usable and no accidental save occurs. Correct the value and submit → exactly one person appears, with matching heading/jump counts. Across midnight, press Add before any other redraw → record the new-day warning and shown date; check it and press again → the person is added once on the intended day. Repeat the warning with pinned controls and an open calendar, closing the nested calendar before the form. Picture refusal, correction and result.

**Checks:** R8, R11; existing Add/date contract; D1557. **Lessons:** 3, 5, 14, 16, 19, 25, 28, 29, 33.

**A50 · The finished screen beside the approved pictures**

**Signed in:** Matching actors from `jump142` and `cards`. **Size:** PC and Phone at the drawings’ sizes; real iPhone for letter fit.  
**Set-up:** Recreate the approved top, reached, search, empty, three-jump, waiting, narrow and landing states using this world’s actual numbers.

**Presses → EXPECTED:** Compare the built states with the approved drawings and answered cards → hierarchy, selected cyan marks, quiet whole counts, indentation, right-aligned desktop counts, full-width phone Add and Sign-in/Roster columns match their intended relationships. Measure every row kind, button pair, tag and focus outline, including long names, YOU marks, grey and pressed states. Hover desktop jumps → **SHOW HIM** the no-hover reading; inspect the quiet count strength on phones. Show all twelve recorded drawing differences explicitly: the desktop card’s shorter height and four higher lines in both states, phone Add’s nearer position, and the higher stuck search row. Do not mark them accepted. Keep older squeezed-search/top-bar/wrapping leads separate from new U6 differences. Add the real-iPhone-only items from A19, A26 and A27 to his look.

**Checks:** R1–R4, R8, R11; D2652, D1281, D1518, D3006, D3302, D3303, D3128; approved drawings and named leads. **Lessons:** 3, 6, 8, 9, 18, 22, 23b, 27, 30, 32, 33.

§7.11 coverage:

| Lesson | Scenarios or limit |
|---|---|
| 1 — state combinations | A10–A21, A34–A48 |
| 2 — ordinary and slow gestures | A07–A09, A13, A27 |
| 3 — feedback after every press | Every scenario; particularly A01–A06, A43–A49 |
| 4 — working behind open surfaces | A10–A13, A24–A25, A47–A48 |
| 5 — final position against overlays | A07, A22–A23, A25–A30, A36–A37 |
| 6 — real phone and visible scrollbars | A19, A24–A27, A50; judging scrollbars requires the browser’s hide-scrollbars option off |
| 7 — native motion is not proved by a model | A07, A26–A27 |
| 8 — approved drawings | A07–A09, A19, A22, A38–A40, A50 |
| 9 — every row’s alignment | A24, A35, A38–A40, A42, A50 |
| 10 — hidden, changed, idle, returned | A14, A21, A31–A34, A41 |
| 11 — wide/zoomed-out boundaries | A08, A19, A22, A41; no year grid is changed, but the posting year boundary is included |
| 12 — every opener | A01–A06, A26, A28–A32 |
| 13 — mid-list pinch | A22, A27 |
| 14 — source-derived input inventory | A01–A06, A15, A25–A26, A49 |
| 15 — forced spill and opaque fills | A22–A23, A27 |
| 16 — retry after warning | A06, A43–A49 |
| 17 — show/hide/resize both ways | A09, A11, A16–A25, A31–A41 |
| 18 — output and outstanding phone evidence | No U6 print/download change; real-phone evidence goes to his look through A50 |
| 19 — nested closing methods | A02, A05–A06, A17, A25–A26, A49 |
| 20 — repeated and interrupted gestures | A07–A15, A19, A21–A22, A27 |
| 21 — emulator is not the phone | A13–A14, A26–A27 |
| 22 — painted pixels and first frames | All appearance/motion cases; especially A14, A19–A32, A50 |
| 23 — ruled destination of a tap | A04–A06, A15, A28–A35 |
| 23b — neighbouring boxes and iPhone letters | A11, A19, A25, A38–A42, A50 |
| 24 — page-foot spring and changing bar | A22–A23, A27 |
| 25 — create each kind through controls | A01–A04, A20, A28, A40–A49 |
| 26 — what stays under the hand | A09, A12–A13, A27 |
| 27 — neighbouring control movement | A04, A09, A11, A16–A24, A33, A40, A50 |
| 28 — opener proved visible before next press | A01, A05, A09, A11, A25–A30, A36–A37, A49 |
| 29 — today changes open and reopened | A04, A32, A41, A49 |
| 30 — immediate phone picture | Every phone press; particularly A14, A19–A33, A50 |
| 31 — fractional real windows and nested scrolling | A13, A15, A21, A24–A25 |
| 32 — both sides of readings, never PASS | A07–A50 wherever marked SHOW HIM; A46 and A48 retain explicit unavailable coverage |
| 33 — words read as their actual reader | A01–A06, A28, A34–A35, A38–A50 |
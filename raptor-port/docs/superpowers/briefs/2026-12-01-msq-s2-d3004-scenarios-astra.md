Model: GPT-6 (Codex; exact runtime model ID is not exposed).

Read: the scenario brief, exported change, D3004–D3007 and the cited rulings, People & accounts’ Users rules, U4’s evidence sheet §15 and phone report U34, the three-squadron test world, the lessons list, and U4’s scenario format. Also checked the landing paths, filter rules and notification register.

For every scenario:

- Run on desktop at 1536 wide and 125%, and touch WebKit at 402 wide. Picture phone taps within about 100 ms and again after settling; picture a landing before manually scrolling.
- Verify the cast first: Saber `ad/a`, Hunter `ad2/a2`, Ranger `us/us`, Kestrel `ad9/a9`, Osprey `us9/us9`, Mako `mako/x`. Mako is a Pilot, CAT C; Hunter holds Plan of 149.
- Make all additional people, requests, postings and access changes through the app. Actors take turns in the same browser. Use independent starting states where scenarios conflict.
- A missing prerequisite means **NOT EXERCISED**, with the failed setup recorded—not a substitute pass. Never inject a bell line or change the clock.
- A normal bell landing brings the row into sight and rings it; separately check whether an existing editor stays open. Do not confuse this with “Edit on 142 →”, which explicitly opens the editor.

1. **One hiding tick must release every tick**

   **Signed in:** Kestrel, viewing 149.

   **Setup:** Saber picks 149, opens Mako under 150, gives him Plan of 149 and saves. Kestrel signs in and verifies the admin bell line about Mako. On Users, tick **Pilots**, **CAT C**, and **Member**.

   **Presses → EXPECTED:**
   - Close Filter → Mako is hidden; “Filter · 3” is lit.
   - Tap Mako’s “Given Plan of 149” admin line → search empty, all three ticks cleared, Filter unlit, Mako visible and ringed on People.
   - Reopen Filter → every tick is visibly off, including Pilots and CAT C, which did not hide him. The filtered “Showing…” line has gone.

   **Rulings:** D3005, D3007, D2335, D2730 Q4. **Lessons:** 1, 3, 5, 22, 25, 27, 28, 30.

2. **Search alone must not clear compatible ticks**

   **Signed in:** Kestrel on 149, with the same saved Plan grant and bell line.

   **Setup:** Tick Pilots and WSOs together, CAT C, and Admin; verify Mako remains listed. Type `zzqq`.

   **Presses → EXPECTED:**
   - Finish typing → no matching person, but “Filter · 4” stays lit.
   - Tap Mako’s bell line → search clears; Mako is visible and ringed; all four ticks remain.
   - Repeat with an empty search and then with `Mako` typed → identical retention of the ticks. Several selections in Seat mean either seat, not both.

   **Rulings:** D3007, D2335, D2647, D3094. **Lessons:** 1, 3, 17, 22, 23, 27.

3. **The target’s own hidden editor keeps its unfinished typing**

   **Signed in:** Kestrel on 149.

   **Setup:** Through Osprey’s Post out sheet, Saber saves a posting dated today with the SANS outcome. Verify Kestrel receives Osprey’s “Posted out · now SANS” line. Kestrel opens Osprey’s row and types a different, unused sign-in without saving. Tick Pilots, which hides this WSO.

   **Presses → EXPECTED:**
   - Tap Osprey’s posting line → Pilots clears; Osprey returns into view, ringed, with the same editor open and the unsaved sign-in intact. No false “row changed” or discarded-work note.
   - Repeat after also typing `zzqq` → search and hiding ticks clear; the same unfinished typing survives.
   - Cancel, then reopen Osprey → the original saved sign-in remains. Landing did not save anything.

   **Rulings:** D3005, D3007, D1547; the existing same-person landing rule. **Lessons:** 1, 3, 5, 17, 22, 25, 28.

4. **A landing on someone else drops only the previous row’s unfinished edit**

   **Signed in:** Kestrel on 149.

   **Setup:** Mako holds Plan of 149 and has the admin bell line from scenario 1. Open Osprey, type an unsaved sign-in, then tick WSOs and type `Osprey`.

   **Presses → EXPECTED:**
   - Tap Mako’s line → search and ticks clear; Mako is visible and ringed. Osprey’s editor closes silently.
   - Open Osprey again → his saved sign-in is unchanged; the discarded text does not return.
   - Return to Mako → no second editor or stale ring remains on Osprey.

   **Rulings:** D2821, D3005, D3007. **Lessons:** 1, 3, 17, 22, 23, 28.

5. **A hidden target in another squadron’s closed fold**

   **Signed in:** Kestrel on 149.

   **Setup:** Saber gives Mako Plan of 149, saves, then ends that Plan and saves. Kestrel verifies the “Plan of 149 ended” line. Close the 150 fold; tick WSOs and type `zzqq`.

   **Presses → EXPECTED:**
   - Tap the ended-Plan line → search and ticks clear; 150 opens; Mako’s short row is visible and ringed there. He is absent from People.
   - Repeat with Pilots ticked, no search, and 150 closed → 150 opens on Mako, but Pilots remains ticked. A closed fold alone must not count as a hiding filter.
   - Search for Mako, manually close the matching fold, then tap again → the fold opens on the ringed row; the old search-time closure does not conceal him.

   **Rulings:** D3005, D3007, D2730 Q4, D2647. **Lessons:** 1, 3, 5, 17, 22, 23, 28.

6. **A second tap works, and the landing adds nothing to Undo**

   **Signed in:** Kestrel on 149, using Mako’s ended-Plan line.

   **Setup:** Record the Undo button’s availability and explanation before making only search, filter and fold changes.

   **Presses → EXPECTED:**
   - Hide Mako with WSOs; tap his line → ticks clear and 150 opens on his ring.
   - Reapply WSOs, close 150, scroll away, then tap the now-read line → the same successful landing happens again.
   - Reopen Filter and tick Pilots → “Filter · 1” lights and the list responds normally.
   - Inspect Undo → no new action for clearing filters, searching or landing. If it was disabled, pressing it changes nothing; if it already named a saved change, it still names that change.

   **Rulings:** D3005, D3007, D2335. **Lessons:** 1, 3, 5, 17, 22, 24, 28, 30.

7. **An archived target uses a real posting notification**

   **Signed in:** Kestrel on 149.

   **Setup:** Saber adds a disposable 149 WSO member through Add a person, then uses Post out, dated today, with **Overseas Sqn**. Verify the person is archived and Kestrel has the posting line saying so. A manual Archive alone is not a substitute notification setup.

   **Presses → EXPECTED:**
   - Close Archived, tick Pilots, type `zzqq`, then tap the posting line → search and ticks clear; Archived opens with the correct person visible and ringed.
   - Search for that person and clear the search → Archived remains open following the landing.
   - Repeat with WSOs, which keeps the person → the tick remains and Archived still opens on the ring.
   - Open the archived row → its restore controls belong to that person; no live-person editor appears.

   **Rulings:** D1547, D1690, D1694, D3093, D3005, D3007. **Lessons:** 1, 3, 5, 17, 22, 23, 25, 28.

8. **A deleted target must not clear filters or open an unrelated row**

   **Signed in:** Kestrel on 149.

   **Setup:** Saber adds a separate disposable person, then completes the app’s Post out process dated today with Delete, including its confirmations. Verify Kestrel has the resulting deleted-person posting line.

   **Presses → EXPECTED:**
   - On Users, set a search and several ticks; record the page.
   - Tap the deleted-person line → no landing occurs, no unrelated row is ringed, and the existing search and ticks remain.
   - Reopen the bell → the line remains as the record. Repeat the tap → still no destination.

   **Rulings:** D1691, D3007. **Lessons:** 1, 3, 22, 23, 25.

9. **A personal account notification is not an admin landing**

   **Signed in:** Mako on 150.

   **Setup:** Saber gives Mako Plan of 149. Mako verifies his personal “Given Plan of 149: full access to 149…” notification, distinct from the admin line used above. Set search and ticks on 150’s Users page.

   **Presses → EXPECTED:**
   - Tap that personal notification → it opens nothing; the squadron, search and ticks remain as they were.
   - Compare with Kestrel tapping the admin notification about the same grant → Kestrel gets the ruled Users landing.

   **Rulings:** D2251/D2309 as recorded in the notification register; D2730 Q4, D3007. **Lessons:** 1, 3, 23, 25, 32, 33.

10. **“Edit on 142 →” still clears even compatible ticks**

    **Signed in:** Saber on 149.

    **Setup:** Search for Ranger, select a Seat tick that his visible row satisfies, and open his short row. Leave no other unfinished work.

    **Presses → EXPECTED:**
    - Press “Edit on 142 →” → squadron changes to 142; search and every tick clear, although the tick did not hide Ranger.
    - Before scrolling → Ranger’s full editor is open, ringed and in sight.
    - Cancel, then perform an ordinary squadron pick → check that it is not incorrectly treated as another “Edit on…” landing.

    **Rulings:** D2652 N5, the existing explicit-edit landing rule; D3007. **Lessons:** 3, 5, 12, 22, 23, 27, 28, 30.

11. **The new gap directly below the top row**

    **Signed in:** Kestrel on 149, then Saber on 142.

    **Setup:** No waiting requests; Add closed; no ticks. First picture “Waiting for access” below the top row.

    **Presses → EXPECTED:**
    - Type `zzqq` → one page-level “Nobody matches.” directly below the top row.
    - Measure → 18px from the top row’s bottom to the message box; words about 22px below on desktop and 23px on phone. Compare with Waiting’s gap. Do not require the superseded 29px phone gap.
    - Clear, type a matching name, then `zzqq` again → correct content and spacing each time; search, Filter and Add do not move sideways.
    - On phone, flick to the list’s foot, return and repeat → no blank scrolled area or message hidden under the bar.

    **Rulings:** D3004, D3006, D2647. **Lessons:** 3, 8, 17, 22, 24, 27, 30, 31.

12. **Waiting requests keep their own spacing**

    **Signed in:** Kestrel on 149.

    **Setup:** Two unused applicants submit Request access for 149 through sign-in. Verify both waiting requests.

    **Presses → EXPECTED:**
    - Type `zzqq` → both requests and their actions remain in full; one “Nobody matches.” stands below their separating rule.
    - Type one applicant’s name → both requests still remain; the search does not filter Waiting.
    - Open and close Give access without submitting → the message remains below Waiting; it does not acquire the new direct-under-top-row spacing.
    - Clear search → People returns; Waiting’s own top-row gap remains unchanged.

    Compare the below-Waiting spacing with the approved waiting-request picture, not the new direct-top-row measure.

    **Rulings:** D3092, D3004, D3006. **Lessons:** 3, 8, 17, 19, 22, 27, 28, 33.

13. **An open Add form is neither moved nor emptied**

    **Signed in:** Kestrel on 149.

    **Setup:** With no requests, open Add a person. Enter an unused callsign, initials and sign-in without submitting.

    **Presses → EXPECTED:**
    - Type `zzqq` in search → the form stays open with every value intact; “Nobody matches.” appears below it at the existing spacing.
    - Clear search, type `Osprey`, then `zzqq` → only the list below changes; no extra gap is inserted above or inside the form.
    - Cancel Add while `zzqq` remains → the message now directly follows the top row and takes the new 18px box gap.
    - Repeat with waiting requests present → Add, Waiting and the message retain their proper order.

    Measure paired fields for equal height and alignment on both sizes.

    **Rulings:** D3095, D3092, D3004, D3006. **Lessons:** 3, 8, 14, 17, 22, 23b, 27, 28.

14. **A filter-empty People list must not inherit the page-level gap**

    **Signed in:** Kestrel on 149.

    **Setup:** No requests, Add closed, search empty. Tick Personnel; 149 has no Personnel.

    **Presses → EXPECTED:**
    - Close Filter → People’s heading, Showing line, column heads and its own “Nobody matches.” remain. That inner message keeps its existing spacing.
    - Type `zzqq` → People’s whole block disappears; “Filter · 1” stays lit; the single page-level message directly below the top row uses the new 18px gap.
    - Clear search → People’s inner empty state returns, with its original spacing.
    - Clear the tick → ordinary rows return; no duplicate message or leftover empty space.
    - Repeat the transition with Add open and then with Waiting present → only a message directly following the top row receives the new gap.

    **Rulings:** D3094, D3092, D3095, D3004, D3006. **Lessons:** 1, 3, 8, 17, 22, 27.

For the phone runs, native keyboard movement, bounce and the collapsing browser toolbar remain real-iPhone checks; emulated touch does not establish those passes.
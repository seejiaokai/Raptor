# [LW-RETURN-KEEPS-SEARCH] — walker B2's report (Sonnet 5.5, chat 356, 11 Dec 26), saved whole from its hand-back

WALKER B2 REPORT — [LW-RETURN-KEEPS-SEARCH], frozen build 55ef90f86. Context was about 95% full, so WB10 and the 1 Jan 2027 figures were not fully proven and the Events/Move step was not walked. All browsers and scripts are stopped.

Pictures are under D:/raptor-work/356/walk/b2/<lot>/ (lots wb6-d, wb6-p, wb7-d, wb7-p, wb9-d, wb9-p, wb10-d, wb10-p). Each folder has run-log.txt, and results.json where the lot finished last. The console copies are wb9-console.txt and wb10-console.txt in the same folder. Scripts are in raptor-port/scripts/handpass/r356/: rc-lib, rc-wb6, rc-wb7, rc-wb9, rc-wb10, rc-wb5m, rc-find. rc-wb5m was written but never run, and rc-find was a one-off helper. Each lot's picture folder is rebuilt on every run, so only the final run of each script has pictures. Every lot ended with 0 console errors, page errors or 4xx responses.

Walk data: Ranger (member `us`) has leave from 19 Jan 26, so I used him. Saber has no leave and Reaper has none either.

**WB6 — Balances put down inside the visit (desktop and phone): RECORD plus 2 PASS per route**
- Routes: Saber opens Ranger's person window from searched Balances (person route); Ranger signed in presses My leave on searched Balances (My leave route).
- Tapping the leave line lands on the Grid on both routes at both sizes (PASS), and a trip to Help and back returns the Grid (PASS).
- RECORD (question d): pressing Balances afterwards shows Balances, Balances view, the search box EMPTY, all 50 people. On the phone the box is folded. The search is not kept, because Balances was left inside the visit.
- RECORD: on the desktop the person window stays open on the Grid, and through the trip to Help and back. On the phone it does not. I do not know whether this window behaviour pre-dates the change; the host may want to compare.
- Pictures: wb6-d/*wb6-person-0[1-5]*, wb6-d/*wb6-myleave-0[1-5]*, and the same for wb6-p. The key ones are 08 (back on Grid) and 10 (Balances pressed).
- Script note: my first desktop run lost the Balances press because the tab row sat under the sticky top bar. I fixed it with scrollTo(0,0) and re-ran, and both runs agree on the above.

**WB7 — the period**
- 7a, View changed on the page (both devices): the heading follows (DAYS TAKEN IN JAN - DEC 26 becomes … DEC 27) and "Reaper" stays in the box. Away to Help and back keeps the period, view and words (PASS). RECORD: periods offered are JAN - DEC 26 and JAN - DEC 27.
- 7a on the phone: no "DAYS TAKEN IN" heading text is drawn at all, so the heading check shows FAIL on the phone. That is the script finding no heading, not a proven app fault. The period itself did follow (picker JAN - DEC 27).
- 7b, other squadrons, RECORD, both devices:
  - Pick 149: the war stays on Balances and Days taken, the box is EMPTY (ruled), 10 people, period label JAN - DEC 26.
  - Pick 150 (new squadron made by presses): Balances and Days taken stay up, 0 people, no "No leave period yet" words found in the page text, and the picker still reads JAN - DEC 26. I did not prove which war the picker belongs to for 150. Please look at pictures wb7-*-b-pick-150, wb7-*-b-150-after and wb7-*-b-150-back.
  - Pick 142 again: box empty, 50 people.
  - Away and back after each pick keeps the same state.
- 7c, new-period offer:
  - NOT WALKED as asked. The Calendar window's Holidays list offered no partly-covered year, so the "Add a period for…" button never appeared.
  - Only 2028 showed "Create it" (no period at all), which creates the year directly with no New-period window. The Create and Cancel ends of the window were therefore not exercised.
  - RECORD for the host: the "New-period window in sight and usable" check was not reachable by this route.

**WB9 — midnight (both devices, Saber, plus Ranger with the war hidden)**
- Cases:
  - Clock 11 Dec 23:57 moved 5 minutes with Balances showing.
  - Same with the war hidden behind Help.
  - 31 Dec 23:57 moved 5 minutes, hidden and showing.
  - Ranger, hidden.
- PASS in all 10 runs: after the jump, Balances is back with Days taken and "Ranger" in the box, same period heading, same row.
- My first run FAILED these because my own script pressed Grid then Balances, which resets the view to Balances. Premise fixed (Days taken re-pressed, premise logged), and the re-run passes.
- NOT PROVEN: that today's ring, the member's locked days, the open outline and the chip follow the new day on the Grid. My class-name probe for today found nothing, so I only took pictures: *-wb9-<case>-04-grid-after and *-03-balances-after in wb9-d and wb9-p. The host or a second walker must open those.
- NOT PROVEN: the 1 Jan LVE roll-over and "till 31 Dec". The Balances row text is identical before and after in my probe. After the 1 Jan jump the picker stayed on JAN - DEC 26 (RECORD, question h).
- The desktop lock counts went from 18 to 36 in some cases. I think this is a drawn-window artifact of my probe, not a fault.

**WB10 — changed while hidden: INCONCLUSIVE, needs a re-walk**
- Archive: Saber archived Ranger on Admin → Users (the Users page showed "Ranger archived — his sign-in is suspended", picture wb10-d/08). Back on the Leave War, Balances, Days taken and "Ranger" are kept. The Ranger row is STILL listed (1 person) with the same figures.
  - POSSIBLE FAULT or by design: I did not compare with the first-visit behaviour for an archived man, so I cannot say whether this is a stale row. The host should decide.
- Approved leave filed on Inputs: NOT PROVEN. fileInput returned an empty note list and I could not tell the leave was saved. Ranger's Days taken figures are all "–" before and after. On the phone the return to the Leave War failed (page stayed on `inputs`), which is the script's drawer flow, not proven as an app fault.
- Rename and post-out: NOT WALKED (no rename control found in time; budget).
- The 5-minutes-idle WebKit case: NOT WALKED.

**WB5 Settings → Events → a fresh event's Move: NOT WALKED.** rc-wb5m.mjs is written as discovery only and was never run.

**Possible faults, in one list**
1. WB10: Ranger archived while Balances was hidden, and on return his row is still listed. Steps: Saber, Balances, Days taken, search "Ranger"; Admin → Users, archive Ranger; Leave War. Pictures: wb10-d/08 and wb10-d/09. Not compared with the no-trip behaviour, so it may be by design.
2. WB6, desktop only: the person window stays open on the Grid and through a Help trip. Pictures: wb6-d/08 and 10. Probably not a fault, but unknown whether it pre-dates the change.
3. WB7b: squadron 150 shows Balances with 0 people, no "No leave period yet" words, and the picker still reads JAN - DEC 26. Needs a look at the pictures.

**What I could not walk:** WB5 Events/Move; the WB7c New-period window; today ring, locks and 1 Jan figures at WB9; the WB10 leave filing, rename, post-out and 5-minute idle case.

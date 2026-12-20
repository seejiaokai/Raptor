# Chat 389 — Astra R6 review

**Seven findings.** The most serious concern is that deleting a man after he moves squadron changes his former squadron’s past manpower figures, while leaving future leave bids and OIL awards behind.

I reviewed the exported copy of `d4cf3f72b`. I reproduced the failures below using the app’s own commands and calculations in memory. No files were changed.

## 1. Findings

### 1. Archiving or deleting a man makes his former squadron lose his Leave War history

**How to reproduce**

1. On 15 July, add a pilot to 142 with a post-in date of 1 July.
2. Approve his leave on 13 July and grant him one day of OIL on 14 July.
3. Move him to 149 effective 16 July using the existing change-of-home command.
4. On 17 July, have 149’s admin archive or delete him under Admin → Users.
5. Sign back into 142 and open July’s Leave War.

**What happens.** His entire row disappears from 142’s Leave War and Balances. His leave and earned time off remain stored, but the roster no longer shows them. After Delete, 142’s available pilot count for **15 July fell from 28 to 27**, even though he still belonged to 142 that day.

**What should happen.** His previous months and their manpower figures must remain intact. His old squadron’s row should show him away from 16 July. D299, D320, D323 and D2243.

**Cause.** `leavewar/state/raptorRoster.ts` — `projectPeople`, line 56, excludes archived people globally. `leavewar/state/store.ts` — `setPeople`, line 2505, and `leavewar/sync.ts` — `reprojectRoster`, line 3015, retain former members only when the local posting has a closing date. A change of squadron closes his home membership separately, so his previous squadron can lack that local closing date.

**Fix.** Reconstruct his historical row from the dates he belonged to each squadron, combined with that squadron’s posting dates. Retain his earlier identity, leave and OIL, without creating another posting or allowing him into future manpower.

**Failing test.** Repeat the sequence separately for Archive and Delete. Assert that 142 retains his July row, approved leave, OIL and unchanged 15 July count, excludes him from 16 July, and retains those results after reopening. Restore must produce no duplicate row.

### 2. A permanent delete leaves future bids and OIL awards in the former squadron

**How to reproduce**

1. Before moving the pilot, grant him one day of OIL for 20 July and place a pending leave bid for 22 July in 142.
2. Move him to 149 effective 16 July.
3. On 17 July, delete him under 149’s Admin → Users.
4. Repeat with a Delete posting scheduled for 18 July.
5. Return to 142 and check its Leave War records and Approvals.

**What happens.** Both deletion routes remove his account but leave the future OIL award and pending bid in 142. The bid still contributes to Approvals.

**What should happen.** Permanent deletion removes future bids and awards, keeps past leave and earned OIL, and records each removal in the change history. D299 and D337.

**Cause.** `state/person-delete.ts` — `deletePerson`, line 525, calls `leavewar/sync.ts` — `deletePersonOnWar`, line 3693. That function cleans either the loaded Leave War or one other squadron’s Leave War. The scheduled posting paths in `runLoadedPostings` and `runForeignPosting` have the same limitation.

**Fix.** Make the delete command clean every squadron holding future records for that person, using the same effective date throughout. Save those removals and their history together. Preserve past records and published OIL credits.

**Failing test.** Seed past and future records in both squadrons. Exercise immediate Delete and scheduled Delete separately. Assert that neither squadron retains future bids or manual awards, that past entries survive, and that every removal appears once in history.

### 3. A posting that must wait for another admin already reduces manpower

**How to reproduce**

1. Sign in as 149’s last admin able to sign in.
2. On the Leave War, post that admin out to Overseas Sqn effective today.
3. Confirm the posting despite the warning that it must wait.
4. Check today’s Available pilots and ALL AVAIL.

**What happens.** The account remains active and the posting correctly says it is waiting. Nevertheless, the pilot count falls from **5 to 4** and ALL AVAIL excludes him. Signing in again leaves the discrepancy in place.

**What should happen.** The entire posting waits until another admin can sign in. D306 expressly forbids a half-completed posting.

**Cause.** `leavewar/state/store.ts` — `setPostOut`, lines 2095–2115, applies the closing date immediately. `leavewar/sync.ts` — `runLoadedPostings`, line 3365, postpones the account change, while `windowFor`, `inSquadron` and `availableFor` already treat him as gone.

**Fix.** Keep the requested posting date for the sheet and the automatic check. While the posting is held because he is the last admin, keep his effective membership open. Apply the whole outcome once another admin can sign in.

**Failing test.** Check both Overseas Sqn and Delete. While held, assert unchanged sign-in, manpower and ALL AVAIL. Add another eligible admin and assert that the posting runs exactly once and all three results change together.

### 4. A pilot can be selected for scheduling and signing before he joins

**How to reproduce**

1. On 15 July, add an ordinary pilot whose post-in date is 17 July.
2. Open 16 July on Edit Schedule and the Scheduler Board.
3. Check the crew list, Available all day and the CUR CK signing box.
4. Compare them with ALL AVAIL for the same day.

**What happens.** The pilot appears in the crew list, availability list and CUR CK choices. ALL AVAIL correctly excludes him. On 17 July, all four include him.

**What should happen.** Early access is allowed, but his status on each day must reflect whether he has joined. CUR CK offers that day’s own people. D308, D2328, D2243 and D2245.

**Cause.**

- `ui/palette-html.ts` — `rosOn` and `paletteHTMLBody`, lines 17 and 174.
- `engine/faceattrs.ts` — `rosterIds`, and `engine/avail.ts` — `availByWave`.
- `engine/publish.ts` — `signPeople`, line 1910.

These paths check his home squadron without applying his actual post-in date. Part of the fault is in the rules engine.

**Fix.** Give the live crew, availability and signing lists the same dated membership check used for the person’s posting. Preserve previously issued records, existing signatures and the permitted Plan and master-admin signing exceptions.

**Failing test.** Add a pilot joining tomorrow. Check the generated crew lists, availability results, fresh signing choices and ALL AVAIL for both dates. He must be absent before joining and present from joining. Repeat for a restored pilot and a SANS pilot.

The wider early-arrival problem was already filed under `[FABLE-READ-FAULTS] (r)`. This read confirms that it affects an ordinary pilot and signing too.

### 5. View of another squadron can show the wrong ALL AVAIL crowd

**How to reproduce**

1. In 149, add a pilot joining on 17 July.
2. Put an ALL AVAIL briefing from 10:00 to 11:00 on 16 July’s draft schedule.
3. Give a member of 142 View of 149.
4. Compare the briefing’s count and people as 149’s admin and as the member viewing 149.

**What happens.** The admin sees **5**. The member sees **6**, including the pilot who has yet to join.

**What should happen.** Both people must see the same crowd for the same schedule and date. D308 and D2328.

**Cause.** `leavewar/sync.ts` — `availableFor`, lines 2185–2186, 2223 and 2334, takes the roster from 149 but looks up posting dates in the member’s own loaded Leave War, 142. A missing posting record lets the pilot through.

`engine/oilev.ts` — `oilEvidenceNow`, and `ui/oilmode.ts` — `oilSentinelSummary`, carry that result to the schedule.

**Fix.** Read posting dates and membership for the squadron whose schedule is being calculated. Use its stored postings when a different squadron’s Leave War is loaded. Keep an issued schedule’s saved crowd unchanged.

**Failing test.** Give a 142 member View of 149 and compare the two users’ draft briefing counts and person lists before and on the joining date. Both must agree. Repeat against an issued day to check that its saved crowd stays intact.

### 6. A restored member can bid during the gap between his postings

**How to reproduce**

1. Archive a member on 15 July.
2. Restore him immediately with a post-in date of 20 July.
3. Open bidding for 15–21 July.
4. Sign in as that member and place an LL bid on 17 July.

**What happens.** The Leave War correctly keeps his earlier stint through 14 July and his new one from 20 July. It nevertheless accepts a new pending bid for 17 July.

**What should happen.** D320 explicitly makes the gap between two stints an away period with no bids.

**Cause.** `leavewar/state/store.ts` — `canBidOn`, line 3471, `setCell`, line 3591, and `leaveDateOk`, line 3797, check bidding dates and ownership without excluding a gap between stints. `leavewar/ui/MatrixRows.tsx`, line 442, makes the away cell actionable for the member.

The older code comment allowing bids outside a posting predates D320. D1541 and D1545 subsequently allow approval of leave after posting out, but do not expressly reopen a restored member’s gap for new bids.

**Fix.** Refuse new member bids inside a closed gap between two stints, through individual days, ranges and moves. Preserve the existing rules for initial pre-arrival leave, existing entries, approved leave and deletion.

**Failing test.** Use the dates above. Assert that the member cannot create or move a bid onto 17 July but can bid on 20 July. Earlier leave must remain visible and unchanged.

### 7. The former squadron’s manpower explanation still counts a moved SANS pilot

**How to reproduce**

1. Have a SANS pilot in 142 commit to fly on 20 July.
2. Move him to 149 effective 16 July.
3. In 142’s Leave War, set 20 July’s required pilots to 31 when 29 are available.
4. Press that day’s Available pilots figure.

**What happens.** The explanation gives these figures.

| Figure | Shown | Correct |
|---|---:|---:|
| Required | 31 | 31 |
| Available | 29 | 29 |
| SANS committed to fly | 1 | 0 |
| Still needed | 2 | 2 |

The final shortage is correct. The explanation counts the other squadron’s pilot.

**What should happen.** Every figure must use the same squadron and date. D617, D2328 and D2243.

**Cause.** `leavewar/ui/FlyRows.tsx` — `Working`, line 400, calls `sansFly(iso)` across the shared roster. `leavewar/sync.ts` — `flyAnswer`, line 5170, correctly restricts the calculation to the relevant squadron.

**Fix.** Supply the explanation with the same squadron-specific SANS count used to calculate Still needed.

**Failing test.** Compare both squadrons’ figures before and after the move for a pilot and a WSO. Each explanation must agree with its own shortage calculation.

## 2. Leads and limitations

- **The midnight clock.** The current build still uses the device’s date. D2165 and D2264 require the agreed home clock. The backlog already assigns that change to `[MSQ-MIDNIGHT-CLOCK]`. Two devices in different time zones should be checked together when that work lands.
- **Automatic transfer of leave.** D2265 deliberately leaves the receiving squadron’s balance untyped until the Transfer step. D2847 covers carrying approved and pending leave across the move. D3164 also defers the Transfer button. I have not counted those deferred features as new failures.
- **SANS posting taken back after a Quals change.** D2327 leaves a particular question about taking back a posting after the SANS tick has already been removed. The outstanding decision determines the expected result.
- **Browser verification.** The exported copy has no installed app dependencies. I could exercise the underlying commands and calculations, but could not independently walk the rendered phone and desktop screens, keyboard routes or a complete browser reload.

## 3. What I checked and found right

- The old squadron accepted leave for the day before a move and refused a new entry on the move date.
- The change-of-home command could be undone and redone before its effective date. Undo was refused once that date arrived.
- The ordinary Undo button correctly excludes adding, archiving, restoring and deleting a person and the posting sheet’s own changes, as D350 requires.
- For a new arrival from outside the app, an Official balance of 20 stayed at 20 after approving leave before his post-in date. Approving one day from his post-in date reduced it to 19.
- The ordinary ALL AVAIL calculation excluded a future arrival correctly when the person viewing the schedule had that squadron’s Leave War loaded.

**Review status — seven findings requiring reproduction and correction.** The first two share a common weakness in how a former squadron’s records are handled.

**Walk:** NOT DONE — independent code read with focused in-memory reproductions.

**Rulings:** None made during this review. No files changed.
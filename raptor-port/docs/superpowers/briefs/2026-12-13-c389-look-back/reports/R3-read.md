# Chat 389 · R3 independent review

**Seven findings.** The most serious concern is that someone who has lost Plan can still be directed to another squadron’s input. Undo also has two gaps that can affect someone else’s work.

I would resolve the first three before relying on the separation between squadrons.

## 1. A former Plan holder can still open another squadron’s duty through the bell

**What happens**

1. An admin of 142 with Plan of 149 files a shared duty for two people in 149.
2. An admin of 149 takes away that Plan, then makes the duty’s date a public holiday and leaves its OIL question unanswered.
3. The former Plan holder signs back into 142 and presses the bell.

The bell lights and opens the 149 duty on 142, asking about earned leave. Neither person on the duty belongs to him.

D2310 and D2622 require that access to end. D2621 protects a moved person’s own outstanding inputs.

**Cause and fix.** `leavewar/sync.ts — oilPendingFor` searches every squadron and accepts the original filer through the general admin permission. `ui/topstate.ts — oilTap` continues even when it cannot enter the input’s squadron.

Check the person’s current right to that particular input before lighting the bell, opening it and resuming a waiting tap. Keep the moved person’s own-input exception.

**Test.** Repeat the steps with Plan withdrawn and with Plan reduced to View. Expect no question and no window in either case. Check separately that a moved person can still answer his own outstanding question.

I confirmed the bell selection and opening path in isolation. I did not establish that the former Plan holder could save an answer.

## 2. Undo can overwrite another admin’s newer change

**What happens**

1. An admin of 142 with Plan of 149 changes someone's initials on 149’s Quals page from AA to AB and waits for the save.
2. Another admin opens the saved app in a second browser tab, signs into 149 and changes AB to CD.
3. The first admin presses Undo.

The first tab still believes the initials are AB. Its Undo can put AA back over CD without naming the second admin.

D148 requires a refusal naming whoever made the later change.

**Cause and fix.** `undo/timeline.ts — outOfBandConflict` checks a copy of the saved records held by that tab. `storage/whiteboard.ts — get` and `storage/browser.ts — putMany` do not establish that the underlying record still matches before replacing it.

Check the shared record’s revision and last editor as part of saving Undo or Redo. Refuse the entire change when the same record has since changed, naming the other editor.

**Test.** Use two tabs and two admins as above. Expect CD to survive Undo and reload. Repeat for Redo, then change two different records and establish that Undo still works.

I reproduced the stale record and overwrite in an isolated storage check. This is also a known limitation filed for the database work.

## 3. Undo and Redo can change access in the wrong squadron

**What happens**

1. A master admin viewing 142 gives someone from 150 View of 142 through Admin → Users.
2. He picks 149 and presses Undo.
3. The change granting View of 142 is selected for reversal. Redo has the same problem.

D2593 explicitly assigns an access change to the squadron where it was made. The change must wait until that squadron is picked again.

**Cause and fix.** `state/accounts.ts — saveAccess` records the grant and notices without identifying the squadron on which the change was made. `undo/timeline.ts — unitsOf` and `inUnitView` consequently accept that change on every squadron.

Record the squadron in view when the change is made. Use it for both Undo and Redo, including their buttons and keyboard routes. When only another squadron’s changes remain, explain why Undo is unavailable.

**Test.** Make the grant on 142. On 149 expect Undo to leave it alone. Return to 142 and undo it. On 149 expect Redo to leave it alone. Return to 142 and redo it.

I confirmed both incorrect selections in isolation. The wider Undo work was deferred under D2636.

## 4. Restoring a Tracker course brings back a deleted person

**What happens**

1. Give a roster-linked student an unfinished event in a second Tracker course.
2. Delete that course.
3. Delete the person through Admin → Users.
4. Restore the course through the Tracker’s course list without reloading.

The deleted person returns to the student list. The next start removes him again.

D299 and D981 require him to leave every unfinished course while keeping his completed course records.

**Cause and fix.** `tracker/app/core.js — leaveRunningCoursesNow` examines only active courses. `restoreCourse` brings back the saved student list without checking who has since been deleted.

Apply the same deletion check before displaying a restored course. Preserve completed enrolments and their records.

**Test.** Restore a course containing two deleted people, one unfinished and one with every event completed or marked N.A. Expect only the finished student immediately and after reload.

I reproduced the difference between restoration and the next start in isolation.

## 5. A holiday in 149 can hide a 142 earned-leave question

**What happens**

A 142 member has an unanswered duty question arising from a public holiday. He subsequently becomes an admin and receives Plan of 149. Another holiday notice arrives from 149 for the same date.

Pressing the bell opens the list instead of his own 142 question. The 149 holiday list cannot answer it.

D2195 keeps each squadron’s holidays and bell separate. D769 requires the bell to take him directly to his outstanding question.

**Cause and fix.** `state/notices.ts — holidayLineOn` and `ui/topstate.ts — bellTap` match the holiday by date alone. Suppress the direct question only when that holiday notice actually includes the same input in the same squadron.

**Test.** Give him a 142 question and a 149 holiday notice on the same date. Expect the 142 question to open. Repeat with a 142 holiday notice covering that actual input and expect the existing list behaviour.

I confirmed the incorrect selection in isolation.

## 6. A brand-new admin receives no notification

**What happens**

On Admin → Users, add a new person with an admin sign-in in one step, or approve a new access request as an admin.

His account works, but his bell does not tell him who made him an admin.

D3328 expressly requires that notification.

**Cause and fix.** `state/acctlines.ts — newSignInWas` treats the newly created admin account as its own previous state. `tellAccess` consequently sees no promotion.

Recognise a new person receiving an admin account as a separate case. Send one notification naming the person who granted it.

**Test.** Cover both creation routes, sign in as the new admin and reload. Expect exactly one notification. A new member receives none.

Two existing tests in `state/msq-signin-admin-told.test.ts` expect silence for these cases. Their expectations conflict with D3328.

## 7. A one-squadron bell hides an outsider’s home number

Give an admin of 142 Plan of 149. An admin whose bell shows only 149 receives the Plan notification without the named person’s 142 home number.

D3326 specifically requires that number. D3327 still allows the ordinary squadron number at the beginning of the line to disappear.

**Cause and fix.** `state/belltap.ts — lineHome` suppresses both kinds of number when only one squadron is shown. Keep the named outsider’s home number independently of the line’s ordinary number.

**Test.** Show only 149 and receive a Plan notification naming someone from 142. Expect 142 beside his name, with no repeated 149 number. Repeat with two squadrons shown.

This is already filed as outstanding bell work.

## Leads I could not settle

- **A muted home bell after losing Plan.** An admin switches off 142 while holding Plan of 149, then loses that Plan. The saved preference still suppresses 142’s access-request alerts, while the Show controls disappear because only 142 remains. I confirmed the filtering. The remaining question is whether losing the last outside grant should switch home back on or leave its switch reachable.
- **A posting across two squadrons.** The checks for an input spanning the move date and the Tracker’s old course records need a complete move through the intended Transfer controls. D2847 and D2904 leave that work to the Transfer build. I would check both squadrons before and after the move, then reload and repeat.

## What I checked and found right

- People waiting for access are kept on the waiting screen, without a guest route.
- View is restricted to the permitted pages. Switching an admin to member view removes his planning powers.
- The ordinary grant checks respect their starting dates and the person’s current home squadron.
- The normal Undo list follows the signed-in person and clears on sign-out. Squadron-specific schedule changes are correctly skipped when another squadron is selected.
- Deletion distinguishes future records from past records, and the Tracker’s normal start-up check preserves completed courses.

**Verification limits.** This was a read-only review of the supplied export. I ran isolated checks using the actual code with surrounding records supplied in memory. I did not run the full application, the full test suite or a physical phone and desktop walk. The findings therefore still need the end-to-end tests described above.

No files changed. No commit or push.

**Rulings:** None.
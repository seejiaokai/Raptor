**Model — Codex, GPT-6 (Astra reviewer), chat 440.**

First line of the planner’s report:

> # [PC-PLACES] step 4 — a fresh Fable planner judges the two blind reads under his D4184 (chat 440, 16 Dec 26)

Last line:

> Rulings: none this session.

**Overall verdict — Back to the planner for a bounded correction before building.** Keep the three main design cuts. The work order currently permits a false pass, introduces a way to use another chat’s preview and understates two decisions for the owner. These are worth settling before spending the one remaining round of code reviews.

I read the live working copy, excluding chat 440’s handoff block and the other reader’s challenge. I changed no files, ran no test suite and took no lock. I used three small in-memory checks, identified below.

## 1. Verdicts

| Finding | Planner | My verdict | Reason |
|---|---|---|---|
| Astra 1 — clearing a dead lock briefly hides its replacement | ACCEPT | **AGREE** | Requires coincident competing removals and another admission in the resulting gap. A second lock is disproportionate. |
| Astra 5 — shutdown starts late | ACCEPT | **DISAGREE** | Sustained failed renewals are uncommon, but the design deliberately spends the minute reserved for shutdown. Restore the promised deadline. |
| Astra 5b — an overdue booking can revive | ACCEPT | **DISAGREE** | The existing validity check can change from false to true. A successful renewal does not excuse crossing the agreed cutoff. |
| Astra 6 — the browser runner’s own build is unprotected | FIX | **AGREE** | A timeout can kill the launcher during either ordinary build phase. Sharing the protected start is worthwhile. |
| Astra 8 — a live install disappears from the count | ACCEPT | **DISAGREE** | Prolonged recording failure is outside the precise timing exception as written. The proposed acceptance also understates how long the overlap can last. |
| Astra 2 — interrupt starts another gate | FIX | **AGREE** | A normal interruption can start unwanted work. The shared stopping state is needed. |
| Astra 4 — a crash during successful shutdown becomes a pass | ACCEPT | **DISAGREE** | A false pass fails D4184’s harm test outright. It can also contaminate the successful-run history. |
| Astra 7 — a direct browser is refused by its own walk | FIX | **AGREE** | I verified a real script that uses both routes sequentially. The proposed fix is unsafe in the reverse order. |
| Astra 3 / Fable 5 — typed holder assignments | FIX narrowly | **AGREE**, with changes | Refuse executable assignments. Standalone assignments in separate tool calls are not demonstrated operational failures. |
| Astra 9 / Fable 8 — false release announcement | FIX | **AGREE** | The launcher must report the actual outcome. Include failed removal as well as a refused removal. |
| Fable 1 — busy record allows an uncounted walk | HIS TO DECIDE | **AGREE** | The proposed middle choice still permits ordinary temporary recording errors to produce uncounted walks. Ask before accepting that. |
| Fable 2 — slow interruption retains a dead command’s lock | FIX | **AGREE** | An ordinary Windows interruption can produce it. The elapsed-time approach is sound. |
| Fable 3 — a queued heavy check blocks light work | HIS TO DECIDE | **AGREE** | This qualifies the existing promise about light work. The question must also explain outright refusals and the possible circular wait. |
| Fable 4 — a refused light job leaves its booking | ACCEPT | **AGREE** | Requires exceptional delay during admission followed by another failed or late confirmation. The remaining booking expires. |
| Fable 6 — an owner’s unfinished writer cleanup blocks its exit | ACCEPT | **AGREE**, subject to proof | An outside failure immediately before exit produces a bounded delay. Its missing failing test is still owed. |
| Fable 7 / Astra §3 — promised tests missing | Add two, accept remainder | **DISAGREE** | Several cases are genuinely absent. Two claimed substitutes in the PC-check scenarios do not exercise the promised conditions. |

I would retain all the proposed FIX items. The typed-assignment fix is the least valuable operationally, but it is sufficiently small and corrects an explicit promise about the guard.

## 2. Design findings, most severe first

### 1. A walk can still report success after an uncaught error

**Astra 4. The declined crash-state cut is needed.**

**Failure.** A walk requests a successful ending with a browser still closing. An outstanding check throws before the browser disconnects. The error is printed, the process exits successfully and a successful duration can be recorded.

**Cause.** The finishing helper captures zero before waiting. The crash handler subsequently sets the failure result, but both callers await the same shutdown. That shutdown also captured zero. The original caller can exit first.

The planner assumes every outstanding operation at this point is harmless. The code makes no distinction between an expected cancellation and a genuine failed check.

The supplied **Blind 4** establishes the failure. It needs neither another chat nor a frozen PC.

**Fix.**

- Give the existing shutdown one shared failure state.
- On an unhandled error, mark every live group failed immediately.
- Recheck that state after closing and immediately before the final exit.
- Suppress successful history when a crash has occurred.
- Handle a known, expected cancellation where that operation is started. Do not excuse every uncaught error during shutdown.

Keep the existing exceptions for a script with its own crash listener and for a second error during an already-failing shutdown.

**This is a mandatory fix under D4184.** The planner’s rare-list item 4 must come off that list.

### 2. Piece 3 can let a walk test another chat’s build

**Astra 7. The proposed distinction between reserved and unspecified ports is insufficient.**

**Failure.** Chat A starts with a direct browser and receives an automatic booking, say 4600. It then asks the shared starter for 4601. That address is reserved by chat B, or has no reservation at all.

Under the proposed change, chat A’s remembered reservation is initially empty. The new request is accepted and the shared starter uses 4601. Its booking still names 4600.

Chat A can now photograph or test the wrong build, potentially returning a convincing false pass. Chat B’s reservation can also be released without the booking record showing chat A is using it.

**Cause.** The ownership check for a numbered preview runs when the first booking is created. Simply remembering a number later bypasses that check. The child route continues consulting the original booking, so parent and child can also disagree about the address.

There is a second fault in the other direction. A shared starter asking for an automatic preview after a numbered preview is established can try to start another server on the already-serving numbered address. A direct browser requesting no preview and a shared starter requesting an automatic preview currently arrive with the same missing number.

**Fix.**

Distinguish three requests explicitly.

1. A direct browser needs no preview.
2. A shared starter needs the group’s automatic preview.
3. A shared starter needs a particular reserved preview.

A direct browser may join either existing arrangement. A numbered request may join only its verified reservation. A shared automatic request must reuse an established preview or refuse a genuine conflict.

For direct-first followed by numbered, either verify and transfer the reservation within the existing protected booking operation, keeping the same booking and group size, or establish the intended numbered reservation at the first opening. Keep the owner, children, booking and release checks consistent throughout.

Do not implement the planner’s two-field substitution alone.

I confirmed the mixed-route problem in the Tracker palette walk. It closes its shared browsers and subsequently opens Chromium directly in the same process. I did not establish the planner’s exact count of 21 affected scripts. Importing a shared starter is insufficient evidence that a script actually uses it.

### 3. Piece 4 does not deliver the distinction promised in question 1

**Fable 1. The proposed middle choice still runs uncounted after temporary Windows errors.**

**Failure.** Windows briefly refuses access to the writer directory or rejects publication of the booking. The refusal lasts just beyond the short retry period. The browser starts without a booking. The record recovers and a heavy run subsequently sees no browser.

This does not require two chats to act at the same instant.

**Cause.** Piece 4 changes only the special “writer busy” result. Exceptions from reading directories, reading reservations and publishing bookings still use the separate fallback. A temporary sharing error can reach that route after roughly half a second of retries. Several existing tests deliberately exercise it.

The surrounding job starter also converts unexpected booking errors into an uncounted start unless they are specifically classified as refusal.

**Fix.**

- Apply the chosen policy to both the busy result and recording exceptions.
- Treat recognised temporary sharing failures as retryable.
- Preserve the existing final check for a running heavy command.
- Apply the same policy to walks and single-file browser tests.
- If the owner chooses mandatory counting, make the final refusal survive the job starter and browser preload.
- Keep light-job behaviour separate.

The planner’s choice B is more accurately described as **wait for a recognised busy writer, but continue uncounted for other recording failures**. That is materially different from continuing only when the record is truly broken.

I recommend choice A, worded below.

### 4. The interrupt and normal completion can still disagree about success

**Piece 1, cuts 2 and 3.**

**Failure.** A command receives an interrupt but exits cleanly during shutdown. Its ordinary completion resumes before the interrupt handler’s next check. A literal implementation of the proposed common ending can release the lock and record a successful duration. The interrupt handler then finds the ending already done and exits with the interruption code.

The same run has been recorded as successful and reported as interrupted.

**Cause.** The planner explicitly adds the stopping check to the gate-set success calculation. The ordinary single-command path currently decides success from its exit code alone. Making the ending run once does not determine which caller wins.

There is a second issue. Removal can throw when Windows refuses to remove the lock directory. The proposed ending handles only a true or false return. An exception can replace the command’s actual exit result, or interrupt the signal handler before its intended exit.

**Fix.**

- Make the common ending itself require successful completion **and** no interruption before recording success.
- Once stopping begins, give the interrupt route responsibility for the final result. The ordinary completion may help confirm termination but cannot declare success.
- Catch an inability to remove the lock and report the uncertain release.
- Preserve the ordinary command’s exit result and guarantee exit 130 on interruption.
- Never signal an already-ended command merely because its numeric exit code is empty following termination by a signal.

The proposed real-clock wait after the blocking Windows stop is sound. Retain the bounded wait and the existing protection for a surviving command.

### 5. Piece 2 needs the matching process-stop arrangement

**Astra 6.**

**Failure.** Under the direct browser runner, registration of a build phase fails. Outside Windows, the shared stop routine assumes the new command leads its own process group. The direct build currently starts without creating such a group.

The attempted group stop can fail, leaving only the immediate process signalled and its workers continuing.

**Cause.** The two existing heavy launchers create a separate process group outside Windows. The proposed work order shares their protected starting sequence but leaves that difference in the actual start unchanged.

**Fix.** Make protected direct build phases use the same process-group arrangement outside Windows. Keep ordinary light builds and installs unchanged. Wait for actual closure after failed registration.

Also preserve environment restoration and heartbeat cleanup if either phase refuses, fails to start or fails to register.

The two **Blind 6** tests establish that registration occurs. Neither establishes the required stopping behaviour.

### 6. The booking deadline exception is broader than described

**Astra 5 and 5b.**

**Failure.** A walk’s confirmation is 14 minutes old. An opening is refused as expired. A late successful refresh can immediately make the same booking valid again.

I confirmed that transition in memory using the actual job starter and a simulated clock. Validity changed from false to true, with no shutdown.

The other reproduction demonstrates that the warning minute can shrink to almost nothing. The existing shutdown can spend up to approximately three seconds closing browsers and another three closing the preview. Browser-test workers can take longer.

**Cause.** The renewal callback updates the last confirmed time before checking the previous deadline. Its interval also starts at handover, potentially almost a minute after confirmation.

**Fix.** Check the old deadline before attempting or accepting a renewal. Schedule shutdown from the actual confirmation time and cancel that deadline on every finishing route. Keep the existing minute renewal interval if useful.

The explicit limitation for an owner frozen for 15 minutes remains. The proposed acceptance would extend that limitation to a responsive owner.

### 7. A live install can overlap a heavy check for much longer than a few seconds

**Astra 8.**

**Failure.** An install continues for 25 minutes. Its recording fails for the first 15 minutes. Access recovers, a heavy check begins and both can now run together for ten minutes.

**Cause.** The expiry filter removes the successfully admitted light job without checking whether its owner is still working. Light jobs have no shutdown response when their booking is lost.

The planner is right that this is highly unusual. However, a sustained failure across many minutes is a different condition from the precise unlucky instant in reading (a).

**Fix.** Use the existing recorded owner information and a verified process start time to recognise a managed light job that is genuinely still running. Make the heavy check wait while that owner remains confirmed alive. Preserve normal expiry for stopped jobs and protect against reused process numbers.

I would ask the planner for the smallest version of this protection. If it requires disproportionate machinery, put the specific exception to the owner with its actual consequence. Do not quietly broaden reading (a).

### 8. Piece 5 needs a complete guard decision, with its existing command information

**Astra 3 / Fable 5.**

The narrow fix is worthwhile. The work order is ambiguous about how the new refusal is represented.

**Failure.** If the builder inserts a step containing only the typed-key indicator, the guard first tries to inspect its command words. That fails. The outer hook permits commands when its own decision fails.

**Cause.** The push check runs before the typed-key check and expects every step to have a word list.

**Fix.** Preserve the complete parsed step, mark it as a typed assignment, and emit it once. Check the assignment before the generic variable shortcut can consume it. Preserve ordinary variable handling, quoted examples and command settings.

Keep the same-command tests and both harmless examples. A standalone variable assignment in an otherwise finished tool call is not a demonstrated route into another chat’s hold.

### 9. Question 2’s alternative requires changes in two places

**Fable 3.**

**Failure.** Suppose the owner selects B and the builder changes only the booking decision. A chat using the normal guarded build command can still be refused immediately, before the improved booking decision runs.

I confirmed this with the actual guard decision and a simulated draining heavy hold.

**Cause.** The guard treats a draining heavy launcher as a live exclusive holder. The booking system independently applies its own admission checks.

**Fix if B is selected.**

- Allow eligible counted light commands to reach the booking system during a drain.
- Make the final decision under the same protected operation that reads and writes the bookings.
- Admit light work only while at least one walk or browser-test booking remains.
- Once the last such booking leaves, prevent new light starts, let existing light jobs finish, then start the heavy check.
- Keep active heavy runs exclusive.
- Never use an uncounted fallback to admit work through this exception.

The existing initial admission check must also permit the second, protected decision to be reached.

The planner’s promise of at most one short job of extra waiting is unsupported. Up to four light jobs can be present, and an install has no short finishing guarantee.

## 3. Judgement on the design cuts

| Design cut | Call |
|---|---|
| One protected start for heavy commands | **Keep.** Share the registration, stopping and closure requirements. |
| One ending for a launcher’s hold | **Keep.** Make interruption override successful completion and handle removal exceptions. |
| Measure interruption by elapsed time after the stop | **Keep.** This directly addresses the demonstrated Windows timing fault. |
| Additional protection around changes to the heavy lock | **Decline.** The demonstrated collision fits the agreed rare exception. |
| A reliable shutdown deadline | **Restore.** The previous confirmation must govern expiry. |
| Live-owner protection for previously counted light work | **Reconsider.** Restrict the extra work to expired managed bookings. |
| Shared crash state | **Restore.** A false pass is outside the agreed exception. |
| Remove the test runner’s independent heavy route | **Decline.** Its continued existence is intentional and tested. |

Piece 6’s two small changes are sound. The stronger warning assertion checks the actual decision instead of a word that was already present in the holder’s name.

## 4. Tests and the stop rule

### Existing tests affected

For the planner’s literal six pieces, with question 1 answered B and question 2 answered A, **I found no additional existing test certain to fail** beyond the changes it names.

That does not establish that the proposed behaviour is safe. One particularly important test can remain green for the wrong reason.

| Existing test | What the builder must know |
|---|---|
| **R5 7 caught refusal invalidates success — wrong port** | Piece 3 removes the original reason for refusal. With the default one-browser group, the second opening can still be refused for lack of space. The test accepts that unrelated refusal. Give it two available places and require the reservation-specific refusal. |
| **S6 mixed preview group refuses the second address** | Already tests two different explicit addresses. Keep unchanged. The planner’s new clash test substantially duplicates it. |
| **S6 refuse foreign preview** and **S6 refuse unreserved preview** | Cover the first opening only. Repeat both after a direct opening with spare capacity. |
| **R5 preview an automatic child reuses the owner’s separately served port** | Keep unchanged and add the corresponding same-process case. |
| **P2 B5 renewals failing from 50 s on** | It permits a late shutdown but does not require one. Preserve its assertions and add the exact-deadline tests. |
| **D4020 one minute touches and 15 minute expiry need no process checks** | Preserve its stopped-job case. A live-owner solution must distinguish a managed running job from this bare ticket. |
| **Fix4 3 a stopped contended build holds only its own fifteen minutes** | Also preserve. Its simulated owner has stopped renewing. A blanket check that treats the test process itself as the live worker would break it. |
| **P3 C7 a browser that never confirms its close keeps its place until expiry** | Explicitly expects exit zero despite uncertain closure. The crash fix must distinguish a genuine uncaught error from this existing conservative shutdown case. |

### If question 1 is answered A

The existing expectations requiring written replacement approval are **four test instances across three groups**.

1. **Direct Chromium launches share the declared group, return it and fail open on broken storage** — the broken-storage half.
2. **Fix2 11 unavailable reservation — readdirSync.**
3. **Fix2 11 unavailable reservation — readFileSync.**
4. **R5 2 unreadable writer respects known capacity — few places.**

The last case should still establish that available capacity is respected once recording recovers. It must cease requiring an uncounted start.

The two unavailable-reservation instances separately cover the two reading failures.

### If question 2 is answered B

- **D4020 old lock closes admission first, exec starts only after walk AND light job finish** needs an intentional change to the light-job admission assertion. The newly granted job must also be finished in the test, or it will itself hold up the heavy command.
- **P4 D1 row 5 a draining launcher** should remain unchanged. It has no outstanding walk or browser booking. The planner incorrectly counts it as a necessary replacement under the stated alternative.
- **P4 D1 row 5b** must remain unchanged. Inheriting the draining launcher’s number gives no right to start.
- Keep the guard’s existing refusals for an active heavy run. Add separate draining cases.

### Missing tests before building

I would require these in the revised work order.

1. **Fable 6, still unproved by the host’s 15 tests.** Deny removal of the owner’s writer entry twice, close every browser, then exit immediately before the scheduled cleanup can run. Establish the retained place and its later expiry. I confirmed the underlying blocked synchronous return with a wholly simulated writer entry and no filesystem writes. D4184 still requires the actual failing regression case.
2. **Blind 4**, including no successful history, plus an unhandled rejection during an apparently successful ending.
3. **Blind 5 and 5b**, including a late renewal after ordinary missed renewals.
4. **Blind 8**, distinguishing a live running install from a stopped job and a reused process number.
5. A clean command exit during an interrupt, checking exit 130 and no successful history.
6. Windows refusing the final lock removal, checking the message and preservation of the command’s original result.
7. Both direct heavy build phases with failed starting protection, failed registration, delayed closure and an interrupted owner.
8. Mixed browser starts in both orders, including a foreign reservation, an absent reservation, a previously automatic preview, a requested automatic preview after a numbered one and a child joining afterwards.
9. Temporary recording errors lasting beyond the retry window, separately from an occupied writer and genuinely broken storage.
10. A draining heavy run with a walk, with a browser test, with only light work remaining and with the last browser departing during admission. Exercise guarded and unguarded starts.

### Promised evidence wrongly treated as covered

I checked the existing PC-check scenario lists against the planner’s claim.

- **D3** is genuinely covered by the planned real build and unit-file checks.
- **F4** is covered by Astra’s planned interruption between the starting marker and registration.
- **F7** is **not** fully covered. A real launched unit suite is planned, and an unreadable-owner test is planned separately. The combination of an inherited genuine hold and unreadable ownership during real unit setup remains simulated.
- **G1** is **not** fully covered. The scenarios include a second launcher, a bare two-file run and a bare full suite under interruption. They do not establish a bare full suite waiting behind an already-running launcher.
- **D1’s guard column** remains incomplete. Add the missing answers for draining with an inherited number, a dead launcher caught starting, an older hold with a live command and unreadable ownership with genuine inheritance.
- **B6 and C12** are cheap to complete. A child follows a separate communication route, and two closed groups exercise a different ending from one open group.
- **E1/E2** need meaningful timing evidence. The present timer can be cleared before its first callback. Measure through completion as well. Avoid introducing an unreliable compulsory wall-clock threshold on a loaded machine.

These additions belong in the existing test and PC-check arrangements. They need no extra round of code review.

## 5. The two questions for the owner

Both questions deserve his answer. I would send the following wording.

### Question 1 — Should a walk ever start if the PC cannot count its browsers?

**I recommend A.**

A chat sometimes needs to wait because another chat is updating the list of work running on your PC. Windows can also briefly prevent the list from being updated.

We have seen a delay lasting 2.65 seconds during testing. We do not yet know how often a longer delay happens in daily use.

**Example.** Chat A starts a 20-minute walk. Windows prevents it from booking its browsers for four seconds. With the current arrangement, the walk can start anyway. Ten minutes later, chat B starts the full tests on your PC. It sees no walk booked, so both run together. The pictures may be caught halfway through a change, or a test may fail and need repeating.

**A — Always count the browsers. Recommended.**  
Wait while the list is busy. If it cannot be used, explain why and stop the walk until a chat repairs it. About an hour’s work, subject to testing.

**B — Wait when another chat is updating the list.**  
For other recording failures, warn and carry on without counting the browsers. A heavy check could then start beside the walk. About half an hour’s work.

**C — Keep today’s arrangement.**  
After a few seconds of trouble, a walk may carry on without being counted. No extra work, with the same risk of overlapping tests.

With A or B, a walk waiting for another chat to finish updating the list can wait for up to two hours before giving up. The chat reports the wait each minute.

I recommend A because the purpose of booking browsers is defeated whenever an ordinary walk can run invisibly. A stopped walk gives the chat a clear reason to investigate.

**Reviewer’s judgement.** The planner’s monthly frequency estimate is unsupported. The 2.65-second reproduction establishes possibility, not frequency. The earlier approval for unusual ways of opening browsers does not establish approval for ordinary walks losing their bookings during a temporary recording fault.

### Question 2 — Should short jobs still start while a heavy check is waiting for a walk to finish?

**I recommend A for this release, with the exception stated plainly.**

This matters only when a heavy check needs your PC instead of GitHub and another chat is already walking the app. With two to five chats working, it can happen during an ordinary working day. We have no reliable weekly count yet.

**Example.** Chat A has 20 minutes left in its walk. Chat B requests the full tests, which take about 12 minutes. Chat C then needs a one-minute build.

Today, chat C can be told to try again later, or its build can wait about 32 minutes before starting. If chat A itself needs that build to finish its walk, the work can get stuck until the heavy check gives up after two hours.

**A — Give the waiting heavy check priority. Recommended for now.**  
Existing work finishes. New builds, single unit tests and installs wait or retry afterwards. No extra building work, but the delay in the example remains.

**B — Let short jobs through while browsers are still keeping the heavy check waiting.**  
Once the last browser finishes, stop admitting new jobs. The heavy check waits for any remaining jobs to finish. Allow roughly one to two hours of building work.

B needs changes to both the booking system and the check that decides whether a chat may start work. A long install could delay the heavy check further.

I recommend A for this release because heavy checks normally run on GitHub, and this is the most delicate part of the booking system. Record how often the delay happens, then reconsider B if it regularly costs useful working time.

**Reviewer’s judgement.** A qualifies the standing promise that short jobs never queue behind walks. The owner should expressly agree to that qualification. The original question omits the immediate refusal, possible circular wait and the fact that B can admit multiple light jobs.

### One possible additional decision

The long-running install in Astra 8 needs his decision **only if** the planner concludes that keeping a confirmed live job visible is disproportionate. The question would then be whether he accepts a heavy check running beside a still-working install after 15 minutes of recording trouble.

The crash-result correction and the preview-ownership correction are engineering responsibilities. Neither needs a product decision.

## 6. Final call

**Back to the planner for one bounded rewrite.** Preserve the three shared mechanisms and the existing six-piece structure where practical. Require the rewrite to address the following before handing it to the builder.

1. Prevent a crash from becoming a pass.
2. Preserve verified preview ownership in every mixed opening order.
3. Make the two owner choices accurate and obtain their answers before implementing exceptions.
4. Restore the confirmation deadline and settle live light-job expiry.
5. Complete the interruption, guard and failed-registration designs.
6. Correct the test replacement list and the PC-check evidence list.

One further point for the host. D4030 explicitly assigns this particular build and its fixes to the Opus host, and takes it outside the Model B trial. D4184 expressly changes the remaining review limit. It does not explicitly reassign the builder. The present brief names Astra as builder. Reconcile that assignment against any later specific authority before issuing the build order.

**Checks:** Source and test inspection completed. Three in-memory checks confirmed the guarded-build refusal, overdue booking revival and blocked synchronous return. The host’s 15 failing tests were inspected, not rerun.

**Walk:** No PC check performed. The owner’s permission, screenshots, logs and usual evidence record remain required under D4081.

**Changes:** None. No files changed, no lock taken, no commit or push.

**Rulings:** None this session.
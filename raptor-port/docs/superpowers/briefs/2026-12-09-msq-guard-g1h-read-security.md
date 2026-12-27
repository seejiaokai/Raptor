# G1 fix round 7: security read (fresh, blind)

I read an exported copy of `88560268d` (D:/raptor-work/325/rc8), blind. I opened no handoff block, no other reader's report, and nothing outside rc8 and my scratch folder. No handoff block was pasted into my context.

**My one question:** can this change let anyone do, see or keep something their rights do not allow? Or can it stop someone doing what their rights do allow?

**Answer: no finding.** I confirmed no failure on either side. My proofs and every check are listed below.

## What I read
- `G1-DIFF.patch`, all of it.
- In `ui/topstate.ts`: `bellTap`, `openNotice`, `tapStands`, `stillHis`, `lineOpensNothing`, `planRow`, `ringAsks` and `openInputOnPage`.
- In `state/belltap.ts`: `enterForLine`, `openBellRequest` and `bellRequests`.
- In `state/store.ts`: `setPage`, `ownSquadronFirst`, `ownFirst`, `landOwn`, `landAfterAsk`, `landThrough`, `goneSince`, `pressDoor` and `ownRefused`.
- In `state/guard.ts`: the opts, `askDiscardAt`, `STILL_DOORS` and `checkPress`.
- `testing/entry-checker.ts`: `fail`, the `press` check and how the checker is installed.
- In `leavewar/sync.ts`: `openWarAt` and `openNewPeriod`. In `leavewar/ui/sheetask.ts`: `askWarSwitch`.
- `ui/adminopen.ts`. In `ui/pops.ts`: `POPS_RESET` and every `let` in the file.
- `state/notices.ts` `noticeLive`, `state/noticeseen.ts` `isUnread` and `markNoticeRead`, `state/reports.ts` `bugAlert`, `state/accounts.ts` `unseenRequests`.
- In `state/perms.ts`: `mayEditSched`, `may`, `allows` and `roleOf`. In `state/bellsqn.ts`: `bellShows`.

## Explicit negatives: what I checked and found nothing wrong with

1. **Each bell branch's `still` (`tapStands` = `stillHis(n) && !lineOpensNothing(n)`) reads the line's own person and squadron, never the viewer's view.**
   - `stillHis` reads `n.to === me()`, so the person who pressed must still be the one signed in.
   - `noticeLive` reads:
     - `rightHolds(n)` against the line's own squadron (`adminLineSquadron`);
     - `bellShows(n.to, lineUnit(n))`, his bell switch for the line's squadron;
     - `noticeLeftBell`;
     - for posting and Plan lines, `mayEditSched()`. That is the session's role in force (admin, or his member view), and `allows` reads nothing about the squadron in view.
   - `lineOpensNothing` reads the man in the global people store. For a Plan line it reads `hasUsersRow(n.u, …)`, the line's own squadron.
   - Nothing in the `still` reads `UNIT` or `pageUnit`.
   - One object `o` is built once in `openNotice` and handed whole to every branch: the posting line, the Plan line, the SANS reminder, the holiday's line through `ownSquadronFirst`, the Leave War line through `openWarAt`, and the input's line through `openInputOnPage`, which adds `me() === who` and the input still there.

2. **The access request's `still` (`waiting`) is `me() === who && bellRequests().some(x => x.id === rq.id)`.**
   - `who` is the person who pressed.
   - `bellRequests` reads that admin's own account (`requestsFor(accountById(currentAdminAccountId()))`) and his bell switch for the request's squadron.
   - A request answered by another admin, his right ended, or a different person signed in: each makes it false.
   - It does not refuse a request that still waits. The landing re-judges it in `landAfterAsk` before `landThrough` draws Admin → Users, and Admin → Users is what marks it seen. So the act of opening never makes its own `still` false.

3. **The "gone" step (`goneSince`, and the new call on a Stay in `landOwn`).** `gone` is `() => again()`, and `again` runs nothing unless `stillHis(n)` holds. So `gone` never marks read, and never says "That input is gone", for a line not his.
   - I followed every way `still` can be false and `gone` then run:
     - the line no longer his: `again` does nothing;
     - its target gone: `openNotice`'s first check marks the line read, his own record (`markNoticeRead` reads `me()` and refuses a line that is not live);
     - a different person signed in (`openInputOnPage`'s `goes`): `n.to !== me()`, so nothing.
   - Neither the access request nor the bug-report tap has a `gone`.
   - Can `gone` loop or open something? At the same moment, `still` false means either `stillHis` is false or `lineOpensNothing` is true. So `again` either stops at once or stops at its first check: it never enters a squadron or opens a page.
   - On a sign-out, the "Discard what you typed?" card is answered Keep editing (`ui/discard.ts` POPS_RESET `DISCARD`). The Tracker question is answered "cancelled", which counts as a Stay. Its `.then` reads `still` with `me()` null or a different person, so nothing of the old person's press is marked or opened for the next person.

4. **The check in the test set-ups cannot change what the app does.**
   - `checkPress` is `installed.checker?.press?.(…)`. The checker is installed only by `testing/entry-checker.ts`, which only `leavewar/test-setup.ts` imports. No app file imports it, so in the app the call does nothing.
   - It changes nothing in `o`.
   - In tests it records the failure and throws. `afterEach` fails the test even if the throw was swallowed, for example inside a promise. Neither the raw mark nor the by-name list exempts it.
   - Proven: with no checker installed, `checkPress('line', {})` does nothing. With the checker installed, it fails.

5. **The window flag reset at sign-out (`DAYSWIN_ASK`).**
   - It is in `POPS_RESET`, and every `export let` in `ui/pops.ts` now has an entry there.
   - The count only keys the Calendar's redraw and holds nothing about a person, so even before the fix the leak exposed nothing.
   - The press closures `o`, `waiting` and `goes` each capture the person who pressed and compare against `me()`, so none carries into the next session.

6. **The Leave War line's question (`askWarSwitch` with `still: pass.still, refused: pass.gone`).** It judges `still` first, and again after Discard, before the Leave War windows close.
   - `refused` runs only when `still` is false, and then `again` does nothing.
   - `openWarAt`'s only caller is `openNotice`.

7. **Other roads to the page door.** I listed every caller of `setPage`, `ownSquadronFirst`, `openAdminUsers`, `openWarAt`, `openNewPeriod` and `openInputOnPage`.
   - None that is not a bell press opens anything that depends on a right that can end under the card. Each target page's own drawing reads rights afresh:
     - the page tabs and ☰ links: `pageOffered` is read afresh on the run again;
     - Quals' "+ Add person": a blank form;
     - Holidays' "Add a period…": the sheet checks its own admin right and any overlap;
     - "Edit on 142 →": Admin is already shown;
     - the welcome card: it is about himself.
   - `ringAsks` (Admin → Users already shown) runs `again` after Discard, and `again` re-judges `stillHis`.

8. **Too strict?** I looked for a `still` that refuses a press that still stands. For the input line, `stands` is the same body as before (`inpById`). The SANS reminder now also asks that the line still be in his bell, which is correct. I found no case where a press that stands is refused.

## Proofs run
I wrote `sec8-still-rights.test.tsx` (copy in my scratch folder). I ran it in `src/__proof__`, it passed, and I deleted it. rc8's `git status` is clean.
- **A 142 posting line pressed on Help with a report typed; his bell's 142 switched off (as from his other device) while the card stands.** Discard keeps Help and both fields, and opens no Admin. With 142 switched back on, the line is still unread, so nothing was marked for a line that was out of his bell.
- **The same line; his member view switched on, a raw call, while the card stands.** Discard opens no Admin. The `still` reads the role in force.
- **The press check with no checker installed (as in the app)** does nothing. Installed, it fails.
- I also ran the builder's `ui/msq-guard-tap-stands.test.tsx`: 18 of 18 passed.

## Leftover risks (not findings: no concrete harm found)
- **The test set-ups' check only asks whether a `still` is present, not what it checks.** A future `still: () => true` would pass it; only the roll-call's `holds` text guards that.
- **A bell press with no `door` is invisible to that check.** That covers the bug-report tap, which hands `still: () => bugAlert()` with no door. Only the roll-call's row holds it.
- **The bug-report tap's `still` has no same-person half.** This is safe today: a sign-out answers the card Keep editing, and `bugAlert` reads the signed-in master admin. It is a belt-free spot if a second road ever lets a card outlive a sign-out.
- **The access request re-run after the squadron entry's card picks the newest request afresh,** which could be another squadron's. It is always one in his own bell and within his rights, so this is not a rights problem.

## Tidiness note (filed, not fixed; three questions of the changed lines)
1. **Is anything said twice?** `goes` in `openInputOnPage` re-adds `me() === who` and `inpById`, which the bell line's `stands` already covers. It is kept as a belt; it could note that it is only needed for the OIL list's card and the bell's OIL tap.
2. **Is anything named unclearly?** `refused: pass.gone` in `openWarAt` maps "gone" onto a field named "refused", and the two words mean different things to a reader. A one-line comment exists; the name could follow it.
3. **Is anything held by one side only?** `STILL_DOORS` lives in `state/guard.ts`, the app's code, but only the test checker reads it. It could sit beside the checker, with the roll-call's `BELL_DOOR` pattern built from it rather than repeated.

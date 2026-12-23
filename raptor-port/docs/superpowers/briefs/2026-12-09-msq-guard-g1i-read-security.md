# G1 fix round 8 — the security read (rights only)

Read on an exported copy of `bacebeaf4`, blind: no other reader's report, no handoff block, nothing under `D:/raptor-work/chats/` or `325/` opened. No handoff block was pasted into my context.

**Verdict on rights: no hole found. Nobody can do, see or open anything their rights do not allow, and nothing is written into the wrong squadron, man or OIL record.** One weakness, not reachable today: `openNewPeriod`'s new "is this still possible" check is silently dropped on the road that brings his own squadron back first, so the claim "built in for every caller" is not true. It is proved by a test below, with a fix.

## The finding (latent: no button reaches it today)

**S9-1: `openNewPeriod`'s built-in `still` is lost on the other-squadron road.** Places: `raptor-port/src/leavewar/sync.ts` lines 5103 and 5114–5116, and `raptor-port/src/state/store.ts` `pressDoor` (about line 277) with `setPage`'s other road (line 355).

- **Cause.** `openNewPeriod` first calls `ownPageRefused('leavewar')` with no door. Where the Leave War is not offered on the squadron in view, that sets `PRESSED = { door: 'page', opts: {} }` for the turn. It then calls `setPage('leavewar', o, …)` where `o` = `{ still }` with no `door`. On the other road `setPage` → `ownFirst(p, pressDoor(undefined, { still }))`. Because `door === undefined && PRESSED`, `pressDoor` returns the earlier `PRESSED`, whose opts are `{}`. So the kept door has no `still`. After the card's Discard, after a save wait, or after the landing's Tracker question, `goneSince(k.opts)` sees no `still` and lets the press through.
- **Concrete failure (proved).** Hunter on 150 (a squadron he only views), Help with both boxes typed, then `openNewPeriod('2031-08-01','2031-08-31')`. "Discard what you typed?" stands. A period covering all of 2031 is made. He presses Discard. Result: moved to 142's Leave War, Help's report gone, and no new period is asked for. The form is lost for a step that then does not happen, which is exactly what item 3 claims to prevent. The proof is `D:/raptor-work/332/reads9/security-scratch/sec9-period-other-road.test.tsx`. Run in `rc9` (then deleted) it failed: got `['leavewar', null, null]`, expected Help kept.
- **Why it is latent, not live.** Both callers are the Calendar's buttons (`ui/HolidaysPanel.tsx` 221, 445). The Calendar draws only where `adminOfUnit(winUnit('days'))` holds (`ui/DaysWindow.tsx` 111), and it closes at every pick and squadron change (`winStale`, `closeOpen`). I found no road where the Calendar is up while the Leave War is not offered: on a view-only squadron he is no admin, and in the member view `mayEditSched` is false. Every other caller that hands a `still` names its door (`'bell'`, `'line'`, `'card'`), so `pressDoor` builds a fresh kept door for them: openAdminUsers from the bell, openWarAt, openNotice, openInputOnPage, and the bug-report tap. **So no rights or data harm today.** But the function's own comment promises the check "for every caller", and the roll-call (`STANDS_ROLL`) passes it by text alone. The first caller pressed from a squadron he only views would lose work silently.
- **Fix, step by step:**
  1. In `state/store.ts` `pressDoor`, keep the caller's own `still` and `gone` when the turn's door is reused: `if (door === undefined && PRESSED) return opts && (opts.still || opts.gone) ? { ...PRESSED, opts: { ...PRESSED.opts, ...(opts.still ? { still: opts.still } : {}), ...(opts.gone ? { gone: opts.gone } : {}) } } : PRESSED`. The smaller alternative is local: in `openNewPeriod`, call `setPage('leavewar', { door: 'page', ...o }, …)` so the door is named and `pressDoor` builds a fresh one. The `store.ts` fix is preferred because it closes the trap for any future caller.
  2. Add my proof test to the fix-8 test file as a red-first case. Name it as a direct call, saying no button reaches it today. Add the control too: the dates still free, so Discard goes to 142's Leave War with the ask.
  3. Add one line to the roll-call (`msq-guard-rollcall.test.ts`, R11): every `setPage`/`ownSquadronFirst` caller whose opts carry a `still` either names a `door`, or `pressDoor` is shown to merge the `still` in. A text check of `pressDoor`'s body is enough.

## What I checked and found sound (explicit negatives)

**1. "Edit on 142 →" (`ui/UsersPanel.tsx` 1097–1111, `state/pick.ts`).**
- The `still` is `me() === who && mayEditOn(pid, home)`, which means an admin of the man's home that day and the man still that home's.
- It is judged in `pickFrom` (first run, and every run again after Discard or a save), inside the Tracker's question before Save or Discard acts (`trackerAtDoor(u, () => stands(u, opts))`), in `afterAsk`, in `closeThenPick` before anything closes, and in the closing's last step.
- `discardFirst` spreads `opts`, so `still` and `gone` survive the Discard re-run (`state/doorwait.ts` 29).
- I checked each case and found no hole:
  - A right lowered from admin to View, or a Plan taken: nothing is picked.
  - His own right to read 142 gone: silent stop, as before.
  - The man moved to 150 or to 149: nothing is picked, and the page redraws.
  - A different person signed in: no match.
  - A master admin: `adminOfUnit` true everywhere, and the man's home is still judged.
  - A View holder never sees the link (`editOnHome`).
- `landed()` re-judges `UNIT === home && mayEditOn` itself before opening the whole row, so a pick that stopped never opens a row. It does not test `me() === who`, but it judges the current person's own right, so it cannot open a row he may not edit. The bar's and the ☰ menu's picks hand no `still`, and `mayRead` alone still judges them, as before.

**2. The bell's access request (`state/belltap.ts` 133–163).**
- The tap is bound to the request id and squadron. `waiting` = same person, and the request still in `bellRequests()`.
- That list is `unseenRequests` → `requestsFor` → `adminOfRequest`: an admin level in the request's squadron (`state/accounts.ts` 376–379), under `currentAdminAccountId` (admin role in force), and still switched on in his bell.
- So a bound request id can never open Admin → Users for a squadron he no longer administers:
  - his admin of 149 lowered while the card stands: `waiting` is false, nothing happens;
  - member view: `isAdmin` false, nothing happens;
  - 149 switched off in his bell: nothing happens.
- `enterForLine` re-checks `ownPageMayBe(rq.unit)`, and its Tracker question judges `ownPageMayBe && waiting`.
- Answering stays behind `requestNotHis` on Admin → Users itself. The toast counts only the page's own squadron's requests (`waitingHere`).
- Runs after a save (`ownPageRefused(…, again)`) re-enter `requestTap` with `first = false` and judge `waiting` first.

**3. The bell's OIL tap (`ui/topstate.ts` `oilTap`).**
- `oilStill` = same person, the input still there, and the question still in `oilPendingFor(who)`, so only his own question.
- It is judged on every run again (`!first && !oilStill()`), inside the entry's Tracker question (`valid`), by the page door after its card or a wait, and again in `openInputOnPage`'s `then` (`waited && (me() !== who || !still())`) before the window and `setOilAsk` open.
- Nothing here writes OIL. The answer is written later by the OIL question's own gate. It no longer re-runs the whole bell, so a request or another question that arrived under the card cannot be taken under his answer.

**4. The Calendar's buttons on their real road (the same squadron, `setPage`'s first branch).**
- `free()` = same person, his own pages still the same squadron's, and `createWarProblem` not refusing. It is judged after the card (`goneSince(o)`) before the page changes, and the new tests prove it.
- `createWarProblem`'s role test is the session role (`leavewar/state/store.ts` 6646, set at sign-in by `setRole`), not the squadron. That is not new and is the same gate Create uses. The squadron is held by `pageUnit('own') === unit`, so a lost Plan of the page's squadron moves his own pages and stops the press.
- No period can be asked for on another squadron's war: the ask (`askNewWar`) is left in the same turn as the page change, with nothing between them.

**5. The bug-report tap.**
- `door: 'bell'` only feeds `checkPress`, which does nothing in the app, and `passOf` drops it.
- Help is offered on every squadron, so it never takes the other road.
- `me() === who && bugAlert()` re-judges his right to read reports after the card.

**6. Wrong squadron or man.**
- No new write was found.
- The pick enters only `home` after `still`.
- The request tap enters only `rq.unit` after `waiting`.
- The OIL tap enters `inputSqn(row, pageUnit('own'))`, re-read on each run.
- `openNewPeriod` writes nothing; the sheet's Create re-judges.

**7. Does a new `still` refuse a press that still stands?**
- `waiting` adds `x.unit === rq.unit`, but a request's squadron never changes, so no.
- `free()` is true for every date the Calendar draws a button for: `uncoveredIn` and `createWarProblem` read the same war list, and the Calendar draws only for an admin.
- `mayEditOn` matches the link's own draw test.

**8. The two re-pointed tests, from the rights side.**
- `msq-s2-u3-edit.test.tsx`: his right lowered while the pick waited now picks nothing instead of landing on 142 with no row. That is no wider. It is narrower: he is never taken to a squadron for an edit he may no longer make.
- `msq-guard-pagedoor.test.tsx`: the dates were moved to an uncovered year because the old dates were already covered, which the button never offers. That is not a loosening.
- The new fix-8 file passes (12 of 12) on this copy.

## Tidiness note (filed, not fixed; three questions of the changed lines)
1. **Repeated?** `stands` and `goneNow` in `state/pick.ts` both spell `mayRead(u)` plus `opts.still`. `goneNow` could call `stands` and then run `gone`, leaving one body.
2. **Clear names?** `requestTap` and `oilTap` take a positional boolean `first`, and `openNewPeriod`'s `free` reads like "costless". `{ first: true }`, or two small entry functions, and `datesFree` would read better.
3. **Says only what is true?** `openNewPeriod`'s comment ("BUILT HERE for every caller", "A caller's own `still` is judged with it") is untrue on the other-squadron road (S9-1). The roll-call row for it checks the text, not the road.

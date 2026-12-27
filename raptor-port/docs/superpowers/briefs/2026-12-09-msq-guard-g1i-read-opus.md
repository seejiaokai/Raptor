# G1 fix round 8 — blind Opus code read (chat 332)

I read an exported copy of `bacebeaf4`, blind (D:/raptor-work/332/rc9). I opened no other reader's report, no blanked
handoff block, and no folder the brief closed. No handoff block was pasted into my context. I changed no file in the copy
(`git status` clean after each run). My one proof test lives in D:/raptor-work/332/reads9/opus-scratch/.

## Verdict

**No finding at High or Medium.** Each of the four fixes does what it claims on the roads I could trace: mouse, keys,
desktop and phone (one handler), after the card, after a save wait, inside the Tracker's question. None of them opens a new
way to lose typed work silently. None of them writes into the wrong squadron, man or OIL record. I found no other press,
beyond the bell's taps and these four, that reaches the page door, the squadron door or the pick and can still drop
typed work for a step that then does not happen. Two Low notes and a tidiness note follow.

## What I ran (from raptor-port, one file at a time)

| File | Result |
|---|---|
| ui/msq-guard-fix8-stands.test.tsx (new) | 12 / 12 pass |
| ui/msq-s2-u3-edit.test.tsx (re-pointed) | 14 / 14 pass |
| ui/msq-guard-tap-stands.test.tsx | 18 / 18 pass |
| ui/msq-guard-rollcall.test.ts | 80 / 80 pass |
| ui/msq-guard-pagedoor.test.tsx (re-pointed) | 41 / 41 pass |
| my proof, opus9-fix8-proof.test.tsx | A passes; B was inconclusive because my own set-up was wrong (below) |

- **Proof A** checks the builder's untested claim on item 1: after Discard, with the man moved to 150, the page "closes his
  row and says its one note". It holds:
  - he stays on 149's Admin → Users;
  - "Add a person" keeps its typed boxes;
  - Ranger's row is closed and "Edit on 142 →" is gone;
  - the note "Ranger's row changed while it was open, so nothing was saved. Open it again." is said exactly once, and no
    other toast appears.
- **Proof B** tried to lower Kestrel's Plan of 142 while the card stood. To make that change it signed in as Hunter and
  back. A sign-in resets every window, so the card was already gone before Discard. That came from my test, not from the
  app. The road it was after is covered by the code (the pick's check calls `mayEditOn`) and by the re-pointed
  msq-s2-u3-edit test (the same lowering during a save wait).

**Red before the fix.** I could not revert in a copy that is read-only for me, so I reasoned through each test against
the parent code:
- item 1: the pick checked only `mayRead(142)`, which stays true, so the pick went to 142 and the test's 149 check fails;
- item 1, Tracker: the question's default check was `mayRead`, so "Discard them" dropped the chart edits;
- item 2, request: the run again picked the newest request again, which is 142's, so Admin and "1 waiting for access to
  142" appeared;
- item 2, OIL: the run again went through the whole bell tap and opened the other question;
- item 3: there was no check, so the page went to the Leave War;
- item 4: the door was not named, so the checker saw `[undefined, true]`.

Each of these is the claimed reason. The host can confirm by checking out `9ca9240e6` for the four source files.

## The promise, item by item (roll-call)

### 1. "Edit on 142 →" (ui/UsersPanel.tsx editOnPress, state/pick.ts)
- **What the press hands the pick:** `still = me() === who && mayEditOn(pid, home)`, plus `gone: notify`.
- **Where the pick checks it** (pickFrom, afterAsk, closeThenPick, and the last step of the closing) — the same four
  places it checks `mayRead`:
  - after the card;
  - after a save wait;
  - inside the Tracker's question (`trackerAtDoor(u, () => stands(u, opts))`), so "Discard them" becomes a Stay;
  - before anything closes.
- **The press goes on carrying its check:** Discard re-runs `pickFrom(u, o)`, and the `o` it re-runs with
  (`{...opts, discard}`, from doorwait.ts discardFirst) still carries `still` and `gone`.
- **The other two pick presses hand no check.** The top bar and the ☰ menu (both rows) have no `still`, so `goneNow`
  returns false for them. Their behaviour is unchanged.
- **"Keep editing" leaves no stray landing.** The promise resolves, `landed()` runs, `UNIT` is not 142, so nothing opens.
- **A second press while the card stands is also safe.** It answers the first card "Keep editing", which settles the same
  way.
- **Nothing refuses a press that still stands.** The check is captured true at the press. It reads only whether the man is
  still that squadron's and the admin still its admin, and nothing the closing does changes either.

### 2. The lit bell's access request and the OIL tap (state/belltap.ts requestTap, ui/topstate.ts oilTap)
- **Bound once at the press.** The request is picked a single time, at the press. Every run again — after the card, a
  save, the Tracker's question, or a save the page door's own landing waited for — re-checks `waiting()` first and returns
  quietly if it is false.
- **The Tracker's Stay is safe.** It runs again only for a bell line (`sayGone`, door 'line'), so the bell's own taps stay
  quiet, as designed.
- **The OIL tap is bound to the question pressed.** Its run again is `oilTap(iid, who, …, false)` and never calls the
  whole bell tap again. The roll-call test pins that the bell tap never calls itself.
- **Nothing refuses a press that still stands.** `waiting` stays true while the request is unseen and its squadron is
  switched on in his bell. `oilStill` stays true while the input is there and its question is still his.

### 3. The Calendar's two buttons (leavewar/sync.ts openNewPeriod)
- **The check:** `free = same person && same own squadron && !createWarProblem('a period', from, to)`. This is exactly
  the New-period window's own Create test.
- **Where it is checked:**
  - on the same squadron, by the page door after the card;
  - on the other squadron's road, by the page door after the card or a wait, and inside the landing's Tracker question.
- **The other road cannot carry these buttons.** The Calendar is refused on a squadron he only views
  (DaysWindow's `adminOfUnit` gate, and winStale closes it when the squadron changes). It is also refused in the member
  view. So `createWarProblem` is never read against another squadron's loaded war.
- **Nothing refuses a press that still stands.** The gap's dates are exactly the uncovered ones, and Create's own test
  would refuse the same dates.
- **Two "must not" rows re-pointed to "hands".** I agree: their old reason itself said the target can go.

### 4. The bug-report tap (ui/topstate.ts)
- `door: 'bell'` changes no behaviour. Help is offered on every squadron, so the press never takes the other squadron's
  road, where the door's name would matter.
- The checker now sees this press, and its check now also requires the same person signed in.

### Every other caller I checked (explicit negatives)
I searched every caller of `setPage`, `ownSquadronFirst`, `pickSquadron`, `enterForLine`, `openAdminUsers`, `openWarAt`,
`openNewPeriod`, `stepPage`, `switchRoleView`, `openInputOnPage` and `enterSquadron`.

| Caller | Why it is safe |
|---|---|
| Shell page tabs, ☰ page links | The target is the page itself; whether it is offered is read again at the run again |
| Login | A sign-in holds no form |
| Logout's Tracker | Carries Logout's answer |
| probe-bridge | A test aid, not a press |
| WelcomeBack "Check my quals" | The target is himself; the card drops on a sign-out |
| Edit Schedule "create the period" | Its own question checks `canEditSched && !createOilPeriodProblem` |
| openInputWindow, openInputsPage | Pressed on the Leave War, where a page change loses no counted form; the Leave War's windows, the Calendar and the Input window are kept across a page change (D3442 reading 8) |
| Quals' "+ Add person" | Opens a blank form; no two-box form can be open on Quals |
| "Edit on" landing's openAdminUsers | Lands on Admin, already shown, so no card |
| The view switch (badge, ☰ line, Input window chip) | Checks again `maySwitchViewHere()` and `isAdmin() === toMember`; `isAdmin()` cannot flip without his press while the card stands — losing the right fails the first check |
| Undo / Redo | Its own hook checks the step again (rerun) |
| Bell lines | Fix 7's `still` |
| The OIL list's card | Checks the input is still there; its silent `asks: 'undrawn'` road is already filed as [G1-OIL-CARD-DRAWING] — not new, not counted |

No roll-call row marked "must not" can, in my reading, lose a two-box form for a step that then does not happen.

The `still` callers hand all read something real. The roll-call's own regex test only proves that a function is called.
That is a weak check, but every current caller is real.

## Low notes (for his call, not defects)

- **L1. Silent where its sibling speaks** — leavewar/sync.ts openNewPeriod, its `still` failing after Discard.
  - Today: with a period made over the dates while the card stood, Discard keeps the form and says nothing.
  - The sibling press: Edit Schedule's "create the period" says why in the same situation (ui/interactions.ts
    `refusedNow`: "A leave war already covers part of …"). G1-fix5 item 4 built that.
  - So two presses that both ask for a new period now behave differently. The Calendar's list does redraw, and the
    button goes, so he is not misled. But "I pressed Discard and nothing happened" is unexplained.
  - Suggest: put it to him as a reading. If he wants the same note, add a `gone` to the opts openNewPeriod builds that
    says it, mirroring `refusedNow`, with a failing test first in msq-guard-fix8-stands item 3.
  - Items 1 and 2 stay silent by design: the page's own Q13 note for item 1, the bell's "no gone" for item 2.
- **L2. A test re-pointed with no ruling of his** — `msq-s2-u3-edit.test.tsx`, "his right lowered while the pick waited for
  a save".
  - Before, it pinned that the pick lands on 142 with no row opened. Now nothing is picked.
  - No ruling of his decides it: D2652 N5 and D2730 do not, and "decision 13" was the orchestrator's, saying only that
    "no whole row opens". The test comment cites Astra's finding, not a ruling.
  - I think the new behaviour is the better reading of D3349 ("the press goes through": this press cannot). It also
    closes nothing on 149 for a pick he did not want. But it is a change of what he sees, made on a builder's reading. It
    should be named to him as one, and the editOnPress comment's step 4 should say the pick itself now stops (see the
    tidiness note).
  - The other re-point, `msq-guard-pagedoor` row 9 moving to 2031 dates, is sound. The old dates (Aug 2026) were already
    covered, so the Calendar's button could never hand them. The new premise is asserted before the press.

## Tidiness note (filed, not fixed)

1. **Does each changed line need to be there?** One parameter does not. `bellTap`'s `carried` parameter is now dead: its
   one production caller (topbits.tsx) passes none, and the OIL run again no longer calls it.
2. **Is each changed line clearly placed and named?**
   - editOnPress's header comment, step 4, still says "once it has landed … a right lowered while the door waited opens no
     whole row". Since this round, the pick itself stops before landing. Steps 3 and 4 should say so.
   - pick.ts has two near-twins, `stands` and `goneNow` (one runs `gone`, one does not). Clear enough, but `goneNow`'s
     name hides that it has a side effect.
3. **Is any piece doing two jobs?** openNewPeriod now holds both the page-door call and the Create test's mirror. That is
   acceptable, and better than leaving it to each caller.

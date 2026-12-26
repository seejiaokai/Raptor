# G1 second fix round — fresh, blind SECURITY read (his D1411)

I read an exported copy of `73697db78` (D:/raptor-work/325/rc3), blind: I saw no other reader's report, no handoff block,
and opened nothing outside rc3 and my scratch folder. No handoff block was pasted into my context. rc3 left clean
(`git status` empty after every proof run).

**My one question:** can this change let anyone do, see or keep something their rights do not allow?

**Short answer:** no fix opens a way to write OIL, a credit, a setting or a squadron entry against someone's rights; the
store's own gates (`grantTo`, `updateLedgerEntry`, the per-squadron commit gate, `readableUnits` at the entry) still stand
behind every road I traced. Two findings, both reproduced with a failing test:
- **S1 (medium)** — item 11 is incomplete: a pick his rights no longer allow still asks the Tracker's question, naming the
  squadron he can no longer read, and acts on its "Discard them" — his unsaved chart edits are dropped for a pick that
  never happens.
- **S2 (low)** — item 7 opens a wait before a clash line runs; the clash strip is admin-only, but what runs after Discard
  checks nothing, so an admin demoted to member while the card stands is put on Approvals (switched off again by a
  standing guard one render later).

Proof tests (in my scratch folder): `D:/raptor-work/325/reads3/security-scratch/sec-pick-trk-rights.test.tsx`,
`D:/raptor-work/325/reads3/security-scratch/sec-clash-demoted.test.tsx`. Both fail on `73697db78`.

---

## S1 — a pick his rights refuse still asks the Tracker's question and acts on its Discard (item 11, incomplete)

- **Place:** `raptor-port/src/state/pick.ts` lines 103–121 (`pickFrom`, `afterAsk`) with the new check at line 132
  (`closeThenPick`).
- **Setup:** Hunter (142's admin, Plan of 149), unsaved chart edits on the Tracker, "Add a person" with two boxes typed;
  picks 149 from the top bar → "Discard what you typed?" stands. Another admin takes his Plan of 149 (149 leaves
  `readableUnits`). The card still stands (same man, same squadron, form open — not stale).
- **Action:** Discard.
- **Expected (item 11's claim: "a squadron pick his rights no longer allow after the card's wait closes nothing"):** the
  pick stops; nothing asked, nothing dropped.
- **Seen (reproduced):** `pickFrom` runs again → `trackerAtDoor('u149')` → the Tracker asks *"You have unsaved chart edits
  on "2026". Save them before switching to 149?"*. Answered "Discard them", his chart edits are gone (`C.sylDirty`
  false), then `closeThenPick` stops silently — still 142. Test result: `[no question, edits kept]` expected
  `[true, true]`, received `[false, false]`.
- **Cause:** item 11's early check was put in `closeThenPick`, which runs only after the Tracker's step (3b/4). The Tracker's
  question and its Discard come before it.
- **Rights consequence:** no entry, no write into 149 — the store holds. But he is asked about, and loses work for, a
  squadron he may no longer read; the question names it.
- **Fix, step by step:**
  1. In `state/pick.ts`, add one helper: `const mayRead = (u: string): boolean => readableUnits(todayIso()).includes(u)`.
  2. In `pickFrom`, right after `if (u === UNIT) return`, add `if (!mayRead(u)) return`.
  3. In `afterAsk`, change its first line to `if (u === UNIT || !mayRead(u) || refuse('pick', u, opts)) return`.
  4. In `closeThenPick`, keep the early check as `if (!mayRead(u)) return` and use `mayRead(u)` in the `stop` callback (the
     check after a save's wait stays).
  5. Turn the proof into a project test beside item 11's in `state/msq-guard-pick-rights.test.tsx` (`goTracker()` +
     `chartEdit()` before `openAddForm()`; assert after Discard that `C.dlg` is falsy and `C.sylDirty` is still true), seen
     failing first.
  (`pickWillAsk` / `pickRefused`, which the ☰ menu reads before it closes, may want the same check, so a pick he cannot
  read closes no menu either — the builder's call.)

## S2 — a clash line answered Discard after he lost admin puts a member on Approvals (item 7, low)

- **Place:** `raptor-port/src/leavewar/ui/Chrome.tsx` lines 325–345 (`goClash` → `askWarSwitch` → `goClashWar`), new in
  this round; and `raptor-port/src/leavewar/ui/sheetask.ts` lines 444–452 (`askWarSwitch` runs `go` after the wait with no
  re-check).
- **Setup:** Hunter on 142's Leave War, JAN–DEC 26 on screen, "Selected days" with two boxes typed; a clash line of the other
  war whose man has no row on the grid and whose way out is a bid (`wayOut: 'bid'`, `war: 'y2027'`). He presses the clash
  line → the card stands. Saber makes Hunter a member (`updateAccount(ACCT.hunter, { role: 'main' })`); `App.tsx` runs
  `refreshAccess` (same person, same squadron) — the card is not stale and stays.
- **Action:** Discard.
- **Expected:** a member is never put on Approvals (the strip he pressed is drawn only for an admin — Chrome.tsx line ~661,
  "the strip is admin-only").
- **Seen (reproduced):** the war switches to JAN–DEC 27 and Approvals' mode goes to `page` for a member, then Chrome's own
  `useEffect` (line 156, `if (!admin && mode !== 'off') setApprMode('off')`) switches it off. Recorded modes:
  `off,off,page,off`. In jsdom I could not show the page painted; in a browser the switch-off is an effect after a commit
  started from a promise, so one frame of Approvals for a member is possible. Every decision on it is still refused by
  the store (admin-only), so this is a sight, not a write.
- **Before this round** the clash press ran in the same turn as the admin's click, so there was no window.
- **Fix, step by step:**
  1. In `Chrome.tsx` `goClashWar`, first line: `if (getState().role !== 'admin') return` (the strip is admin-only; a press
     that has waited is judged again, as `pick.ts` and `ownFirst` judge again after their waits).
  2. Belt, optional: in `leavewar/LeaveWarPage.tsx` line 123, draw `ApprovalsPage` only when the war's role is admin
     (`mode !== 'off' && role === 'admin'`), so no road can paint it for a member before the guard's effect.
  3. Turn the proof (`sec-clash-demoted.test.tsx`) into a test beside item 7's in `ui/msq-guard-discard-warswitch.test.tsx`,
     seen failing first: after Discard the recorded Approvals modes never contain `page`.

---

## The items asked about, one by one — explicit negatives

**Item 11 (the pick after the card's wait).** Beyond S1: the entry itself is still refused for a squadron he can no longer
read (two checks, before the closing and in its last step); `discardFirst` closes nothing by itself (`doorwait.ts` 26–30), so
the early return does close nothing at that point. The new project tests pass (39 of 39 across `msq-guard-pick-rights` and
`msq-guard-discard-defwin`, run here). Nothing found beyond S1.

**Item 1 ("Default window" at the app's own move).** Traced `lookUnit` from the pencil's press to Save. The editor closes
during the draw once `inputsPageUnit()` differs from the squadron it opened on, before anything is committed (the
`useGuardOpen` call in that discarded render is never committed); Save re-checks the same thing and `isAdmin()`;
`setLookaheadFor` writes only `inputsPageUnit()`'s own record, judged by the per-squadron commit gate. A master admin's or
Plan holder's pick-following page goes through the pick's door, whose closing closes it. A demotion hides the editor
(`lookMay`) and Save refuses. I found no road to write one squadron's draft into another, or into a squadron he may not edit.

**Item 7 (a war switch).** Beyond S2: a bell line (`sync.ts openWarAt`) still asks `ownPageRefused` first, and after the card
goes through `setPage`, which judges the page door again; `go()` reads the war from the state loaded then. `selectWar`
looks the id up in the loaded squadron's own wars and ignores an unknown one — every war of a squadron is shown to all its
people, so no war or squadron he may not see can be put on screen. A squadron move or another person signing in while the
card stands makes it stale (`discard.ts discardStale`) → Keep editing, nothing run. The Period picker after the wait only
selects a war of the loaded squadron. Nothing found beyond S2.

**Item 10 (Logout's Discard).** The added loop closes every `GUARD_ROWS` row with a `form` that is open, by its own quiet
close; I checked each such close (Input window's Cancel, the Calendar's close, Admin's handed closes, `closeWarAll`, the
Tracker's window close, Help's clearing) — none writes anything or keeps anything readable. It runs only when the card was
asked; the no-card road is unchanged and ends in `resetSession` + reload (or the owed reload while a save waits), with
`POPS_RESET` answering any card. Nothing is left signed in except by the Tracker's Stay, which his D3442 reading 11 rules.
Nothing found.

**Items 2–6 (the OIL tracker).** The credit bar no longer keyed by the men picked: `CreditForm` reads `ids` at Save from the
latest draw (`selIds`, filtered to the war's roster), and its "OIL credits · names" line is drawn from the same list, so
the bar always credits exactly the men it names; `grantTo` still refuses a non-admin, a man not on the war, and another
squadron's day. Un-picked men are not credited. A held click pressed again after Discard (`pressAgain`) presses what is
drawn now: after a lost right the entries' and names' handlers are gone (they are bound only while `canEdit` / `admin`),
the ⚙ is unmounted (disconnected → nothing pressed), and `updateLedgerEntry` refuses a non-admin anyway. `pressAgain`'s
widening to the nearest `button / [role=button] / a / label` presses the same control the person's own click reached.
Enter on an entry now sends a click with no press count; it reaches the same gated `onClick`. The click-away moved onto the
tracker's own window: nothing written by it. Nothing found.

**Item 13 (a double tap on an answer).** `eatAnswerTwin` eats one press only: same pointer kind and button, within 500 ms of
the answer's let-go and 24 px of where it went down; any other press, any key, or the time running out ends it; a
keyboard answer arms nothing. The card's buttons hang at least the 9 px gap plus the card's head below or above the control,
so a deliberate re-press of the control that raised it (Logout among them) is not in the 24 px circle. A "Not saved" refusal
and its Retry note are not swallowed — only the twin's own events are. A twin eaten while a door waits for a save does not
drop that wait (correct: it is the same press, not a new one). Nothing found.

**Item 14 (text undo behind the card).** The block is armed and removed with the card (`useLayoutEffect` on `s`); it blocks
only Ctrl/Cmd + Z / Y and the browser's own undo/redo, which also keeps the app's own Undo from running behind a standing
card. It cannot outlive the card. Nothing found.

**Items 8, 9, 15, 16.** The presets "‹" closes through the window's own guarded close; a kept holiday sheet stays inside
the Calendar, which is still keyed by squadron (a squadron change starts it afresh), and Add's own gates are unchanged;
"+ New squadron"'s Escape is wired only for a master admin and only cancels; the Calendar's ask counter moves the month
only. Nothing touching rights. Nothing found.

**Items 6, 12.** Names and comments only. Nothing found.

## Tests

- Ran: `state/msq-guard-pick-rights.test.tsx` and `ui/msq-guard-discard-defwin.test.tsx` — 39 passed. Each new test asserts
  its premise before the press (the card standing, the right gone, the draft typed, the squadron moved).
- Item 11's new test covers the closing but not the Tracker's step — S1's proof is the missing case.
- Item 7's new tests run as an admin throughout; none covers a right lost while the card stands — S2's proof is the missing
  case.
- I saw no older test loosened or re-pointed in the files I read.

## Tidiness note (filed, not fixed)

1. `state/pick.ts`: the squadron-readable check now appears twice in `closeThenPick` and nowhere in `pickFrom` / `afterAsk`;
   one named helper, asked at the top of each step that may have waited, would say it once (and is S1's fix).
2. `askWarSwitch` (sheetask.ts) runs the caller's closure after the wait with no re-check of the caller's own conditions;
   each caller relies on a later door. A press that has waited could be judged again in one place (S2's shape).
3. `OilTracker.tsx`: the click-away is bound to a node found by `querySelector('[data-testid="oil-sheet"]')` when the effect
   runs, not a ref; if that node is ever drawn afresh without `anyOpen` or `view` changing, the listener is lost silently.

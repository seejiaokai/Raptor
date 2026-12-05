Model: Opus 5.5 (claude-opus-5-5), a fresh, blind reader. This is a narrow read of U6 fix round 4 only, done in D:/cx/u6r4-opus. No other reader's report, walk report or git history was read.

The common prompt said this message is the whole report, so I wrote no report file in the scratchpad. The only files I wrote are test files in my folder.

## Finding 1 (medium): undoing the store's first save of sign-ins blocks a Save on another man's row

Round 4 fixed half of this fault. Its Undo twin is still open.

**What goes wrong.** Take the demo as it first opens, with sign-ins never saved. Kestrel (149's admin) renames Osprey (149's member). That is the store's first save, so it writes every sign-in's row with nothing before it. Round 4 now handles that correctly.

Saber (master admin, 142) then opens Hunter's (142's second admin) row and types a new sign-in name. Kestrel presses Undo on his own rename of Osprey. The Undo removes every sign-in row the first save wrote, and the app falls back to the seeded list, so Hunter's sign-in is exactly as it was.

The count still reads Hunter's row going to nothing as a change of his access:
- **Whole row:** it closes with "Hunter's row changed while it was open, so nothing was saved. Open it again." What Saber typed is lost.
- **Short row:** Kestrel has Hunter's short row open under "▾ 142" with View picked, and Saber undoes his own rename of Ranger (142's member). Kestrel's Save is refused with the same note.

Nobody changed Hunter, so his D3101 does not call for a stop. The same road is open to one admin alone, by his own Undo of a change to a *different* man. That is not the "own Undo of that man's change" left for his ruling.

**Proof:** `D:/cx/u6r4-opus/raptor-port/src/ui/zz-opus-proof-1.test.tsx`, 3 tests, all red on round 4. In each, every setup check held (the Undo went through, nothing of Hunter's changed), and the test failed only on its final check:
- The count: `accessChangedSince(PID.hunter, mark)` returned `true`, where `false` was expected.
- The whole row: got `{ open: false, name: 'ad2', notes: 1 }`, expected `{ open: true, name: 'hunter.new@mail', notes: 0 }`.
- The short row: got `{ access: 'admin', notes: 1 }`, expected `{ access: 'view', notes: 0 }`.

A diagnostic run showed what the Undo records for Hunter's row: `{"before":{"id":"acad2","name":"ad2","role":"admin","pid":"prowler","on":true},"after":<nothing>}`.

**The Redo twin is fine on round 4.** Pin: `zz-opus-proof-1-pin.test.tsx` (first save, Undo, mark taken, Redo: not changed). It passes.

**Cause.** `raptor-port/src/ui/useraccess-model.ts` line 132 (`is = acctFacts(after)`) reads a row whose after is nothing as "no sign-in". But when the change leaves no sign-in row stored, the loader reads the seeded list (`state/accounts.ts` accountsLoad line 310; the same rule is in `accountsAfter`, lines 1292–1298). Round 4's "known facts" patch covers only a row written with nothing before it, not its reversal.

**Fix, step by step:**
1. In `accessChangedSince`, stop judging each row on its own. Rebuild the sign-in rows as they stood at the mark: take the stored rows now (`rowsOf(ACCOUNT_PFX)`, exported or wrapped). Then undo, newest first, every account-row change after the mark (before = nothing deletes the row; otherwise set it to before).
2. Walk forward through the changes after the mark, one record at a time. Before and after each one, read the man's facts the loader's way: `rows.size ? readAccounts(rows) : seedAccounts()`. Find his sign-in by `pid`, and also by the ids in `accts`. Then apply that record's account changes to the rows.
3. Count a change only where `acctFacts` differs between the before and after reading, or where a grant line of his sign-in changed (keep line 137 as it is).
4. This replaces the `known` map and `mark.facts` (the mark then only needs `at` and `acct`). It covers the first save, its Undo, its Redo and a real delete with one rule, the one `accountsAfter` already uses.
5. Keep my three proof tests and the Redo pin as the red-first tests. Also keep round 4's existing D3101 tests (all 21 pass now).

## The jumps' hold timing (`UsersJumps.tsx`): no finding

I checked these and found nothing wrong:
- **His noted input now belongs to one run.** `begin` starts each run with none; it is noted only while the run is moving with a hold. It never reaches a newer press, and a landing starts clean too.
- **"Anywhere to go" is measured on the right line.** `hasWay`'s line (the pinned foot + 8) is the same line the page's styles stop a heading on, on both desktop and phone. The fold the press opens is drawn in the same draw, before the measure, so a folded last group at the page's end is measured with its rows in.
- **The clocks:**
  - A run with nowhere to go comes to rest and turns white at 120 ms; any later scroll is his.
  - A run with somewhere to go is left alone at 120 ms until its first scroll. It rests 120 ms after its last scroll or at the browser's scroll end, and turns white then. With no scroll at all, it turns white at 1.5 s.
  - With reduced motion, the white comes at the press, as before.
  - An older run's timers are dropped by the newer one.

The existing page test file passes whole: 142 of 142, including round 4's new cases.

**Residual, not a finding:** a run judged to have nowhere to go still treats scrolls within 120 ms of each other as its own. So a scrollbar drag that starts within 120 ms of the press keeps the hold through the drag. The code's own comment accepts this, and it is hard for a person to do.

## What I could not check
- A real browser: fractional scroll positions at his 125% display, an iPhone's page with the keys up, and whether a smooth scroll to where the page already stands cancels one in flight. jsdom has no layout, and I ran no browser test in this copy.
- I did not run the e2e test added in this round (`msq-s2-u6-band.spec.ts`).

## Tidiness note (filed, not fixed)
- **A new responsibility in a busy file:** `useraccess-model.ts`, a file of plain reads for the row, now replays the record of changes. That belongs beside `state/accounts.ts`, which owns the sign-in rows.
- **A helper that already exists:** `accountsAfter` (`state/accounts.ts`) already encodes "no row left means the seeded list". The round-4 `known` map re-derives half of that rule on its own, which is how its Undo twin was missed.
- **A feature-only branch in a shared flow:** none in this round's changed lines.

Rulings: none this session (a reader; nothing recorded).
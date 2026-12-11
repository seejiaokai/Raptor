# T2 (the hosting trial's sign-in): Astra's owed read and its four rounds of fixes (chat 329, the night of 9 Dec 26)

His Q2 ("yes", 9 Dec ~03:15) called Astra's read of T2, which had been owed since chat 309 when Astra's service stopped it (`[NO-ASTRA-LIST]`).

- `astra-t2-read.md`: the read, on 3e7857abd. One medium and three low findings. It found no way for an unlisted account to get in.
- **Round 1**, a fresh Fable builder (`brief-builder-r1.md`, `fable-t2fix-builder.md`; commit 459ef66d2):
  - each finding was tried by a test first;
  - 1 was not reproduced (the 7 Dec fixes already covered it) and is now pinned by a test;
  - 2 and 4 were reproduced and fixed;
  - 3 was reproduced only for "Retry under a signed-in person", and fixed.
- **Reads of round 1** (`read-brief-r1.md`): Astra (`astra-t2fix.md`), a fresh blind Opus (`opus-t2fix.md`) and a fresh Fable security read (`fable-sec-t2fix.md`, D1411).
- **Round 2**, the same builder (094a89cd4; its brief was sent as a message, and its eight items are listed in `fable-t2fix-builder-r2.md`). Re-read by Astra and a fresh Opus (`read-brief-r2.md`, `astra-t2fix2.md`, `opus-t2fix2.md`).
- **Round 3** (`brief-builder-r3.md`, `fable-t2fix-builder-r3.md`; 7dfc70a28). Re-read by Astra and a fresh Opus (`read-brief-r3.md`, `astra-t2fix3.md`, `opus-t2fix3.md`).
- **Round 4**, the last (`brief-builder-r4.md`, `fable-t2fix-builder-r4.md`; a0b13011d). Re-read by Astra and a fresh Opus (`read-brief-r4.md`, `astra-t2fix4.md`, `opus-t2fix4.md`).
  - No reader in any round found a way in for an unlisted account, or nobody signed in.
  - Round 4's re-read left small gaps, filed under [M365-HOSTING-TRIAL] in `OUTSTANDING.md`, not fixed: the review rounds were past their usual cap of about three.

The host reproduced every round's failing tests on the code before it. The normal build was identical to a baseline made before round 1, in every round.

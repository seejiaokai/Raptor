I am Opus 5.5. I was fixer B of U6 fix round 3. All five of my faults are fixed and committed on `claude/msq-s2-u6-235b` in `D:/wt/a235-u6b`. Nothing is pushed.

**Each fault: cause and fix**
- **Astra 3** (a posting out with no outcome stayed counted after its date)
  - Cause: the count as of today (`todayCount`) only drops men still to arrive. A no-outcome posting (D303) leaves the man on the roster after his date.
  - Fix: a new read-only reader in `leavewar/sync.ts`, `postedOutStays`, finds a no-outcome posting whose date has come. `todayCount` leaves that man out. His row stays listed and tagged "posted out <date>" (D3100, D3128).
- **Astra 6** (the Filter panel's room measured wrongly when the phone pans)
  - Cause: `UsersFilter.tsx` worked out the visible foot as pan + visible height. That is in layout measure, but on his iPhone the panel's box is measured from the visible top.
  - Fix: `foot` now uses `screenBox(vv).bottom`. It gives the same figure wherever nothing pans; a pin test covers that case.
- **Astra 7** (a wheel or key that moves nothing ended the hold)
  - Cause: during the run, `ownRun` ended the hold on any wheel, finger or key aimed at the page, whether or not anything moved.
  - Fix: the input is now only noted. A run scroll within 120ms after it is his and ends the hold; otherwise the hold and its pending white stay.
- **Opus 3** (a bell's landing held again after Users was left and reopened)
  - Cause: `landSeen` lives in the jumps part, and the phone's row is drawn fresh each time Users comes back.
  - Fix: in `UsersPanel.tsx` at about lines 2465–2475, plus the `landing` line at about 2593. A landing seen while Users was on screen is marked spent once Users is not, and the jumps are then handed no landing. This is far from `accessOf` and the Save guard; I did not touch them.
- **Fable F3** (the run's own scroll could end the hold)
  - Cause: the 1.5s clock forced rest while the page was still moving, and the 120ms clock started at the press.
  - Fix: the clocks now only turn the heading white.
    - The 120ms clock starts in the effect that asks the scroll (a landing's starts when the landing begins). At 120ms of quiet it sets rest only if the run has had a scroll of its own.
    - The 1.5s clock sets rest only for a run that has not moved at all. That bound stops a scrollbar drag after a press that moved nothing being taken for the run's own scroll forever.
  - The run's clocks moved out of the component into a module-level `runClock`, because the code check flagged the jumps part as too large. Behaviour is unchanged.

**Tests, red then green**
- All repro tests failed on 8640e2e08 (16 of 16, my 9 among them).
- Moved into the U6 test files:
  - Astra 3 → `msq-s2-u6-model.test.ts`.
  - Astra 6, Astra 7 (×2), Opus 3 and F3 (×2) → `msq-s2-u6-page.test.tsx`.
- I re-checked them in their new homes by reverting only the app files: 8 failed for their stated reasons. That is the 7 moved tests, plus one new case (below) that failed against the old code. With the fixes, all pass.
- New pin tests (they pass on the old code too, so they are not red-first):
  - the Filter foot where boxes are measured from the layout top;
  - a wheel or key that does scroll, which still ends the hold at once (×2);
  - a landing kept while Users stays on screen;
  - a press that moves nothing: white at 120ms, rest at 1.5s.
- Existing page tests changed:
  - "a wheel turn on the page during the run": changed to R7, as you asked. It is now "…that scrolls the page" (wheel, then a scroll → the place decides). New case "…that moves nothing": still lit, white at rest. This new case is the one that failed against the old code.
  - "his own scroll ending the hold before the white began": a scroll now follows the wheel.
  - Fix round 1 F3, "Page Up during the run": a scroll now follows the key before the place is read.
  - "a wheel turn inside the Filter panel… then a real scroll after rest": the run's own scroll comes first. A run that moves nothing now rests only at 1.5s, so the old 200ms timing no longer reached rest.
  - Each change carries a "changed in U6 fix round 3" comment.

**Counts**
- `msq-s2-u6-page`: 128 passed.
- `msq-s2-u6-model`: 43 passed.
- Path filter (`src/state/msq-s2`, `src/ui/msq-s2`, `kbscroll`, `users-fit`, `onedoor`): 71 files, 1815 passed, 1 skipped.
- Squadrons panel, post-out landing, posting tag, war A1–A7, leavewar `onedoor`, picker: 6 files, 78 passed.
- `npx tsc -b`: clean. `lint:changed`: no new finding.
- Browser, under the checks lock on port 4395: `msq-s2-u6-band` + `msq-s2-u6-fix2`, 15 of 15 passed. That includes the real Page Up during a run ending the hold at once with no white.

**Fable F4:** untouched. The whole repro file (F4's describe, its harness and Astra 1/2's describes) is copied to `D:/wt/u6-f4-repro.test.tsx`. The repro file is deleted from my tree; it was never committed there.

**Not fixed, and points for the host**
- A man posted out as SANS still counts after his date. D283 says he becomes the squadron's SANS man, so I left it. Whether D3100's "those leaving" covers SANS is his question if anyone raises it.
- A held posting (date come, not yet run) still counts.
- Opus 3's optional desktop route is not covered: the window drawn across 821px inside the ring's 6 seconds, with Users still on screen, makes a fresh part that takes the landing as new again. It is not "Users left".

**Proposed §7.11 lessons**
- 42: a hold or timer rule needs a jsdom case where the input moves nothing. Every planned hold test sent a wheel without checking whether the page moved, so "a wheel that moves nothing" was only ever tested after rest (Astra 7).
- 43: a part drawn fresh each time a page reappears must be tested by leaving and re-entering within the lifetime of any one-off signal it consumes, such as a ring (Opus 3).
- 44: anything measured against the visual viewport is tested in the iPhone's visible-top measure as well as the layout measure, using the app's `screenBox` (Astra 6).
- 45: counts as of today are checked a day past each kind of posting date — no outcome, SANS, held — not only before it (Astra 3).
- 46: "rest" or "done" decided by clocks is tested with a run that starts late and one that runs past the latest clock (F3).

**Commits**
- `615b4baaf`: Astra 3, with its test.
- `c06079727`: Astra 6, Astra 7, Opus 3 and F3, with their tests. These share the page test file, so one commit, each named in the message.
- Both end with the Opus 5.5 `Co-Authored-By` line. Not pushed.
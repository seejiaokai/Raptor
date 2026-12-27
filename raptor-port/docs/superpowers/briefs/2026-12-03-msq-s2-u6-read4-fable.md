Model: Fable 5.2 (claude-fable-5-2). Fresh, blind read; no other reader's report, no walk report and no git history opened. No handoff block was pasted into me.

# U6 fix round 5, narrow read (commit e95c2fa28) — report

**Result: no fault found in the reshaped count or in the loader. One low-severity weakness in the bounded browser test (not run here). Two tidiness notes.**

This copy has no history, so I could not see the diff itself. I read the named files as they stand, the code they call, and the test file.

## Findings

### F1 (low, test strength only — NOT RUN: a browser test needs a build, which the brief forbids here)
`raptor-port/e2e/msq-s2-u6-band.spec.ts`, "R4-3 …", line 213.

- **What it does now:** the 700 ms bound is counted from the moment the test process starts waiting, not from the press itself.
- **Concrete failure, wrong pass:** the white mark on a run with nowhere to go appears 120 ms after the press and stays until about 1,420 ms (`UsersJumps.tsx` line 25: `REST_MS` 120, `WHITE_MS` 1000, `FADE_MS` 300). A run wrongly judged to have somewhere to go whitens at 1,500 ms. If the test process stalls about 800 ms or more between the click returning and the wait being installed (a loaded PC, a full check running beside it), the wrong measure's white lands inside the 700 ms window and the test passes — the very thing round 5 meant to close.
- **Concrete failure, wrong fail:** a stall past about 1,420 ms misses the correct white altogether and the test fails on correct code. That is the fixed-time kind of wait D87 rules out.
- **Cause:** the bound is on the test-side clock, with the press and the wait as two separate round trips.
- **Fix, step by step:**
  1. Before the second `press`, install a watcher inside the page that stamps the page's own clock at the press and at the white's arrival:
     ```ts
     await page.evaluate(() => {
       const w = window as any; w.__t = {}
       addEventListener('pointerdown', () => { w.__t.press = performance.now() }, { capture: true, once: true })
       const head = document.getElementById('accOtherHead')!
       new MutationObserver(() => { if (head.dataset.jumpwhite && w.__t.white == null) w.__t.white = performance.now() })
         .observe(head, { attributes: true, attributeFilter: ['data-jumpwhite'] })
     })
     ```
  2. Press; then wait with the default timeout for the white to have been stamped: `await page.waitForFunction(() => (window as any).__t.white != null)`.
  3. Assert on the page's own clock: `const t = await page.evaluate(() => (window as any).__t); expect(t.white - t.press, 'whitened by the 120ms rest, not the 1.5s clock').toBeLessThan(700)`.
  
  A stall on the test side then changes nothing, and the test still fails when the measure is forced to "somewhere to go" (about 1,500 against 700).

## What I checked and found sound

Probe file: `D:/cx/u6r5-fable/raptor-port/src/ui/zz-fable-proof-1.test.tsx` — 7 tests, 6 pass. The one failure is my own premise: a Delete cannot be undone ("Nothing to undo."), so the part of P1 before that Undo holds and the rest did not run. The project's own `src/ui/msq-s2-u6-d3101.test.tsx` passes 39 of 39 here.

**The count (`accessChangedSince` / `accessMark`)**
- **First save is a Delete of another man** (never-saved store): Hunter and Ranger read not changed (P1, first part).
- **Two saves, two Undos, two Redos** on a never-saved store: Hunter never changed at any step. Ranger reads changed from marks taken before his rename, and not changed from a mark taken after his rename was undone, while only the unrelated first save is undone and redone (P2).
- **A sign-in moved onto another man and back** (Ranger's onto Mako): both men read changed, also after the move back; Hunter not (P3).
- **The master mark given to Kestrel as the first save, then undone:** Kestrel changed, Hunter not (P5).
- **A line ended as the first write on a never-saved store, then undone:** Ranger changed (also after the Undo), Hunter and Osprey not (P6). Lines are written one row at a time, with no "write every row" first save, so the line half of the count has no first-save trap.
- **Hunter deleted on a saved store while other rows are open:** Hunter changed; Ranger and Saber not (P7).
- **The rebuild of the rows at the mark and the forward walk**, by reading: sound for a row written twice in one command, a "nothing" written over a row never stored, and a delete recorded either way.
- **The record of changes** is never shortened in the app (only a test-only reset empties it), so the "shorter than the mark" branch cannot misfire and a mark never points at the wrong stretch.
- **What is compared (`accessFactsOf`):** his man, link day, role, master mark, where and from when an admin role was given, name, on or off. The moments, his bell reading, `offBy`, `kept` and `masterFrom` are left out, as the comment says.

**The loader (`accountsLoad` → `accountsReadFrom`)**
- No stored row gives the seeded list; otherwise the stored rows with the same way back from a lock-out, warnings to the console, the live roster by default (an undefined `person` falls to `readAccounts`' own default).
- After a first save and its Undo the list in memory is identical to the seeded list (P8).
- I could not compare against the old body (no history). By reading, nothing else differs for any caller.
- The Undo's own readers — `accountsAfter`, and `undo-wire.ts`'s readings before and after a step — do not go through the new reader and are as they stood.

## One residual note, no failing test — judged not reachable
During the replay the lock-out repair inside `accountsReadFrom` judges "is there an admin who can sign in" against today's roster and squadrons, not those of the time. If the rows at some past point held no such admin by today's reading, the seed admin would be swapped in for that one reading, and a man sharing its id, name `ad` or person (Saber) could read as changed.

I could not build this through the app's own doors: the signed-in admin's own row is in every reading and is a valid admin throughout. If a guard is wanted anyway, pass a flag so the replay reads without the repair on both sides.

## What I could not check
- The diff itself, and the old loader body.
- Any browser test (F1 is by reading the timings).
- Changes from another tab, and what "changed that man" covers — out of scope by the brief.

## Tidiness note (D489), changed lines only
1. **A helper that already exists:** "no stored row means the seeded list" now lives in `accountsReadFrom`, but `accountsAfter` (accounts.ts, about line 1310) and `undo-wire.ts`'s private reader (about line 709) each still carry their own copy of that rule.
2. **A name used twice:** the new export `accountRowsNow` (a Map of the stored rows) shares its name with `undo-wire.ts`'s private `accountRowsNow` (an array, with the seed fallback) — two different shapes under one name.
3. No new responsibility in a busy file beyond these, and no feature-only branch in a shared flow.
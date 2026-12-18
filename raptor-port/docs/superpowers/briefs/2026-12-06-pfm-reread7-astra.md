_Saved by chat 296 from the reader's own file; read an exported copy of f7b5839e2._

GPT-6 Astra — read-only review of an exported copy of commit f7b5839e2.

**One finding: P2 — a late token lets two previews spare each other permanently after their scheduled cleanups.**

An older preview can retain its saved data after a newer preview opens. Both cleanup timers finish without deleting either preview, and neither retries. This leaves unwanted data occupying the shared storage allowance.

**Cause:** [dataspace.ts:168](/D:/pfm7a/raptor-port/src/storage/dataspace.ts:168) ranks another preview using the later of its opening stamp and token time. However, cleanup uses its own original `startedAt` at line 213. A token obtained on the first save still uses the current time at [line 278](/D:/pfm7a/raptor-port/src/storage/dataspace.ts:278), through `newToken()` at lines 222–223.

The resulting sequence is:

1. At 1,000 ms, preview A opens while storage is full. Neither its token nor its opening stamp fits.
2. Space becomes available—for example, the main tab removes a large saved item.
3. At 3,000 ms, preview B opens and saves normally.
4. At 3,500 ms, A first saves. Its new token says 3,500, although A opened at 1,000.
5. A’s cleanup compares its own 1,000 against B’s 3,000 and spares B.
6. B’s cleanup compares its own 3,000 against A’s token time of 3,500 and spares A.

**Reproduced:** using the actual exported source and a capacity-limited storage substitute. Both previews survived with either cleanup order, including A’s timer delayed until 120 seconds, and with or without the database-list method. The main-link sentinel remained unchanged. These are seconds-apart operations, not the excluded millisecond write race.

**Failing regression:** extend the existing delayed-token test at [dataspace.test.ts:407](/D:/pfm7a/raptor-port/src/storage/dataspace.test.ts:407), immediately after its final assertion:

```ts
if (firstSave) {
  clock.mockReturnValue(7000)
  expect(await clearOtherSpaces(
    'pr-2', real, null, b.token(), b.startedAt,
  )).toEqual(['pr-1'])
  expect(real.getItem('space:pr-1:x')).toBeNull()
  expect(b.storage.getItem('x')).toBe('KEEP')
}
```

Run from `raptor-port`:

```text
npx vitest run src/storage/dataspace.test.ts -t "a delayed token"
```

The expected cleanup result is `['pr-1']`; the current implementation returns `[]`. **The equivalent reproduction was RUN; this Vitest invocation was NOT RUN**, because the exported copy has no installed dependencies.

**Exact fix:**

1. Give `newToken` an opening-time parameter.
2. Encode that parameter instead of `Date.now()` in its timestamp.
3. Pass the captured `startedAt` at all three token-creation calls inside `installDataSpace`, including the first-save path.
4. Add the regression above and its reversed-cleanup-order counterpart.

I tested that change **in memory only**: all four combinations of cleanup order and database-list availability then cleared A and preserved B.

**Answers to the remaining questions:**

- **Fix 2:** I found no additional in-scope defect in the new immediate cleanup. Its selection excludes the current preview, unprefixed main-link keys and previews with a recorded later opening. The timestamp inconsistency above remains the ordering defect.
- **Fix 3:** I found no additional defect. The focused checks confirmed that late loading fills the cache before notifying once, and a replaced drawer neither fills nor notifies. Startup finishes its remaining work synchronously; the initial screen mounts after boot. The added notification therefore does not interrupt that synchronous initialization.
- **Tests:** I executed the six new storage scenarios in an in-memory harness against both the current source and the pre-fix source reconstructed from the supplied diff. All six passed currently and failed before the fix. They are meaningful, but the delayed-token test checks only A’s cleanup and misses B’s subsequent decision. The added cache-only document test would pass without the notification change; it supplements hydration coverage rather than proving redraw. The viewer test exercises redraw, while its wiring companion checks source text.

The post-database-list token recheck also passed a focused reproduction. Chromium/WebKit browser runs, the React viewer test and the full suite were **NOT RUN**. This is a code review with focused reproductions, not a completed browser check.

No files changed.  
Rulings: none this session.

**Tidiness — filed here, not fixed:** the new storage tests repeat opening helpers despite adding `openPreview`; consolidate those during the fix. I found no unrelated responsibility or unnecessary feature-specific branch in the changed production lines.


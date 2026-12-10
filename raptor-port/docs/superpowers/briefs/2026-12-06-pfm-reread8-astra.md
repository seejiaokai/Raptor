_Saved by chat 296 from the reader's own file; read an exported copy of 040bd9be5._

GPT-6 Astra — read an exported copy of commit 040bd9be5.

One residual finding in the late-token path. Both changed tests detect their intended faults; neither is hollow.

**F1 — P2: A first save after both cleanups can recreate the older preview’s data.**

Cause: [dataspace.ts:283](/D:/pfm8a/raptor-port/src/storage/dataspace.ts:283) creates a token whenever this tab never obtained one and its preview still has none. Giving that token the opening time helps only while another cleanup remains to inspect it.

Concrete order:

1. The main link fills storage. Preview A opens at 1 second; neither its token nor its opening stamp fits.
2. The main link frees room.
3. Preview B opens at 3 seconds and saves.
4. A’s cleanup runs at 5 seconds and correctly spares B.
5. B’s cleanup runs at 7 seconds. A has no keys or markers, so there is nothing to remove.
6. A first writes at 8 seconds. It creates a token dated 1 second and saves the write.
7. Reload A at 9 seconds. Its token exists, so startup preserves that write instead of starting clean.

This is a remaining case of the fault fix 1 addresses, rather than a newly introduced regression. It produces new retained data after the competing preview’s cleanup. It is not the accepted loss of an old tab’s later edits.

**Reproduction:** I ran this against the exported implementation in an in-memory Node harness with a capacity-limited store. Reload returned `STALE AFTER CLEANUP`; the main link’s value and B’s value remained unchanged. The sequence contains no simultaneous writes.

The host can add this inside the existing cleanup test group, using its existing helpers:

```ts
it('cannot recreate an older preview after both cleanups finished', async () => {
  const clock = vi.spyOn(Date, 'now')
  try {
    const real = cappedStorage(400)
    real.setItem('raptor:main', 'm'.repeat(389))

    clock.mockReturnValue(1000)
    const a = openPreview(real, 'pr-1')

    real.setItem('raptor:main', 'm'.repeat(89))
    clock.mockReturnValue(3000)
    const b = openPreview(real, 'pr-2')
    b.storage.setItem('x', 'KEEP')

    clock.mockReturnValue(5000)
    await clearOtherSpaces('pr-1', real, null, a.token(), a.startedAt)
    clock.mockReturnValue(7000)
    await clearOtherSpaces('pr-2', real, null, b.token(), b.startedAt)

    clock.mockReturnValue(8000)
    a.storage.setItem('x', 'STALE AFTER CLEANUP')

    clock.mockReturnValue(9000)
    const again = openPreview(real, 'pr-1')
    expect(again.storage.getItem('x')).toBeNull()
    expect(b.storage.getItem('x')).toBe('KEEP')
    expect(real.getItem('raptor:main')).toBe('m'.repeat(89))
  } finally {
    clock.mockRestore()
  }
})
```

**Exact fix:**

1. Before creating a late token in `live()`, inspect the other previews using `otherSpaces` and `openedAt`.
2. If any has an opening time greater than this tab’s `startedAt`, refuse this tab’s write instead of creating its token.
3. Keep the token’s timestamp based on `startedAt`.
4. Add the regression above. Adjust the existing delayed-token test to assert that the older tab cannot create its token or data once B exists; its expected list of deleted previews changes because A was never recreated. Keep the assertions protecting B and removing A’s data.

I tried that guard in memory: the reproduction then passed. No source file was changed.

**Answers to the brief’s other questions**

- Fix 2 closes the supplied full-store reload sequence: failure to write the opening stamp triggers cleanup of older previews, then retries the stamp. I found no additional defect in that changed path.
- I checked the cleanup selectors and exclusions. I found no route in these changes that targets the main link’s keys, the invoking preview’s own keys, or a preview with a recorded later opening.
- Both changed tests passed in the in-memory harness. Removing fix 1 made the first-save-before-cleanup case fail. Removing fix 2 made the full-store reload case fail because `EDIT` was absent.

**Limits:** Native Vitest and Chromium/WebKit runs were **NOT RUN**. The reproduction establishes the storage-layer failure, not a completed application walkthrough. Browser-specific behavior and reachability through the full startup sequence remain for the host to verify.

Rulings: none this session. No files changed.

Tidiness note, filed here only: the changed lines add no separate responsibility, introduce no unrelated feature branch, and reuse the existing cleanup helpers. No tidiness change recommended.
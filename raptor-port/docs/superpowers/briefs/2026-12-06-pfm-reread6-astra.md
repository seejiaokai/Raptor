_Saved by chat 296 from the reader's own file; read an exported copy of 0ac2bb83a._

GPT-6 Astra — read an exported copy of commit 0ac2bb83a.

**Result: changes needed.** Two behaviour findings and one incomplete regression test. No files changed.

I reviewed the supplied diff and its surrounding storage, startup and document-reading paths. I ran the actual TypeScript modules through Node, transpiling only in memory. The exported copy has no installed dependencies, so Vitest, Chromium and WebKit were **NOT RUN**. Browser-specific results remain for the host to reproduce.

**1. [P2] Cleanup can erase the most recently opened preview.**

Cause: [dataspace.ts:171](/D:/pfm6a/raptor-port/src/storage/dataspace.ts:171) compares timestamps embedded in saved-data tokens. Those tokens identify a saved-data lifetime, not the latest page opening:

- Reloading a preview reuses its older token.
- A token refused by a full store gets a new timestamp when a later save succeeds.
- With no token, the checks at lines 158 and 174 permit cleanup without any ordering protection.

I reproduced all three cases using the exported implementation:

| Sequence | Expected | Actual |
|---|---|---|
| Open A at 1s, B at 3s, another A tab at 4s; B cleans at 7s | Latest A keeps its data | B deletes A |
| Open A at 1s while token writes fail; allow writes and open B at 3s; A cleans at 5s without a token | B keeps its data | A deletes B |
| Same, but A first saves at 3.5s and obtains its delayed token | B keeps its data | A deletes B |

These are second-scale sequences, not the excluded millisecond write race. They erase the newer preview’s current work, not merely subsequent edits from an already-cleared tab.

**Failing tests:** add these beside the existing tests, using their `fakeStorage()` helper and adding `vi` to the Vitest import. The equivalent sequences were **RUN in Node and reproduced**; these Vitest wrappers were **NOT RUN**.

```ts
function openPreview(real: Storage, space: string) {
  const g: any = { localStorage: real }
  const back = installDataSpace(space, g)
  return { storage: g.localStorage as Storage, token: back.token }
}

it('a newer opening of the same preview outranks another preview', async () => {
  const clock = vi.spyOn(Date, 'now')
  try {
    const real = fakeStorage()
    clock.mockReturnValue(1000)
    const a = openPreview(real, 'pr-1')

    clock.mockReturnValue(3000)
    const b = openPreview(real, 'pr-2')

    clock.mockReturnValue(4000)
    const newestA = openPreview(real, 'pr-1')
    newestA.storage.setItem('x', 'KEEP')

    clock.mockReturnValue(5000)
    await clearOtherSpaces('pr-1', real, null, a.token())

    clock.mockReturnValue(7000)
    expect(await clearOtherSpaces('pr-2', real, null, b.token()))
      .toEqual([])
    expect(newestA.storage.getItem('x')).toBe('KEEP')
  } finally {
    clock.mockRestore()
  }
})

it.each([false, true])(
  'a delayed token must not let an older page clear a newer one: %s',
  async firstSave => {
    const clock = vi.spyOn(Date, 'now')
    try {
      const real = fakeStorage()
      const set = real.setItem.bind(real)
      let full = true
      real.setItem = (k, v) => {
        if (full) throw new Error('QuotaExceededError')
        set(k, v)
      }

      clock.mockReturnValue(1000)
      const a = openPreview(real, 'pr-1')

      full = false
      clock.mockReturnValue(3000)
      const b = openPreview(real, 'pr-2')
      b.storage.setItem('x', 'KEEP')

      if (firstSave) {
        clock.mockReturnValue(3500)
        a.storage.setItem('x', 'DELAYED')
      }

      clock.mockReturnValue(5000)
      expect(await clearOtherSpaces('pr-1', real, null, a.token()))
        .toEqual([])
      expect(b.storage.getItem('x')).toBe('KEEP')
    } finally {
      clock.mockRestore()
    }
  },
)
```

**Fix, step by step:**

1. Separate the saved-data generation token from opening order. Preserve the generation token across same-preview tabs so they remain able to save.
2. Record each page opening separately, including reloads, and publish the latest opening for that preview. Use a shared increasing sequence rather than wall-clock timestamps, which can move backwards.
3. Compare those opening records during cleanup. Recheck authority after awaiting the database list, before removing anything.
4. Handle a failed opening-marker write explicitly. Capture potential cleanup targets at startup; a recovery cleanup may remove only targets whose generation and opening records remain unchanged. It must not clear previews first encountered later.
5. A token acquired on first save must retain the page’s original ordering; acquiring it must not make an old page the newest.
6. Run the three cases above both with database enumeration and with the WebKit fallback.

**2. [P2] Documents loaded late do not refresh an already-open screen.**

Cause: [docs.ts:65](/D:/pfm6a/raptor-port/src/state/docs.ts:65) fills the document map after startup but sends no change notification.

The document viewer subscribes through `useVersion()` and reads `docGet()` during render ([DocViewer.tsx:28](/D:/pfm6a/raptor-port/src/ui/DocViewer.tsx:28), [DocViewer.tsx:96](/D:/pfm6a/raptor-port/src/ui/DocViewer.tsx:96)). Filling the map alone cannot rerender it.

Concrete sequence:

1. A healthy document drawer takes longer than the startup limit.
2. Startup proceeds. Open an entry’s document window before the drawer answers.
3. The window says “No document on file”.
4. The drawer answers and the document enters memory.
5. The window remains unchanged until another action causes a render.

This also affects the main link. The file is retained; the immediate display is wrong.

**Failing test — NOT RUN:** extend the existing document-viewer test harness with this case and imports for `docBoot`, `docGet`, `docBackend` and `DrawerSlow`.

```ts
it('shows a document when its delayed load completes', async () => {
  const id = 'late-document-review'
  docBackend.impl.delete(id)
  let finish!: (rows: any[]) => void
  const late = new Promise<any[]>(resolve => { finish = resolve })

  try {
    await docBoot({
      load: () => Promise.reject(new DrawerSlow(late)),
      put: async () => {},
    })

    await open({
      person: 'bane', type: 'ATT C', date: 'Jul 10', docId: id,
    })
    expect($('.docview-none')).not.toBeNull()

    await act(async () => {
      finish([{
        id, name: 'paper.png', mime: 'image/png', size: 1,
        blob: new Blob(['x'], { type: 'image/png' }),
      }])
      await late
    })

    expect(docGet(id)).not.toBeNull()
    expect($('.docview-img')).not.toBeNull()
    expect($('.docview-none')).toBeNull()
  } finally {
    await docBoot(null)
    docBackend.impl.delete(id)
  }
})
```

**Fix:** after successful late hydration, notify the subscribed screens once. Keep that notification outside the per-file loop. If supplied through a callback to avoid a dependency cycle, wire it from the real startup path and exercise that wiring in the test. Ignore completion from a store that is no longer the active one.

**3. [P2] The new slow-drawer test does not test loading existing documents.**

Cause: [dataspace.test.ts:373](/D:/pfm6a/raptor-port/src/storage/dataspace.test.ts:373) always returns an empty document list. The new test at [dataspace.test.ts:419](/D:/pfm6a/raptor-port/src/storage/dataspace.test.ts:419) checks only that the newly added document reaches `put()`.

**Mutation check — RUN in memory:** I removed the late hydration call:

```ts
late.then(r => fill(r, false), ...)
```

and replaced its success handler with an empty function. Every assertion in the changed slow-drawer test still passed. Existing documents would never enter the cache under that mutation.

**Fix and failing regression:**

1. Make the fake drawer return one previously saved document with a distinct ID and blob.
2. Add a second document while opening is delayed.
3. Complete the open.
4. Assert that both IDs resolve to their correct blobs and that the new document was written exactly once.
5. Remove late hydration in memory again: the existing-document assertion must fail.
6. Include finding 2’s screen test; a correct map does not prove a correct display.

**Answers to the remaining checks**

- The delayed-open storage fix works in the normal case I ran: the old document loaded, the newly added document remained readable, and its queued save occurred once. I found no duplication in that sequence.
- The strengthened closed-drawer fake now throws on transactions after closure. The current implementation passed my check without writing or reopening the drawer.
- I found no changed path that clears the main link’s unprefixed keys or document database.
- A tab with an established token correctly stops localStorage writes after that token is removed or replaced.
- I did not establish a newly introduced unreadable-store case. That is not a browser clearance: actual Chromium and WebKit runs remain **NOT RUN**.

Rulings: none this session. Walk: NOT DONE; this was the requested read-only code review.

Tidiness note, for filing only: the changed responsibilities remain in their appropriate storage modules; I found no duplicate helper requiring extraction. The recovery contract is less clear than it should be: `DrawerSlow.late` is recognised through `any` and duck typing. Consider declaring that shared contract explicitly when this area is next changed. Nothing was tidied or filed in the repository.
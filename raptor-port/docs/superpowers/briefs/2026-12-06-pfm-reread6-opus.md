_Saved by chat 296 from the reader's own file; read an exported copy of 0ac2bb83a._

Fresh blind Opus read — exported copy of 0ac2bb83a

Reader: Claude Opus 5.5, a fresh, blind helper. Read only, in D:/pfm6o (exported copy at 0ac2bb83a). Read: the-brief.md,
the-fix.diff, and the live files raptor-port/src/storage/dataspace.ts, dataspace-boot.ts, docstore.ts,
dataspace.test.ts, src/state/docs.ts, src/boot.ts (how docBoot is awaited) and the docGet/docHas callers.

Tests: the copy has no node_modules, so no vitest test below was run — each is marked NOT RUN. Findings 1 and 2 were
checked another way: dataspace.ts was copied unchanged to a scratch folder and driven by a small Node script
(node 24, --experimental-transform-types) through the exact order of events in each finding. Both failures showed up
against the real module (output quoted under each finding). Finding 3 concerns a test, and was checked by reading only.

Three findings.

---------------------------------------------------------------------------------------------------------------------

## F1 — A preview opened a couple of seconds after a newer-made one is cleared while in use, and the older opening keeps its data (Fix 4 compares when each space was first made, not when it was opened)

**Failure.** Order of events, one browser (Chromium or WebKit alike):
1. Yesterday he used preview pr-5. Its token `space-live:pr-5` was written then (time T1). Its data is still there,
   because no other preview has been opened since.
2. Today he opens a new preview pr-7 at T2. It has no token, so it writes a fresh one (time T2 > T1).
3. About 2 s later, before pr-7's clean-up runs (4 s after it started), he opens pr-5 again: a new tab, its link, or a
   reload of its open tab. pr-5 finds its token T1 still there, keeps it, and opens on its data. **pr-5 is now the
   newest preview opened.**
4. At T2+4 s pr-7's clean-up runs. Its guard passes (its own token is there). It compares pr-5's token time (T1)
   with its own (T2): T1 < T2, so **pr-5 is cleared**. Its token, keys and documents drawer are removed while he is
   using it.
5. At T3+4 s pr-5's clean-up runs. Its token is gone, so the guard returns [] and pr-7 is spared.
6. Every later save in the pr-5 tab is dropped without a word, because `live()` is false. The documents drawer has
   also let go (`gone`). On reload pr-5 starts again from the demo data. pr-7, the preview opened *before* it, keeps
   all of its data.

So the brief's case "two previews opened about 2 s apart (the newer must keep its data)" fails whenever the newer
opening is of a preview whose data already existed. A reload counts too, because D3367 says each start, reload
included, is an opening. The fix's own comment, "no tab clears a preview opened after it" (dataspace.ts:155-157),
does not hold: pr-5 was opened after pr-7's tab.

Before this commit both previews cleared each other in this order. Now the newer one still loses everything, and the
older one survives. Losing everything while in use is exactly the harm Fix 4 was meant to stop.

Node run against the real dataspace.ts (Date.now stubbed):
```
pr-5 reopened reads FIVE-WORK
pr-7 cleanup cleared [ 'pr-5' ]
pr-5 cleanup cleared []
pr-5 (opened last) saved edit? null  pr-7 kept? SEVEN
```

**Cause.** `raptor-port/src/storage/dataspace.ts:171-175`. `mine = startOf(ownToken)` and
`theirs = startOf(real.getItem(LIVE_KEY + space))` are the times each space's token was *first written*. Every tab of
an existing space shares that token (lines 211-221: a start that finds a token keeps it). So the comparison measures
when each space was first made. It does not measure when each was last opened, which is what D3367's "opening a
preview clears every other" turns on.

The same cause has a milder second effect. A space made later, e.g. pr-7 whose own clean-up never ran because its tab
was closed within 4 s, is never cleared by any number of later openings of pr-5. Only a brand-new preview clears it.
That breaks D3367's "clears every other" in the harmless direction (pr-7 keeps its test data longer), and the same fix
removes it.

**Fix, step by step (dataspace.ts):**
1. Add an opening stamp beside the token:
   `export const OPEN_KEY = 'space-open:'` and `const OPEN_PR = /^space-open:(pr-[1-9][0-9]{0,6})$/`.
2. In `installDataSpace`, after the token is read back (after line 221), stamp every start, a reload included:
   `try { real.setItem(OPEN_KEY + space, Date.now().toString(36)) } catch { /* a full store: the token's time stands */ }`.
3. Add a helper:
   `function openedAt(real: Storage, space: string): number | null` that returns the larger of
   `startOf(real.getItem(LIVE_KEY + space))` and `parseInt(real.getItem(OPEN_KEY + space) ?? '', 36)`, ignoring
   either one that is missing or not a finite number. It returns null when both are missing.
4. In `clearOtherSpaces`, keep the guard at line 158 as it is. Replace line 171 with
   `const mine = ownToken == null ? null : openedAt(real, own)`.
   In the filter, replace line 173 with `const theirs = openedAt(real, space)`.
   The rule stays "spare when theirs > mine".
5. In the removal loop, remove `OPEN_KEY + space` right after `LIVE_KEY + space` (line 178).
   In the scan for other spaces (lines 160-164), also match `OPEN_PR`, so a space left with only a stamp is cleared.
6. Rewrite the comment at lines 155-157 to say that a preview *opened* (started, reload included) after this one is
   spared.

The existing test at dataspace.test.ts (the one named 'a tab already cleared clears nothing, and no tab clears a
preview opened after it') writes no stamps, so `openedAt` falls back to the token times and it still passes.

With the fix, in the order above: pr-7's clean-up sees pr-5 opened at T3 > T2 and spares it. pr-5's clean-up passes
its guard (token T1 still there), sees pr-7 opened at T2 < T3, and clears it. The newer opening keeps its data.

**Failing test (NOT RUN).** Add `vi` to the vitest import of dataspace.test.ts, then add this inside the describe
"opening a preview clears every other preview's saved test data":
```ts
  /* blind re-read 6, F1: the newer OPENING must keep its data, even when its space was first made earlier */
  it('a preview reopened a moment after a newer-made one started keeps its data; the other is cleared', async () => {
    const now = vi.spyOn(Date, 'now')
    try {
      const real = fakeStorage()
      const open = (space: string, t: number) => {
        now.mockReturnValue(t)
        const g: any = { localStorage: real }
        const r = installDataSpace(space, g)
        return { s: g.localStorage as Storage, r }
      }
      const five = open('pr-5', 1_000_000)                            // used yesterday; its data still here
      five.s.setItem('raptor:x', 'FIVE')
      const seven = open('pr-7', 2_000_000)                           // a new preview opened today
      seven.s.setItem('raptor:x', 'SEVEN')
      const again = open('pr-5', 2_002_000)                           // 2 s later he opens pr-5 again: the newest opening
      expect(again.s.getItem('raptor:x')).toBe('FIVE')
      now.mockReturnValue(2_004_000)
      await clearOtherSpaces('pr-7', real, null, seven.r.token())     // pr-7's clean-up, 4 s after it opened
      now.mockReturnValue(2_006_000)
      await clearOtherSpaces('pr-5', real, null, again.r.token())     // pr-5's, 4 s after it opened
      again.s.setItem('raptor:y', 'EDIT')
      expect(real.getItem('space:pr-5:raptor:x')).toBe('FIVE')         // fails today: null (pr-7 cleared it)
      expect(real.getItem('space:pr-5:raptor:y')).toBe('EDIT')         // fails today: the save was dropped
      expect(real.getItem('space:pr-7:raptor:x')).toBe(null)           // the older opening is the one cleared
    } finally { now.mockRestore() }
  })
```

---------------------------------------------------------------------------------------------------------------------

## F2 — On a full store, a second tab of the same preview silently drops every save for its whole session (Fix 3)

**Failure.** Order of events:
1. The store is full when pr-5 starts. This is the case Fix 3 exists for: other previews fill it, and pr-5 had no keys
   of its own to throw away.
2. He has pr-5 open in two tabs, A and B. For example, he tapped its link twice, or opened it again within the 4 s.
   Both starts find no token. Both try to write one, the full store refuses, and both keep `token = null`.
3. At 4 s tab A's clean-up clears the other previews, and room is freed.
4. Tab A saves. `live()` sees no token in the store, writes token tA, and saves.
5. Tab B saves. `live()` (dataspace.ts:226) sees a token that is not its own (`now !== null`) and returns false. From
   then on **every save tab B makes is dropped, for the whole session, without a word**, although B is a live tab of
   the preview in use. Nobody cleared it. In the ordinary case (store not full) two tabs of one preview share the token
   and both save.

There is a second order with the same cause. Tab A starts full (no token), and its clean-up frees room before A's first
save. He then opens a second tab B of pr-5. B's start finds no token, so it treats pr-5 as cleared:
- it throws away pr-5's keys;
- it deletes pr-5's documents drawer, so A's drawer gets `versionchange` and A's document saves are dropped from then
  on;
- it writes its own token, so A's next save finds a token not its own and is dropped too.
The tab he started first loses its saves, again without a word.

This is not D3367's accepted cost: that cost covers an old tab of a preview *another preview cleared*. It is also not a
millisecond race between two tabs' writes: the loss runs for the whole session.

Node run against the real dataspace.ts (a store with a 200-character limit, already full of pr-1):
```
token after both starts null
cleared [ 'pr-1' ]
A A B null
```

**Cause.** `raptor-port/src/storage/dataspace.ts:216` (the start gives up on the token when the store is full) and
lines 224-228 (`live()`: a tab with no token treats any token it later finds as "cleared, someone else's"). A tab that
started with no token cannot tell a sibling tab's late token apart from a fresh start after a clearing, so the design
has to avoid the tokenless start, not guess afterwards.

**Fix, step by step (dataspace.ts):**
1. Split the localStorage half of `clearOtherSpaces` into a synchronous helper,
   `clearOtherKeys(own: string, real: Storage, mine: number | null): string[]`. It contains:
   - the scan for other spaces (lines 159-164);
   - the "spare a newer opening" filter (as fixed in F1);
   - the removal of each cleared space's token, stamp and keys (lines 177-179).
   `clearOtherSpaces` calls it, then reads the database list and drops the drawers as now.
2. In `installDataSpace`'s no-token branch, replace the bare `catch` at line 216 with:
   `catch { clearOtherKeys(space, real, Date.now()); try { real.setItem(LIVE_KEY + space, newToken()) } catch { /* the main link alone fills it */ } }`.
   This brings forward, to the start, the clearing D3367 would do 4 s later anyway, and only when the store is full.
   The drawers are still left to the 4 s clean-up.
3. Keep the first-save fallback in `live()` (lines 224-228) for the one case left: a store so full that the main link
   alone fills it. There nothing saves anyway until room appears.
4. Update the comment at lines 218-220 to match.

With this fix, tab A's start frees room and writes the token. Tab B's start finds it and shares it, as in the ordinary
case. In the second order, A holds a token from its start, so B's start finds it and does not wipe A's space or drawer.

**Failing test (NOT RUN).** Inside the same describe, next to the existing full-store test:
```ts
  function cappedStorage(cap: number) {
    const s = fakeStorage()
    const set = s.setItem.bind(s)
    const used = () => [...s.m].reduce((n, [k, v]) => n + k.length + v.length, 0)
    s.setItem = (k: string, v: string) => {
      const old = s.m.has(k) ? k.length + s.m.get(k)!.length : 0
      if (used() - old + k.length + String(v).length > cap) throw new Error('QuotaExceededError')
      set(k, v)
    }
    return s
  }

  /* blind re-read 6, F2: two tabs of one preview that both start on a full store must both save once there is room */
  it('two tabs of one preview that start on a full store both save once there is room', async () => {
    const real = cappedStorage(200)
    real.setItem(LIVE_KEY + 'pr-1', 'aaaa-old')                                      // an older preview fills the store
    real.setItem('space:pr-1:raptor:big', 'x'.repeat(200 - 'space:pr-1:raptor:big'.length - (LIVE_KEY + 'pr-1').length - 8))
    const a = start(real)                                                             // he opened pr-5 twice
    const b = start(real)
    await clearOtherSpaces('pr-5', real, null, null)                                  // tab A's clean-up, 4 s later
    a.setItem('raptor:a', 'A')
    b.setItem('raptor:b', 'B')
    expect(real.getItem('space:pr-5:raptor:a')).toBe('A')
    expect(real.getItem('space:pr-5:raptor:b')).toBe('B')                             // fails today: null (B's save dropped)
  })
```

---------------------------------------------------------------------------------------------------------------------

## F3 — The Fix 1 test never checks that a late drawer's stored files load; take out the late fill and it still passes (a hollow half)

**Failure.** The new test 'a drawer slow to open still opens: its files load and a save made meanwhile goes through'
(dataspace.test.ts, in the describe "the documents drawer lets go when another tab deletes it") uses `fakeIdb`, whose
`getAll` always answers `[]`. So the test checks only the save half: the write made while the drawer was opening. It
never checks the "its files load" half named in its own title. That half is brief question 3: once the drawer opens
late, do the files *already stored* show?

Take out the late fill in state/docs.ts:65, i.e. replace
`late.then(r => fill(r, false), () => { if (durable === store) durable = null })` with nothing, or with
`late.catch(() => {})`. The test still passes, because `durable` stays set and the put still goes through. But on the
phone every document already saved in the drawer would stay missing from that session: each paperclip would read
"document" and the viewer would open nothing.

Its failure branch, `() => { if (durable === store) durable = null }`, is not tested either.

The code itself looks right to me on question 3. The late `getAll` transaction is created before any waiting `put`,
because load's `.then` was attached to the shared open first. So a file added meanwhile is not in the late rows.
`fill(..., false)` would skip it anyway, and new ids are random. Nothing is dropped or doubled. One cost remains: the
screen does not redraw when the late files arrive, so they show at the next redraw. Only the test misses the load half.

**Cause.** `raptor-port/src/storage/dataspace.test.ts`, the new slow-drawer test and its `fakeIdb` (getAll fixed to
`[]`).

**Fix, step by step:** add the test below (or give `fakeIdb` a `stored` list that `getAll` answers with, and add the
same assertion to the existing test). Add `docGet` to the `../state/docs` import.

**Failing test (NOT RUN).** It passes on today's code. It fails once the late fill at state/docs.ts:65 is taken out,
which is the property the current test lacks.
```ts
  /* blind re-read 6, F3: the late drawer's STORED files reach the cache (the half the slow-drawer test does not hold) */
  it('a drawer slow to open fills the cache with the files it already held, once it opens', async () => {
    const stored = { id: 'doc-held-before', name: 'scan.pdf', mime: 'application/pdf', size: 5, blob: new Blob(['paper']) }
    let req: any = null
    ;(globalThis as any).indexedDB = { open() { req = {}; return req } }             // held back: answered below
    await docBoot(idbDocStore(30))                                                    // start-up stopped waiting
    expect(docGet('doc-held-before')).toBe(null)
    const db: any = {
      close() {},
      transaction() {
        const tx: any = {}
        tx.objectStore = () => ({
          getAll() { const r: any = {}; setTimeout(() => { r.result = [stored]; r.onsuccess?.() }, 0); return r },
          put() { setTimeout(() => tx.oncomplete?.(), 0) },
        })
        return tx
      },
    }
    req.result = db; req.onsuccess?.()                                                // the drawer opens, late
    await new Promise(r => setTimeout(r, 20))
    expect(docGet('doc-held-before')?.name).toBe('scan.pdf')                          // fails with the late fill removed
  })
```

---------------------------------------------------------------------------------------------------------------------

## The brief's questions, briefly

- Q1, every order of events:
  - Two tabs of one preview (store not full): fine; they share the token.
  - Cleared while open: fine. The token goes first; the drawer closes on `versionchange`, also when its open was still
    pending, because the delete queues behind the open.
  - A reload inside the 4 s: fine for the reloading preview itself. Reloading or reopening an *older-made* preview
    within 4 s of a newer one's start is F1.
  - Two new previews 2 s apart: the newer keeps its data. A reopened older-made one does not (F1).
  - A full store: F2.
  - Safari's missing `indexedDB.databases()` is handled by the known-name path, unchanged.
- Q2, can a fix make a preview lose its own data, clear the main link's, or leave a store that will not load: own
  data, yes (F1, F2). The main link's, no: nothing here touches unprefixed keys. A store that will not load: none found.
  A drawer opening after start-up gave up: saves wait and then go through; no half drawer found. A drawer that never
  opens (a delete blocked for good) now leaves saves waiting silently. The old code also went memory-only silently, so
  this is no worse.
- Q3: see F3. The code is right; the test holds only the save half.
- Q4: the closed-drawer test, the full-store token test and the two-previews clean-up test each fail with their fix
  taken out (checked by reading). The slow-drawer test is hollow for its load half (F3). The boot test is a match on
  the source text: it pins the wording of the call, not what it does.

## Tidiness note (filed, not fixed)

1. docstore.ts:88, the inner `if (gone) { resolve(); return }` cannot run. `versionchange` is a separate task, while
   the `.then` runs as a microtask straight after the open's success, and the outer check at line 86 covers every
   later call. The comment beside it describes a case that cannot happen.
2. `OPEN_LIMIT_MS` and `idbDocStore(limitMs)` now limit start-up's wait on the *load*, not the open. The name, the
   docstore.ts header (lines 12-14) and the docBoot header in state/docs.ts (lines 47-52, "a drawer whose load rejects
   leaves the store memory-only") still describe the old behaviour.
3. dataspace.ts:190-194: `startOf` says it gives "null for … a token not of this shape". But `parseInt(x, 36)` takes
   almost any letters and digits: the tests' hand-written tokens 'T1', 'T5' and 'T8' parse as about 1045-1052. A
   shape check (`/^[0-9a-z]+-[0-9a-z]+$/`) would make the comment true.
4. `clearOtherSpaces`'s `ownToken` defaults to null, and null quietly switches off both the guard and the newer-preview
   filter. The boot always passes it, so it may as well be required. As it stands, a tab whose own start found a full
   store also runs with null, and so may clear a preview opened after it (F2's fix removes that case too).
5. dataspace.ts:155-157: the comment claims more than the code does (F1).
6. The clock: both checks trust `Date.now()` across tabs of one device. A clock set back between two openings would
   flip which preview counts as newer. Rare; worth one line in the comment.

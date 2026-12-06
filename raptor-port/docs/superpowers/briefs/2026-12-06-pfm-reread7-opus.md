_Saved by chat 296 from the reader's own file; read an exported copy of f7b5839e2._

Fresh blind Opus read — exported copy of f7b5839e2

Model: Opus 5.5, fresh and blind (no walk report, no other reader's report seen). Read only: `D:/pfm7o/the-brief.md`,
`D:/pfm7o/the-fix.diff`, and the live files under `D:/pfm7o/raptor-port/src/` (storage/dataspace.ts,
storage/dataspace-boot.ts, storage/docstore.ts, state/docs.ts, boot.ts, main.tsx, the two test files, store.ts's
notify). No file in the copy was changed.

How I checked: the copy has no node_modules, so I copied `storage/dataspace.ts` (it imports nothing) to a scratch folder
outside the copy (`C:/Users/User/AppData/Local/Temp/claude/s/692699014682/scratchpad/r7/`) and drove it with Node 24
(`--experimental-transform-types`), with a hand port of the vitest cases (`tests.mts`): against the committed file, against
the file with this commit reverse-applied (`olds.mts`), and against the file with the fixes proposed below
(`fixed.mts`). The vitest tests written out below are NOT RUN as vitest; the same steps ran in the Node port, with the
results stated.

Two findings, both on a store the main link nearly fills (the case fix 2 and the late token exist for). Everything else
asked is answered under "The questions" below.

---

## Finding 1 — a preview whose token is taken late looks newer than it is, so a preview opened after it never clears it

**Concrete failure.** pr-1 is opened at 1000 on a full store: no token (fix 2 clears the older previews, but the main
link alone fills it), no stamp. Room appears (the main link's tab frees some). pr-2 is opened at 3000 — token and stamp
written. At 3500 pr-1's first save takes its token, minted at 3500. Clean-ups:
- pr-1's (mine = its startedAt 1000): pr-2 opened at 3000, after it — spared. Correct.
- pr-2's (mine = 3000): pr-1's opening is read as max(token time 3500, no stamp) = 3500, after pr-2 — **spared**.

Neither clears the other: pr-2's opening — the newest — leaves pr-1's test data in place, against D3367 ("opening a
preview clears every OTHER preview's saved test data"), and on a store that is already nearly full. Both previews keep
saving, until some later opening clears one. Ran in the Node port: committed code returns `[]` for pr-2's clean-up and
pr-1's data stays; with the fix it returns `['pr-1']`.

The commit's own comment (dataspace.ts lines 268–271) says "a token taken late leaves this tab's place in the order as
it started (startedAt), never the newest" — true for this tab's own clean-up only (`toClear(..., startedAt)`), not for
how every other preview reads it: `openedAt` takes the token's time.

**Cause.** `raptor-port/src/storage/dataspace.ts` line 278 mints the late token with `newToken()`, i.e. with the time of
the first save; line 170 (`openedAt`) reads `startOf(token)` as an opening time and takes the later of it and the stamp.

**Fix, step by step.**
1. Line 222: give `newToken` the time to carry — `function newToken(at: number = Date.now()): string { return
   at.toString(36) + '-' + Math.random().toString(36).slice(2, 10) }`.
2. Line 278, in `live`: `const t = newToken(startedAt)` — the late token carries the tab's opening time, so every
   reader orders it as it started. (The random part still makes it differ from any token a clean-up removed.)
3. Correct the comment at lines 268–271 to say every reader, not only this tab, sees the token as opened at startedAt.

**Failing test** (NOT RUN as vitest; the same steps fail on the committed code and pass with the fix in the Node port).
In `src/storage/dataspace.test.ts`, inside `describe('opening a preview clears every other preview\'s saved test
data …')`, after the `it.each([false, true])('a delayed token …')` test (it uses `openPreview` and `fakeStorage` from
that block):

```ts
  /* a token taken late must not make the older opening look newer to the preview opened after it */
  it('a preview whose token was taken late is still cleared by a preview opened after it', async () => {
    const clock = vi.spyOn(Date, 'now')
    try {
      const real = fakeStorage()
      const set = real.setItem.bind(real)
      let full = true
      real.setItem = (k: string, v: string) => { if (full) throw new Error('QuotaExceededError'); set(k, v) }
      clock.mockReturnValue(1000); const a = openPreview(real, 'pr-1')             // full: no token, no stamp
      full = false                                                                   // room appears
      clock.mockReturnValue(3000); const b = openPreview(real, 'pr-2')
      b.storage.setItem('x', 'KEEP')
      clock.mockReturnValue(3500); a.storage.setItem('x', 'OLDER')                   // pr-1's first save: its token, late
      clock.mockReturnValue(5000)
      expect(await clearOtherSpaces('pr-1', real, null, a.token(), a.startedAt)).toEqual([])
      clock.mockReturnValue(7000)
      expect(await clearOtherSpaces('pr-2', real, null, b.token(), b.startedAt)).toEqual(['pr-1'])   // fails today: []
      expect(real.getItem('space:pr-1:x')).toBe(null)
      expect(b.storage.getItem('x')).toBe('KEEP')
    } finally { clock.mockRestore() }
  })
```

Severity: low. It needs a store the main link nearly fills at pr-1's start and room afterwards. The cost is one extra
preview's data kept until the next opening — but it is exactly what the brief's "two previews each spare the other"
question asks, and the comment claims the opposite.

---

## Finding 2 — a reload whose opening stamp a full store refuses is ordered by its token's first time, so an older opening clears the newest one in use

**Concrete failure.** This is the fault fix 1 was written to close, coming back when the stamp is refused:
1. pr-1 is opened at 1000 on a store the main link fills: no token, no stamp.
2. Room appears; at 1500 pr-1's first save takes its token (time 1500). pr-1 still has **no stamp key**.
3. pr-2 is opened at 3000; its demo data fills the store again.
4. pr-1 is reloaded at 4000 — now the newest opening. Its token is there, so nothing is cleared at start; its stamp is a
   NEW key, and the full store refuses it (`catch { /* a full store: the token's time stands */ }`).
5. pr-2's clean-up at 7000 reads pr-1's opening as the token's 1500 — before pr-2's 3000 — and **clears pr-1**, the
   preview in use. pr-1's own clean-up at 8000 finds its token gone and clears nothing.

Result: the tab he is using (reloaded at 4000) silently saves nothing more for the session, and the older opening (pr-2)
keeps its data — the order is "when first made" again. Ran in the Node port: committed code — pr-1's edit after the
reload is dropped, pr-2's data stays; with the fix — pr-1 saves, pr-2 is cleared, the main link's key untouched.

Why only a missing stamp: rewriting an existing stamp with a value of the same length (8 base-36 digits until 2059)
grows nothing, and neither Chromium nor WebKit refuses a write that does not grow the store. So it needs a preview whose
stamp was never written — one that first started on a full store (step 1; the stamp at line 267 is refused with the
token) — and a full store again at the reload.

**Cause.** `raptor-port/src/storage/dataspace.ts` line 267: a refused stamp is swallowed, leaving `openedAt` (line 170)
the token's time — when the space's token was minted, not when it was last opened. Fix 2 clears the older previews at
once only when the TOKEN is refused (lines 253–264), never when the stamp is.

**Fix, step by step.**
1. In `installDataSpace`, right after `idb` is read (line 249), name the clearing fix 2 already does:
   ```ts
   /* the clearing D3367 asks of this opening, done now: only previews opened before this tab; their drawers by name */
   const clearOlder = () => {
     for (const other of toClear(real, otherSpaces(space, real), startedAt)) {
       clearKeys(real, other)
       dropDrawers(idb, 'space:' + other + ':', null)
     }
   }
   ```
2. Lines 259–262 (the token's catch): replace the loop with `clearOlder()`.
3. Line 267: on a refused stamp, do the same, then try once more:
   ```ts
   try { real.setItem(OPEN_KEY + space, startedAt.toString(36)) }
   catch {
     clearOlder()
     try { real.setItem(OPEN_KEY + space, startedAt.toString(36)) } catch { /* the main link alone fills it */ }
   }
   ```
   Safe by the same reasoning as fix 2: `toClear` never takes the main link's keys, this preview's own, or a preview
   opened after this tab; it is what this opening's own clean-up would do 4 s later anyway.
4. With Finding 1's fix as well, a preview that took its token late is ordered by when it started, so both halves agree.

**Failing test** (NOT RUN as vitest; the same steps fail on the committed code and pass with the fix in the Node port).
Same describe block, after the two-tabs test (it uses `cappedStorage`, `openPreview`):

```ts
  /* a reload whose opening stamp a full store refuses must still count as the newest opening */
  it('a reload on a full store whose opening stamp is refused still outranks a preview opened before it', async () => {
    const clock = vi.spyOn(Date, 'now')
    try {
      const CAP = 400
      const real = cappedStorage(CAP)
      const used = () => [...real.m].reduce((n, [k, v]) => n + k.length + v.length, 0)
      real.setItem('raptor:main', 'm'.repeat(CAP - 'raptor:main'.length))           // the main link fills the store
      clock.mockReturnValue(1000); const a = openPreview(real, 'pr-1')               // no token, no stamp
      real.setItem('raptor:main', 'm'.repeat(CAP - 'raptor:main'.length - 300))     // the main link frees room
      clock.mockReturnValue(1500); a.storage.setItem('x', 'A')                       // pr-1's token, taken late
      clock.mockReturnValue(3000); const b = openPreview(real, 'pr-2')
      b.storage.setItem('seed', 'x'.repeat(CAP - used() - 'space:pr-2:seed'.length)) // its demo data fills the rest
      clock.mockReturnValue(4000); const a2 = openPreview(real, 'pr-1')              // pr-1 reloaded: the newest opening
      clock.mockReturnValue(7000); await clearOtherSpaces('pr-2', real, null, b.token(), b.startedAt)
      clock.mockReturnValue(8000); await clearOtherSpaces('pr-1', real, null, a2.token(), a2.startedAt)
      a2.storage.setItem('y', 'EDIT')
      expect(real.getItem('space:pr-1:y')).toBe('EDIT')                              // fails today: null
      expect(real.getItem('space:pr-2:seed')).toBe(null)
      expect(real.getItem('raptor:main')!.length).toBe(CAP - 'raptor:main'.length - 300)   // the main link untouched
    } finally { clock.mockRestore() }
  })
```

Severity: low — it needs the main link to nearly fill the browser's storage twice in one story. But when it happens it
is the in-use, newest preview that stops saving without a word, which is what fix 1 is for.

Regression check of both fixes together (Node port): every test this commit adds still passes (the two reopen tests,
"a newer opening of the same preview outranks another preview", both cases of the delayed-token test, and "two tabs of
one preview that start on a full store").

---

## The questions

**1. Fix 1 in every order.**
- Two previews opened about 2 s apart, either way round: the later opening's clean-up clears the earlier; the earlier's
  spares the later (its stamp is after the earlier tab's start). Holds both ways.
- A reload of the older inside the 4 s: the reload rewrites the stamp; the newer-made preview's clean-up then spares it,
  and the reload's own clean-up clears the other. Holds.
- A phone holding a background tab's timer for minutes: a tab cleared meanwhile clears nothing (token check, before and
  after the database list); one not cleared spares every preview opened after it started. Holds.
- A stamp a full store refused: Finding 2. A rewrite of an existing stamp is never refused (same length), so it needs a
  preview that never got a stamp.
- Chromium and WebKit: nothing here depends on `indexedDB.databases()` for the order; older WebKit only loses drawer-only
  previews from the list (unchanged by this commit). Safari's shared localStorage is what the design assumes.
- Left never cleared / sparing each other for good: not for good — any later opening clears both — but Finding 1 is a
  case where two previews spare each other. Not a finding, noted: an older tab's clean-up compares with ITS start, not
  its preview's latest opening, so a preview opened between two tabs of one preview is spared by the older tab; it is
  cleared by the newer tab's clean-up, and survives only if that tab closes inside its 4 s — until the next opening.

**2. Fix 2's clearing at start.** Cannot reach the main link's keys (only `space:pr-N:`, `space-live:pr-N`,
`space-open:pr-N` names match), this preview's own (`m[1] !== own`), or a preview opened after this tab (`theirs >
mine` is spared; at the moment of start nothing is later, short of a millisecond race). A cleared preview's open tab
loses its token first, so it writes nothing more — no half store. I found no path to a store that will not load. The
gap is the stamp, which it does not cover — Finding 2.

**3. Fix 3's late `notify`.** It cannot run during start-up: the late load is answered by an IndexedDB event in a task
of its own, while everything after `await docBoot` in `bootApp` (bootBody is synchronous) runs in the same round of
promise callbacks as the time-out that gave up waiting; so it lands after `initStore`. If it lands before the first
render, there are no listeners and the render reads the filled cache anyway. Inside a command it is deferred by
`deferEffect` as any `notify` is. It fires once per load (one promise). It is skipped only when a later `docBoot`
replaced the drawer (tests only — `boot.ts` calls `docBoot` once). Not missed for an open document window: the viewer
redraws on `notify`, which the viewer test shows.

**4. Hollow tests.** None of the tests this commit adds is hollow: I reverse-applied the commit's change to
`dataspace.ts` and ran the Node port of each new dataspace test against it — every one fails there and passes on the
commit. The viewer's late-load test needs the `notify` (no other redraw happens after `finish`). Two remarks, not
findings: "a drawer slow to open fills the cache …" holds the chat-295 fill, not this commit's change — it passes with
fix 3 taken out (its brief says so); and the `boot.ts` wiring test is a source-text match (see tidiness).

---

## Tidiness note (changed lines only — filed, not fixed)

1. Fix 2's clearing loop (dataspace.ts 259–262) repeats `clearOtherSpaces`'s loop body (214–217) with `null` for the
   database list; one small helper (Finding 2's `clearOlder`) would serve both start-up paths.
2. `openedAt` (168–172) builds an array, filters with a type guard and spreads into `Math.max` for at most two numbers;
   two plain comparisons read more easily.
3. `startOf`'s new shape check (228) and `newToken` (222) state the token's shape twice in different forms; one constant
   pattern beside `newToken` would keep them together.
4. The comment block at 268–271 now carries three readings' history in one sentence; after Finding 1 it should say one
   thing — every reader orders a late token by the tab's start.
5. The test "removes the cleared preview's token before its keys" now counts a removal of `space-open:pr-5`, a key
   `world()` never writes — it pins that the call is made, not that a stamp goes; adding a stamp to `world()` would make
   it say what it means.
6. `docviewer.test.tsx`'s wiring test matches the text of `boot.ts` (`\n\s*notify,\n\s*\)`): passing `notify` on the
   same line as another argument, or adding a trailing argument after it, fails it with nothing broken.
7. `dataspace-boot.ts` line 20 is one long line with five arguments; the existing source-text test pins its exact form,
   so any reflow breaks a test.

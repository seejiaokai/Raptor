_Saved by chat 296 from the reader's own file; read an exported copy of 040bd9be5._

Fresh blind Opus read — exported copy of 040bd9be5

Read: `the-brief.md`, `the-fix.diff`, `raptor-port/src/storage/dataspace.ts` (whole), `dataspace-boot.ts`, the clean-up
half of `dataspace.test.ts`, and the D3356 / D3367 full rows. Nothing in the copy was changed.

How I checked orders of events: I copied `dataspace.ts` (unchanged) to
`C:/Users/User/AppData/Local/Temp/claude/s/692699014682/scratchpad/r8/` and drove it with Node 24
(`--experimental-transform-types`) with a stubbed `Date.now`, a fixed `Math.random` and a size-capped store like the
test file's `cappedStorage`. Three copies sit beside it: `old/` (fix 1 taken out: the token carries `Date.now()`
again), `nofix2/` (fix 2 taken out: a refused stamp is swallowed, as before the commit) and `patched/` (the fix proposed
below). Scripts: `sim.ts`, `sim2.ts`, `tests.ts` in that folder. No vitest was run (no node_modules in the copy), so
the vitest test below is NOT RUN; its exact order of events was run in Node (`sim2.ts`) against all four copies.

## Answers to the brief's questions, in short

1. Fix 1 closes Astra's fault (a late token looking newer than its tab). Fix 2 closes the fourth read's F2 **only when
   its one retry at start succeeds**. When clearing the older previews frees nothing — they are tabs that started on
   the same full store and hold nothing yet — the refused stamp is never written again, the preview stays ordered by its
   token's older time, and an older opening clears the newest one in use. With fix 1, that order now fails where it
   passed before this commit (Finding 1). Chromium and WebKit behave the same here: both throw the quota error from
   `setItem` synchronously, and neither writes anything later by itself.
2. Neither fix can touch the main link's keys (`clearKeys` reaches only `space-live:pr-N`, `space-open:pr-N` and
   `space:pr-N:` names found by the `pr-<number>` patterns), or this preview's own (`otherSpaces` skips `own`). At
   install, `clearOlder` runs at this tab's start time, so no preview can have been opened after it (barring a clock set
   back: excluded). It only brings forward to start-up the clearing D3367 already asks for four seconds later. It does
   not newly make a tab of the preview in use stop saving. The one way a preview in use loses its data is Finding 1.
3. Neither test is hollow. In Node: with fix 1 taken out, `delayed (first save first: true)` fails and the rest pass.
   With fix 2 taken out, `a reload on a full store whose opening stamp is refused…` fails and the rest pass. With the
   commit as it stands, all three pass (`tests.ts`).

---

## Finding 1 — an opening whose stamp a full store refused is never recorded later, so an older opening clears the newest preview in use (and fix 1 makes this order newly fail)

**The concrete failure (run in Node, `sim.ts` / `sim2.ts`):**

1. The main link fills the store.
2. 1000 ms: tab A opens preview pr-1. Its token is refused, `clearOlder` finds nothing, and the retry is refused. Its
   stamp is refused the same way. No token, no stamp.
3. 3000 ms: tab B opens preview pr-2. The same happens: no token, no stamp. Nothing of pr-1 is cleared, because pr-1
   holds nothing.
4. The main link frees just enough room for one token. A's next save takes pr-1's token late. With fix 1 the token
   carries A's start, 1000. The save itself does not fit.
5. 4000 ms: pr-1 is reloaded (tab A2), the newest opening. It finds the token. Its stamp is refused, so `write` runs
   `clearOlder`, but pr-2 holds nothing to clear, and the retry is refused. pr-1's opening time stays at 1000.
6. The main link frees more room.
7. 5000 ms: B saves and takes pr-2's token late, carrying 3000.
8. 7000 ms: B's clean-up runs. B's token is still there, so it is not "cleared". Its start is 3000, and pr-1's
   `openedAt` is max(token 1000, no stamp) = 1000, which is less than 3000. **pr-1 is cleared.**
9. A2, the preview he is using and the newest opening, has lost its data, and every later save of it is dropped. Its
   own clean-up at 8000 ms returns `[]`. pr-2, the older opening, keeps its data.

Output on the commit as it stands: `B clean-up cleared: [ 'pr-1' ] … pr-1 y = null`. On `old/` (fix 1 taken out) the
same steps give `B clean-up cleared: []`, `pr-1 y = EDIT`. The token's save time (3500) happened to sort pr-1 after pr-2.
So this order passed before the commit and fails after it. D3367 asks the opposite: the newest opening keeps its data,
and only the others are cleared.

The same root cause also hits a second order. Two tabs of pr-1, the older one taking the late token, so pr-1's place
becomes the older tab's start (new with fix 1). This needs the same refused stamp.

**Cause:**
- `raptor-port/src/storage/dataspace.ts:273`: `write(OPEN_KEY + space, …)` tries the opening stamp once at start, plus
  one retry after `clearOlder` (`:263–266`). When both are refused, nothing ever writes it again.
- `:278–286`: `live()` takes a late token but never the stamp.
- `:306`: the `storage` listener only forgets cached key lists.
- So `openedAt` (`:168–172`) falls back to the token's time. Since fix 1 (`:224–226`, `:283`), that is the start of
  whichever tab took the token, never this reload's.
- Fix 2's comment (`:252–256`) says a reload "is never ordered by its token's old time". That holds only when
  `clearOlder` frees room.

**The fix, step by step** (in `dataspace.ts`, `installDataSpace`; checked in Node as `patched/dataspace.ts`, where the
failing order passes and the three tests of this commit still pass):

1. Beside `let ownToken …` (`:246`) add `let retryStamp: () => void = () => {}`.
2. Straight after `let token = real.getItem(LIVE_KEY + space)` (`:277`) add:
   ```ts
   /* a stamp the full store refused at start is written as soon as there is room — on this tab's next save, or when
      another tab frees room (its `storage` event) — never lowering a newer opening's stamp */
   let stamped = real.getItem(OPEN_KEY + space) === startedAt.toString(36)
   const stamp = () => {
     if (stamped) return
     try {
       const was = parseInt(real.getItem(OPEN_KEY + space) ?? '', 36)
       if (!(Number.isFinite(was) && was >= startedAt)) real.setItem(OPEN_KEY + space, startedAt.toString(36))
       stamped = true
     } catch { /* still full */ }
   }
   retryStamp = () => { if (token !== null && real.getItem(LIVE_KEY + space) === token) stamp() }
   ```
3. In `live` (`:281–284`), change it to:
   ```ts
   if (token !== null) { if (now !== token) return false; stamp(); return true }
   if (now !== null) return false
   try { const t = newToken(startedAt); real.setItem(LIVE_KEY + space, t); token = t } catch { /* still full */ }
   if (token !== null) stamp()
   return true
   ```
   This stamps only while the tab holds the live token. A cleared tab never writes a stamp back for a cleared space.
4. In the listener (`:306`), change it to
   `g.addEventListener('storage', () => { views.forEach(v => v.forget()); retryStamp() })`.
   Room is freed by another tab (the main link, or another preview's clean-up), and every such change fires a
   `storage` event in the other tabs, in Chromium and WebKit alike. A tab iOS has suspended gets it when it resumes, and
   its next save stamps too.
5. Correct the comment at `:252–256` to say the stamp is retried once there is room.

**Failing test** (NOT RUN in vitest). Add to `dataspace.test.ts` inside the same `describe`, after the
"a reload on a full store…" test. Its order was run in Node: it fails on 040bd9be5 and passes with the fix.

```ts
  /* the fifth short re-read (chat 296), Opus F1: a reload whose stamp a full store refused, with nothing older to clear,
     was never stamped later — ordered by its token's older time, an older opening's clean-up cleared it in use */
  it('a stamp refused at start is written once another tab frees room, so an older opening never clears the newest', async () => {
    const clock = vi.spyOn(Date, 'now')
    const rnd = vi.spyOn(Math, 'random').mockReturnValue(0.123456789)
    try {
      const CAP = 1000
      const real = cappedStorage(CAP)
      const used = () => [...real.m].reduce((n, [k, v]) => n + k.length + v.length, 0)
      const tabs: EventTarget[] = []
      const openTab = (space: string) => {
        const g: any = new EventTarget(); g.localStorage = real; tabs.push(g)
        const back = installDataSpace(space, g)
        return { storage: g.localStorage as Storage, token: back.token, startedAt: back.startedAt }
      }
      /* the main link, in its own tab, shrinks to leave `free` characters; the other tabs hear of it */
      const mainLeaves = (free: number) => {
        real.removeItem('raptor:main')
        real.setItem('raptor:main', 'm'.repeat(CAP - used() - 'raptor:main'.length - free))
        tabs.forEach(t => t.dispatchEvent(new Event('storage')))
      }
      const tokenLen = ((1000).toString(36) + '-' + (0.123456789).toString(36).slice(2, 10)).length
      real.setItem('raptor:main', 'm'.repeat(CAP - 'raptor:main'.length))          // the main link fills the store
      clock.mockReturnValue(1000); const a = openTab('pr-1')                         // no token, no stamp
      clock.mockReturnValue(3000); const b = openTab('pr-2')                         // no token, no stamp
      mainLeaves((LIVE_KEY + 'pr-1').length + tokenLen)                             // room for one token
      clock.mockReturnValue(3500)
      try { a.storage.setItem('x', 'A') } catch { /* the save does not fit; pr-1's token did */ }
      expect(real.getItem(LIVE_KEY + 'pr-1')).toBeTruthy()
      clock.mockReturnValue(4000); const a2 = openTab('pr-1')                        // reloaded: the newest opening
      expect(real.getItem(OPEN_KEY + 'pr-1')).toBe(null)                            // its stamp refused, nothing to clear
      mainLeaves(200)                                                                // the main link frees more room
      clock.mockReturnValue(5000); b.storage.setItem('x', 'B')                       // pr-2's token, taken late
      clock.mockReturnValue(7000)
      expect(await clearOtherSpaces('pr-2', real, null, b.token(), b.startedAt)).toEqual([])        // the older opening spares pr-1
      clock.mockReturnValue(8000)
      expect(await clearOtherSpaces('pr-1', real, null, a2.token(), a2.startedAt)).toEqual(['pr-2']) // the newest clears it
      a2.storage.setItem('y', 'EDIT')
      expect(real.getItem('space:pr-1:y')).toBe('EDIT')
      expect(real.getItem('space:pr-2:x')).toBe(null)
    } finally { clock.mockRestore(); rnd.mockRestore() }
  })
```

On 040bd9be5 the first `clearOtherSpaces` expectation fails (it returns `['pr-1']`). With fix 1 taken out, the second
fails (it returns `[]`: both keep their data, the fourth read's fault). With the fix above, all pass. How likely it is:
the main link alone has to fill the store across two preview openings and then free room twice. That is rare, but it
is the same full-store situation the commit's own new test builds.

---

## Not counted (outside this commit, for the host to weigh)

Two tabs of one preview that both start while the main link alone fills the store (`clearOlder` frees nothing) still
behave as the third read's F2 described. Whichever saves first takes the token, and the other's `live()` returns false
for the rest of the session (`:282`). That can be the newer tab. The diff's moved comment (`:252–255`) still says that
fault is closed. It is closed only when clearing frees room. This commit did not change it.

## Tidiness note (filed, not fixed) — the changed lines

- `write` calls `value()` twice, so a refused-then-retried token gets a different random half. That is harmless, but a
  value made once would read more plainly.
- When both the token and the stamp are refused, `clearOlder` runs twice at start: the second pass scans the whole store
  again and finds nothing. One flag would skip it.
- The comment at `:252–256` packs two faults and two re-reads into one sentence. It would read better as one line per
  fault, and it needs correcting for Finding 1 anyway.
- The new test's `used` helper copies the one inside `cappedStorage`. Returning `used` from `cappedStorage` would serve
  both.

_Saved by chat 296 from the reader's own file; read an exported copy of 6fa8a4d70._

Fresh blind Opus read — exported copy of 6fa8a4d70

Reader: Opus 5.5, fresh and blind (no walk report, no other reader's report seen). Read only; no file in the copy changed.
Scope: `the-fix.diff` (dataspace.ts, dataspace-boot.ts, dataspace.test.ts), read against the live files under
`raptor-port/src/storage/`, plus `browser.ts`, `boot.ts`, `reset.ts`, `src/boot.ts` and `src/main.tsx` for how a refused
save reaches the app.

Driven with Node (said so, per the brief): `dataspace.ts`, `browser.ts`, `backend.ts`, `reset.ts`, `schema.ts` and
`unitid.ts` copied to `C:/Users/User/AppData/Local/Temp/claude/s/692699014682/scratchpad/r9/` (imports given `.ts`
endings, nothing else changed) and run with `node --experimental-transform-types drive.ts`. Output:

```
token null live key null stamp null
boot step c REJECTED: QuotaExceededError - This preview could not start its saved data: the browser storage is full. | code 22
after room: put still refused: QuotaExceededError
after remove: key still there = Y
```

## Findings: 1

### F1 — A tab that got no token never reaches the "Not saved" band: it stops at start-up on "TALON could not load its data — Check the connection and try again" (low)

**The concrete failure.** The main link's data fills the browser's storage (the only way, after the clearing at start,
that a preview gets no token). He opens preview pr-1:

1. `installDataSpace` finds no token, wipes pr-1's own keys (it has none, or they did not free enough), the token write
   fails, `clearOlder()` clears every older preview, the token write fails again, the stamp write fails →
   `token === null` → `refused()` is true (dataspace.ts lines 276–290).
2. The space is now empty, so `BrowserBackend.loadAll()` returns an empty snapshot; `refuseAhead` passes; `wipeDue` is
   true (no stamp, format 0 < 5).
3. `resetPreSchema` → `pending.length === 0` → `writeStamp` → `backend.put` → `SpaceStorage.setItem` throws the new
   `DOMException(…, 'QuotaExceededError')` (dataspace.ts line 82) → `bootStorage` rejects (storage/boot.ts line 38;
   reset.ts lines 94, 71–75) → `bootApp` rejects (src/boot.ts line 46) → `main.tsx`'s `boot().catch` falls through
   every named case to the last screen (main.tsx lines 115–120): **"TALON could not load its data. Nothing was opened,
   so nothing can be lost. Check the connection and try again."**

So the app never starts in a refused tab: no "Not saved" band, no Retry of a save — the very first refused save is the
boot's own schema stamp, which by design stops the boot (the same reason `?savefail` arms only after the boot —
storage/boot.ts lines 57–60). The Node run above reproduces step 3 (the "boot step c REJECTED" line).

**What is right, and what is wrong.** Nothing is lost: the main link is untouched (only `space-live:`, `space-open:` and
`space:pr-…:` keys are written or removed), and the screen's Retry is `location.reload()`, which starts the preview
normally once there is room. This is also what a genuinely full store gave before this commit (the old late-token path
also failed the stamp write while the store stayed full), so it is not a new loss. What is wrong:
- the fix's own words promise the band — dataspace.ts lines 45–47 ("every save refused as a full store refuses it, so
  the app's "Not saved" band shows"), lines 283–285 (the same), the new test's comment (diff lines 27–30) and the brief —
  so the walk and the next reader are told to look for a band that cannot appear on this path;
- the screen he does see sends him the wrong way: "Check the connection" — no connection is involved, a preview link's
  storage is full because of the main link's data, and pressing Retry gives the same screen until room is made.

**Cause.** dataspace.ts line 82 (the refusal) meets reset.ts line 94 / storage/boot.ts line 38 (the boot's first write
is the stamp, whose failure rejects the boot), and main.tsx lines 76–120 have no case for a store refused for being full.

**The fix, step by step.**
1. dataspace.ts: export a flag the page can read, e.g. `let spaceRefusedFlag = false; export const spaceRefused = () =>
   spaceRefusedFlag;` and set `spaceRefusedFlag = token === null` beside `refused = () => token === null` (line 290).
2. main.tsx, in `boot().catch`, before the last generic screen: `if (spaceRefused() || (err as any)?.name ===
   'QuotaExceededError') { … }` showing a storage-full screen with a Reload button (`location.reload()`), its words
   saying this browser's storage is full and the preview cannot keep its test data until there is room — never
   "check the connection". (The words are app text: Opus drafts, a fresh Fable reviews — D2441; a new screen state is
   drawn and shown to him first — D1625. If he prefers no new screen, do step 3 alone.)
3. Correct the three comments (dataspace.ts lines 45–47 and 283–285, and the new test's comment) to say what happens:
   the tab cannot start — the boot's first save, its stamp, is refused — and a reload once there is room starts it.
   Rename the test `a tab that got no token on a full store refuses every save…` accordingly.

**Failing test (NOT RUN)** — in `src/storage/dataspace.test.ts`, inside the D3367 describe (it uses the file's
`fakeStorage`, `installDataSpace`, `BrowserBackend` and `readFileSync` imports; add
`import { bootStorage } from './boot'`):

```ts
  it('a preview that got no token stops at start-up on a storage-full screen, never the connection one', async () => {
    const real = fakeStorage()
    const set = real.setItem.bind(real)
    real.setItem = (k: string, v: string) => {
      const used = [...real.m].reduce((n, [a, b]) => n + a.length + b.length, 0)
      const old = real.m.has(k) ? k.length + real.m.get(k)!.length : 0
      if (used - old + k.length + String(v).length > 400) throw new DOMException('full', 'QuotaExceededError')
      set(k, v)
    }
    real.setItem('raptor:main', 'm'.repeat(389))                    // the main link fills the store
    const g: any = { localStorage: real }
    installDataSpace('pr-1', g)
    expect(real.getItem(LIVE_KEY + 'pr-1')).toBe(null)              // no token
    /* the real path: the boot's first save, its stamp, is refused, so the boot rejects — no band can show */
    await expect(bootStorage(new BrowserBackend(g.localStorage))).rejects.toMatchObject({ name: 'QuotaExceededError' })
    expect(real.getItem('raptor:main')).toBe('m'.repeat(389))      // the main link untouched
    /* the page's catch names it — fails today: main.tsx has no storage-full case and shows "Check the connection" */
    const main = readFileSync('src/main.tsx', 'utf8')
    expect(main).toMatch(/spaceRefused\(\)|QuotaExceededError/)
    /* and the fix's own words no longer promise the band on this path — fails today */
    const ds = readFileSync('src/storage/dataspace.ts', 'utf8')
    expect(ds).not.toMatch(/so the app's "Not saved" band shows/)
  })
```

The first three expectations pass today (they pin the real path); the last two fail today and pass after the fix.

## Checked, not findings

- **A preview in use losing its own data.** For any tab that got a token, `live()` is unchanged in effect
  (`token !== null && now === token` is what the old `if (token !== null) return now === token` did), `clearOtherSpaces`
  is unchanged and the boot still starts its clean-up. Only token-less tabs changed, and on the real path to that state
  the space is empty (wiped at start) and the app does not start (F1), so it holds nothing to lose. A second tab of the
  same preview opened once there is room finds no token, wipes the (empty) space, takes a new token and runs normally;
  the first tab stays on its start-up screen. The only order in which a token-less tab finds stored keys and boots is a
  token removed by another tab between this tab's first check and its read-back — a cross-tab race of milliseconds,
  leaving a store that loads (the next reload wipes and starts clean), so out of scope by the brief's rules. In that
  race the band would show and its Retry would keep failing until a reload; the leave-page prompt still warns.
- **The main link.** Nothing on the refused path writes or removes a key without a `space-live:`, `space-open:` or
  `space:pr-<n>:` name; the legacy import reads through the space view and never sees the main link's `sqn142_`/`ocu:`
  keys. Untouched, also in the Node run.
- **sessionStorage**: built with the default `refused`/`live` (dataspace.ts line 300) — unchanged. **The documents
  drawer**: the token-less start drops only this preview's own drawer (as before); the app never reaches `docBoot`.
- **A refused save's shape**: `new DOMException(msg, 'QuotaExceededError')` gives name `QuotaExceededError`, code 22 in
  Node/jsdom; the app never reads the code or the name of a save failure (only `StoreFullError` by name), so the newer
  browsers' separate `QuotaExceededError` interface changes nothing.
- **Removes in a token-less tab** are dropped silently (`live()` false) while saves throw — harmless, since the app does
  not start there; worth one line in the comment (tidiness).
- **Skipping the 4 s clean-up** for a token-less tab loses nothing: `clearOlder()` already ran at its start, since the
  token write had failed.
- **Hollow tests (question 3).** Each new or changed test fails with its fix taken out: the first new test's
  `toThrow(/storage is full/)` (the old path took a token and saved); the fifth-read test's `toThrow()` at 8000; the
  `it.each` true variant's `toThrow()`; the stamp-refused test still fails without the earlier clear-on-refused-stamp
  fix (B's clean-up at 7000 would clear pr-1, ordered by its token's 1000). Two weak spots, not hollow: the
  `it.each` false variant asserts exactly what the old code also gave (a control, as before), and the boot guard is held
  only by a source-text match (below).

## Tidiness note (filed, not fixed)

1. The new test `the boot skips the clean-up of a tab that got no token` repeats, word for word, the regex the next test
   (`the preview clears the others…`) now carries — one of the two can go; and both pin source text, not behaviour (a
   test that drives `dataspace-boot` with a full store and checks no clean-up timer is set would hold the rule itself).
2. The `it.each` test's name, "a delayed token must not let an older page clear a newer one", and its call
   `clearOtherSpaces('pr-1', …, a.token() /* null */, …)` describe a clean-up the boot no longer starts for a token-less
   tab; the name and that step could say so, or the step go.
3. `SpaceStorage`'s constructor now carries two predicates (`live`, `refused`) that are only ever both meaningful for
   localStorage; `removeItem`/`clear` follow `live` alone while `setItem` checks `refused` first — one line in the
   class comment saying removes are dropped, not refused, in a token-less tab would save the next reader the trace.
4. The comment at dataspace.ts lines 283–287 and the boot comment both re-tell the history of the late token across
   three reads; the history belongs in the commit message, the comment needs only the rule.

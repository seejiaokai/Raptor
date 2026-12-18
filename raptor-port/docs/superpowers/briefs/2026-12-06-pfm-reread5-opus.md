Claude Opus 5.5 (claude-opus-5-5) — a fresh, blind read of an exported copy of 471852dc9 (branch claude/al-traffic-lines-268), the fix in `the-fix.diff`

# [PAGES-FOLLOWS-MAIN] — the fix's narrow re-read: report

Read: `the-fix.diff`; whole files `raptor-port/src/storage/dataspace.ts`, `docstore.ts`, `dataspace-boot.ts`,
`dataspace.test.ts` (changed parts), `src/state/docs.ts` (docBoot, docAdd), `src/boot.ts` (the drawer's wait),
`src/storage/browser.ts` (how the backend writes, probes and journals). Nothing was run: the copy has no
node_modules. Every test below is written whole and is **NOT RUN**.

Four findings: one hollow test (F1), one way the token makes a preview drop its own saves (F2, low), one place the
10-second limit makes the live app silently stop keeping documents (F3, low), and one ordering D3367's clean-up
already had that the token now makes total (F4, outside the fix's lines — the host's call whether it is in scope).

---

## F1 — the test of "a later save is dropped quietly" passes with that line taken out (hollow) — question 4

**Where:** `src/storage/dataspace.test.ts`, the test `closes on another tab's delete, and a later save neither
reopens it nor fails`; the line it should hold is `docstore.ts:76`, `if (gone) return Promise.resolve()`.

**The failure:** delete line 76 and the test still passes:
- "never opened again" (`expect(f.opens.length).toBe(1)`) is held by the memoised `dbp` (line 58, `dbp ||= open(...)`),
  not by `gone` — the drawer is never reopened in a page whether or not `gone` exists;
- the fake's `transaction()` ignores `closed`, so `put()` on the closed connection resolves anyway.

In a real browser (Chromium and WebKit alike) `transaction()` on a closed connection throws `InvalidStateError`
synchronously; inside put()'s executor that rejects the promise, and docAdd's `.catch(fail)` then shows the grey
note "Couldn't save that document: your browser storage may be full…" in the old tab — a wrong reason. So line 76's
real job is to stop that misleading note, and nothing tests it.

**Fix:** make the fake behave as a browser does on a closed connection, and assert the save made no transaction.

```ts
it('closes on another tab\'s delete, and a later save is dropped without touching the closed drawer', async () => {
  const f = fakeIdb()
  ;(globalThis as any).indexedDB = f.factory
  const store = idbDocStore()
  await store.load()
  const db = f.dbs[0]
  let txs = 0
  const tx0 = db.transaction.bind(db)
  db.transaction = (...a: any[]) => {
    if (db.closed) throw Object.assign(new Error('The database connection is closing.'), { name: 'InvalidStateError' })
    txs++; return tx0(...a)
  }
  db.onversionchange()                                               // another tab deletes the drawer
  expect(db.closed).toBe(true)
  await expect(store.put({ id: 'd1' } as any)).resolves.toBeUndefined()   // fails today without docstore.ts:76
  expect(txs).toBe(0)
  expect(f.opens.length).toBe(1)
})
```
(NOT RUN. With line 76 removed, `put` rejects with InvalidStateError, so the test turns red; with it, green.)

The other new tests are not hollow: each of `removes the cleared preview's token before its keys`, `an open tab of a
cleared preview saves nothing more…`, `a start with no token throws away…`, the first two clean-up tests (pr-8's
token-only space) and `an open that never answers is given up` fails with its fix taken out. Two are guards that pass
with or without the fix by their nature (`a start that finds its token keeps its own data`, `sessionStorage … is
never dropped`) — they hold the other direction, which is right; noted, not a finding.

---

## F2 — a start whose token could not be written keeps saving, and its next reload wipes what it saved — question 2 (low)

**Where:** `dataspace.ts:199–203`. When `setItem(LIVE_KEY + space, …)` throws (a full store), `token` reads back as
`null`, and `live()` is `getItem(...) === null` — true for the rest of the tab's life. The comment's claim "a full
store: nothing saves here anyway" holds only until the clean-up: 4 seconds later (`dataspace-boot.ts:20`)
`clearOtherSpaces` frees every other preview's room, and from then on this tab's saves succeed — under a space that
still has no token. The next start of this preview — a reload, or iPhone Safari quietly reloading a tab it discarded
in the background, which it does often — finds no token, takes the space for a cleared one (line 194) and throws
away everything the session saved, documents drawer included.

**Concrete failure:** a browser whose store is full (the very state D3367 exists to recover from). He opens a preview,
the token cannot be written, 4 s later the clean-up frees room, he enters test inputs and attaches a document — all
saved. He switches apps; Safari reloads the tab on return; the preview is back to the demo data, his work gone, while
it was the preview in use.

**Judgement for the host:** going forward, with at most this preview, one other and the main link in the store, a
store full to the last ~40 characters is unlikely; it mainly lives in browsers already filled by earlier previews.
If the host reads that as D56 (data already stored), drop it. I report it because the trigger is the recovery path
D3367 is for, and the comment states the opposite of what happens.

**Fix:** let the tab take a token on its first write once there is room, and only if no other tab has taken one:

```ts
let token = real.getItem(LIVE_KEY + space)
live = () => {
  try {
    const now = real.getItem(LIVE_KEY + space)
    if (token !== null) return now === token
    if (now !== null) return false                                  // another tab of it started afresh: this one is spent
    try { const t = newToken(); real.setItem(LIVE_KEY + space, t); token = t } catch { /* still full */ }
    return true
  } catch { return false }
}
```

**Failing test** (inside the `opening a preview clears every other preview's saved test data` block, using its
`start`):
```ts
it('a start on a full store takes its token once the clean-up frees room, so a reload keeps what it saved since', async () => {
  const real = fakeStorage()
  real.setItem('space:pr-1:raptor:big', 'AN OLD PREVIEW FILLING THE STORE')
  const set = real.setItem.bind(real)
  let full = true
  real.setItem = (k: string, v: string) => { if (full) throw new Error('QuotaExceededError'); set(k, v) }
  const tab = start(real)                                           // pr-5: its token cannot be written
  expect(real.getItem(LIVE_KEY + 'pr-5')).toBe(null)
  full = false
  await clearOtherSpaces('pr-5', real, null)                        // 4 s later: the clean-up frees room
  tab.setItem('raptor:weeks/w1', 'HIS EDIT')
  expect(real.getItem('space:pr-5:raptor:weeks/w1')).toBe('HIS EDIT')
  const reloaded = start(real)                                      // a reload of the preview in use
  expect(reloaded.getItem('raptor:weeks/w1')).toBe('HIS EDIT')      // fails today: no token, so the reload wiped it
})
```
(NOT RUN.)

---

## F3 — the 10-second limit can make the LIVE app stop keeping documents for a whole session, silently — question 3 (low)

**Where:** `docstore.ts:32` (the timer) with `state/docs.ts:58–59` (`catch { durable = null; return }`) and
`boot.ts:53` (`idbDocStore()` for every real-browser build). The limit is not a preview-only change: it applies on the
main GitHub link and on Vercel, where his real use is.

**The failure:** if the drawer's open takes longer than 10 s but would have finished (a slow phone under storage
pressure, the first open that creates the drawer, a page suspended mid-start by iOS whose overdue timer runs before
the queued success), `load()` rejects, docBoot sets `durable = null`, and for the rest of the session:
- documents saved in earlier sessions are not in the cache — the paperclip and "View the document" do not show
  (`InputsPage.tsx:940`, `InputWindow.tsx:1267`, `MedicalView.tsx:205`);
- every document attached this session lives only in memory; its input is saved with its document id, so after a
  reload the medical input is there and its document is not;
- no note is shown: `onDurableError` is only reached through `durable.put`, and `durable` is null. The open that later
  succeeds is left connected and unused.

**Worse than before?** Before, a slow-but-healthy open only made start-up slower and every document was kept; a hung
open (the fault the limit fixes) held the app on its loading claw for good. So the limit is better for a hung open
and worse — silently — for a slow one. A healthy open over 10 s is rare; the cost when it happens is a lost medical
document with no warning, on the live app.

**Fix:** cap only start-up's wait, not the session. In `idbDocStore`, open without a timer; `load()` races the open
against the limit and on time-out resolves `[]` (start-up goes on, the cache empty) instead of rejecting; `put()`
waits for the same open with the same limit and rejects on time-out, so a document that really cannot be kept
reaches the existing grey note. Optionally, when the late open succeeds, fill the cache from it.

**Failing test** (in the `the documents drawer lets go…` block; add `import { docBoot, docAdd } from '../state/docs'`):
```ts
it('an open slower than the limit but healthy still keeps this session\'s documents, or says it cannot', async () => {
  const puts: any[] = []
  ;(globalThis as any).indexedDB = {
    open() {
      const req: any = {}
      setTimeout(() => {                                            // healthy, only slower than the limit below
        const db: any = {
          close() {},
          transaction() {
            const tx: any = {}
            tx.objectStore = () => ({
              getAll() { const r: any = {}; setTimeout(() => { r.result = []; r.onsuccess?.() }, 0); return r },
              put(rec: any) { puts.push(rec); setTimeout(() => tx.oncomplete?.(), 0) },
            })
            return tx
          },
        }
        req.result = db; req.onsuccess?.()
      }, 60)
      return req
    },
  }
  let warned = 0
  try {
    await docBoot(idbDocStore(30), () => { warned++ })
    const r = docAdd(new Blob(['%PDF-1.4'], { type: 'application/pdf' }) as any)
    expect(r.id).not.toBe('')
    await new Promise(res => setTimeout(res, 150))
    expect(puts.length + warned).toBeGreaterThan(0)                 // fails today: neither kept nor reported
  } finally { await docBoot(null) }
})
```
(NOT RUN.)

---

## F4 — an older tab's late clean-up clears a preview opened after it, and the newer one — the one in use — then saves nothing (outside the fix's lines; host's call)

**Where:** `dataspace-boot.ts:20` (the clean-up 4 s after each start) with `dataspace.ts:149–174`, which clears every
other `pr-<n>` regardless of which was opened last. Since this fix, a cleared tab drops every write
(`SpaceStorage.live`), so the effect on the newer tab is total.

**The failure (Windows PC, Chromium):** he ctrl-clicks preview A (t = 0) and preview B (t = 2 s) from the pull-request
list — or Chrome restores both tabs at start-up. A's clean-up fires at t = 4 s and clears B; B's at t = 6 s clears A.
B is the preview he opened last and is using: every save in it is now dropped, silently, until he reloads it — when
it starts again from the demo data. On iPhone the same happens whenever A's timer is held back (Safari suspends a
background tab's timers) and runs after B has started: A, already cleared by B, clears B.

Before this fix the same ordering cleared B's data too (its later saves landed into a half store, thrown away at its
next start), so the harm predates the fix — it is D3367's clean-up, not the token. It is reported because question 2
asks whether a preview can lose its own data while in use, D3367 says "opening a preview clears every OTHER
preview", and the token now carries what is needed to close it: `newToken()` begins with the start time.

**Fix:** pass the tab's own token (installDataSpace hands it back beside the real stores) into `clearOtherSpaces`, and
there (a) clear nothing if the store's token for this preview is no longer that token — this tab was itself cleared;
(b) skip any other preview whose token's start time is later than this tab's — that one was opened after, and its
own clean-up will clear this one; (c) with no token of its own (F2's full store) clear as today.

**Failing test** (in the clean-up block; add `vi` to the vitest import):
```ts
it('a late clean-up never clears a preview opened after this one', async () => {
  const real = fakeStorage()
  const now = vi.spyOn(Date, 'now')
  now.mockReturnValue(1_000_000)
  const gA: any = { localStorage: real }; installDataSpace('pr-5', gA)   // A, opened first
  now.mockReturnValue(1_002_000)
  const gB: any = { localStorage: real }; installDataSpace('pr-1', gB)   // B, opened 2 s later in another tab
  now.mockRestore()
  gB.localStorage.setItem('raptor:x', 'B')
  await clearOtherSpaces('pr-5', real, null)                             // A's clean-up fires first, at t = 4 s
  gB.localStorage.setItem('raptor:y', 'B2')                              // B is the one in use
  expect(real.getItem('space:pr-1:raptor:x')).toBe('B')
  expect(real.getItem('space:pr-1:raptor:y')).toBe('B2')                 // fails today: B's token gone, its saves dropped
})
```
(NOT RUN. Written so it fails today with the present three-argument call; with the fix in (b) reading A's token from
the store, it passes unchanged; the fourth argument of the fix is for (a).)

---

## Considered and cleared (no finding)

- **Two tabs of one preview, both live:** they share one token (read back at line 202); a reload of either finds it
  and keeps the data. Held by the `fresh`/`reloaded` part of the new test.
- **Cleared while open:** the token goes first (line 169), the keys after; in one tab that is one synchronous run, so
  nothing of the cleared tab lands between. Across processes (Chromium renderers, WebKit web processes) a write sent
  before the old tab learns of the removal can still land as a stray key; the next start finds no token and throws it
  away (line 195). No store is left that will not load.
- **A fresh tab and the old tab both open:** the old one compares with its own token, never equal to the new one;
  its set, remove and clear are all dropped (test holds it). Its reads see the fresh tab's data — reads only.
- **The old tab's drawer:** a delete from the clean-up or from a fresh start fires `versionchange` in Chromium and
  WebKit; the tab closes and drops later saves. A tab still running an OLDER build (no handler) blocks the delete;
  the new tab's open waits behind it and the 10-second limit lets start-up go on — better than the endless claw.
- **WebKit without `indexedDB.databases()`:** every started preview now leaves a token, so the clean-up finds it and
  deletes its drawer by its known name; installDataSpace always deletes its own by name.
- **A reload within the 4 seconds:** the pending clean-up dies with the page; the new start schedules its own. The
  token is kept, so the reloaded preview keeps its data.
- **The main link:** never installs a space, never runs the clean-up; the tokens `space-live:pr-<n>` sit outside its
  `raptor:` prefix, which is all its loader reads (`browser.ts:47`); nothing in the app calls the real
  `localStorage.clear()` outside test set-up.
- **A store that throws on read:** at install, the outer catch leaves `live` always true (nothing kept to protect); in
  use, `live()` answers false, so writes drop — on a store that is already refusing.
- **Two tabs of one preview starting within milliseconds (Q2):** in separate processes both can find no token, each
  write its own, and one tab ends up comparing with a token the other overwrote — that tab then saves nothing for its
  whole life. The window is milliseconds and the store loads (the other tab's), so the brief's race rule excludes it;
  noted because the consequence lasts the tab's life, not milliseconds. F2's `live()` does not change it.
- **Cost of `live()`:** one extra `getItem` per write; trivial even for the boot's thousands of records.

## Tidiness note (changed lines only — filed, not fixed)

1. `docstore.ts:38–41` and the comment above `idbDocStore` say the drawer is "never open[ed] again in this page"
   because of `gone`; the memoised open already guarantees that. `gone`'s real job is to stop a save on a closed
   connection showing the "storage may be full" note — the comment should say so (see F1).
2. `docstore.ts:32`: after a time-out the open carries on and a late success leaves an unowned, connected drawer;
   harmless, but worth one line of comment (or close it in `onsuccess` when the promise has already settled).
3. `dataspace.ts:199`: "a full store: nothing saves here anyway" is not true once the clean-up frees room (F2).
4. `dataspace.ts:130–132`: `pr-[1-9][0-9]{0,6}` is written twice; one shared piece would keep the two patterns from
   drifting.
5. `dataspace.ts:196–198` and `217–218` look up `g.indexedDB` twice under the same name `idb` in nested scopes;
   readable, but one lookup would do.
6. The `space-cleared:<name>` marks written by the build this fix replaces are never removed; they exist only in
   browsers that opened that build and are a few bytes each (data already stored, D56).
7. Test name `…a later save neither reopens it nor fails`: the "neither reopens" half is held by memoisation, not by
   the fix (F1).

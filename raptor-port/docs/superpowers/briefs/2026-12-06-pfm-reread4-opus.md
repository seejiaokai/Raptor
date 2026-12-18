Claude Opus 5.5 (claude-opus-5-5), fresh blind reader — read an exported copy of 0f6b93f83

# [PAGES-FOLLOWS-MAIN] D3367's build — the short re-read (brief: 2026-12-06-pfm-reread4-brief.md)

Read: `the-fix.diff` whole; around it `src/storage/dataspace.ts`, `dataspace-boot.ts`, `dataspace.test.ts`,
`docstore.ts`, `state/docs.ts` (docBoot), `boot.ts` (bootApp), `main.tsx` (boot and the claw), `storage/browser.ts`,
`storage/boot.ts`, `leavewar/state/storage.ts`, the Tracker's `core.js` key loops, `ui/pagedownload.ts`,
`.github/workflows/pages.yml`, `scripts/pages-publish.mjs` and its test; the full rows of D3356 and D3367.
No `node_modules` in the copy, so nothing was run: every test below is written whole and marked NOT RUN.

**Findings: 2** (F1 high, F2 medium). Questions 1, 3, 4 and 5: no finding (reasons below).

---

## F1 — switching back to a preview while an older tab of it is still open leaves the new tab on the loading claw for good

**Browser:** Chromium (certain from the IndexedDB rules every engine follows); WebKit on his iPhone likely the same
(not checked: a suspended Safari tab may or may not let go of its connection).

**Steps (the D3367 flow itself — "a preview switched back to"):**
1. Open `…/Raptor/pr/1/` in tab A. The app boots; the documents drawer (`space:pr-1:raptor-docs`) is opened and the
   connection is kept open for the life of the page (`docstore.ts` `idbDocStore`: `dbp ||= open()`, never closed, no
   `onversionchange` handler).
2. Open `…/Raptor/pr/5/` in tab C (a link clicked from a chat opens a new tab). Four seconds later C's
   `clearOtherSpaces` removes pr-1's keys, writes `space-cleared:pr-1`, and calls `deleteDatabase('space:pr-1:raptor-docs')`.
   Tab A still holds that drawer open and ignores the `versionchange` event, so the delete is **blocked** and waits.
3. Open `…/Raptor/pr/1/` again in a NEW tab D (tab A left open in the background — the usual case on a PC and on a
   phone). D's `installDataSpace` finds the mark, wipes the keys and calls `deleteDatabase('space:pr-1:raptor-docs')`
   again — also blocked by tab A. Then `bootApp` → `await docBoot(idbDocStore())` → `indexedDB.open('space:pr-1:raptor-docs', 1)`.
   By the IndexedDB rules an open waits behind every earlier delete of the same name in the connection queue, and
   a request that is merely queued fires no `blocked` event — so docstore's `onblocked` reject never fires.
4. **Result:** tab D's boot never finishes — the loading claw stays up with no message, until tab A is closed or
   reloaded. Nothing tells him why. (Tab A is also exactly the open tab that F2 is about.)

**Cause:**
- `src/storage/dataspace.ts` lines 159 and 180 (`dropDrawers` from `clearOtherSpaces` and from the mark branch of
  `installDataSpace`) delete a drawer that may still be **in use** — new with this commit: the earlier clean-up only
  deleted the drawer of a CLOSED pull request, whose page could no longer be reopened.
- `src/storage/docstore.ts` lines 24–35 and 39–41: the connection is never closed on `versionchange`, and the open has
  no time limit, while `src/boot.ts` line 53 awaits `docBoot` before anything renders.

**Brief question 2, "does the drawer's delete always finish before the app opens the drawer":** it is always queued
before the open (the ordering is right), but it does not always FINISH — not while any other tab of the same preview
holds the drawer — and then the open hangs.

**Exact fix (two lines' worth, both in `src/storage/docstore.ts`, no change to `dataspace.ts`):**
1. In `open()`, on success, let a delete from elsewhere through:
   ```ts
   req.onsuccess = () => { const d = req.result; d.onversionchange = () => d.close(); resolve(d) }
   ```
   (The drawer is only ever version 1, so `versionchange` fires only when the drawer is being deleted — i.e. the
   preview was cleared. The stale tab's later document saves then fail with the existing "Couldn't save that
   document" toast, which is honest: its data has been cleared. The main link's drawer is never deleted, so the main
   link never sees this.)
2. Belt and braces, so the boot can never hang on the drawer whatever another tab does: give `open()` a time limit
   that rejects (e.g. 5 s) — `docBoot` already treats a reject as "memory-only drawer this session" and the app starts.
   ```ts
   const t = setTimeout(() => reject(new Error('indexedDB open timed out')), 5000)
   // clear it in onsuccess / onerror / onblocked
   ```

**Failing test (NOT RUN)** — `raptor-port/scripts/handpass/pfm-f1-drawer-hang.mjs`, two parts. Part 1 needs no app
build and shows the mechanism; part 2 is the app itself, on a site folder laid out as `gh-pages` is (main at the root,
`pr/1/` and `pr/5/` built with `VITE_DATA_SPACE=pr-1` / `pr-5` and `--base /Raptor/pr/<n>/`, as the earlier walks built them).

```js
// node raptor-port/scripts/handpass/pfm-f1-drawer-hang.mjs [<site folder>]
// F1: a cleared preview reopened in a new tab, while an older tab of it holds the documents drawer, never finishes booting.
import { chromium } from '@playwright/test'
import { createServer } from 'node:http'
import { startServer } from './pfm-serve.mjs'
import assert from 'node:assert/strict'

const sleep = ms => new Promise(r => setTimeout(r, ms))

/* Part 1 — the mechanism, on a blank page: tab B holds 'space:pr-1:raptor-docs' open (as docstore does); tab A deletes it
   (as installDataSpace does) and then opens it (as docBoot does). Today the open never settles. */
{
  const srv = createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<!doctype html><title>x</title>') })
  await new Promise(r => srv.listen(4391, r))
  const browser = await chromium.launch()
  const ctx = await browser.newContext()
  const B = await ctx.newPage(); await B.goto('http://localhost:4391/')
  await B.evaluate(() => new Promise((res, rej) => {
    const q = indexedDB.open('space:pr-1:raptor-docs', 1)
    q.onupgradeneeded = () => q.result.createObjectStore('docs', { keyPath: 'id' })
    q.onsuccess = () => { window.held = q.result; res() }     // kept open, no onversionchange: docstore today
    q.onerror = () => rej(q.error)
  }))
  const A = await ctx.newPage(); await A.goto('http://localhost:4391/')
  const outcome = await A.evaluate(() => new Promise(res => {
    indexedDB.deleteDatabase('space:pr-1:raptor-docs')        // installDataSpace's drop by known name
    const q = indexedDB.open('space:pr-1:raptor-docs', 1)      // docstore's open, via the space view
    q.onupgradeneeded = () => q.result.createObjectStore('docs', { keyPath: 'id' })
    q.onsuccess = () => res('opened'); q.onerror = () => res('error'); q.onblocked = () => res('blocked')
    setTimeout(() => res('HUNG'), 8000)
  }))
  await browser.close(); srv.close()
  /* With the fix (docstore closes on versionchange) tab B lets go and this is 'opened'. Today: 'HUNG'. */
  assert.equal(outcome, 'opened', 'part 1: the drawer open waited behind a delete another tab blocks — ' + outcome)
}

/* Part 2 — the app: P1 in tab A, P5 in tab C (clears P1 after 4 s), P1 again in a new tab D with A still open. */
const site = process.argv[2]
if (site) {
  const PORT = 4392, ROOT = `http://localhost:${PORT}/Raptor/`
  const srv = await startServer(site, PORT)
  const browser = await chromium.launch()
  const ctx = await browser.newContext()
  try {
    const A = await ctx.newPage(); await A.goto(ROOT + 'pr/1/')
    await A.waitForSelector('#luser', { timeout: 20000 })                // P1 booted; its drawer is open in A
    const C = await ctx.newPage(); await C.goto(ROOT + 'pr/5/')
    await C.waitForSelector('#luser', { timeout: 20000 })
    await sleep(6000)                                                    // C's clean-up has run: P1 cleared and marked
    const D = await ctx.newPage(); await D.goto(ROOT + 'pr/1/')
    /* expected: D boots from the demo data and shows the sign-in; today it stays on the loading claw */
    let booted = true
    try { await D.waitForSelector('#luser', { timeout: 20000 }) } catch { booted = false }
    assert.ok(booted, 'part 2: P1 reopened in a new tab never left the loading claw while the old P1 tab was open')
  } finally { await browser.close(); srv.close() }
}
console.log('F1 test passed')
```

A unit test to pin fix 1 in `docstore` itself is not possible in vitest here (no IndexedDB in its environment and no
fake-indexeddb in the dependencies); the script above is the test.

---

## F2 — a second tab of the same preview spends the mark while an older tab still saves: the next start reads a half store, unmarked

**Browser:** both (plain localStorage behaviour). Reachable with today's code — F1 makes it MORE likely, because the
new tab D is stuck on the claw and he goes back to the old tab A and carries on there.

**Steps:**
1. Tab A on `…/pr/1/`, signed in; he adds a person (their record saved under `space:pr-1:raptor:…`).
2. Tab C opens `…/pr/5/`; four seconds later pr-1's keys are removed and `space-cleared:pr-1` is written.
3. Tab D opens `…/pr/1/`: `installDataSpace` sees the mark, wipes pr-1's keys, **removes the mark** (dataspace.ts
   line 181), and D seeds the demo data (or, with F1, hangs — the wipe and the mark's removal have already happened,
   synchronously, before the hang).
4. He goes back to tab A (its screen still shows the person) and records something for that person — an input, a
   schedule change. A's whiteboard saves those records (and its pagehide flush saves its pending group when the tab
   is closed). They land under `space:pr-1:` — there is no mark any more.
5. Next start of pr-1 (any tab): no mark → it reads a store made of D's demo seed (or nothing, if D hung before its
   boot wrote anything) plus A's post-clear records, which refer to a person whose own record was wiped in step 2.

**Why it is a finding:** this is exactly the "half store" the mark was built to prevent (the brief's question 2:
"never from a half store"; the code's own comment at dataspace.ts 116–119). The mark is a one-shot flag held by the
browser, not by the tab, so the first new start of the preview spends it on behalf of every tab of that preview,
while an older tab of it can still write. D3367's accepted cost is "the preview starts again from the demo data" —
not a store with pieces missing.

**Cause:** `src/storage/dataspace.ts` lines 174–183 (the mark is removed by the first start) and `SpaceStorage.setItem`
/ `removeItem` (lines 67–75), which never check whether their space has been cleared since the tab started.

**Exact fix:** make a tab that started BEFORE its space was cleared unable to write after it — a generation key per
space, checked on every write through the view:
- `clearOtherSpaces`: besides the mark, write a new generation for the space it clears:
  `real.setItem('space-gen:' + space, String(Date.now()) + Math.random())` (in the same try as the mark).
- `installDataSpace`: read `const gen = real.getItem('space-gen:' + space)` AFTER the mark branch (so a start that
  spends the mark captures the generation it starts under) and pass it to `new SpaceStorage(real, prefix, space, gen)`.
- `SpaceStorage.setItem` / `removeItem` / `clear`: first
  `if (this.real.getItem('space-gen:' + this.space) !== this.gen) throw new DOMException('this preview\'s saved data was cleared by another preview', 'QuotaExceededError')`.
  A stale tab's saves then fail the way a full store fails — the app already shows its failed-save band for that — and
  nothing it holds can reach the fresh store. (One extra `getItem` a write; the boot's read walk is untouched.)
- `space-gen:` keys follow the same rules as the mark: never `space:`-prefixed, so the main link's loops and every
  space view skip them (checked under question 3 below).

**Failing test (NOT RUN)** — add to `src/storage/dataspace.test.ts`, inside the D3367 `describe` (uses the file's own
`fakeStorage`):

```ts
it('a tab of a preview that started before the preview was cleared can no longer write into the fresh store a later start made', async () => {
  const real = fakeStorage()
  const tabA: any = { localStorage: real }
  installDataSpace('pr-5', tabA)
  tabA.localStorage.setItem('raptor:people/zz', 'ZZ')                 // a person added in the old tab
  await clearOtherSpaces('pr-1', real, null)                          // another preview opened: pr-5 cleared, marked
  const tabD: any = { localStorage: real }
  installDataSpace('pr-5', tabD)                                      // pr-5 opened again in a new tab: the mark is spent
  tabD.localStorage.setItem('raptor:seed', 'DEMO')                    // the new tab seeds the demo data
  let refused = false
  try { tabA.localStorage.setItem('raptor:inputs/1', 'FOR ZZ') } catch { refused = true }   // the old tab saves on
  const next: any = { localStorage: real }
  installDataSpace('pr-5', next)                                      // the next start of pr-5
  /* the record the old tab saved after the clear must not be in the store the next start reads */
  expect(refused).toBe(true)
  expect(next.localStorage.getItem('raptor:inputs/1')).toBe(null)
  expect(next.localStorage.getItem('raptor:seed')).toBe('DEMO')
  expect(real.getItem('raptor:settings/rules')).toBe(null)            // (nothing of the main link was ever there)
})
```
Today this fails at `expect(refused).toBe(true)`: the old tab's write lands and the next start reads it.

---

## The brief's questions — what was checked, where nothing was found

**1. Can the clean-up or the mark remove the main link's data, a preview's own data in use, or anything not `pr-<n>`?** No.
- Name matching: `PR_SPACE = /^space:(pr-[1-9][0-9]{0,6}):/` captures up to the colon, so `space:pr-12:x` yields
  `pr-12`, never `pr-1`; every removal uses the prefix `'space:' + space + ':'` with its colon, so `pr-1` never
  reaches `pr-12`'s keys; the mark is read by exact key (`space-cleared:pr-1` ≠ `space-cleared:pr-12`).
- The main link's keys (`raptor:`, `leavewar:`, `ocu:`, `sqn142_`) and its drawer `raptor-docs` never match `^space:pr-`;
  no app key starts with `space` (checked across `src`). The main link runs neither function (no space set).
- Own data: `clearOtherSpaces` skips `m[1] === own` for keys and drawer names; `installDataSpace` touches its own
  space only when its own mark is present (the designed case).
- Order: both `clearOtherSpaces`' first walk and `spaceKeys` read the whole list before removing anything; keys are
  removed before the mark is written, so the freed room makes the mark fit.
- Safari without `indexedDB.databases()`: `dbNames` stays null, previews are found from their keys only, and each
  drawer is deleted by its known name `space:pr-<n>:raptor-docs` — the only name `docstore.ts` uses (`DB_NAME`). A
  preview with a drawer but no keys is not found there; it is an empty or near-empty drawer (no keys means it never
  booted to save anything) — not a finding.

**2. The mark in every order of events.** F1 and F2 above. The rest holds:
- A reload within the 4 seconds cancels the timer; the next start runs the clean-up. Nothing half-done (the clean-up
  is synchronous after one `await`).
- Cleared while open, reloaded, cleared again: the reload's install wipes and spends the mark; the old page's pagehide
  flush lands BEFORE the new page's install in the same tab, so it is wiped too; a later clearing marks it again.
- The mark refused by a full store: caught; the data is cleared all the same (tested). Since the space's keys were
  just removed, a refusal there is practically unreachable.
- sessionStorage is not wiped on a marked start, but the app keeps only `ui/pagedownload.ts`'s "page to reopen" there —
  harmless.

**3. Does `space-cleared:` reach the main link's code or a preview's app?** No. Every loop over all keys filters by its
own prefix: `BrowserBackend.loadAll` (`raptor:`) and its legacy import (`sqn142_`, `ocu:`), the Leave War's `keys()`
(`leavewar:`), the Tracker's `lsRecord` (`raptor:tracker/…`); no `Object.keys(localStorage)` or `clear()` in app code.
Inside a preview the `SpaceStorage` view lists only `space:pr-<n>:` keys. The only `storage` listener (dataspace.ts
line 199) just forgets the cached key lists.

**4. The workflow.** No step asks GitHub about a pull request any more: the remaining `gh api` calls are the main-link
job's (`commits/main`, `compare`, `git/commits`, `actions/workflows/deploy.yml/runs`), under its `actions: read`.
`pull-requests: read` is gone from both preview jobs; each keeps only `contents: write`; the top level is
`contents: read`. Events: opened / synchronize / reopened → build and publish, or take down when notes only; closed →
`--remove` of the folder whole (main's copy of the script, which has always had `--remove`). Forks are excluded on
both jobs. No `${{ }}` inside any `run:` body — every value reaches the shell through `env:` (the one `${{ }}` in a
build setting is the numeric pull-request number in `env:`). Nothing found.

**5. Hollow tests?** None hollow: each new `dataspace.test.ts` case fails with its fix taken out (the mark branch
removed → `length` 1 not 0; the mark's try/catch removed → the clean-up rejects; the exclusions removed → the main
link's or own keys go); the workflow test runs the steps with a stand-in `gh` that fails any pull-request question and
also checks the file's text. Gaps (not hollow, code correct today): no case has a `pr-12` beside `pr-1`, so a prefix
that lost its colon would pass; nothing checks that keys are removed BEFORE the mark is written (the full-store test's
stand-in refuses the mark whatever the order).

---

## Tidiness note (D489 — filed, not fixed)

1. **Said wrongly now:** `dataspace.ts`'s opening comment, lines 14–16, still says "A space is never cleared or
   migrated: a preview … keeps it while the link lives" — contradicted by D3367 and by the code 90 lines below it.
2. **Said twice:** the half-store explanation is written in full three times (the comment over `clearOtherSpaces`, the
   one in `installDataSpace`, and the test's) — one place and pointers would do.
3. **Not needed:** in `pages-publish.test.mjs`'s stand-in `gh`, `answers.pulls` is now always `''`, so the
   `[ -n '' ] && echo …` half of the `*/pulls/*` line is dead — `{ echo '{"message":"Server Error"}'; exit 1; }` alone.
4. **Grows for good:** a `space-cleared:pr-<n>` mark stays for every preview cleared and never opened again (a few
   dozen bytes each — harmless at any count he will reach, but nothing ever removes them; the clean-up could drop marks
   of previews that hold no data, if anyone cares).
5. **Harder to read than needed:** `idb0` in `installDataSpace` beside `idb` a few lines below; one name, read once,
   would be clearer.

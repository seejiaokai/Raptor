Codex (GPT-6) read an exported copy of commit `0f6b93f83` (branch `claude/al-traffic-lines-268`).

**Recommendation: fix the reset handling before approval.** I found three problems: two reproduced with the actual cleanup code in memory; one requires the browser reproduction below. No files were changed. I read neither another reviewer’s report nor the walk report.

1. **P1 — A cleared preview can hang on reload while another tab of it remains open.**

   **Steps:** In Chromium or Safari/WebKit, open `/Raptor/pr/5/` in two tabs. Open `/Raptor/pr/1/` and allow its cleanup to run. Reload one of the two preview-5 tabs, leaving the other open.

   **Failure:** The remaining tab holds preview 5’s documents database open. Deletion waits for that connection to close, but the documents code has no handler that closes it when deletion is requested. The reloaded tab’s database opening waits behind that deletion. Because application startup awaits the documents load, startup can remain stuck. No uploaded document is needed: ordinary startup opens the drawer.

   **Cause:** [dataspace.ts:134](/D:/rr/295-read/raptor-port/src/storage/dataspace.ts:134) discards the deletion request; [dataspace.ts:180](/D:/rr/295-read/raptor-port/src/storage/dataspace.ts:180) requests deletion and immediately consumes the marker. [docstore.ts:29](/D:/rr/295-read/raptor-port/src/storage/docstore.ts:29) keeps the connection without a `versionchange` close handler. The later open’s `onblocked` handler does not handle a deletion ahead of it in the request queue.

   **Fix:** Close cached document connections on `versionchange`, invalidate their cached connection promise, and prevent cleared tabs from reopening or writing until restarted. Make drawer deletion report completion or failure; retain the pending-reset marker until deletion succeeds. A blocked or failed reset must reach the existing startup failure/retry path rather than hang or silently continue.

   **Verification:** Source-traced; browser test **NOT RUN**.

2. **P2 — Consuming the marker lets an older tab put cleared records back into the replacement store.**

   **Steps:** Keep preview 5 open. Preview 1 clears it. Start another preview-5 tab: it consumes the marker and starts fresh. Then make a change in the original preview-5 tab and reload the fresh tab.

   **Failure:** The original tab still writes through its old storage view. Its saved records enter the replacement store, and the next reload keeps them because the marker has gone. The result can mix fresh demo records with records from before the reset.

   **Cause:** [dataspace.ts:181](/D:/rr/295-read/raptor-port/src/storage/dataspace.ts:181) removes the only reset evidence. The listener at [dataspace.ts:199](/D:/rr/295-read/raptor-port/src/storage/dataspace.ts:199) only refreshes cached key lists; it does not revoke old writers.

   **Fix:** Keep a durable reset generation for each preview. Capture it when a tab starts, and reject writes, removals and clears from a tab whose generation is obsolete, including document writes. Check at the write itself; a delayed storage event alone is insufficient. New tabs may share the new generation, but consuming a startup marker must not restore old tabs’ write access.

   **Verification:** **Reproduced in memory against the exported source.** The reloaded preview returned the stale record instead of an empty result.

3. **P2 — A failed marker write allows a partly restored store to survive reload.**

   **Steps:** Preview 1 clears preview 5 while writing the reset marker fails with a storage-quota error. An already-open preview-5 tab subsequently saves a record, after space becomes available. Reload preview 5.

   **Failure:** Its old records have been removed, but the later record remains. Without the marker, startup treats that partial store as ordinary saved data.

   **Cause:** [dataspace.ts:156](/D:/rr/295-read/raptor-port/src/storage/dataspace.ts:156) deletes records before recording the reset; line 158 swallows failure to record it. The function still reports the preview as cleared. Another tab can consume freed capacity between these operations.

   **Fix:** Make durable reset bookkeeping a prerequisite for destructive cleanup. Reserve its space when creating a preview store and update it during resets. If recording the reset fails, leave that preview intact and report/retry the failed cleanup; do not delete its drawer or claim success. Combine this with the writer-generation protection above.

   **Verification:** **Reproduced with quota-failure injection against the exported source.** The existing quota test checks that deletion happens, but never checks the subsequent save and reload.

The following complete tests reproduce findings 2 and 3. Run from `raptor-port` with Node 24 using `node --test <saved-test-file.mjs>`. Equivalent cases were run in memory and both failed; no test file was written here.

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

const code = stripTypeScriptTypes(
  readFileSync('src/storage/dataspace.ts', 'utf8'),
  { mode: 'transform' },
)
const { installDataSpace, clearOtherSpaces, CLEARED_MARK } =
  await import(
    'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
  )

function storage() {
  const m = new Map()
  return {
    get length() { return m.size },
    key(i) { return [...m.keys()][i] ?? null },
    getItem(k) { return m.get(k) ?? null },
    setItem(k, v) { m.set(k, String(v)) },
    removeItem(k) { m.delete(k) },
    clear() { m.clear() },
  }
}

function start(real) {
  const g = { localStorage: real }
  installDataSpace('pr-5', g)
  return g.localStorage
}

test('F2: an obsolete tab cannot repopulate the replacement store', async () => {
  const real = storage()
  const old = start(real)
  old.setItem('raptor:settings/rules', 'OLD')

  await clearOtherSpaces('pr-1', real, null)

  const fresh = start(real)
  fresh.setItem('raptor:settings/rules', 'DEMO')

  // A fixed implementation may refuse this obsolete writer.
  try { old.setItem('raptor:weeks/w1', 'STALE') } catch {}

  const reloaded = start(real)
  assert.equal(reloaded.getItem('raptor:weeks/w1'), null)
})

test('F3: marker failure preserves an intact store or resets it fully', async () => {
  const real = storage()
  const old = start(real)
  old.setItem('raptor:settings/rules', 'OLD')

  const set = real.setItem.bind(real)
  real.setItem = (k, v) => {
    if (k.startsWith(CLEARED_MARK)) {
      throw new DOMException('full', 'QuotaExceededError')
    }
    set(k, v)
  }
  try {
    await clearOtherSpaces('pr-1', real, null)
  } catch {
    // Refusing cleanup is safe if the original store remains intact.
  } finally {
    real.setItem = set
  }

  try { old.setItem('raptor:weeks/w1', 'HALF') } catch {}

  const reloaded = start(real)
  assert.ok(
    reloaded.getItem('raptor:settings/rules') === 'OLD' ||
    reloaded.getItem('raptor:weeks/w1') === null,
    'must preserve the intact store or reset fully, never keep HALF alone',
  )
})
```

The complete browser reproduction for finding 1 is below, **NOT RUN**. Run from `raptor-port` with Node 24 and the project’s Playwright browsers installed. It uses the actual two storage modules and isolated browser storage; it does not contact or modify the live site.

```js
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { chromium, webkit } from '@playwright/test'

function moduleUrl(file) {
  const code = stripTypeScriptTypes(
    readFileSync(file, 'utf8'), { mode: 'transform' },
  )
  return 'data:text/javascript;base64,' +
    Buffer.from(code).toString('base64')
}

const ds = moduleUrl('src/storage/dataspace.ts')
const docs = moduleUrl('src/storage/docstore.ts')

async function openDrawer(page) {
  await page.evaluate(async ({ ds, docs }) => {
    const space = await import(ds)
    space.installDataSpace('pr-5')
    const documents = await import(docs)
    window.drawer = documents.idbDocStore()
    await window.drawer.load()
    localStorage.setItem('raptor:settings/rules', 'OLD')
  }, { ds, docs })
}

for (const [name, engine] of Object.entries({ chromium, webkit })) {
  test(`F1: cleared preview reload finishes with a sibling tab open (${name})`,
    { timeout: 15000 }, async () => {
      const browser = await engine.launch()
      try {
        const context = await browser.newContext()
        await context.route('https://review.invalid/**', route =>
          route.fulfill({
            contentType: 'text/html',
            body: '<!doctype html><title>Storage reproduction</title>',
          }),
        )

        const old = await context.newPage()
        const reload = await context.newPage()
        const cleaner = await context.newPage()

        await old.goto('https://review.invalid/Raptor/pr/5/')
        await reload.goto('https://review.invalid/Raptor/pr/5/')
        await openDrawer(old)
        await openDrawer(reload)

        await cleaner.goto('https://review.invalid/Raptor/pr/1/')
        await cleaner.evaluate(async ds => {
          const space = await import(ds)
          const real = space.installDataSpace('pr-1')
          await space.clearOtherSpaces(
            'pr-1', real.localStorage, real.indexedDB,
          )
        }, ds)

        await reload.reload()
        await reload.evaluate(async ({ ds, docs }) => {
          const space = await import(ds)
          space.installDataSpace('pr-5')
          const documents = await import(docs)
          window.drawer = documents.idbDocStore()
          window.loadState = 'pending'
          void window.drawer.load().then(
            () => { window.loadState = 'loaded' },
            () => { window.loadState = 'failed' },
          )
        }, { ds, docs })

        // The old tab deliberately remains open.
        await reload.waitForFunction(
          () => window.loadState === 'loaded',
          null,
          { timeout: 3000 },
        )
      } finally {
        await browser.close()
      }
    })
}
```

Other conclusions from the five questions:

- **Name boundaries:** No main-site or current-preview deletion found. The colon boundary separates `pr-1` from `pr-12`; non-preview names are excluded. The in-memory isolation check passed. Without database enumeration, cleanup uses the known drawer name for previews discovered through their keys.
- **Reload timing:** Reloading before four seconds cancels that page’s pending cleanup timer; the new page schedules another. I found no separate defect in that timing. It does not solve the old-tab problems above.
- **Marker visibility:** Main-site scans can encounter the raw marker key, but the browser backend and legacy importer exclude it. The Leave War uses its own prefix; the Tracker receives filtered records. Preview storage views exclude the raw marker. The browser-backend and legacy-import checks passed.
- **Publishing:** No remaining pull-request lookup, obsolete `pull-requests: read` permission, closing-note handling, or direct `${{ }}` interpolation in shell bodies was found. Publish, notes-only removal and close select the expected operations. The accepted old-run limitation was not counted as a finding.
- **Tests:** I found no new behavioral test that is wholly hollow. However, the document tests prove only that deletion was requested, not that it finished. The quota test and single-restart test miss the failure sequences above.

**Checks:** Targeted in-memory checks only. The installed test suites, publishing integration tests and browser reproduction were not run; this export has no test dependencies.  
**Walk:** NOT DONE — read-only review, not a completed application bug check.  
**Rulings:** none this session.

**Tidiness:** The opening comment still says a space is “never cleared” and keeps its data while the link lives, contradicting the new behavior. Also remove the now-unnecessary `answers.pulls` fixture indirection and make its stub reject pull-request lookups directly. Filed here; nothing changed.


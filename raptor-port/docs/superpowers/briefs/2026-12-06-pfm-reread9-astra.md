_Saved by chat 296 from the reader's own file; read an exported copy of 6fa8a4d70._

GPT-6 Astra — blind code read of an exported copy, commit 6fa8a4d70.

One finding: the no-token safeguard prevents startup before the promised “Not saved” band can appear.

**F1 — P2: A preview refused at startup never reaches the failed-save handling described in the brief.**

Cause: `raptor-port/src/storage/dataspace.ts:82` rejects every write when the startup token is absent; lines 288–290 make that refusal permanent for the tab. A fresh preview has no storage-version record. Consequently:

1. `storage/boot.ts:38` calls `resetPreSchema`.
2. `storage/reset.ts:94` attempts to stamp the empty store.
3. Its write at line 73 rejects with `QuotaExceededError`.
4. Startup exits before the saver is created at `storage/boot.ts:52` and connected to the band at `main.tsx:42`.

The person therefore sees **“TALON could not load its data”** and **“Check the connection and try again.”** They cannot enter the preview. The button reloads the page; it is not the failed-save band’s Retry.

I reproduced the rejection using the actual storage modules. It still happens if room becomes available after installation but before startup reads the store. A fresh installation after room becomes available starts successfully.

**Failing test for the host:** add this inside the cleanup tests in `dataspace.test.ts`, using their existing `cappedStorage` helper and importing `bootStorage` and `chooseBackend` from `./boot`.

```ts
it('a token-refused preview reaches the saver promised by the guardrail', async () => {
  const real = cappedStorage(400)
  real.setItem('raptor:main', 'm'.repeat(389))

  const g: any = { localStorage: real }
  const installed = installDataSpace('pr-5', g)
  expect(installed.token()).toBeNull()

  // Isolate the lasting refusal from the physical quota.
  real.setItem('raptor:main', 'm'.repeat(89))

  await expect(
    bootStorage(
      chooseBackend({ MODE: 'production' }, '', g.localStorage),
    ),
  ).resolves.toHaveProperty('postman')
})
```

**Result:** the equivalent direct-module reproduction was RUN and rejected with `QuotaExceededError`. The Vitest form above was NOT RUN.

**Exact fix to deliver the brief’s stated behavior:**

1. Expose the latched no-token state to backend selection.
2. For that state alone, initialize a fresh, isolated in-memory store through the normal startup procedure.
3. Before startup queues its demo records, make that backend permanently reject subsequent writes with the quota error. Connect its saver to the existing band and Retry normally.
4. Keep documents in memory for this refused session too.
5. Preserve the prohibition on acquiring a token later and on scheduling cleanup. A reload creates a new instance and can start normally.

Test startup, the resulting failed-save band, repeated Retry, and successful reload after room becomes available. Do not remove the write guard to make startup pass.

**Other results**

- I found no additional main-data loss, cleanup-order failure, or interference with a newer tab of the same preview within the brief’s exclusions.
- Session storage remains independent of the token. Document database names remain confined to the preview.
- When connected directly to the saver, the refused backend correctly produces failed status and remains failed on Retry. The missing connection is startup.
- I executed 21 existing cleanup test bodies through a small in-memory Node assertion harness: all passed. Removing the refusal caused three changed cases to fail; removing the timer guard caused both source-checking tests to fail. These tests are not hollow against those removals.

This was a read-only code review, not a FULL check. Vitest and Chromium/WebKit walks were NOT RUN; dependencies were absent from the exported copy. No files changed.

Rulings: none this session.

Tidiness note for filing, not fixed: the two timer-guard regex assertions duplicate the same check. A behavioral startup test would add more protection than the duplicate.
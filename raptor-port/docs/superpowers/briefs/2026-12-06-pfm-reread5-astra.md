Codex (GPT-6): I read an exported copy of commit `471852dc9`, branch `claude/al-traffic-lines-268`.

**Result: changes needed.** Two findings: the timeout can silently disable document saving on a healthy connection, and one new test misses removal of the guard it should protect.

I read the supplied fix, all three named files, and the relevant startup and document-saving paths. No files changed. No other reader’s report was opened.

1. **High — a slow, healthy document drawer permanently loses saving for that session, including on the main link.**

   **Cause:** [docstore.ts:32](/D:/rr/295-read2/raptor-port/src/storage/docstore.ts:32) rejects after ten seconds. A later successful open cannot reverse that rejection. The rejected promise remains cached at line 58, and `docBoot` has already disconnected durable storage. Later uploads remain visible in memory but receive neither a durable write nor the failed-save warning.

   This timeout applies to the main link too. No other preview needs to have opened or cleared anything. Before this change, a healthy late open would eventually finish loading and saving documents.

   **Reproduced:** I exercised the actual document-store and document-cache modules with a controlled delayed open and a shortened injected deadline. After late success, an accepted PDF caused **zero durable writes**. The corresponding on-time control saved it.

   **Exact fix:** separate the startup waiting limit from the lifetime of the database connection. Keep late success recoverable; reconnect the document cache, load existing documents and persist pending uploads when it succeeds. Until persistence is available, uploads must retain a pending save or invoke the existing failed-save callback. Do not leave them silently memory-only. Keep the permanent shutdown after `versionchange` distinct from a temporary slow open.

   **Regression test:** add within the document-drawer test group, importing `vi`, `docBoot` and `docAdd`. This Vitest form is **NOT RUN** here; its equivalent was reproduced with Node against the actual modules.

   ```ts
   it('saves uploads after a healthy open exceeds the startup limit', async () => {
     vi.useFakeTimers()
     let req: any
     const writes: any[] = []
     ;(globalThis as any).indexedDB = {
       open() { return (req = {}) },
     }

     try {
       const boot = docBoot(idbDocStore())
       await vi.advanceTimersByTimeAsync(10_001)
       await boot

       req.result = {
         close() {},
         createObjectStore() {},
         transaction() {
           const tx: any = {}
           tx.objectStore = () => ({
             getAll() {
               const r: any = {}
               queueMicrotask(() => {
                 r.result = []
                 r.onsuccess?.()
               })
               return r
             },
             put(rec: any) {
               writes.push(rec)
               queueMicrotask(() => tx.oncomplete?.())
             },
           })
           return tx
         },
       }
       req.onsuccess()
       await vi.runAllTimersAsync()

       const added = docAdd(new Blob(['paper'], {
         type: 'application/pdf',
       }))
       await vi.runAllTimersAsync()

       expect(added.id).not.toBe('')
       expect(writes).toHaveLength(1) // currently 0
     } finally {
       await docBoot(null)
       delete (globalThis as any).indexedDB
       vi.useRealTimers()
     }
   })
   ```

2. **Medium — the closed-drawer test passes with its save guard removed.**

   **Cause:** the fake database’s `transaction()` at [dataspace.test.ts:337](/D:/rr/295-read2/raptor-port/src/storage/dataspace.test.ts:337) ignores whether `close()` was called. The test checks that no second open occurred, but does not check that no transaction or write occurred.

   **Reproduced:** I removed only `if (gone) return Promise.resolve()` from an in-memory copy of the module. Every assertion in the new test still passed, although the fake accepted a write through the closed connection. No source file was edited.

   **Exact fix:** make the fake reject transactions after closing, and assert that the later save attempts neither a transaction nor a write. Removing the production guard must then fail the test.

   This additional fixture check fails against the current fake:

   ```ts
   it('does not let the fake transact after closing', async () => {
     const f = fakeIdb()
     ;(globalThis as any).indexedDB = f.factory
     await idbDocStore().load()

     const db = f.dbs[0]
     db.close()

     expect(() => db.transaction('docs', 'readwrite'))
       .toThrow() // currently does not throw
   })
   ```

**Answers to the remaining brief questions**

- Ordinary same-preview starts and reloads preserved their data in focused checks. After clearing, an old tab could neither write, remove nor clear the fresh tab’s records. Main-link records remained untouched.
- The fallback without `indexedDB.databases()` deleted the known document drawer, including a preview represented only by its token. These were controlled storage checks, not Chromium or WebKit runs.
- Token initialization has two weaknesses at [dataspace.ts:190](/D:/rr/295-read2/raptor-port/src/storage/dataspace.ts:190): a failed token write can leave `null === null` authorizing writes; an initialization read exception leaves the default unconditional permission in place. Both reproduced with controlled storage faults. **I am not counting these as demonstrated application failures:** a persistently full store stops normal startup, and Retry reloads the page. The quota-recovery case needs a reachable application sequence; the transient-read case needs browser evidence.
- Reading the token back does not make simultaneous initialization atomic. I found no qualifying demonstration that the excluded millisecond race leaves an unloadable store, so I report no race finding.
- The timeout test catches removal of the timeout, but covers only a request that never answers. It misses successful completion after the deadline.

**Checks and limits:** focused Node checks used the exported source, transformed only in memory. The export has no installed test dependencies, so the Vitest suite was not run. Chromium, WebKit and physical iPhone checks were not run. This report is a code read, not approval of the complete bug check.

**Walk:** NOT DONE — narrow read-only review.  
**Rulings:** none this session.

**Tidiness note:** the token logic belongs with preview storage. The preview-motivated timeout now affects the shared document-opening path; make that policy explicit at the caller. I found no duplicate helper requiring a separate tidy-up. Nothing filed or changed in this read-only copy.
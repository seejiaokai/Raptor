/* THE DOCUMENT DRAWER (owner, 8 Sep 26 — "there is no persistence when I
   saved documents on medical"). The supporting photos and PDFs are far too
   big for the ~5 MB text seam every OTHER record shares (a couple of scans
   would overflow it and break ALL saving), so they get their own browser
   drawer: IndexedDB, which stores a Blob natively and has a much larger
   budget. This is the DURABLE half of the state/docs cache — that module's
   in-memory Map stays the synchronous read path the viewer needs in render,
   and this writes through so a reload finds the file still here.

   Per-browser, like everything else at this stage: a document saved here is
   NOT yet visible on another person's browser — that is the shared-database
   step. Fail-soft to match the storage seam: if the drawer will not open
   (private browsing, a locked-down profile), state/docs.docBoot leaves the
   store memory-only and documents behave session-only rather than crashing.

   APPEND-ONLY, like the cache it backs: nothing here deletes a stored file,
   because undo can resurrect the input it belongs to and must find its
   paperwork. Removing a file edits the RECORD's id list, never this store. */
import type { DocDurable, DocRec } from '../state/docs'

const DB_NAME = 'raptor-docs'
const STORE = 'docs'

/* how long start-up waits for the drawer before going on without it: an open queued behind a delete that cannot
   finish (a page of the same preview that cannot answer — one a phone keeps frozen in its back-forward cache, say)
   would otherwise hold the app on its loading claw for good (chat 295's re-reads of D3367, Astra F1 and Opus F1).
   Only start-up's WAIT is limited: the open itself goes on, so a drawer that is merely slow still opens — its files
   then load and every save made meanwhile goes through (the fix's re-read, Astra F1: a limit on the open itself left
   documents unsaved for the whole session on a slow but healthy phone, the main link included). */
export const OPEN_LIMIT_MS = 10000

/* load() gave up waiting: `late` is the same load, still going — state/docs.docBoot fills the cache from it */
export class DrawerSlow extends Error {
  constructor(readonly late: Promise<DocRec[]>) { super('the documents drawer is slow to open') }
}

function open(onGone: () => void): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('no indexedDB')); return }
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => { req.result.createObjectStore(STORE, { keyPath: 'id' }) }
    req.onsuccess = () => {
      const d = req.result
      /* another tab deletes this drawer (a preview link's clean-up, storage/dataspace.ts): let go at once, so the delete
         never waits on this tab, and never open it again in this page — a write after that would make a new, half
         drawer (D3367: the preview starts again from the demo data on its next reload) */
      d.onversionchange = () => { d.close(); onGone() }
      resolve(d)
    }
    req.onerror = () => reject(req.error)
    /* a profile that blocks storage can leave open() hanging on a blocked
       upgrade forever — surface it as a rejection so docBoot falls back */
    req.onblocked = () => reject(new Error('indexedDB blocked'))
  })
}

/* the real drawer. `db` is opened lazily and once — load() and every
   write-behind put() share it. Once another tab has deleted it, a put() is
   dropped: nothing more of this page is kept, as its other saves are not
   (storage/dataspace.ts, SpaceStorage's `live`). */
export function idbDocStore(limitMs = OPEN_LIMIT_MS): DocDurable {
  let dbp: Promise<IDBDatabase> | null = null
  let gone = false
  const db = () => (dbp ||= open(() => { gone = true }))
  return {
    load() {
      const all = db().then(d => new Promise<DocRec[]>((resolve, reject) => {
        const tx = d.transaction(STORE, 'readonly')
        const req = tx.objectStore(STORE).getAll()
        req.onsuccess = () => resolve((req.result || []) as DocRec[])
        req.onerror = () => reject(req.error)
      }))
      let timer: ReturnType<typeof setTimeout> | undefined
      const slow = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new DrawerSlow(all)), limitMs) })
      return Promise.race([all, slow]).finally(() => clearTimeout(timer))
    },
    /* Returns a promise that RESOLVES when the write is durably committed and
       REJECTS if the transaction errors or aborts (quota, locked profile) —
       observing tx.oncomplete/onerror, not just the request, so the outcome is
       actually known. state/docs stays fire-and-forget at the call site (it
       does not await) but can now surface a failed save instead of losing it
       silently. The file is already in the cache, so a failure only costs this
       file its reload survival, never the session. A save made while the
       drawer is still opening waits for it. */
    put(rec: DocRec) {
      if (gone) return Promise.resolve()
      return db().then(d => new Promise<void>((resolve, reject) => {
        if (gone) { resolve(); return }        // deleted by another tab while this save waited
        const tx = d.transaction(STORE, 'readwrite')
        tx.oncomplete = () => resolve()
        tx.onerror = tx.onabort = () => reject(tx.error || new Error('doc write failed'))
        try { tx.objectStore(STORE).put(rec) } catch (e) { reject(e) }
      }))
    },
  }
}

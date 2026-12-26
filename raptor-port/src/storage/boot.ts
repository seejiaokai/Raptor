/* THE GATE. The one place the app waits: loadAll, fill the whiteboard,
   start the postman, and only then may main.tsx run today's boot sequence
   and draw. A rejected loadAll boots nothing (main.tsx shows Retry). */
import type { Backend } from './backend'
import { Whiteboard } from './whiteboard'
import { Postman } from './postman'
import { MemoryBackend } from './memory'
import { BrowserBackend } from './browser'
import { resetEntry, wipeDue, resetPreSchema } from './reset'
import { refuseAhead, schemaOf } from './schema'
import { foldDue, runFold, targetFormat } from './fold'
import { docWritesWaiting } from '../state/docs'

export async function bootStorage(backend: Backend): Promise<{ wb: Whiteboard; postman: Postman }> {
  /* [ARCH-STACK-4] §22.2 — each step durable before the next.
     a. loadAll finishes an unfinished all-or-nothing group first; if it cannot,
        it overlays the group onto the snapshot and reports it as unfinished. */
  const snap = await backend.loadAll()
  /* [DB-READINESS] group A, phase 0 — a store written by a NEWER build is never touched: no wipe, no
     fold, no seed. The boot rejects and main.tsx asks for a reload (storage/schema.ts). */
  refuseAhead(schemaOf(snap), targetFormat())
  /* b. a version bump will wipe `inputs`/`weeks`/`leavewar`: FILTER the
        unfinished group to the collections the reset keeps and write that back
        as the journal BEFORE any reset removal runs — an interruption can then
        neither lose a preserved entry nor resurrect a reset one. A failed
        rewrite rejects the boot (the Retry screen), the old journal intact
        (§23.2). */
  const due = wipeDue(snap)
  const found = backend.unfinished()
  if (due && found) {
    const kept = found.filter(e => !resetEntry(e.collection,e.id))
    if (kept.length !== found.length) await backend.writeJournal(kept.length ? kept : null)
  }
  /* clear any pre-1A persisted scheduler data and stamp the schema version BEFORE
     the whiteboard fills or the postman attaches (ARCH-STACK 1A, Astra SID-05/07):
     an incompatible shape must never reach hydration, and the durable cleanup must
     go through the real backend, not the postman's queued writes. */
  /* c. the reset removals, then the version stamp */
  await resetPreSchema(backend, snap)
  /* c2. [DB-READINESS] group A, phase 0 (plan §2.6) — THE FOLD: a format-5 store under a build that
        can convert EVERY old record is turned into one row per thing, one converter's durable group at
        a time (the started mark first, the stamp at 6 last — the group-A final read, Fable F3), before
        the whiteboard fills. Its first group carries every entry of an unfinished group no converter
        replaces, so nothing is left for the postman to retry. A store too full to take the largest
        group stops the boot with StoreFullError, nothing written (storage/fold.ts). */
  let unfinished = backend.unfinished()
  if (foldDue(snap)) { await runFold(backend, snap, unfinished); unfinished = null }
  const wb = new Whiteboard()
  wb.fill(snap)
  /* d. the (filtered) unfinished group becomes the postman's first, FAILED,
        group: the status reads "failed" until it lands, and every later write
        merges over it, so the next journal is always a superset of it (§21.2) */
  const postman = new Postman(backend, { initialFailed: unfinished })
  postman.attach(wb)
  return { wb, postman }
}

/* the store as it is for reading, with every write refused as a full store refuses it (D1666 — ?savefail) — but only
   once the app has started (`armSaveFail`, called by main.tsx after the boot): the boot itself writes (the schema's
   stamp, a journal), and a refusal there would stop the app before its sign-in */
/* …AND ONLY ONCE THE BOOT'S OWN WRITES HAVE LANDED ([SAVEFAIL-SWITCH-SIGNIN], 5 Dec 26). The boot's writes do not land
   while it runs: the saver (storage/postman.ts) sends a group 300 ms after it is made, and on a browser that has never
   opened the app the boot's group is the whole first world. The switch was armed the moment the boot returned, so that
   group was refused: the saver read "failed" before anyone had signed in, and a sign-in — held while a change on the
   page has not saved (ui/Login.tsx, his D2205 M2) — waited for good at "Signing in…". No one's change was waiting;
   the switch had refused the app's own start. So, where the switch is on and main.tsx hands the saver over, whatever
   the boot queued is sent first and the refusal starts after it — "refuses every save" means every save a person
   makes, as D1666 meant it. Without the switch nothing is sent early and nothing changes (the flag is read by the
   refusing store alone). `saver` not handed in (a test of the store by itself): armed at once, as before. */
let saveFailArmed = false
let saveFailChosen = false
export function armSaveFail(saver?: { flush(): Promise<void> }): void {
  if (!saveFailChosen || !saver) { saveFailArmed = true; return }
  const arm = (): void => { saveFailArmed = true }
  void saver.flush().then(arm, arm)
}
function refusingWrites(store: Storage): Storage {
  const no = (write: () => void) => { if (saveFailArmed) throw new DOMException('Not saved: the ?savefail test switch is on', 'QuotaExceededError'); write() }
  return {
    get length() { return store.length },
    key: (i: number) => store.key(i),
    getItem: (k: string) => store.getItem(k),
    setItem: (k: string, v: string) => no(() => store.setItem(k, v)),
    removeItem: (k: string) => no(() => store.removeItem(k)),
    clear: () => no(() => store.clear()),
  } as Storage
}

/* WHETHER THIS BROWSER KEEPS ANYTHING (owner D1901, 8 Nov 26 — [TRK-NOSTORE-SAVED]). A built site whose browser refuses its
   storage runs on the memory store: the work is kept only while the page is open, and a reload loses it. Set by
   chooseBackend below, and read once by main.tsx, which raises the "Not kept" band on every page (ui/SaveStatus.tsx) and
   quietens the Tracker's corner (tracker/storage.js). The memory store chosen on purpose — `?fresh=1`, tests, the dev
   server — is not this: those are no browser's refusal, and nobody there is told so. */
let refused = false
export const storageRefused = (): boolean => refused

/* Which backend (spec §Backend choice): ?fresh=1 → Memory; tests or
   VITE_STORAGE=memory → Memory; `vite` dev → Memory unless
   VITE_STORAGE=browser; a built site → Browser, or Memory when browser
   storage cannot even be touched (locked-down / private browsing). */
export function chooseBackend(
  env: Record<string, any> = import.meta.env as any,
  search: string = typeof location !== 'undefined' ? location.search : '',
  ls?: Storage,
): Backend {
  refused = false
  if (/[?&]fresh=1(&|$)/.test(search)) return new MemoryBackend()
  if (env.MODE === 'test' || env.VITE_STORAGE === 'memory') return new MemoryBackend()
  if (env.DEV && env.VITE_STORAGE !== 'browser') return new MemoryBackend()
  /* THE TEST SWITCH `?nostore` (the agent's, 8 Nov 26, beside D1666's): a tab opened with it runs as a browser that
     refuses its storage does — the memory store, the "Not kept" band (D1901) — so the band can be seen on a phone whose
     browser keeps everything (an iPhone's private window keeps it too). Checked before the browser's store is touched, so
     no record is read or written, and it wins over `?savefail` (Astra's read, chat 28). It replaces the store of records
     only: the few view choices each screen keeps for its own browser (the Tracker's hidden bar, a panel's width) still use
     the browser's storage, as they fall back quietly where storage is truly refused. The link without it ends the test;
     nobody without it is touched. */
  if (/[?&]nostore(=[^&]*)?(&|$)/.test(search)) { refused = true; return new MemoryBackend() }
  try {
    const store = ls ?? localStorage
    void store.length
    /* THE TEST SWITCH `?savefail` (owner D1666, 5 Nov 26 — "Ok test switch"): a tab opened with it refuses every save, as a
       full or locked browser storage does, so the "Not saved" band, its Retry and the pass's "Not sent yet" (D1655, D1657,
       D1664) can be seen on a real phone. Reading still works, so the app opens on what is saved; Retry is refused again
       while the switch is on; the link without it ends the test. Like ?swdebug and ?kbdebug, nobody without it is touched. */
    if (/[?&]savefail(=[^&]*)?(&|$)/.test(search)) { saveFailChosen = true; return new BrowserBackend(refusingWrites(store)) }
    return new BrowserBackend(store)
  } catch (e) {
    refused = true
    return new MemoryBackend()
  }
}

/* Leaving the page. FLUSH FIRST: the Browser backend writes inside put()
   before its first await, so every letter still in its 300 ms coalesce wait
   lands synchronously here and a reload right after an edit keeps the edit
   (8 Sep 26 bug pass: it was lost, and on a phone SILENTLY — iOS Safari never
   fires beforeunload; pagehide and a hidden visibilitychange are what it does
   fire, so they flush too). Then, only if letters are still unsent (a backend
   that has failed, or a genuinely asynchronous one), ask the browser's "are
   you sure?" — the only UI the postman has besides the indicator. A letter
   merely in flight after the flush is on its way and must not prompt.
   A DOCUMENT'S WRITE IS ASKED FOR TOO (the two blind reads of the document fix,
   10 Dec 26): a photo or PDF goes to its own drawer, not through the postman
   (state/docs.ts), and nothing can flush it — so while one is still
   unconfirmed the same "are you sure?" is asked, or a reload kept the input
   and lost its file. A desktop's help only: a phone is never asked, which is
   why an upload behind a drawer still opening is also told at once there. */
export function guardUnload(postman: Postman, win: Window = window): void {
  const flush = () => { void postman.flush() }
  win.addEventListener('pagehide', flush)
  win.addEventListener('visibilitychange', () => { if (win.document.visibilityState === 'hidden') flush() })
  win.addEventListener('beforeunload', e => {
    flush()
    const s = postman.status
    if (s !== 'failed' && s !== 'unsaved' && !docWritesWaiting()) return
    e.preventDefault()
    e.returnValue = ''
  })
}

/* ---- THE SUPPORTING-DOCUMENT STORE (owner, 27 Aug 26) ---------------------
   A medical input (ATT C / ATT B / OML / HL / Upchit) does not go in without
   its supporting document; this is where the documents live.

   AN IN-MEMORY CACHE OVER A DURABLE DRAWER (owner, 8 Sep 26 — "there is no
   persistence when I saved documents on medical"). The Map below is the
   SYNCHRONOUS read path — the viewer reads docGet in render, so it cannot be
   async — and behind it sits a per-browser drawer (`durable`, wired by
   docBoot from main.tsx: IndexedDB on the built site, see storage/docstore).
   docAdd writes through to it and docBoot fills the cache back from it at
   boot, so a reload finds the file still here. Deliberately NOT on
   HOOKS.storeBackend: that seam is a ~5 MB JSON/localStorage budget that a
   couple of photos would overflow, breaking ALL saving — the wrong home for
   blobs, which is why documents get their own drawer. Until 8 Sep 26 the
   drawer was absent and the store was session-only; the storage seam then
   began saving the inputs (and their `docId`) while the blobs still vanished
   on reload, which is the gap this closes. A null drawer (dev, tests,
   ?fresh=1) keeps the old memory-only behaviour.

   The map is APPEND-ONLY: deleting an input does NOT revoke its document,
   because undo can resurrect the input (state/history.ts snapshots INPUTS
   wholesale) and it must find its paperwork still here. Input records carry
   only the `docId` string — never a blob, or every history snapshot would
   copy it.

   Object URLs are NOT minted here: the viewer mints one on open and revokes
   it on close, so nothing leaks per stored file. */
export type DocRec = { id: string, name: string, mime: string, size: number, blob: Blob }
/* the durable drawer behind the cache — implemented by storage/docstore for
   the built site, left null (memory-only) everywhere else */
import { SESSION } from './auth'
export interface DocDurable {
  load(): Promise<DocRec[]>
  /* resolves when the write is durably committed, rejects if it fails — so a
     failed save can be surfaced instead of lost silently (docAdd does not
     await it; it only listens for the rejection) */
  put(rec: DocRec): Promise<void>
}
const mem = new Map<string, { name: string, mime: string, size: number, blob: Blob }>()
export const docBackend: any = { impl: mem }
/* the key a person is known by here — a session's, or one about to start; null for none. Sign-out keeps who signed
   out by the same key (ui/logout.ts — T1 of chat 352's third read), so "the person who attached it" and "the person
   who signed out" are one test */
export const whoKey = (s: any): string | null => (s ? String(s.user ?? s.pid ?? '') : null)
/* who is signed in on this page now — null when nobody is (the sign-in screen); read when a late warning comes (docAdd) */
const whoIsIn = (): string | null => whoKey(SESSION)

let durable: DocDurable | null = null
/* how a failed durable write reaches the user (a toast, wired by main.tsx) —
   a dropped IndexedDB put (storage full or locked) is rare but must not be
   silent: the file works this session but won't survive a reload */
let onDurableError: ((rec: DocRec) => void) | null = null
/* a drawer was asked for and could not be opened — at once, or after a slow
   opening that then failed. `durable` is null from then on, exactly as when
   no drawer was ever wanted (dev, tests, ?fresh=1), so this is the only thing
   that tells the two apart: without it a file attached after the failure
   showed all session and was silently gone on reload, with nobody told */
let durableFailed = false
/* how long a write may stay unconfirmed before the person is told. A healthy
   write of even an 8 MB file lands in well under a second, so three seconds
   never fires on one. It was ten (the last blind reads, 10 Dec 26): a write
   held up behind another tab on a phone, followed by a reload, is untold for
   exactly the length of this wait — and putting the input's window away takes
   longer than three seconds, so by then the person has been told. */
export const DOC_PUT_LIMIT_MS = 3000
/* which docBoot call is the current one. A drawer's opening is awaited, so a
   second docBoot can finish while the first is still opening; what the first
   then answers — a failure or its files — belongs to a boot that is over, and
   changes nothing (the blind read of 10 Dec 26: an old failure threw away the
   healthy drawer that had replaced it). A count, not `durable === store`: the
   same drawer booted twice is still two boots. */
let bootCount = 0
/* start-up stopped waiting for the drawer and its opening has neither
   succeeded nor failed yet. A file attached now is queued behind that opening
   and may never land — and the wait below dies with the page, so a
   reload inside it lost the file with nothing said (the two blind reads of 10
   Dec 26). While this stands an upload is told at once; a phone gets no
   "Leave site?" to fall back on. */
let durableOpening = false
/* the current boot's writes neither confirmed nor yet warned about, and their
   waits: the leave-page guard holds the page while any is outstanding
   (storage/boot.ts guardUnload), sign-out and a failed page's Retry hold their
   reload (storage/savewait.ts), and a new boot drops them all — an old write
   is not the new boot's to count, to wait for or to warn about */
let writesWaiting = 0
const waits = new Set<ReturnType<typeof setTimeout>>()
export function docWritesWaiting(): number { return writesWaiting }
/* told the moment the count returns to nothing — a reload held back for a
   document write is owed, and no text save need ever come to wake it
   (storage/savewait.ts onSavesLanded). Returns the way to stop listening. */
const landed = new Set<() => void>()
export function onDocWritesLanded(fn: () => void): () => void {
  landed.add(fn)
  return () => { landed.delete(fn) }
}
function uncountWrite(): void {
  if (writesWaiting > 0) writesWaiting--
  if (!writesWaiting) [...landed].forEach(fn => fn())
}

/* Boot the durable drawer (main.tsx, browser backend only). Fill the cache
   from it so the viewer's synchronous docGet finds a reloaded file. A null
   store keeps memory-only. Fail-soft: a drawer whose load rejects leaves the
   store memory-only rather than blocking boot — the same posture the storage
   seam takes. (Ids are globally unique at mint, see newDocId, so boot needs
   no counter to advance — a fresh upload can never collide with a stored id.) */
export async function docBoot(store: DocDurable | null, onError?: (rec: DocRec) => void, onLate?: () => void): Promise<void> {
  durable = store
  onDurableError = onError || null
  /* every boot starts clean: an earlier drawer's failure says nothing about
     this one, and a null store is memory-only on purpose, never a failure */
  durableFailed = false
  durableOpening = false
  const boot = ++bootCount
  /* the boot before this one is over: its unconfirmed writes no longer hold
     the page and their waits go with them — the warning of one of them, were
     it to fire now, would arrive through a callback it was never given to */
  const held = writesWaiting
  writesWaiting = 0
  waits.forEach(w => clearTimeout(w))
  waits.clear()
  if (held) [...landed].forEach(fn => fn())
  if (!store) return
  let rows: DocRec[]
  try { rows = await store.load() }
  catch (e: any) {
    /* a later docBoot began while this drawer was opening: its failure is not
       the drawer now in use's, and must not take that one away. Its slow
       opening, if it has one, is still listened to — to nothing — or that
       opening failing later would be a rejection nobody handles */
    if (boot !== bootCount) {
      if (e && e.late && typeof e.late.then === 'function') e.late.then(undefined, () => {})
      return
    }
    /* the drawer is only slow (storage/docstore.ts DrawerSlow — start-up stopped waiting): boot goes on, saves wait
       for it and go through, and its files fill the cache the moment it opens — never left memory-only for a slow
       but healthy drawer (chat 295's fix re-read, Astra F1). Gone for good once that load fails too. */
    const late = e && e.late && typeof e.late.then === 'function' ? e.late as Promise<DocRec[]> : null
    if (!late) { durable = null; durableFailed = true; return }
    /* once filled, the screens are told (`onLate`, the app's notify, wired by boot.ts — this file cannot import the
       store): a document window already open on "No document on file" shows the file (the third short re-read, chat
       296: Astra F2). A drawer replaced meanwhile (a later docBoot) fills and tells nothing — asked by the boot's
       number, as above, not by which drawer: the same drawer started twice is two boots, and the first one's late
       answer took the second's drawer away or filled its cache (the two blind reads of 10 Dec 26). */
    durableOpening = true
    late.then(
      r => { if (boot !== bootCount) return; durableOpening = false; fill(r, false); onLate?.() },
      () => { if (boot !== bootCount) return; durableOpening = false; durable = null; durableFailed = true },
    )
    return
  }
  /* …and nor do its files overwrite what the later boot put in the cache */
  if (boot !== bootCount) return
  fill(rows, true)
}

/* the drawer's files into the cache. Late (after start-up), a file this session already holds under the same id is
   kept as it is. */
function fill(rows: DocRec[], overwrite: boolean): void {
  for (const r of rows) {
    /* harden the read like the seam's hydrate does: a corrupt row must not
       reach the viewer, where createObjectURL(non-Blob) throws */
    if (!r || typeof r.id !== 'string' || !(r.blob instanceof Blob)) continue
    if (!overwrite && docBackend.impl.has(r.id)) continue
    docBackend.impl.set(r.id, { name: r.name, mime: r.mime, size: r.size, blob: r.blob })
  }
}

/* accepted uploads: photos and PDFs, capped so one fat scan cannot eat the
   session's memory. The limit is stated in the refusal, per the
   missing-input doctrine (a default or a bound the user can see). */
export const DOC_MAX = 8 * 1024 * 1024
export const docAccepts = (mime: any) => /^image\//.test(String(mime || '')) || String(mime || '') === 'application/pdf'

/* A GLOBALLY-UNIQUE id — never a per-context counter. Two tabs of one browser
   share ONE drawer, and at the shared-database stage two PEOPLE share one file
   store; a sequential `doc1, doc2 …` (reset to 0 every boot) lets any two of
   them mint the SAME id for DIFFERENT files, so the second blob overwrites the
   first under that key and an input then resolves to the WRONG person's
   medical document — a corrupt cross-reference, not a clean overwrite. A random
   id cannot collide across minters. The `doc-` prefix keeps it recognisable;
   the id is opaque everywhere (rowDocIds/docFields carry it as a string), and
   legacy `doc<N>` ids still resolve unchanged. */
function newDocId(): string {
  const c: any = typeof globalThis !== 'undefined' ? (globalThis as any).crypto : undefined
  if (c && typeof c.randomUUID === 'function') return 'doc-' + c.randomUUID()
  return 'doc-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 0xffffffff).toString(36)
}
/* store one file; returns the id the input record carries, or '' with a
   toastable reason in `why` when refused */
/* `quiet` is the demo seed's (state/store.ts): its certificates are stored
   and written through like any file, but nobody attached them, so they never
   raise the warning, keep no wait and never hold the page — on a first start
   with the drawer failed or slow the first screen showed "Couldn't save that
   document" to a person who had attached nothing (the fresh read, 10 Dec 26) */
/* `onLost` and `track` are one pick's (docPick, below): `onLost` stands in for the boot's warning for this upload, and
   `track` is handed this upload's wait, so the pick can say every file of it in one note */
export type DocUpload = { id: string, name: string, unsure: () => boolean, hush: () => void, onSettle: (cb: () => void) => void }
type DocFile = Blob & { name?: string }
type AddOptions = { quiet?: boolean, onLost?: (rec: DocRec, why?: 'late' | 'refused') => void, track?: (u: DocUpload) => void }
function fileProblem(file: DocFile): string {
  if (!file) return 'No file was chosen'
  if (!docAccepts(file.type)) return 'That file is not a photo or a PDF'
  if (+file.size > DOC_MAX) return 'That file is over 8 MB — attach a smaller photo or PDF'
  return ''
}
export function docAdd(file: DocFile, opts?: AddOptions): { id: string, why: string } {
  return saveFile(file, opts)
}
function saveFile(file: DocFile, opts?: AddOptions, previewId?: string): { id: string, why: string } {
  const why = fileProblem(file)
  if (why) return { id: '', why }
  const id = previewId ?? newDocId()
  const rec = { name: String(file.name || 'document'), mime: String(file.type), size: +file.size, blob: file as Blob }
  docBackend.impl.set(id, rec)
  const quiet = !!(opts && opts.quiet)
  /* write through to the durable drawer so a reload keeps it — no-op when
     memory-only (dev/tests/?fresh). Fire-and-forget (not awaited), but a
     REJECTION is surfaced: a dropped write (storage full/locked) tells the
     user instead of vanishing. A synchronous throw is treated the same. */
  if (durable) {
    const dr: DocRec = { id, ...rec }
    /* one warning an upload at most: the wait below and a later rejection
       can both arrive for the same save */
    let told = false
    /* the warning belongs to the boot this upload was made under: its own
       callback, and nothing at all once a later boot has begun — read at the
       moment of the warning, an old write warned through the next boot's */
    const boot = bootCount, tell = (opts && opts.onLost) || onDurableError
    /* this write's wait and its place in the count, both given up together and
       once only — when it lands, when it is refused, or when the person has
       been told: a write still counted after its warning held "Leave site?"
       and the sign-out's reload for the rest of the visit, and one that lands
       after that must not take a second one off (the last blind reads, 10 Dec
       26). A later boot has already zeroed the count, so its old writes take
       nothing off. */
    let wait: ReturnType<typeof setTimeout> | null = null, counted = false
    /* its pick's callbacks for the moment this write settles, kept, refused or late — run BEFORE the write is let go, so
       a note the pick held for it is said while a sign-out still waits on the write (N1 of chat 351's fix read, D3459) */
    const settled: (() => void)[] = []
    const done = () => {
      if (wait) { clearTimeout(wait); waits.delete(wait); wait = null }
      if (!counted) return
      counted = false
      try { for (const cb of settled.splice(0)) cb() }
      finally { if (boot === bootCount) uncountWrite() }
    }
    /* the warning FIRST, the release after (Astra's re-read, 10 Dec 26): taking
       the write off the count can wake a reload that was only waiting for it
       (the sign-out's — storage/savewait.ts onSavesLanded), and released first
       the page reloaded before the warning was said. Released all the same if
       the warning itself throws, or the count would hold the page for good. */
    /* …and to the PERSON who attached it (his D3459; chat 345's walk, W5-7, 11 Dec 26): told to him, or on the sign-in
       screen while nobody is signed in (sign-out's reload waits for it — ui/logout.ts), never to someone else who signed
       in on this page before it came — the next person at this computer never reads of a file not theirs */
    const by = whoIsIn()
    /* why it is told: 'late' — unconfirmed after the wait; 'refused' — the drawer said no (a pick says the other files
       still unconfirmed only with a late one — R8 of chat 346's reads) */
    const fail = (why: 'late' | 'refused' = 'refused') => {
      try {
        if (!told && boot === bootCount) { told = true; const now = whoIsIn(); if (tell && (now === null || now === by)) tell(dr, why) }
      } finally { done() }
    }
    try {
      const p = durable.put(dr)
      /* the quiet add listens only so a refused write is not an unhandled one */
      if (quiet) { if (p && typeof p.then === 'function') p.then(undefined, () => {}) }
      else if (p && typeof p.then === 'function') {
        /* a drawer that never answers at all (start-up stopped waiting, its
           opening never settles) leaves this write neither done nor failed,
           for ever — so an unconfirmed save is told too, not only a refused
           one. Cleared the moment the write settles, so a healthy save leaves
           no timer behind; a write that lands after the warning says nothing
           more (the warning said "may not", and early beats silent). */
        wait = setTimeout(() => fail('late'), DOC_PUT_LIMIT_MS)
        waits.add(wait)
        counted = true
        writesWaiting++
        /* its pick may say it with another file's warning, a moment early: told then, still counted until it settles */
        if (opts && opts.track) opts.track({ id, name: rec.name, unsure: () => counted && !told, hush: () => { told = true }, onSettle: cb => { if (counted) settled.push(cb) } })
        p.then(done, () => fail('refused'))
      }
    } catch { if (!quiet) fail() }
    /* queued behind a drawer that has not opened: told now, not after the
       wait (durableOpening, above) — and so neither waited for nor counted;
       a later refusal then says nothing more for this upload */
    if (durableOpening && !quiet) fail('late')
  } else if (durableFailed && !quiet) {
    /* the drawer never opened, so there is nothing to write to: this file
       lives in memory only and will not survive a reload. Say so through the
       same warning a dropped write raises, once for this upload — silent
       only when memory-only was asked for (docBoot(null)) */
    const t = (opts && opts.onLost) || onDurableError
    if (t) t({ id, ...rec })
  }
  return { id, why: '' }
}

/* ---- THE WARNING'S WORDS, AND ONE PICK, ONE NOTE ([DOC-WARNING-WORDS] — his D3457, D3458, D3463, 9 Dec 26; the look
   page https://claude.ai/artifact/5v5LeoNNFBEnQgHZudARYz, A1 and B1; the words an Opus draft reviewed by a fresh Fable,
   D2441: docs/superpowers/briefs/2026-12-09-hosting-trial-fixreads/words/) ----
   A file the browser could not keep is said in his words — never "your browser storage may be full", which can lead a
   person to clear the site's data and wipe everything the app keeps in that browser (D3458). The lead "Couldn't save that
   document:" stays whatever follows: the note's bold lead is cut at its first colon (ui/toast.ts blockedParts), and the
   demo seed's quiet check reads it. Alone, "it"; beside a refusal, or for two files, each file by name. */
export function docWarning(names: readonly string[]): string {
  const lead = "Couldn't save that document:"
  if (!names.length) return `${lead} it may be gone after a reload. Keep your own copy.`
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
  return `${lead} ${list} may be gone after a reload. Keep your own ${names.length > 1 ? 'copies' : 'copy'}.`
}
/* a refusal said beside the warning names its file ("photo2.jpg is over 8 MB — …"); said alone it keeps "That file" */
const namedWhy = (name: string, why: string) => (why.startsWith('That file ') ? `${name} ${why.slice('That file '.length)}` : `${name}: ${why}`)
/* SEVERAL FILES PICKED AT ONCE (the one Document button — ui/InputWindow.tsx DocField): each stored as docAdd stores it;
   what the pick says is said as ONE note (D3457, D3463). A file not kept and a file refused: one grey note, the warning
   first, then the refusal, each naming its file. Two files not kept: said once, both named. A warning that comes late — a
   write refused, or unconfirmed after DOC_PUT_LIMIT_MS — still leads and still carries the pick's refusals (the refusal
   said at once on its own would otherwise be replaced: Fable's view of 9 Dec 26); with a warning that came because its
   wait ran out, any other file of the pick still unconfirmed is said in the same note and not again (started in the same
   instant, its own wait is up within moments). A refused write waits while another file of the pick is still unsettled,
   then the pick says once: every file lost, by name, and never a file then kept (R8 of chat 346's reads; N1 of chat
   351's fix read — said alone at once, two files both lost were each said as "it"). A file lost AT ONCE — the drawer
   never opened, or still opening, or its write thrown at the pick itself — waits the same way (U4 of chat 352's
   fourth read; this header had told only of refusals waiting — chat 353's fifth read): said at the pick's end where
   no other write of the pick is still on its way, else with the others when the last of them settles or reaches its
   limit, up to DOC_PUT_LIMIT_MS later. Said inside the write's own warning, before the write is let go: a sign-out waiting on it reads
   the note's time on screen as it wakes (ui/logout.ts, D3459). A pick with nothing lost says each refusal as it always did.
   Returns the ids stored, in the pick's order. */
type Say = (msg: string, kind: 'blocked' | 'warn') => void
export function docPick(files: readonly File[], say: Say): string[] {
  return savePick(files, say)
}
function savePick(files: readonly File[], say: Say, previewIds?: readonly string[]): string[] {
  const ids: string[] = [], bare: string[] = [], refused: string[] = []
  const ups: DocUpload[] = []
  let picking = true
  const note = (names: readonly string[]) => [docWarning(names.length > 1 || refused.length ? names : []), ...refused].join(' · ')
  /* the files of this pick lost or unconfirmed and not yet said: a refusal waits while another file of the pick is still
     unsettled, so two files lost are said once, both named (D3463) — and a file then kept is never named (R8). N1 of
     chat 351's fix read. */
  /* Kept by file ID, not by name (S2 of chat 352's fix read; T4 of its third): two files of one pick can share a name —
     an iPhone's photo picks do — and kept by name, one of them refused and the other kept were said as two files
     lost, and two of one name lost at the pick itself as one, "it". */
  /* ONE COLLECTION FOR THE WHOLE PICK (U4 of chat 352's fourth read — Astra's finding 2, T4's twin). The files lost
     during the pick itself — the drawer never opened, or still opening, or the write thrown at once — were kept
     apart and said at the pick's end, so with another file of the pick lost LATER there were two notes, each "it",
     neither naming both. They are held here with the rest, and said with them: once, in the pick's order, when the
     pick's last write has settled or reached its limit — at the pick's end where none is still on its way. */
  const held = new Map<string, string>()
  /* WHO PICKED, AND UNDER WHICH DOCUMENT DRAWER (S1 of chat 352's fix read — all four readers). A held refusal is said
     later, from ANOTHER file's settling, which no check of docAdd's covers: the next person, signed in on this page
     meanwhile (a text save failed — D2205's path lets him in), was told of the last person's file. His D3459: the next
     person never reads of a file not theirs. So what is held is said by the rule a file's own warning keeps (docAdd's
     `fail`): only while this pick's boot is still the current one, and only to the person who picked or with nobody
     signed in (the sign-in screen). Otherwise it is dropped, unsaid. The one place the held names are said — both the
     settle callback and a later file's own warning come here. Each upload's waiting count is docAdd's to let go, once,
     whatever happens here. */
  const by = whoIsIn(), boot = bootCount
  const mine = () => { const now = whoIsIn(); return boot === bootCount && (now === null || now === by) }
  const sayNames = () => {
    /* the held files in the pick's order (`ids`, below — a file lost at the pick itself has no upload to track, U4),
       each once for its own id; one not among them (none today) last */
    const inPick = new Set(ids)
    const names = [...ids.filter(id => held.has(id)).map(id => held.get(id)!), ...[...held].filter(([id]) => !inPick.has(id)).map(([, name]) => name)]
    held.clear()
    if (mine()) say(note(names), 'blocked')
  }
  const sayHeld = () => {
    if (!held.size) return
    if (!mine()) { held.clear(); return }
    if (ups.some(u => u.unsure())) return
    sayNames()
  }
  const onLost = (rec: DocRec, why: 'late' | 'refused' = 'refused') => {
    held.set(rec.id, rec.name)
    /* lost during the pick itself: held, and said at the pick's end or with the pick's later files (below — U4) */
    if (picking) return
    if (why === 'late') {
      /* its wait ran out: the pick's other files still unconfirmed are said with it, and not again */
      for (const u of ups) if (u.id !== rec.id && u.unsure()) { u.hush(); held.set(u.id, u.name) }
    } else {
      const rest = ups.filter(u => u.id !== rec.id && u.unsure())
      if (rest.length) { for (const u of rest) u.onSettle(sayHeld); return }
    }
    sayNames()
  }
  try {
    for (const [i, f] of files.entries()) {
      const { id, why } = saveFile(f, { onLost, track: u => { ups.push(u) } }, previewIds?.[i])
      if (!id) { bare.push(why); refused.push(namedWhy(String((f && f.name) || 'document'), why)); continue }
      ids.push(id)
    }
  } finally { picking = false }
  if (held.size) {
    /* files lost at the pick itself: said now where no other write of the pick is still on its way — else when the
       last of those settles or reaches its limit, inside that write's own settling, before it is let go (U4; N1) */
    const rest = ups.filter(u => u.unsure())
    if (rest.length) for (const u of rest) u.onSettle(sayHeld)
    else sayNames()
  }
  else bare.forEach(m => say(m, 'warn'))
  return ids
}
// A refused bid's window can show a picked file before it knows which record
// will use it. Only files actually attached go to the append-only Undo store.
const previews = new Map<string, DocRec & { blob: File }>()
export function draftDocuments() {
  const picks = new Map<string[], Say>()
  function pick(files: readonly File[], say: Say): string[] {
    const ids: string[] = []
    for (const file of files) {
      const why = fileProblem(file)
      if (why) { say(why, 'warn'); continue }
      const id = newDocId()
      previews.set(id, { id, name: file.name || 'document', mime: file.type, size: file.size, blob: file })
      ids.push(id)
    }
    if (ids.length) picks.set(ids, say)
    return ids
  }
  function keep(used: readonly string[]) {
    const attached = new Set(used)
    for (const [ids, say] of picks) {
      const saved: string[] = [], files: File[] = []
      for (const id of ids) {
        const preview = previews.get(id)
        if (!preview || !attached.has(id)) continue
        saved.push(id)
        files.push(preview.blob)
      }
      if (!saved.length) continue
      savePick(files, say, saved)
      for (const id of saved) previews.delete(id)
    }
  }
  function discard() {
    for (const ids of picks.keys()) for (const id of ids) previews.delete(id)
    picks.clear()
  }
  return { pick, keep, discard }
}
export function docGet(id: any) { return (id && (docBackend.impl.get(String(id)) || previews.get(String(id)))) || null }
export function docHas(id: any) { return !!docGet(id) }

/* ---- SEVERAL FILES ON ONE ENTRY (owner, 1 Sep 26 — "upload several files
   into a single entry and delete or reupload") ----------------------------
   A record carries `docId` = the FIRST file, exactly as it always has (so
   the Leave-War retain, demoseed, the Inputs-page paperclip and every old
   test keep reading it), plus `docIds` = the full list, present only when
   there is more than one. The pair is minted ONLY by docFields and read
   ONLY through rowDocIds, so the two fields cannot drift apart — no other
   code writes either. Deleting a file edits the RECORD's list; the store
   above stays append-only, because undo can resurrect the record and must
   find its paperwork still here. */
export function rowDocIds(r: any): string[] {
  if (!r) return []
  if (Array.isArray(r.docIds) && r.docIds.length) return r.docIds.map(String)
  return r.docId ? [String(r.docId)] : []
}
export function docFields(ids: any): { docId?: string, docIds?: string[] } {
  const a = (Array.isArray(ids) ? ids : []).map(String).filter(Boolean)
  if (!a.length) return {}
  return a.length === 1 ? { docId: a[0] } : { docId: a[0], docIds: [...a] }
}

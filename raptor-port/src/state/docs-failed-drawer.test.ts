/* Astra's claim from the hosting trial's walk design (9 Dec 26, the combined list's claim 1): when the per-browser
   document drawer fails to open, a later upload is shown from memory, never written, and NO warning fires — so the
   file is gone after a reload and nobody was told. Written as tests that fail before the fix (bug-check order §4). */
import { describe, expect, it, afterAll, afterEach, vi } from 'vitest'
import { DOC_PUT_LIMIT_MS, docAdd, docBoot, docGet, docWritesWaiting } from './docs'
import type { DocDurable, DocRec } from './docs'
import * as auth from './auth'

const png = () => new Blob([new Uint8Array(4)], { type: 'image/png' }) as any

/* a drawer that can never open */
const broken = (): DocDurable => ({ load: () => Promise.reject(new Error('no drawer')), put: () => Promise.resolve() })
/* a drawer whose opening is slow, then fails for good (storage/docstore.ts's DrawerSlow shape: `late`) */
function slowThenBroken(): { d: DocDurable, fail: () => void } {
  let fail!: () => void
  const late = new Promise<DocRec[]>((_, rej) => { fail = () => rej(new Error('gone')) })
  late.catch(() => {})
  const d: DocDurable = { load: () => Promise.reject(Object.assign(new Error('slow'), { late })), put: () => Promise.resolve() }
  return { d, fail: () => fail() }
}

describe('a new document when the drawer failed to open (Astra, hosting trial)', () => {
  afterAll(async () => { await docBoot(null) })

  it('warns once for an upload after the drawer failed at start-up', async () => {
    const warned: DocRec[] = []
    await docBoot(broken(), r => { warned.push(r) })
    const { id } = docAdd(png())
    expect(docGet(id), 'the file still shows this session').not.toBeNull()
    expect(warned.map(r => r.id), 'the person is told it will not be kept').toEqual([id])
  })

  it('warns for an upload after a slow drawer finally failed', async () => {
    const warned: DocRec[] = []
    const { d, fail } = slowThenBroken()
    await docBoot(d, r => { warned.push(r) })
    fail()
    await new Promise(r => setTimeout(r, 0))
    const { id } = docAdd(png())
    expect(warned.map(r => r.id)).toEqual([id])
  })

  it('stays silent, and saves, when a slow drawer opens late after all', async () => {
    const warned: DocRec[] = []
    const put: string[] = []
    let open!: (rows: DocRec[]) => void
    const late = new Promise<DocRec[]>(res => { open = res })
    const d: DocDurable = {
      load: () => Promise.reject(Object.assign(new Error('slow'), { late })),
      put: r => { put.push(r.id); return Promise.resolve() },
    }
    await docBoot(d, r => { warned.push(r) })
    open([])
    await new Promise(r => setTimeout(r, 0))
    const { id } = docAdd(png())
    expect(put, 'the file is written to the drawer').toEqual([id])
    expect(warned).toEqual([])
  })

  it('a failed drawer is forgotten by the next start: a working drawer saves in silence', async () => {
    const warned: DocRec[] = []
    const put: string[] = []
    await docBoot(broken(), r => { warned.push(r) })
    await docBoot({ load: () => Promise.resolve([]), put: r => { put.push(r.id); return Promise.resolve() } }, r => { warned.push(r) })
    const { id } = docAdd(png())
    expect(put).toEqual([id])
    expect(warned).toEqual([])
  })

  it('a slow drawer replaced before it fails does not mark the new one failed', async () => {
    const warned: DocRec[] = []
    const { d, fail } = slowThenBroken()
    await docBoot(d, r => { warned.push(r) })
    await docBoot(null, r => { warned.push(r) })
    fail()
    await new Promise(r => setTimeout(r, 0))
    docAdd(png())
    expect(warned).toEqual([])
  })

  /* the walk's find (9 Dec 26): a drawer that never answers at all. Start-up stops waiting (DrawerSlow, a `late`
     that never settles), the drawer stays in place as slow-but-healthy, and a save into it neither completes nor
     fails — so nothing ever warned, and the file was gone after a reload. */
  describe('a save the drawer never confirms', () => {
    afterEach(() => { vi.useRealTimers() })

    /* an OPEN drawer with a put the test settles by hand (or never). Until round 4 this was a drawer whose opening
       never settles; an upload behind one of those is now told at once (the round 4 group below), so the wait's own
       cases — nothing before the limit, once at it — are held on a drawer that opened and then stopped answering. */
    function silent(put: () => Promise<void>): DocDurable {
      return { load: () => Promise.resolve([]), put }
    }

    it('warns once when the save is still unconfirmed after the limit', async () => {
      vi.useFakeTimers()
      const warned: DocRec[] = []
      await docBoot(silent(() => new Promise<void>(() => {})), r => { warned.push(r) })
      const { id } = docAdd(png())
      expect(warned, 'not before the limit').toEqual([])
      await vi.advanceTimersByTimeAsync(60_000)
      expect(warned.map(r => r.id), 'the person is told it may not be kept').toEqual([id])
    })

    it('stays silent when the save completes within the limit, and leaves no timer behind', async () => {
      vi.useFakeTimers()
      const warned: DocRec[] = []
      await docBoot(silent(() => new Promise<void>(res => { setTimeout(res, 1000) })), r => { warned.push(r) })
      docAdd(png())
      await vi.advanceTimersByTimeAsync(1000)
      expect(vi.getTimerCount(), 'the wait is cleared once the save settles').toBe(0)
      await vi.advanceTimersByTimeAsync(60_000)
      expect(warned).toEqual([])
    })

    it('does not warn a second time when the save fails after the limit already warned', async () => {
      vi.useFakeTimers()
      const warned: DocRec[] = []
      let fail!: () => void
      await docBoot(silent(() => new Promise<void>((_, rej) => { fail = () => rej(new Error('gone')) })), r => { warned.push(r) })
      const { id } = docAdd(png())
      await vi.advanceTimersByTimeAsync(60_000)
      fail()
      await vi.advanceTimersByTimeAsync(0)
      expect(warned.map(r => r.id)).toEqual([id])
    })

    it('still warns once, at once, when the save fails before the limit', async () => {
      vi.useFakeTimers()
      const warned: DocRec[] = []
      await docBoot(silent(() => Promise.reject(new Error('full'))), r => { warned.push(r) })
      const { id } = docAdd(png())
      await vi.advanceTimersByTimeAsync(0)
      expect(warned.map(r => r.id)).toEqual([id])
      expect(vi.getTimerCount()).toBe(0)
      await vi.advanceTimersByTimeAsync(60_000)
      expect(warned.map(r => r.id)).toEqual([id])
    })
  })

  /* the blind read of the fix (10 Dec 26): what an EARLIER start-up's drawer does after a later one has replaced it
     must change nothing — not the drawer in use, not the failed state, not the files in memory. */
  describe('an earlier drawer answering after a later one replaced it', () => {
    const flush = () => new Promise(r => setTimeout(r, 0))
    const row = (id: string): DocRec => ({ id, name: 'old.png', mime: 'image/png', size: 4, blob: png() })

    it('its opening failing late leaves the new drawer in use: the upload is saved, no warning', async () => {
      const warned: DocRec[] = []
      const put: string[] = []
      let failA!: () => void
      const a: DocDurable = { load: () => new Promise<DocRec[]>((_, rej) => { failA = () => rej(new Error('no drawer')) }), put: () => Promise.resolve() }
      const b: DocDurable = { load: () => Promise.resolve([]), put: r => { put.push(r.id); return Promise.resolve() } }
      const first = docBoot(a, r => { warned.push(r) })
      await docBoot(b, r => { warned.push(r) })
      failA()
      await first
      await flush()
      const { id } = docAdd(png())
      expect(put, 'written to the drawer in use').toEqual([id])
      expect(warned).toEqual([])
    })

    it('its opening succeeding late puts none of its files in memory', async () => {
      let openA!: (rows: DocRec[]) => void
      const a: DocDurable = { load: () => new Promise<DocRec[]>(res => { openA = res }), put: () => Promise.resolve() }
      const first = docBoot(a)
      await docBoot(null)
      openA([row('doc-earlier-boot-start')])
      await first
      await flush()
      expect(docGet('doc-earlier-boot-start')).toBeNull()
    })

    it('a slow one opening late after all puts none of its files in memory either', async () => {
      let openLate!: (rows: DocRec[]) => void
      const late = new Promise<DocRec[]>(res => { openLate = res })
      const a: DocDurable = { load: () => Promise.reject(Object.assign(new Error('slow'), { late })), put: () => Promise.resolve() }
      let told = 0
      await docBoot(a, undefined, () => { told++ })
      await docBoot(null)
      openLate([row('doc-earlier-boot-late')])
      await flush()
      expect(docGet('doc-earlier-boot-late')).toBeNull()
      expect(told, 'and the screens are not told').toBe(0)
    })
  })

  /* the two blind reads of the finished fix (10 Dec 26). */
  describe('round 4: the drawer still opening, the same drawer started twice, a write from an earlier start, the demo', () => {
    afterEach(() => { vi.useRealTimers() })
    const flush = () => new Promise(r => setTimeout(r, 0))
    const row = (id: string): DocRec => ({ id, name: 'old.png', mime: 'image/png', size: 4, blob: png() })
    /* a drawer start-up stopped waiting for: its opening is settled by the test, or never */
    function opening(put: () => Promise<void> = () => new Promise<void>(() => {})) {
      let open!: (rows: DocRec[]) => void, fail!: () => void
      const late = new Promise<DocRec[]>((res, rej) => { open = res; fail = () => rej(new Error('gone')) })
      late.catch(() => {})
      const d: DocDurable = { load: () => Promise.reject(Object.assign(new Error('slow'), { late })), put }
      return { d, open: (rows: DocRec[] = []) => open(rows), fail: () => fail() }
    }
    /* a drawer that opened at once */
    const opened = (put: () => Promise<void>): DocDurable => ({ load: () => Promise.resolve([]), put })

    /* (a) a reload inside the ten seconds lost the file with nothing said: the wait died with the page */
    it('an upload while the drawer is still opening warns at once, before any wait', async () => {
      vi.useFakeTimers()
      const warned: DocRec[] = []
      await docBoot(opening().d, r => { warned.push(r) })
      const { id } = docAdd(png())
      expect(warned.map(r => r.id), 'told at once').toEqual([id])
      await vi.advanceTimersByTimeAsync(60_000)
      expect(warned.map(r => r.id), 'and only once').toEqual([id])
    })

    it('once the drawer has opened after all, a new upload is silent again', async () => {
      const warned: DocRec[] = []
      const o = opening(() => Promise.resolve())
      await docBoot(o.d, r => { warned.push(r) })
      const first = docAdd(png()).id
      o.open()
      await flush()
      docAdd(png())
      expect(warned.map(r => r.id)).toEqual([first])
    })

    it('counts the writes not yet confirmed, for the leave-page guard', async () => {
      let done!: () => void
      await docBoot(opened(() => new Promise<void>(res => { done = res })))
      expect(docWritesWaiting()).toBe(0)
      docAdd(png())
      expect(docWritesWaiting()).toBe(1)
      done()
      await flush()
      expect(docWritesWaiting()).toBe(0)
    })

    it('a refused write stops counting too', async () => {
      let refuse!: () => void
      await docBoot(opened(() => new Promise<void>((_, rej) => { refuse = () => rej(new Error('full')) })), () => {})
      docAdd(png())
      expect(docWritesWaiting()).toBe(1)
      refuse()
      await flush()
      expect(docWritesWaiting()).toBe(0)
    })

    /* (b) the late answers went by which drawer, not which start */
    it('the same drawer started twice: the first start failing late does not take the drawer away', async () => {
      const warned: DocRec[] = []
      const put: string[] = []
      let failLate!: () => void
      const late = new Promise<DocRec[]>((_, rej) => { failLate = () => rej(new Error('gone')) })
      late.catch(() => {})
      let n = 0
      const d: DocDurable = {
        load: () => (n++ ? Promise.resolve([]) : Promise.reject(Object.assign(new Error('slow'), { late }))),
        put: r => { put.push(r.id); return Promise.resolve() },
      }
      await docBoot(d, r => { warned.push(r) })
      await docBoot(d, r => { warned.push(r) })
      failLate()
      await flush()
      const { id } = docAdd(png())
      expect(put, 'still written to the drawer').toEqual([id])
      expect(warned).toEqual([])
    })

    it('the same drawer started twice: the first start opening late fills nothing and tells no screen', async () => {
      let openLate!: (rows: DocRec[]) => void
      const late = new Promise<DocRec[]>(res => { openLate = res })
      let n = 0
      const d: DocDurable = {
        load: () => (n++ ? Promise.resolve([]) : Promise.reject(Object.assign(new Error('slow'), { late }))),
        put: () => Promise.resolve(),
      }
      let told = 0
      await docBoot(d, undefined, () => { told++ })
      await docBoot(d, undefined, () => { told++ })
      openLate([row('doc-same-drawer-late')])
      await flush()
      expect(docGet('doc-same-drawer-late')).toBeNull()
      expect(told).toBe(0)
    })

    /* (c) an old write warned through whichever callback the next start brought */
    it('a write still waiting when the app starts its drawer again never warns the new start, and leaves no wait', async () => {
      vi.useFakeTimers()
      const old: DocRec[] = [], fresh: DocRec[] = []
      await docBoot(opened(() => new Promise<void>(() => {})), r => { old.push(r) })
      docAdd(png())
      await docBoot(opened(() => Promise.resolve()), r => { fresh.push(r) })
      expect(vi.getTimerCount(), 'the old wait is gone').toBe(0)
      expect(docWritesWaiting(), 'and it no longer holds the page').toBe(0)
      await vi.advanceTimersByTimeAsync(60_000)
      expect(fresh).toEqual([])
      expect(old).toEqual([])
    })

    it('nor when the old write is refused afterwards', async () => {
      const fresh: DocRec[] = []
      let refuse!: () => void
      await docBoot(opened(() => new Promise<void>((_, rej) => { refuse = () => rej(new Error('full')) })), () => {})
      docAdd(png())
      await docBoot(opened(() => Promise.resolve()), r => { fresh.push(r) })
      refuse()
      await flush()
      expect(fresh).toEqual([])
      expect(docWritesWaiting()).toBe(0)
    })

    it('nor when the next start has no drawer at all', async () => {
      vi.useFakeTimers()
      const old: DocRec[] = []
      await docBoot(opened(() => new Promise<void>(() => {})), r => { old.push(r) })
      docAdd(png())
      await docBoot(null)
      expect(vi.getTimerCount()).toBe(0)
      await vi.advanceTimersByTimeAsync(60_000)
      expect(old).toEqual([])
    })

    /* (d) the demo's own certificates raised the warning on the first screen, though nobody had attached anything */
    it('a quiet add (the demo seed) never warns, with the drawer failed or still opening; a person\'s upload still does', async () => {
      vi.useFakeTimers()
      const warned: DocRec[] = []
      await docBoot(broken(), r => { warned.push(r) })
      expect(docAdd(png(), { quiet: true }).id, 'still stored for this session').not.toBe('')
      expect(warned).toEqual([])
      const { id } = docAdd(png())
      expect(warned.map(r => r.id)).toEqual([id])

      warned.length = 0
      await docBoot(opening().d, r => { warned.push(r) })
      docAdd(png(), { quiet: true })
      expect(vi.getTimerCount(), 'no wait is kept for it').toBe(0)
      expect(docWritesWaiting(), 'and it never holds the page').toBe(0)
      await vi.advanceTimersByTimeAsync(60_000)
      expect(warned).toEqual([])
    })

    it('the app\'s first start seeds its demo certificates without a warning', async () => {
      const warned: DocRec[] = []
      await docBoot(broken(), r => { warned.push(r) })
      const { initStore } = await import('./store')
      const inputs = await import('../engine/inputs')
      initStore()
      expect(inputs.INPUTS.some((r: any) => r.docId && docGet(r.docId)), 'the demo did seed certificates').toBe(true)
      expect(warned).toEqual([])
      const { id } = docAdd(png())
      expect(warned.map(r => r.id)).toEqual([id])
    })
  })

  /* the last blind reads (10 Dec 26). */
  describe('round 5: a warned write stops holding the page, the wait is three seconds, nothing is left unhandled', () => {
    afterEach(() => { vi.useRealTimers() })
    const flush = () => new Promise(r => setTimeout(r, 0))
    const opened = (put: () => Promise<void>): DocDurable => ({ load: () => Promise.resolve([]), put })

    /* (1) a write never confirmed kept "Leave site?" up for the rest of the visit */
    it('a write stops being counted once its wait has warned; a late landing takes nothing more off', async () => {
      vi.useFakeTimers()
      const warned: DocRec[] = []
      /* each upload's own landing, in the order uploaded (Astra's re-read, 10 Dec 26: one shared variable landed the
         second write and never the first, so this case did not test what its name says) */
      const land: Array<() => void> = []
      await docBoot(opened(() => new Promise<void>(res => { land.push(res) })), r => { warned.push(r) })
      docAdd(png())
      expect(docWritesWaiting()).toBe(1)
      await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS)
      expect(warned).toHaveLength(1)
      expect(docWritesWaiting(), 'told, so no longer held').toBe(0)
      /* a second upload is counted on its own, and the FIRST landing late does not take it off */
      docAdd(png())
      expect(docWritesWaiting()).toBe(1)
      land[0]()
      await vi.advanceTimersByTimeAsync(0)
      expect(docWritesWaiting(), 'the first was already off: the second is still held').toBe(1)
      land[1]()
      await vi.advanceTimersByTimeAsync(0)
      expect(docWritesWaiting(), 'the second landed').toBe(0)
      expect(warned).toHaveLength(1)
    })

    it('nor does a write refused after its warning: nothing more comes off, and it is not warned twice', async () => {
      vi.useFakeTimers()
      const warned: DocRec[] = []
      const refuse: Array<() => void> = []
      await docBoot(opened(() => new Promise<void>((_, rej) => { refuse.push(() => rej(new Error('full'))) })), r => { warned.push(r) })
      const first = docAdd(png()).id
      await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS)
      expect(warned.map(r => r.id)).toEqual([first])
      expect(docWritesWaiting()).toBe(0)
      const second = docAdd(png()).id
      expect(docWritesWaiting()).toBe(1)
      refuse[0]()
      await vi.advanceTimersByTimeAsync(0)
      expect(docWritesWaiting(), 'the first was already off: the second is still held').toBe(1)
      expect(warned.map(r => r.id), 'and the first is not warned again').toEqual([first])
      refuse[1]()
      await vi.advanceTimersByTimeAsync(0)
      expect(docWritesWaiting()).toBe(0)
      expect(warned.map(r => r.id)).toEqual([first, second])
    })

    it('an upload behind a drawer still opening is told at once, so it is never counted', async () => {
      vi.useFakeTimers()
      const warned: DocRec[] = []
      const late = new Promise<DocRec[]>(() => {})
      await docBoot({ load: () => Promise.reject(Object.assign(new Error('slow'), { late })), put: () => new Promise<void>(() => {}) }, r => { warned.push(r) })
      docAdd(png()); docAdd(png()); docAdd(png())
      expect(warned).toHaveLength(3)
      expect(docWritesWaiting()).toBe(0)
      expect(vi.getTimerCount(), 'and no wait is kept for a write already told').toBe(0)
    })

    /* (3) the wait's length */
    it('the wait is three seconds: nothing a moment before, the warning at it', async () => {
      vi.useFakeTimers()
      expect(DOC_PUT_LIMIT_MS).toBe(3000)
      const warned: DocRec[] = []
      await docBoot(opened(() => new Promise<void>(() => {})), r => { warned.push(r) })
      const { id } = docAdd(png())
      await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS - 1)
      expect(warned).toEqual([])
      await vi.advanceTimersByTimeAsync(1)
      expect(warned.map(r => r.id)).toEqual([id])
    })

    /* (4) an overtaken start left its slow drawer's later failure with nobody listening. No `late.catch` here on
       purpose: every other case in this file hides exactly that. */
    it('an overtaken start still listens to its slow drawer: its later failure is not an unhandled one', async () => {
      const unhandled: unknown[] = []
      const seen = (e: unknown) => { unhandled.push(e) }
      process.on('unhandledRejection', seen)
      try {
        let failLate!: () => void, slow!: () => void
        const late = new Promise<DocRec[]>((_, rej) => { failLate = () => rej(new Error('gone for good')) })
        const a: DocDurable = {
          load: () => new Promise<DocRec[]>((_, rej) => { slow = () => rej(Object.assign(new Error('slow'), { late })) }),
          put: () => Promise.resolve(),
        }
        const first = docBoot(a)
        await docBoot(null)
        slow()
        await first
        failLate()
        await flush()
        await flush()
        expect(unhandled).toEqual([])
      } finally { process.off('unhandledRejection', seen) }
    })
  })

  it('stays silent when there is no drawer on purpose (tests, ?fresh=1)', async () => {
    const warned: DocRec[] = []
    await docBoot(null, r => { warned.push(r) })
    docAdd(png())
    expect(warned).toEqual([])
  })

  /* CHAT 345's FULL CHECK, walker W5-7 (11 Dec 26; Fable's M5, Astra's scenario 5 — designed blind, reproduced on the
     built app, picture `w5-W5-7-D-LATE3sMatonce-wait-t2509`): an admin attaches a file whose save is refused 3 s later,
     signs out at once, and a member signs in on the same page within a second — sign-out's reload is then rightly given
     up (ui/logout.ts: never sign out someone who signed in), and the admin's late "Couldn't save that document" note was
     drawn over the member's schedule. His D3459: the warning is never shown where the next person at that computer would
     read of a file not theirs. The warning belongs to the person who attached the file: shown to him, or on the sign-in
     screen while nobody is signed in (D3459's wait), never to someone else; its write still stops being counted. */
  describe('a late warning and the next person at this computer (D3459)', () => {
    afterEach(() => { vi.useRealTimers(); auth.setSession(null) })
    const refusedAfter = (ms: number): DocDurable => ({
      load: () => Promise.resolve([]),
      put: () => new Promise<void>((_, rej) => { setTimeout(() => rej(new Error('refused')), ms) }),
    })

    it('is not told to a different person who signed in before it came; the write stops counting', async () => {
      vi.useFakeTimers()
      const warned: DocRec[] = []
      auth.setSession({ user: 'ad', role: 'admin' })
      await docBoot(refusedAfter(2500), r => { warned.push(r) })
      docAdd(png())
      auth.setSession(null)                                  // signs out
      auth.setSession({ user: 'us', role: 'main' })          // the next person signs in at once
      await vi.advanceTimersByTimeAsync(2500)
      expect(warned, 'the member never reads of the admin\'s file').toEqual([])
      expect(docWritesWaiting(), 'the refused write is not left holding the page').toBe(0)
    })

    it('is still told on the sign-in screen while nobody has signed in (D3459)', async () => {
      vi.useFakeTimers()
      const warned: DocRec[] = []
      auth.setSession({ user: 'ad', role: 'admin' })
      await docBoot(refusedAfter(2500), r => { warned.push(r) })
      const { id } = docAdd(png())
      auth.setSession(null)
      await vi.advanceTimersByTimeAsync(2500)
      expect(warned.map(r => r.id)).toEqual([id])
    })

    it('is told to the same person, still signed in or signed in again', async () => {
      vi.useFakeTimers()
      const warned: DocRec[] = []
      auth.setSession({ user: 'ad', role: 'admin' })
      await docBoot(refusedAfter(2500), r => { warned.push(r) })
      const a = docAdd(png()).id
      auth.setSession(null); auth.setSession({ user: 'ad', role: 'admin' })
      const b = docAdd(png()).id
      await vi.advanceTimersByTimeAsync(2500)
      expect(warned.map(r => r.id)).toEqual([a, b])
    })
  })
})

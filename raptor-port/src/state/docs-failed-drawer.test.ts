/* Astra's claim from the hosting trial's walk design (9 Dec 26, the combined list's claim 1): when the per-browser
   document drawer fails to open, a later upload is shown from memory, never written, and NO warning fires — so the
   file is gone after a reload and nobody was told. Written as tests that fail before the fix (bug-check order §4). */
import { describe, expect, it, afterAll, afterEach, vi } from 'vitest'
import { docAdd, docBoot, docGet } from './docs'
import type { DocDurable, DocRec } from './docs'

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

    /* a drawer whose opening never settles, with a put the test settles by hand (or never) */
    function silent(put: () => Promise<void>): DocDurable {
      const late = new Promise<DocRec[]>(() => {})
      return { load: () => Promise.reject(Object.assign(new Error('slow'), { late })), put }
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

  it('stays silent when there is no drawer on purpose (tests, ?fresh=1)', async () => {
    const warned: DocRec[] = []
    await docBoot(null, r => { warned.push(r) })
    docAdd(png())
    expect(warned).toEqual([])
  })
})

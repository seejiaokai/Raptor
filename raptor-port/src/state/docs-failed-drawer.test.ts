/* Astra's claim from the hosting trial's walk design (9 Dec 26, the combined list's claim 1): when the per-browser
   document drawer fails to open, a later upload is shown from memory, never written, and NO warning fires — so the
   file is gone after a reload and nobody was told. Written as tests that fail before the fix (bug-check order §4). */
import { describe, expect, it, afterAll } from 'vitest'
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

  it('stays silent when there is no drawer on purpose (tests, ?fresh=1)', async () => {
    const warned: DocRec[] = []
    await docBoot(null, r => { warned.push(r) })
    docAdd(png())
    expect(warned).toEqual([])
  })
})

import { describe, it, expect, vi, afterEach } from 'vitest'
import { armSaveFail, bootStorage, chooseBackend, guardUnload, storageRefused } from './boot'
import { MemoryBackend } from './memory'
import { BrowserBackend } from './browser'
import { SCHEMA_VERSION } from './reset'
import { readSchema } from './schema'
import { docAdd, docBoot } from '../state/docs'

afterEach(() => { vi.useRealTimers() })

describe('bootStorage', () => {
  it('waits for loadAll before returning a filled whiteboard with the postman attached', async () => {
    vi.useFakeTimers()
    const be = new MemoryBackend(); be.latency = 100
    /* already on the current schema, so the pre-1A reset (tested in reset.test.ts)
       is a no-op here and boot waits on the single loadAll this test measures */
    be.seed({ settings: { rules: '{"v":{"dur":99},"s":{}}', schema: JSON.stringify(SCHEMA_VERSION) } })
    let done = false
    const p = bootStorage(be).then(r => { done = true; return r })
    await vi.advanceTimersByTimeAsync(50)
    expect(done).toBe(false)
    await vi.advanceTimersByTimeAsync(50)
    const { wb, postman } = await p
    expect(done).toBe(true)
    expect(wb.get('settings', 'rules')).toBe('{"v":{"dur":99},"s":{}}')
    wb.set('settings', 'rules', 'null')
    await vi.advanceTimersByTimeAsync(300 + 100)
    expect(be.peek('settings', 'rules')).toBe('null')
    expect(postman.status).toBe('saved')
  })
  it('rejects when loadAll fails, and nothing is attached', async () => {
    const be = new MemoryBackend(); be.failNext(1)
    await expect(bootStorage(be)).rejects.toThrow()
  })

  /* [ARCH-STACK-4] phase 0 — recovery at boot (design §21.2, §22.2, §23.2) */
  const stamped = { settings: { schema: JSON.stringify(SCHEMA_VERSION) } }
  async function crashGroup(be: MemoryBackend, group: any[]) {
    be.crashNextAfter(0)
    await expect(be.putMany(group)).rejects.toThrow()
  }

  it('an unfinished group the replay cannot finish is carried into the save queue as FAILED, and lands with a later edit', async () => {
    vi.useFakeTimers()
    const be = new MemoryBackend(); be.seed(stamped)
    await crashGroup(be, [{ collection: 'tracker', id: 't', value: 'T1' }])
    be.failReplay(1)
    const { wb, postman } = await bootStorage(be)
    expect(wb.get('tracker', 't')).toBe('T1')                // booted on the acknowledged world
    expect(postman.status).toBe('failed')
    wb.set('settings', 'rules', 'R')                        // an unrelated edit merges over it
    await vi.advanceTimersByTimeAsync(1000)
    expect(postman.status).toBe('saved')
    const again = await bootStorage(be)                     // reload
    expect(again.wb.get('tracker', 't')).toBe('T1')
    expect(again.wb.get('settings', 'rules')).toBe('R')
    expect(be.peekJournal()).toBeNull()
  })

  it('a reset due at boot FILTERS the unfinished group: kept collections survive, reset ones never land', async () => {
    vi.useFakeTimers()
    const be = new MemoryBackend()
    be.seed({ settings: { schema: JSON.stringify(SCHEMA_VERSION - 1) }, inputs: { all: 'OLD' } })
    await crashGroup(be, [{ collection: 'tracker', id: 't', value: 'T1' }, { collection: 'inputs', id: 'all', value: 'I1' }])
    be.failReplay(1)
    const { wb, postman } = await bootStorage(be)
    expect(wb.has('inputs', 'all')).toBe(false)             // the reset world
    expect(wb.get('tracker', 't')).toBe('T1')
    await vi.advanceTimersByTimeAsync(1000)
    expect(postman.status).toBe('saved')
    const again = await bootStorage(be)
    expect(again.wb.get('tracker', 't')).toBe('T1')
    expect(again.wb.has('inputs', 'all')).toBe(false)
    expect(be.peekJournal()).toBeNull()
  })

  it('a failed journal rewrite stops the boot (Retry), the old journal intact; next boot filters, resets and stamps', async () => {
    vi.useFakeTimers()
    const be = new MemoryBackend()
    be.seed({ settings: { schema: JSON.stringify(SCHEMA_VERSION - 1) }, inputs: { all: 'OLD' } })
    await crashGroup(be, [{ collection: 'tracker', id: 't', value: 'T1' }, { collection: 'inputs', id: 'all', value: 'I1' }])
    be.failReplay(1)
    const orig = be.writeJournal.bind(be)
    let failOnce = true
    be.writeJournal = async (g) => { if (failOnce) { failOnce = false; throw new Error('full') } return orig(g) }
    await expect(bootStorage(be)).rejects.toThrow()
    expect(be.peekJournal()?.map(e => e.collection)).toEqual(['tracker', 'inputs'])
    expect(be.peek('settings', 'schema')).toBe(JSON.stringify(SCHEMA_VERSION - 1))   // unstamped
    const { wb } = await bootStorage(be)
    expect(wb.get('tracker', 't')).toBe('T1')
    expect(wb.has('inputs', 'all')).toBe(false)
    expect(readSchema(be.peek('settings', 'schema'))?.dataFormatVersion).toBe(SCHEMA_VERSION)   // the object stamp since group A phase 0
  })
})

/* 8 Sep 26 bug pass: a reload inside the 300 ms coalesce wait lost the last
   edit — the guard only asked "leave?", and on a phone (no beforeunload) it
   could not even ask. The page-leaving events now flush first. */
describe('guardUnload', () => {
  const fakeWin = (visibility = 'hidden') => {
    const h: Record<string, (e?: any) => void> = {}
    const win = { addEventListener: (t: string, fn: any) => { h[t] = fn }, document: { visibilityState: visibility } } as unknown as Window
    return { win, h }
  }
  const unloadEvent = () => ({ preventDefault: vi.fn(), returnValue: undefined as any })

  it('pagehide lands every letter still in its coalesce wait — a phone leaving the page keeps the last edit', async () => {
    vi.useFakeTimers()
    const be = new MemoryBackend()
    const { wb, postman } = await bootStorage(be)
    const { win, h } = fakeWin()
    guardUnload(postman, win)
    wb.set('settings', 'rules', '"just typed"')
    expect(be.peek('settings', 'rules')).toBeNull()
    h.pagehide()
    await vi.advanceTimersByTimeAsync(0)
    expect(be.peek('settings', 'rules')).toBe('"just typed"')
  })

  it('a hidden visibilitychange flushes too; a visible one does not', async () => {
    vi.useFakeTimers()
    const be = new MemoryBackend()
    const { wb, postman } = await bootStorage(be)
    const seen = fakeWin('visible')
    guardUnload(postman, seen.win)
    wb.set('settings', 'rules', '"a"')
    seen.h.visibilitychange()
    await vi.advanceTimersByTimeAsync(0)
    expect(be.peek('settings', 'rules')).toBeNull()
    ;(seen.win.document as any).visibilityState = 'hidden'
    seen.h.visibilitychange()
    await vi.advanceTimersByTimeAsync(0)
    expect(be.peek('settings', 'rules')).toBe('"a"')
  })

  it('beforeunload flushes and, with the letter on its way, does not prompt', async () => {
    vi.useFakeTimers()
    const be = new MemoryBackend()
    const { wb, postman } = await bootStorage(be)
    const { win, h } = fakeWin()
    guardUnload(postman, win)
    wb.set('settings', 'rules', '"b"')
    const e = unloadEvent()
    h.beforeunload(e)
    expect(e.preventDefault).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(0)
    expect(be.peek('settings', 'rules')).toBe('"b"')
  })

  it('beforeunload still prompts while a letter has failed to land', async () => {
    vi.useFakeTimers()
    const be = new MemoryBackend()
    const { wb, postman } = await bootStorage(be)
    const { win, h } = fakeWin()
    guardUnload(postman, win)
    be.failNext(2)
    wb.set('settings', 'rules', '"c"')
    await vi.advanceTimersByTimeAsync(300)
    expect(postman.status).toBe('failed')
    const e = unloadEvent()
    h.beforeunload(e)
    expect(e.preventDefault).toHaveBeenCalled()
  })

  /* the two blind reads of the document fix (10 Dec 26): a document's write is not a letter — it goes to its own
     drawer (state/docs.ts) — so a reload while one was still unconfirmed kept the input and lost its file, unasked */
  it('beforeunload prompts while a document write is not yet confirmed, and not once it has landed', async () => {
    const { postman } = await bootStorage(new MemoryBackend())
    const { win, h } = fakeWin()
    guardUnload(postman, win)
    let landed!: () => void
    await docBoot({ load: () => Promise.resolve([]), put: () => new Promise<void>(res => { landed = res }) })
    try {
      docAdd(new Blob([new Uint8Array(4)], { type: 'image/png' }) as any)
      const during = unloadEvent()
      h.beforeunload(during)
      expect(during.preventDefault).toHaveBeenCalled()
      expect(during.returnValue).toBe('')
      landed()
      await new Promise(r => setTimeout(r, 0))
      const after = unloadEvent()
      h.beforeunload(after)
      expect(after.preventDefault).not.toHaveBeenCalled()
    } finally { await docBoot(null) }
  })
})

describe('chooseBackend', () => {
  const fake = { length: 0, key: () => null, getItem: () => null, setItem() {}, removeItem() {}, clear() {} } as unknown as Storage
  it('?fresh=1 always means Memory', () => {
    expect(chooseBackend({ MODE: 'production', DEV: false }, '?fresh=1', fake)).toBeInstanceOf(MemoryBackend)
  })
  it('tests and VITE_STORAGE=memory mean Memory', () => {
    expect(chooseBackend({ MODE: 'test', DEV: false }, '', fake)).toBeInstanceOf(MemoryBackend)
    expect(chooseBackend({ MODE: 'production', DEV: false, VITE_STORAGE: 'memory' }, '', fake)).toBeInstanceOf(MemoryBackend)
  })
  it('dev defaults to Memory unless VITE_STORAGE=browser', () => {
    expect(chooseBackend({ MODE: 'development', DEV: true }, '', fake)).toBeInstanceOf(MemoryBackend)
    expect(chooseBackend({ MODE: 'development', DEV: true, VITE_STORAGE: 'browser' }, '', fake)).toBeInstanceOf(BrowserBackend)
  })
  it('a built site defaults to Browser, falling back to Memory when storage is unusable', () => {
    expect(chooseBackend({ MODE: 'production', DEV: false }, '', fake)).toBeInstanceOf(BrowserBackend)
    const broken = { get length() { throw new Error('denied') } } as unknown as Storage
    expect(chooseBackend({ MODE: 'production', DEV: false }, '', broken)).toBeInstanceOf(MemoryBackend)
  })
  /* D1901: only a browser's refusal counts as "keeps nothing" — the memory store chosen on purpose does not; ?nostore is
     the test switch that runs a tab as such a browser, reading and writing nothing */
  it('says the browser keeps nothing only where its storage was refused, or under ?nostore', () => {
    const broken = { get length() { throw new Error('denied') } } as unknown as Storage
    chooseBackend({ MODE: 'production', DEV: false }, '', broken)
    expect(storageRefused(), 'storage refused').toBe(true)
    chooseBackend({ MODE: 'production', DEV: false }, '', fake)
    expect(storageRefused(), 'a browser that keeps').toBe(false)
    for (const [env, q] of [[{ MODE: 'production', DEV: false }, '?fresh=1'], [{ MODE: 'test', DEV: false }, ''], [{ MODE: 'development', DEV: true }, '']] as const) {
      chooseBackend(env, q, broken)
      expect(storageRefused(), `${env.MODE} ${q}: memory on purpose`).toBe(false)
    }
    let touched = 0
    const watched = { get length() { touched++; return 0 }, key: () => { touched++; return null }, getItem: () => { touched++; return null }, setItem: () => { touched++ }, removeItem: () => { touched++ }, clear: () => { touched++ } } as unknown as Storage
    /* Astra's read (chat 28): ?nostore beside ?savefail chose the browser's store, and even ?nostore alone read its length
       — the switch now comes first, before the store is touched, and wins over ?savefail */
    for (const q of ['?nostore', '?nostore=1', '?x=1&nostore', '?nostore&savefail', '?savefail&nostore']) {
      expect(chooseBackend({ MODE: 'production', DEV: false }, q, watched), q).toBeInstanceOf(MemoryBackend)
      expect(storageRefused(), q).toBe(true)
    }
    expect(touched, 'nothing read or written under ?nostore').toBe(0)
    chooseBackend({ MODE: 'production', DEV: false }, '?nostorex', fake)
    expect(storageRefused(), 'a longer word is not the switch').toBe(false)
  })
  /* D1666 (5 Nov 26, "Ok test switch"): ?savefail makes this tab refuse every save, so the "Not saved" band can be seen on
     a real phone; reading still works, and without the switch nothing changes */
  it('?savefail: every save refused, reading untouched; without it the same store saves', async () => {
    const mem: Record<string, string> = { 'raptor:people/all': '[1]' }
    const store = { get length() { return Object.keys(mem).length }, key: (i: number) => Object.keys(mem)[i] ?? null,
      getItem: (k: string) => (k in mem ? mem[k] : null), setItem: (k: string, v: string) => { mem[k] = v },
      removeItem: (k: string) => { delete mem[k] }, clear() {} } as unknown as Storage
    /* before the app has started (the boot's own writes) a save goes through; from then on, refused */
    const early = chooseBackend({ MODE: 'production', DEV: false }, '?savefail', store)
    await early.put('settings' as any, 'boot', '"stamp"')
    expect(Object.keys(mem).length, 'the boot writes').toBe(2)
    delete mem['raptor:settings/boot']
    armSaveFail()
    for (const q of ['?savefail', '?savefail=1', '?x=1&savefail']) {
      const be = chooseBackend({ MODE: 'production', DEV: false }, q, store)
      await expect(be.put('inputs' as any, 'a', '"x"'), q).rejects.toThrow()
      expect(Object.keys(mem), `${q}: nothing written`).toEqual(['raptor:people/all'])
    }
    const off = chooseBackend({ MODE: 'production', DEV: false }, '?savefailing', store)
    await off.put('inputs' as any, 'a', '"x"')
    expect(Object.keys(mem).length, 'another word is not the switch').toBe(2)
  })
})

// src/storage/dataspace.test.ts
// @vitest-environment jsdom
/* Each GitHub link keeps its own saved data (his D3356, 5 Dec 26; [PAGES-FOLLOWS-MAIN]). These tests are written to
   find the ways a preview could still reach the main link's data — a record listed by a scan, a clear that wipes the
   main link, a document drawer opened under the main link's name, two previews reading each other — and that the
   main link itself is left exactly as it was. */
import { describe, it, expect, afterEach } from 'vitest'
import { SpaceStorage, spacePrefix, installDataSpace, spaceIndexedDB, SPACE_NAME, clearOtherSpaces, CLEARED_MARK } from './dataspace'
import { readFileSync } from 'node:fs'
import { BrowserBackend } from './browser'

function fakeStorage() {
  const m = new Map<string, string>()
  return {
    m,
    get length() { return m.size },
    key(i: number) { return [...m.keys()][i] ?? null },
    getItem(k: string) { return m.has(k) ? m.get(k)! : null },
    setItem(k: string, v: string) { m.set(k, String(v)) },
    removeItem(k: string) { m.delete(k) },
    clear() { m.clear() },
  } as Storage & { m: Map<string, string> }
}

describe('a data space name', () => {
  it('takes the workflow\'s pr-<number> and refuses anything that could reach outside its own prefix', () => {
    expect(spacePrefix('pr-912')).toBe('space:pr-912:')
    for (const bad of ['', 'PR-1', 'pr:1', 'pr 1', '../x', '-pr', 'a'.repeat(41), 'pr_1'])
      expect(() => spacePrefix(bad), bad).toThrow()
    expect(SPACE_NAME.test('pr-1')).toBe(true)
  })
})

describe('SpaceStorage — one link\'s view of the browser\'s one store', () => {
  it('writes under its own prefix, so the main link\'s record of the same name is untouched', () => {
    const real = fakeStorage()
    real.setItem('raptor:settings/rules', 'MAIN')
    const pv = new SpaceStorage(real, spacePrefix('pr-1'))
    expect(pv.getItem('raptor:settings/rules')).toBeNull()        // a preview opens on nothing of the main link's
    pv.setItem('raptor:settings/rules', 'PREVIEW')
    expect(pv.getItem('raptor:settings/rules')).toBe('PREVIEW')
    expect(real.getItem('raptor:settings/rules')).toBe('MAIN')      // the main link still reads its own
    expect(real.getItem('space:pr-1:raptor:settings/rules')).toBe('PREVIEW')
    pv.removeItem('raptor:settings/rules')
    expect(real.getItem('raptor:settings/rules')).toBe('MAIN')
  })

  it('counts and lists only its own keys, without the prefix — a scan never meets the main link\'s records', () => {
    const real = fakeStorage()
    real.setItem('raptor:a/1', 'm1'); real.setItem('leavewar:x', 'm2')
    real.setItem('space:pr-2:raptor:a/1', 'other preview')
    const pv = new SpaceStorage(real, spacePrefix('pr-1'))
    expect(pv.length).toBe(0)
    expect(pv.key(0)).toBeNull()
    pv.setItem('raptor:a/1', 'p1'); pv.setItem('ocu:z', 'p2')
    expect(pv.length).toBe(2)
    const listed = [0, 1].map(i => pv.key(i))
    expect(listed.sort()).toEqual(['ocu:z', 'raptor:a/1'])
    expect(pv.key(2)).toBeNull(); expect(pv.key(-1)).toBeNull()
  })

  it('clear() empties only its own space — the main link and other previews keep everything', () => {
    const real = fakeStorage()
    real.setItem('raptor:a/1', 'main')
    real.setItem('space:pr-2:raptor:a/1', 'pr2')
    const pv = new SpaceStorage(real, spacePrefix('pr-1'))
    pv.setItem('raptor:a/1', 'pr1'); pv.setItem('raptor:a/2', 'pr1')
    pv.clear()
    expect(pv.length).toBe(0)
    expect([...real.m.keys()].sort()).toEqual(['raptor:a/1', 'space:pr-2:raptor:a/1'])
  })

  it('two previews never read each other', () => {
    const real = fakeStorage()
    const a = new SpaceStorage(real, spacePrefix('pr-1'))
    const b = new SpaceStorage(real, spacePrefix('pr-11'))   // a prefix of the other's number: still apart
    a.setItem('k', 'A'); b.setItem('k', 'B')
    expect(a.getItem('k')).toBe('A'); expect(b.getItem('k')).toBe('B')
    expect(a.length).toBe(1); expect(b.length).toBe(1)
  })

  it('a key list it cached is rebuilt after its own writes and after another tab changes the store', () => {
    const real = fakeStorage()
    const pv = new SpaceStorage(real, spacePrefix('pr-1'))
    pv.setItem('a', '1')
    expect(pv.length).toBe(1)
    pv.setItem('b', '2')
    expect(pv.length).toBe(2)
    real.setItem('space:pr-1:c', '3')              // another tab of the same preview wrote
    expect(pv.length).toBe(3)
    real.removeItem('space:pr-1:a'); real.setItem('raptor:z', 'main') // same size, different keys: told by the event
    pv.forget()
    expect([0, 1, 2].map(i => pv.key(i)).sort()).toEqual(['b', 'c', null].sort())
  })

  it('the browser backend over a preview loads only that preview\'s records', async () => {
    const real = fakeStorage()
    await new BrowserBackend(real).put('settings', 'rules', '"main rules"')
    const pvStore = new SpaceStorage(real, spacePrefix('pr-1'))
    const pv = new BrowserBackend(pvStore)
    let snap = await pv.loadAll()
    expect(snap.settings.rules).toBeUndefined()      // a new preview starts on nothing of the main link's
    await pv.put('settings', 'rules', '"preview rules"')
    snap = await pv.loadAll()
    expect(snap.settings.rules).toBe('"preview rules"')
    const main = await new BrowserBackend(real).loadAll()
    expect(main.settings.rules).toBe('"main rules"')  // the main link's own, unchanged
  })
})

describe('the documents drawer (indexedDB) in a preview', () => {
  it('opens and deletes only under the space\'s name, and lists only its own', async () => {
    const calls: any[] = []
    const real: any = {
      open: (...a: any[]) => { calls.push(['open', ...a]); return 'req' },
      deleteDatabase: (n: string) => { calls.push(['delete', n]); return 'req' },
      cmp: (a: number, b: number) => a - b,
      databases: async () => [{ name: 'raptor-docs', version: 1 }, { name: 'space:pr-1:raptor-docs', version: 1 }, { name: 'space:pr-2:raptor-docs', version: 1 }],
    }
    const idb = spaceIndexedDB(real, spacePrefix('pr-1'))
    idb.open('raptor-docs', 1); idb.open('raptor-docs'); idb.deleteDatabase('raptor-docs')
    expect(calls).toEqual([['open', 'space:pr-1:raptor-docs', 1], ['open', 'space:pr-1:raptor-docs'], ['delete', 'space:pr-1:raptor-docs']])
    expect(await idb.databases()).toEqual([{ name: 'raptor-docs', version: 1 }])
    expect(idb.cmp(1, 2)).toBeLessThan(0)
  })
})

describe('installDataSpace — on the page\'s own globals', () => {
  const saved: Array<[string, PropertyDescriptor | undefined]> = ['localStorage', 'sessionStorage', 'indexedDB']
    .map(n => [n, Object.getOwnPropertyDescriptor(window, n)])
  afterEach(() => {
    for (const [n, d] of saved) { if (d) Object.defineProperty(window, n, d); else delete (window as any)[n] }
    window.localStorage.clear(); window.sessionStorage.clear()
  })

  it('replaces localStorage and sessionStorage on the real page, so the bare names the app uses reach the space', () => {
    window.localStorage.setItem('raptor:settings/rules', 'MAIN')
    const realLs = window.localStorage
    installDataSpace('pr-7', window)
    expect(localStorage).not.toBe(realLs)
    expect(localStorage.getItem('raptor:settings/rules')).toBeNull()
    localStorage.setItem('raptor:settings/rules', 'PV')
    sessionStorage.setItem('reopen', 'tracker')
    expect(realLs.getItem('raptor:settings/rules')).toBe('MAIN')
    expect(realLs.getItem('space:pr-7:raptor:settings/rules')).toBe('PV')
    expect(localStorage.length).toBe(1)
  })

  it('leaves a store the browser refuses to hand over as it is, so the app still falls back to memory', () => {
    const g: any = { addEventListener() {} }
    Object.defineProperty(g, 'localStorage', { get() { throw new Error('SecurityError') }, configurable: true })
    installDataSpace('pr-7', g)
    expect(() => g.localStorage).toThrow('SecurityError')
  })

  it('a storage event from another tab makes the next count read the store afresh', () => {
    const real = fakeStorage()
    let onStorage: (() => void) | null = null
    const g: any = { localStorage: real, addEventListener: (t: string, f: () => void) => { if (t === 'storage') onStorage = f } }
    installDataSpace('pr-7', g)
    g.localStorage.setItem('a', '1')
    expect(g.localStorage.key(0)).toBe('a')
    real.removeItem('space:pr-7:a'); real.setItem('space:pr-7:b', '2')
    onStorage!()
    expect(g.localStorage.key(0)).toBe('b')
  })

  it('refuses to start when the browser will not let a store be replaced — never runs on the main link\'s data', () => {
    const g: any = {}
    Object.defineProperty(g, 'localStorage', { value: fakeStorage(), configurable: false, writable: false })
    expect(() => installDataSpace('pr-7', g)).toThrow()
  })
})

describe('opening a preview clears every other preview\'s saved test data (his D3367: the browser\'s one allowance)', () => {
  /* walk round 1 measured each seeded link at about 205,000 characters of an allowance of about 5.2 million: about 25
     links fit, and every preview he ever opened on his phone kept its data — after about 22, the main link could not
     save. Opening a preview now clears every other preview's data; nothing asks GitHub anything. */
  function world() {
    const real = fakeStorage()
    real.setItem('raptor:settings/rules', 'MAIN')                    // the main link's
    real.setItem('leavewar:w1', 'MAIN WAR')                          // the main link's too
    real.setItem('space:pr-1:raptor:settings/rules', 'ONE')          // this preview's own
    real.setItem('space:pr-5:raptor:settings/rules', 'FIVE')         // another preview
    real.setItem('space:pr-5:leavewar:x', 'FIVE')
    real.setItem('space:pr-7:raptor:settings/rules', 'SEVEN')        // another, its pull request still open
    real.setItem('space:other:raptor:a', 'NOT A PREVIEW NAME')       // never touched: not pr-<number>
    const deleted: string[] = []
    const idb: any = {
      databases: async () => [{ name: 'raptor-docs' }, { name: 'space:pr-1:raptor-docs' }, { name: 'space:pr-5:raptor-docs' }, { name: 'space:pr-9:raptor-docs' }],
      deleteDatabase: (n: string) => { deleted.push(n); return {} },
    }
    return { real, idb, deleted }
  }

  it('clears every other preview — open or closed — and never the main link, this preview or a name that is not pr-<number>', async () => {
    const w = world()
    const gone = await clearOtherSpaces('pr-1', w.real, w.idb)
    /* pr-9 has only a documents drawer left: it goes too */
    expect(gone).toEqual(['pr-5', 'pr-7', 'pr-9'])
    const left = [...w.real.m.keys()].filter(k => !k.startsWith(CLEARED_MARK)).sort()
    expect(left).toEqual(['leavewar:w1', 'raptor:settings/rules', 'space:other:raptor:a', 'space:pr-1:raptor:settings/rules'])
    expect(w.real.getItem('raptor:settings/rules')).toBe('MAIN')
    expect(w.real.getItem('space:pr-1:raptor:settings/rules')).toBe('ONE')
    expect(w.deleted.sort()).toEqual(['space:pr-5:raptor-docs', 'space:pr-9:raptor-docs'])   // never the main link's or its own
  })

  it('works without indexedDB\'s list of databases (older WebKit): deletes each documents drawer by its known name', async () => {
    const w = world()
    delete w.idb.databases
    expect(await clearOtherSpaces('pr-1', w.real, w.idb)).toEqual(['pr-5', 'pr-7'])
    expect(w.deleted).toEqual(['space:pr-5:raptor-docs', 'space:pr-7:raptor-docs'])
  })

  it('with nothing of another preview in this browser, clears nothing and leaves no mark', async () => {
    const real = fakeStorage()
    real.setItem('raptor:x', 'MAIN'); real.setItem('space:pr-1:x', 'OWN')
    expect(await clearOtherSpaces('pr-1', real, null)).toEqual([])
    expect([...real.m.keys()].sort()).toEqual(['raptor:x', 'space:pr-1:x'])
  })

  it('a store too full for the mark still clears the data', async () => {
    const w = world()
    const set = w.real.setItem.bind(w.real)
    w.real.setItem = (k: string, v: string) => { if (k.startsWith(CLEARED_MARK)) throw new Error('QuotaExceededError'); set(k, v) }
    expect(await clearOtherSpaces('pr-1', w.real, w.idb)).toEqual(['pr-5', 'pr-7', 'pr-9'])
    expect(w.real.getItem('space:pr-5:leavewar:x')).toBe(null)
  })

  /* A preview still open in another tab when its data is cleared keeps working from what it holds, and its later
     saves land again: a half store. Its next start must throw that away whole, so it begins again from the demo data
     (his D3367: "a preview switched back to starts again from the demo data") — never from a store with pieces
     missing. */
  it('a cleared preview\'s next start throws away whatever an open tab of it saved since, then starts clean', async () => {
    const w = world()
    await clearOtherSpaces('pr-1', w.real, w.idb)
    expect(w.real.getItem(CLEARED_MARK + 'pr-5')).toBe('1')
    w.real.setItem('space:pr-5:raptor:week/1', 'HALF')               // pr-5's old tab saved one more record
    const deleted: string[] = []
    const g: any = { localStorage: w.real, indexedDB: { open() {}, deleteDatabase: (n: string) => { deleted.push(n); return {} }, cmp() {} } }
    installDataSpace('pr-5', g)
    expect(g.localStorage.length).toBe(0)                            // pr-5 starts empty: the demo data seeds it
    expect(w.real.getItem('space:pr-5:raptor:week/1')).toBe(null)
    expect(w.real.getItem(CLEARED_MARK + 'pr-5')).toBe(null)          // the mark is spent
    expect(deleted).toEqual(['space:pr-5:raptor-docs'])               // its drawer too, before the app opens it
    expect(w.real.getItem('raptor:settings/rules')).toBe('MAIN')      // the main link untouched
    expect(w.real.getItem('space:pr-1:raptor:settings/rules')).toBe('ONE')
  })

  it('a preview with no mark keeps its own data at start', () => {
    const real = fakeStorage()
    real.setItem('space:pr-5:raptor:x', 'KEPT')
    real.setItem(CLEARED_MARK + 'pr-7', '1')                         // another preview's mark: not this one's
    const g: any = { localStorage: real }
    installDataSpace('pr-5', g)
    expect(g.localStorage.getItem('raptor:x')).toBe('KEPT')
    expect(real.getItem(CLEARED_MARK + 'pr-7')).toBe('1')
  })

  it('the preview clears the others a few seconds after it starts, and asks GitHub nothing', () => {
    const boot = readFileSync('src/storage/dataspace-boot.ts', 'utf8')   // vitest runs from raptor-port/
    expect(boot).toMatch(/setTimeout\(\(\) => \{ void clearOtherSpaces\(space, real\.localStorage!, real\.indexedDB\)/)
    expect(boot).toMatch(/\}, 4000\)/)
    expect(boot).not.toMatch(/fetch\(|closed\.txt/)
    const ds = readFileSync('src/storage/dataspace.ts', 'utf8')
    expect(ds).not.toMatch(/fetch\(|closed\.txt/)
  })

  it('installDataSpace hands back the real stores, for the clean-up to read', () => {
    const real = fakeStorage()
    const g: any = { localStorage: real, indexedDB: { open() {}, deleteDatabase() {}, cmp() {} } }
    const realIdb = g.indexedDB
    const back = installDataSpace('pr-1', g)
    expect(back.localStorage).toBe(real)
    expect(back.indexedDB).toBe(realIdb)
  })
})

describe('the separation runs first', () => {
  it('main.tsx imports it before anything else (the preview workflow\'s guard cannot see the order — Fable\'s read, chat 293)', () => {
    const src = readFileSync('src/main.tsx', 'utf8')                  // vitest runs from raptor-port/
    const first = /^\s*import\s+(?:[^'"]*?from\s+)?['"]([^'"]+)['"]/m.exec(src)
    expect(first && first[1]).toBe('./storage/dataspace-boot')
  })
})

describe('the main link, Vercel and every local build', () => {
  it('set no space, so the boot module changes nothing', async () => {
    const before = window.localStorage
    expect((import.meta.env as any).VITE_DATA_SPACE).toBeUndefined()
    await import('./dataspace-boot')
    expect(window.localStorage).toBe(before)
  })
})

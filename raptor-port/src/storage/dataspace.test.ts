// src/storage/dataspace.test.ts
// @vitest-environment jsdom
/* Each GitHub link keeps its own saved data (his D3356, 5 Dec 26; [PAGES-FOLLOWS-MAIN]). These tests are written to
   find the ways a preview could still reach the main link's data — a record listed by a scan, a clear that wipes the
   main link, a document drawer opened under the main link's name, two previews reading each other — and that the
   main link itself is left exactly as it was. */
import { describe, it, expect, afterEach } from 'vitest'
import { SpaceStorage, spacePrefix, installDataSpace, spaceIndexedDB, SPACE_NAME, pruneClosedSpaces, closedAnswer, closedNoteCheck, CLOSED_NOTE } from './dataspace'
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

describe('a closed preview\'s data is taken away (Fable\'s scenario 1: the browser\'s one allowance)', () => {
  /* walk round 1 measured each seeded link at about 205,000 characters of an allowance of about 5.2 million: about 25
     links fit, and every preview he ever opened on his phone kept its data — after about 22, the main link could not
     save. Opening a preview now takes away the data of previews GitHub no longer serves. */
  function world() {
    const real = fakeStorage()
    real.setItem('raptor:settings/rules', 'MAIN')                    // the main link's
    real.setItem('space:pr-1:raptor:settings/rules', 'ONE')          // this preview's own
    real.setItem('space:pr-5:raptor:settings/rules', 'FIVE')         // a preview GitHub no longer serves
    real.setItem('space:pr-5:leavewar:x', 'FIVE')
    real.setItem('space:pr-7:raptor:settings/rules', 'SEVEN')        // a preview still served
    real.setItem('space:pr-9:raptor:a', 'NINE')                      // one the check could not reach
    real.setItem('space:other:raptor:a', 'NOT A PREVIEW NAME')       // never touched: not pr-<number>
    const deleted: string[] = []
    const idb: any = {
      databases: async () => [{ name: 'raptor-docs' }, { name: 'space:pr-5:raptor-docs' }, { name: 'space:pr-7:raptor-docs' }],
      deleteDatabase: (n: string) => { deleted.push(n); return {} },
    }
    const served: Record<string, boolean | null> = { 'pr-5': false, 'pr-7': true, 'pr-9': null }
    return { real, idb, deleted, asked: [] as string[], served }
  }

  it('removes only a preview GitHub answers "not found" for — never the main link, this preview, a served one or an unreachable one', async () => {
    const w = world()
    const gone = await pruneClosedSpaces('pr-1', w.real, w.idb, async s => { w.asked.push(s); return w.served[s] })
    expect(gone).toEqual(['pr-5'])
    expect(w.asked.sort()).toEqual(['pr-5', 'pr-7', 'pr-9'])           // never asks about itself
    const left = [...w.real.m.keys()].sort()
    expect(left).toEqual(['raptor:settings/rules', 'space:other:raptor:a', 'space:pr-1:raptor:settings/rules', 'space:pr-7:raptor:settings/rules', 'space:pr-9:raptor:a'])
    expect(w.deleted).toEqual(['space:pr-5:raptor-docs'])            // its documents drawer too, and nothing else
  })

  it('a check that throws counts as unreachable: nothing removed', async () => {
    const w = world()
    const gone = await pruneClosedSpaces('pr-1', w.real, w.idb, async () => { throw new Error('offline') })
    expect(gone).toEqual([])
    expect(w.real.m.size).toBe(7)
    expect(w.deleted).toEqual([])
  })

  it('works without indexedDB\'s list of databases (older WebKit): deletes the documents drawer by its known name', async () => {
    const w = world()
    delete w.idb.databases
    await pruneClosedSpaces('pr-1', w.real, w.idb, async s => w.served[s])
    expect(w.deleted).toEqual(['space:pr-5:raptor-docs'])
  })

  /* A missing page is not a closed pull request: a pull request whose change turns notes-only has its preview folder
     taken down while it stays open, and its later app push rebuilds it — another preview's clean-up reading "not
     found" then erased an OPEN preview's saved work (Astra's re-read, chat 294). Only the closing job's own note
     (pages-publish.mjs --close writes it) counts as closed; a missing note, a redirect, an error or any other words
     are "could not tell" (a redirect: Astra's read, chat 293). */
  it('only the closing job\'s note counts as closed — never a missing page, a redirect, an error or other words', () => {
    expect(closedAnswer({ ok: true, status: 200 }, CLOSED_NOTE + '\n')).toBe(false)
    expect(closedAnswer({ ok: false, status: 404 }, null)).toBe(null)
    expect(closedAnswer({ ok: true, status: 200, redirected: true }, CLOSED_NOTE)).toBe(null)
    expect(closedAnswer({ ok: true, status: 200 }, '<!doctype html>')).toBe(null)
    expect(closedAnswer({ ok: false, status: 503 }, CLOSED_NOTE)).toBe(null)
    expect(closedAnswer({ ok: false, status: 429 }, null)).toBe(null)
  })

  it('the preview reads the closing job\'s note, at pr/<n>/closed.txt, and nothing else counts', () => {
    const boot = readFileSync('src/storage/dataspace-boot.ts', 'utf8')   // vitest runs from raptor-port/
    expect(boot).toMatch(/closedAnswer\(/)
    expect(boot).toMatch(/'\/closed\.txt'/)
    expect(boot).not.toMatch(/servedAnswer|index\.html'/)
    /* the note the closing job writes is the very words the clean-up looks for */
    const publisher = readFileSync('scripts/pages-publish.mjs', 'utf8')
    expect(publisher).toContain(`'${CLOSED_NOTE}'`)
  })

  /* Each answer is acted on the moment it comes, never held behind a slower one: a "closed" answer held while another
     preview's check hung could be acted on minutes later, after that pull request reopened and new work was saved
     under its name (Astra's second re-read, chat 294). */
  it('acts on each answer as it comes — a closed one is never held behind a slow one', async () => {
    const real = fakeStorage()
    real.setItem('raptor:x', 'MAIN')
    real.setItem('space:pr-1:x', 'OWN')
    real.setItem('space:pr-5:x', 'OLD')
    real.setItem('space:pr-9:x', 'OTHER')
    const deleted: string[] = []
    const idb: any = { databases: async () => [{ name: 'space:pr-5:raptor-docs' }], deleteDatabase: (n: string) => { deleted.push(n); return {} } }
    let release!: (v: boolean | null) => void
    const slow = new Promise<boolean | null>(r => { release = r })
    const cleaning = pruneClosedSpaces('pr-1', real, idb, async s => s === 'pr-5' ? false : slow)
    await new Promise(r => setTimeout(r, 0))
    expect(real.getItem('space:pr-5:x')).toBe(null)               // gone at once, while pr-9's answer still hangs
    expect(deleted).toEqual(['space:pr-5:raptor-docs'])
    real.setItem('space:pr-5:x', 'NEW AFTER REOPEN')              // reopened, rebuilt, new work saved meanwhile
    release(null)
    expect(await cleaning).toEqual(['pr-5'])
    expect(real.getItem('space:pr-5:x')).toBe('NEW AFTER REOPEN') // never removed late
    expect(deleted).toEqual(['space:pr-5:raptor-docs'])
    expect(real.getItem('raptor:x')).toBe('MAIN')
    expect(real.getItem('space:pr-9:x')).toBe('OTHER')
  })

  /* The check itself, run with a stand-in fetch and clock: it asks ../<n>/closed.txt of this preview's own address,
     fresh (no cache) and with a give-up signal, and an answer that took longer than 8 seconds of real time is "could
     not tell" — a phone that put the tab to sleep pauses the give-up timer, so an old "closed" could otherwise arrive
     after the pull request reopened (the third re-read, chat 294, Opus F1). */
  it('the closing-note check: its address, no cache, a give-up signal, and a late answer counts for nothing', async () => {
    const base = new URL('https://seejiaokai.github.io/Raptor/pr/1/')
    let clock = 1_000_000
    const asked: { url: string, init: any }[] = []
    const note = (delay: number, body = CLOSED_NOTE + '\n', status = 200) => async (url: any, init: any) => {
      asked.push({ url: String(url), init }); clock += delay
      return { ok: status === 200, status, redirected: false, text: async () => body } as any
    }
    expect(await closedNoteCheck(base, note(500), () => clock)('pr-5')).toBe(false)
    expect(asked[0].url).toBe('https://seejiaokai.github.io/Raptor/pr/5/closed.txt')
    expect(asked[0].init.cache).toBe('no-store')
    expect(asked[0].init.signal).toBeTruthy()
    expect(await closedNoteCheck(base, note(9000), () => clock)('pr-5')).toBe(null)         // slept past the limit
    expect(await closedNoteCheck(base, note(10, '', 404), () => clock)('pr-5')).toBe(null)
    expect(await closedNoteCheck(base, note(10, 'closed'), () => clock)('pr-5')).toBe(null)
  })

  it('the preview runs that check, a few seconds after it starts', () => {
    const boot = readFileSync('src/storage/dataspace-boot.ts', 'utf8')
    expect(boot).toMatch(/pruneClosedSpaces\(space, real\.localStorage!, real\.indexedDB, closedNoteCheck\(/)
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

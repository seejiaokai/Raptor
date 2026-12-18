// src/storage/dataspace.test.ts
// @vitest-environment jsdom
/* Each GitHub link keeps its own saved data (his D3356, 5 Dec 26; [PAGES-FOLLOWS-MAIN]). These tests are written to
   find the ways a preview could still reach the main link's data — a record listed by a scan, a clear that wipes the
   main link, a document drawer opened under the main link's name, two previews reading each other — and that the
   main link itself is left exactly as it was. */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { SpaceStorage, spacePrefix, installDataSpace, spaceIndexedDB, SPACE_NAME, clearOtherSpaces, LIVE_KEY, OPEN_KEY } from './dataspace'
import { idbDocStore } from './docstore'
import { docBoot, docAdd, docGet } from '../state/docs'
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
    real.setItem(LIVE_KEY + 'pr-1', 'T1')
    real.setItem('space:pr-5:raptor:settings/rules', 'FIVE')         // another preview
    real.setItem('space:pr-5:leavewar:x', 'FIVE')
    real.setItem(LIVE_KEY + 'pr-5', 'T5')
    real.setItem('space:pr-7:raptor:settings/rules', 'SEVEN')        // another, its pull request still open
    real.setItem('space:pr-12:raptor:a', 'TWELVE')                   // pr-12 beside pr-1: a different preview
    real.setItem(LIVE_KEY + 'pr-8', 'T8')                            // one that started but stored nothing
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
    /* pr-9 has only a documents drawer left, pr-8 only its token: both go too */
    expect(gone).toEqual(['pr-12', 'pr-5', 'pr-7', 'pr-8', 'pr-9'])
    expect([...w.real.m.keys()].sort()).toEqual(['leavewar:w1', 'raptor:settings/rules', 'space-live:pr-1', 'space:other:raptor:a', 'space:pr-1:raptor:settings/rules'])
    expect(w.real.getItem('space:pr-1:raptor:settings/rules')).toBe('ONE')
    expect(w.deleted.sort()).toEqual(['space:pr-5:raptor-docs', 'space:pr-9:raptor-docs'])   // never the main link's or its own
  })

  it('works without indexedDB\'s list of databases (older WebKit): deletes each documents drawer by its known name', async () => {
    const w = world()
    delete w.idb.databases
    expect(await clearOtherSpaces('pr-1', w.real, w.idb)).toEqual(['pr-12', 'pr-5', 'pr-7', 'pr-8'])
    expect(w.deleted).toEqual(['space:pr-12:raptor-docs', 'space:pr-5:raptor-docs', 'space:pr-7:raptor-docs', 'space:pr-8:raptor-docs'])
  })

  it('with nothing of another preview in this browser, clears nothing', async () => {
    const real = fakeStorage()
    real.setItem('raptor:x', 'MAIN'); real.setItem('space:pr-1:x', 'OWN'); real.setItem(LIVE_KEY + 'pr-1', 'T1')
    expect(await clearOtherSpaces('pr-1', real, null)).toEqual([])
    expect(real.m.size).toBe(3)
  })

  /* the token goes before the keys: an open tab of the cleared preview saves nothing from that moment, so no save of
     its can land between the removal of the keys and the token's (chat 295's re-reads, Opus: the order untested) */
  it('removes the cleared preview\'s token before its keys', async () => {
    const w = world()
    const order: string[] = []
    const remove = w.real.removeItem.bind(w.real)
    w.real.removeItem = (k: string) => { if (k.includes('pr-5')) order.push(k); remove(k) }
    await clearOtherSpaces('pr-1', w.real, w.idb)
    expect(order[0]).toBe(LIVE_KEY + 'pr-5')
    expect(order[1]).toBe(OPEN_KEY + 'pr-5')                         // its opening stamp with it (chat 296)
    expect(order.length).toBe(4)
  })

  function start(real: Storage, idb?: any) {
    const g: any = { localStorage: real }
    if (idb) g.indexedDB = idb
    installDataSpace('pr-5', g)
    return g.localStorage as Storage
  }

  /* Astra F2, Opus F2 (chat 295): a tab of a preview left open when another preview clears it kept saving into the
     cleared space, and its saves then mixed with a fresh start's demo data. A tab whose token has gone saves nothing. */
  it('an open tab of a cleared preview saves nothing more — not even after a fresh tab of it has started', async () => {
    const real = fakeStorage()
    const old = start(real)
    old.setItem('raptor:settings/rules', 'OLD')
    expect(real.getItem('space:pr-5:raptor:settings/rules')).toBe('OLD')
    await clearOtherSpaces('pr-1', real, null)
    old.setItem('raptor:weeks/w1', 'STALE')                           // dropped: its space was cleared
    expect(real.getItem('space:pr-5:raptor:weeks/w1')).toBe(null)
    const fresh = start(real)
    fresh.setItem('raptor:settings/rules', 'DEMO')
    old.setItem('raptor:weeks/w1', 'STALE AGAIN')                     // still dropped: the fresh tab's token is not its own
    old.removeItem('raptor:settings/rules')
    old.clear()
    const reloaded = start(real)
    expect(reloaded.getItem('raptor:weeks/w1')).toBe(null)
    expect(reloaded.getItem('raptor:settings/rules')).toBe('DEMO')    // the fresh tab and a reload share one token
    reloaded.setItem('raptor:x', 'SAVED')
    expect(fresh.getItem('raptor:x')).toBe('SAVED')
  })

  /* Astra F3 (chat 295): a mark written after the keys could fail on a full store, leaving no sign of the clearing.
     The token is REMOVED instead — a removal never fails — and a start without it begins clean. */
  it('a start with no token throws away whatever the space still holds, then starts clean', () => {
    const real = fakeStorage()
    real.setItem('space:pr-5:raptor:weeks/w1', 'HALF')               // a write that raced the clean-up across tabs
    real.setItem('raptor:settings/rules', 'MAIN')
    real.setItem('space:pr-1:raptor:x', 'ONE')
    const deleted: string[] = []
    const s = start(real, { open() {}, deleteDatabase: (n: string) => { deleted.push(n); return {} }, cmp() {} })
    expect(s.length).toBe(0)                                          // pr-5 starts empty: the demo data seeds it
    expect(deleted).toEqual(['space:pr-5:raptor-docs'])               // its drawer too, before the app opens it
    expect(real.getItem(LIVE_KEY + 'pr-5')).toBeTruthy()
    expect(real.getItem('raptor:settings/rules')).toBe('MAIN')        // the main link untouched
    expect(real.getItem('space:pr-1:raptor:x')).toBe('ONE')
  })

  it('a start that finds its token keeps its own data, and its drawer', () => {
    const real = fakeStorage()
    real.setItem('space:pr-5:raptor:x', 'KEPT')
    real.setItem(LIVE_KEY + 'pr-5', 'T5')
    const deleted: string[] = []
    const s = start(real, { open() {}, deleteDatabase: (n: string) => { deleted.push(n); return {} }, cmp() {} })
    expect(s.getItem('raptor:x')).toBe('KEPT')
    s.setItem('raptor:y', 'NEW')
    expect(real.getItem('space:pr-5:raptor:y')).toBe('NEW')
    expect(deleted).toEqual([])
  })

  it('sessionStorage, the tab\'s own, needs no token and is never dropped', () => {
    const real = fakeStorage(), sess = fakeStorage()
    const g: any = { localStorage: real, sessionStorage: sess }
    installDataSpace('pr-5', g)
    real.removeItem(LIVE_KEY + 'pr-5')
    g.sessionStorage.setItem('k', 'v')
    expect(sess.getItem('space:pr-5:k')).toBe('v')
  })

  /* a tab that got no token at its start (the main link alone fills the store) refuses every save, as the full store
     would (the app stops on its load-failure screen, as on any full store) — it never takes a token later, which bred a fault in three reads
     (chat 295's Opus F2; chat 296's fourth read, Astra and Opus F1; its fifth, Astra and Opus F1); a reload once there
     is room starts it normally */
  it('a tab that got no token on a full store refuses every save, never takes a token later, and a reload with room starts normally', () => {
    const real = fakeStorage()
    const set = real.setItem.bind(real)
    let full = true
    real.setItem = (k: string, v: string) => { if (full) throw new Error('QuotaExceededError'); set(k, v) }
    const s = start(real)
    expect(real.getItem(LIVE_KEY + 'pr-5')).toBe(null)
    full = false                                                      // room appears
    expect(() => s.setItem('raptor:x', 'WORK')).toThrow(/storage is full/)
    expect(real.getItem(LIVE_KEY + 'pr-5')).toBe(null)                // no token taken late
    expect(real.getItem('space:pr-5:raptor:x')).toBe(null)
    const again = start(real)                                         // a reload with room
    again.setItem('raptor:x', 'WORK')
    expect(real.getItem('space:pr-5:raptor:x')).toBe('WORK')
    expect(() => s.setItem('raptor:y', 'OLD')).toThrow()              // the first tab still refuses
  })

  it('the boot skips the clean-up of a tab that got no token', () => {
    const boot = readFileSync('src/storage/dataspace-boot.ts', 'utf8')
    expect(boot).toMatch(/if \(real\.localStorage && real\.token\(\) != null\) setTimeout/)
  })

  /* the fix's re-read, Opus F4: two previews opened a moment apart (or a phone holding back a background tab's timer)
     — the older one's clean-up, running late, cleared the newer one in use */
  it('a tab already cleared clears nothing, and no tab clears a preview opened after it', async () => {
    const real = fakeStorage()
    real.setItem('space:pr-1:x', 'A'); real.setItem(LIVE_KEY + 'pr-1', (1000).toString(36) + '-a')
    real.setItem('space:pr-2:x', 'B'); real.setItem(LIVE_KEY + 'pr-2', (2000).toString(36) + '-b')
    /* pr-1's tab (started at 1000) runs late: pr-2 was opened after it, so pr-2 stays */
    expect(await clearOtherSpaces('pr-1', real, null, (1000).toString(36) + '-a')).toEqual([])
    expect(real.getItem('space:pr-2:x')).toBe('B')
    /* pr-2's own clean-up clears pr-1 */
    expect(await clearOtherSpaces('pr-2', real, null, (2000).toString(36) + '-b')).toEqual(['pr-1'])
    /* and a pr-1 tab cleared already clears nothing, even an older preview */
    real.setItem('space:pr-3:x', 'C'); real.setItem(LIVE_KEY + 'pr-3', (500).toString(36) + '-c')
    expect(await clearOtherSpaces('pr-1', real, null, (1000).toString(36) + '-a')).toEqual([])
    expect(real.getItem('space:pr-3:x')).toBe('C')
  })

  /* the third short re-read (chat 296), Opus F1: the clean-up compared when each preview was first MADE, so a preview
     made earlier but opened again a moment after a newer one started was cleared while in use, and the older opening
     kept its data */
  it('a preview reopened a moment after a newer-made one started keeps its data; the other is cleared', async () => {
    const now = vi.spyOn(Date, 'now')
    try {
      const real = fakeStorage()
      const open = (space: string, t: number) => {
        now.mockReturnValue(t)
        const g: any = { localStorage: real }
        const r = installDataSpace(space, g)
        return { s: g.localStorage as Storage, r }
      }
      const five = open('pr-5', 1_000_000)                            // used yesterday; its data still here
      five.s.setItem('raptor:x', 'FIVE')
      const seven = open('pr-7', 2_000_000)                           // a new preview opened today
      seven.s.setItem('raptor:x', 'SEVEN')
      const again = open('pr-5', 2_002_000)                           // 2 s later pr-5 again: the newest opening
      expect(again.s.getItem('raptor:x')).toBe('FIVE')
      now.mockReturnValue(2_004_000)
      await clearOtherSpaces('pr-7', real, null, seven.r.token(), seven.r.startedAt)   // pr-7's clean-up, at 4 s
      now.mockReturnValue(2_006_000)
      await clearOtherSpaces('pr-5', real, null, again.r.token(), again.r.startedAt)   // pr-5's, at 4 s
      again.s.setItem('raptor:y', 'EDIT')
      expect(real.getItem('space:pr-5:raptor:x')).toBe('FIVE')
      expect(real.getItem('space:pr-5:raptor:y')).toBe('EDIT')
      expect(real.getItem('space:pr-7:raptor:x')).toBe(null)           // the older opening is the one cleared
    } finally { now.mockRestore() }
  })

  /* the same cause, the other way: a preview made later but never opened since is cleared by the next opening of an
     older-made one, as D3367 says ("clears every other") */
  it('a preview made later but not opened since is cleared by the next opening of an older-made one', async () => {
    const now = vi.spyOn(Date, 'now')
    try {
      const real = fakeStorage()
      const open = (space: string, t: number) => { now.mockReturnValue(t); const g: any = { localStorage: real }; const r = installDataSpace(space, g); return { s: g.localStorage as Storage, r } }
      open('pr-5', 1_000_000).s.setItem('raptor:x', 'FIVE')
      open('pr-7', 2_000_000).s.setItem('raptor:x', 'SEVEN')          // its tab closed before its clean-up ran
      const five = open('pr-5', 3_000_000)
      now.mockReturnValue(3_004_000)
      expect(await clearOtherSpaces('pr-5', real, null, five.r.token(), five.r.startedAt)).toEqual(['pr-7'])
      expect(real.getItem('space:pr-5:raptor:x')).toBe('FIVE')
    } finally { now.mockRestore() }
  })

  /* the third short re-read (chat 296), Astra F1: a newer opening of the same preview, and a token taken late on a
     full store, must not let an older opening clear a newer one */
  function openPreview(real: Storage, space: string) {
    const g: any = { localStorage: real }
    const back = installDataSpace(space, g)
    return { storage: g.localStorage as Storage, token: back.token, startedAt: back.startedAt }
  }

  it('a newer opening of the same preview outranks another preview', async () => {
    const clock = vi.spyOn(Date, 'now')
    try {
      const real = fakeStorage()
      clock.mockReturnValue(1000); const a = openPreview(real, 'pr-1')
      clock.mockReturnValue(3000); const b = openPreview(real, 'pr-2')
      clock.mockReturnValue(4000); const newestA = openPreview(real, 'pr-1')
      newestA.storage.setItem('x', 'KEEP')
      clock.mockReturnValue(5000); await clearOtherSpaces('pr-1', real, null, a.token(), a.startedAt)
      clock.mockReturnValue(7000)
      expect(await clearOtherSpaces('pr-2', real, null, b.token(), b.startedAt)).toEqual([])
      expect(newestA.storage.getItem('x')).toBe('KEEP')
    } finally { clock.mockRestore() }
  })

  it.each([false, true])('a delayed token must not let an older page clear a newer one (first save first: %s)', async firstSave => {
    const clock = vi.spyOn(Date, 'now')
    try {
      const real = fakeStorage()
      const set = real.setItem.bind(real)
      let full = true
      real.setItem = (k: string, v: string) => { if (full) throw new Error('QuotaExceededError'); set(k, v) }
      clock.mockReturnValue(1000); const a = openPreview(real, 'pr-1')
      full = false
      clock.mockReturnValue(3000); const b = openPreview(real, 'pr-2')
      b.storage.setItem('x', 'KEEP')
      if (firstSave) { clock.mockReturnValue(3500); expect(() => a.storage.setItem('x', 'DELAYED')).toThrow() }
      clock.mockReturnValue(5000)
      expect(await clearOtherSpaces('pr-1', real, null, a.token(), a.startedAt)).toEqual([])
      expect(b.storage.getItem('x')).toBe('KEEP')
      /* the fourth short re-read (chat 296), Astra: a late token let A outlive B's clean-up too — A takes none now */
      clock.mockReturnValue(7000)
      expect(await clearOtherSpaces('pr-2', real, null, b.token(), b.startedAt)).toEqual([])
      expect(real.getItem(LIVE_KEY + 'pr-1')).toBeNull()
      expect(real.getItem('space:pr-1:x')).toBeNull()
      expect(b.storage.getItem('x')).toBe('KEEP')
    } finally { clock.mockRestore() }
  })

  function cappedStorage(cap: number) {
    const s = fakeStorage()
    const set = s.setItem.bind(s)
    const used = () => [...s.m].reduce((n, [k, v]) => n + k.length + v.length, 0)
    s.setItem = (k: string, v: string) => {
      const old = s.m.has(k) ? k.length + s.m.get(k)!.length : 0
      if (used() - old + k.length + String(v).length > cap) throw new Error('QuotaExceededError')
      set(k, v)
    }
    return s
  }

  /* the third short re-read (chat 296), Opus F2: two tabs of one preview that both started on a full store had no token;
     once the clean-up freed room the first to save took one, and the other's saves were dropped all session */
  it('two tabs of one preview that start on a full store both save once there is room', async () => {
    const real = cappedStorage(200)
    real.setItem(LIVE_KEY + 'pr-1', 'aaaa-old')                                      // an older preview fills the store
    real.setItem('space:pr-1:raptor:big', 'x'.repeat(200 - 'space:pr-1:raptor:big'.length - (LIVE_KEY + 'pr-1').length - 8))
    const a = start(real)                                                             // pr-5 opened twice
    const b = start(real)
    await clearOtherSpaces('pr-5', real, null, null)                                  // tab A's clean-up, 4 s later
    a.setItem('raptor:a', 'A')
    b.setItem('raptor:b', 'B')
    expect(real.getItem('space:pr-5:raptor:a')).toBe('A')
    expect(real.getItem('space:pr-5:raptor:b')).toBe('B')
  })

  /* the fourth short re-read (chat 296), Opus F2: a reload whose opening stamp a full store refused was ordered by its
     token's first time, and an older opening's clean-up cleared the newest one in use */
  it('a reload on a full store whose opening stamp is refused still outranks a preview opened before it', async () => {
    const clock = vi.spyOn(Date, 'now')
    const rnd = vi.spyOn(Math, 'random').mockReturnValue(0.123456789)     // a token of a known length
    try {
      const CAP = 400
      const real = cappedStorage(CAP)
      const used = () => [...real.m].reduce((n, [k, v]) => n + k.length + v.length, 0)
      real.setItem('raptor:main', 'm'.repeat(CAP - 'raptor:main'.length - 30))      // room for a token, not a stamp too
      clock.mockReturnValue(1000); const a = openPreview(real, 'pr-1')
      expect(real.getItem(LIVE_KEY + 'pr-1')).not.toBe(null)                        // a token, no stamp
      expect(real.getItem(OPEN_KEY + 'pr-1')).toBe(null)
      real.setItem('raptor:main', 'm'.repeat(CAP - 'raptor:main'.length - 330))     // the main link frees room
      a.storage.setItem('x', 'A')
      clock.mockReturnValue(3000); const b = openPreview(real, 'pr-2')
      b.storage.setItem('seed', 'x'.repeat(CAP - used() - 'space:pr-2:seed'.length)) // its demo data fills the rest
      clock.mockReturnValue(4000); const a2 = openPreview(real, 'pr-1')              // pr-1 reloaded: the newest opening
      clock.mockReturnValue(7000); await clearOtherSpaces('pr-2', real, null, b.token(), b.startedAt)
      clock.mockReturnValue(8000); await clearOtherSpaces('pr-1', real, null, a2.token(), a2.startedAt)
      a2.storage.setItem('y', 'EDIT')
      expect(real.getItem('space:pr-1:y')).toBe('EDIT')
      expect(real.getItem('space:pr-1:x')).toBe('A')
      expect(real.getItem('space:pr-2:seed')).toBe(null)
      expect(real.getItem('raptor:main')!.length).toBe(CAP - 'raptor:main'.length - 330)   // the main link untouched
    } finally { clock.mockRestore(); rnd.mockRestore() }
  })

  /* the fifth short re-read (chat 296), Astra F1 and Opus F1: a tab that got no token, taking one late after both
     clean-ups, brought an older preview's data back, or outranked the newest opening — it takes none now */
  it('a tab that got no token can bring nothing back after the clean-ups, nor outrank a newer opening', async () => {
    const clock = vi.spyOn(Date, 'now')
    try {
      const real = cappedStorage(400)
      real.setItem('raptor:main', 'm'.repeat(389))                                   // the main link fills the store
      clock.mockReturnValue(1000); const a = openPreview(real, 'pr-1')               // no token, no stamp
      real.setItem('raptor:main', 'm'.repeat(89))                                    // the main link frees room
      clock.mockReturnValue(3000); const b = openPreview(real, 'pr-2')
      b.storage.setItem('x', 'KEEP')
      clock.mockReturnValue(7000); await clearOtherSpaces('pr-2', real, null, b.token(), b.startedAt)
      clock.mockReturnValue(8000)
      expect(() => a.storage.setItem('x', 'STALE AFTER CLEANUP')).toThrow()
      expect(real.getItem(LIVE_KEY + 'pr-1')).toBe(null)
      clock.mockReturnValue(9000); const again = openPreview(real, 'pr-1')
      expect(again.storage.getItem('x')).toBeNull()
      clock.mockReturnValue(13000); await clearOtherSpaces('pr-1', real, null, again.token(), again.startedAt)
      again.storage.setItem('y', 'EDIT')
      expect(real.getItem('space:pr-1:y')).toBe('EDIT')                              // the newest opening keeps its saves
      expect(real.getItem('raptor:main')).toBe('m'.repeat(89))
    } finally { clock.mockRestore() }
  })

  it('the preview clears the others a few seconds after it starts, and asks GitHub nothing', () => {
    const boot = readFileSync('src/storage/dataspace-boot.ts', 'utf8')   // vitest runs from raptor-port/
    expect(boot).toMatch(/if \(real\.localStorage && real\.token\(\) != null\) setTimeout\(\(\) => \{ void clearOtherSpaces\(space, real\.localStorage!, real\.indexedDB, real\.token\(\), real\.startedAt\)/)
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

/* Astra F1, Opus F1 (chat 295): a preview's documents drawer, held open by one tab, blocked the clean-up's delete, and a
   new tab's open waited behind that delete — the app stayed on its loading claw. The drawer now lets go when another
   tab deletes it, never opens again in that page, and start-up stops waiting after a limit. */
describe('the documents drawer lets go when another tab deletes it', () => {
  function fakeIdb(succeed = true) {
    const dbs: any[] = []
    const opens: any[] = []
    const writes: any[] = []
    const makeDb = () => {
      const db: any = {
        closed: false,
        close() { this.closed = true },
        transaction() {
          /* as a real browser: a closed connection takes no transaction (the fix re-read, Astra F2) */
          if (db.closed) throw new Error('InvalidStateError: the connection is closed')
          const tx: any = {}
          const store = {
            getAll() { const r: any = {}; setTimeout(() => { r.result = []; r.onsuccess?.() }, 0); return r },
            put(rec: any) { writes.push(rec); setTimeout(() => tx.oncomplete?.(), 0) },
          }
          tx.objectStore = () => store
          return tx
        },
      }
      return db
    }
    const factory: any = {
      open() {
        const req: any = {}
        opens.push(req)
        if (succeed) setTimeout(() => { const db = makeDb(); dbs.push(db); req.result = db; req.onsuccess?.() }, 0)
        return req
      },
    }
    /* answer an open that was held back */
    const answer = (i: number) => { const db = makeDb(); dbs.push(db); opens[i].result = db; opens[i].onsuccess?.() }
    return { factory, dbs, opens, writes, answer }
  }

  afterEach(async () => { await docBoot(null); delete (globalThis as any).indexedDB })

  it('closes on another tab\'s delete, and a later save neither reopens it, writes, nor fails', async () => {
    const f = fakeIdb()
    ;(globalThis as any).indexedDB = f.factory
    const store = idbDocStore()
    await store.load()
    expect(f.opens.length).toBe(1)
    f.dbs[0].onversionchange()                                        // another tab deletes the drawer
    expect(f.dbs[0].closed).toBe(true)
    await store.put({ id: 'd1' } as any)                              // dropped quietly
    expect(f.opens.length).toBe(1)                                    // never opened again
    expect(f.writes).toEqual([])
  })

  it('start-up stops waiting for a drawer that never answers, and goes on without it', async () => {
    const f = fakeIdb(false)
    ;(globalThis as any).indexedDB = f.factory
    await expect(idbDocStore(30).load()).rejects.toThrow(/slow/)
    await docBoot(idbDocStore(30))                                    // resolves: start-up is not held
  })

  /* the fix's re-read, Astra F1: the first limit was on the open itself, so a drawer merely slow to open on a healthy
     phone — the main link's too — left every document of that session unsaved, without a word */
  it('a drawer slow to open still opens: its files load and a save made meanwhile goes through', async () => {
    const f = fakeIdb(false)
    ;(globalThis as any).indexedDB = f.factory
    await docBoot(idbDocStore(30))                                    // start-up stopped waiting
    const added = docAdd(new Blob(['paper'], { type: 'application/pdf' }) as any)
    expect(added.id).not.toBe('')
    expect(f.writes).toEqual([])                                      // waiting for the drawer
    f.answer(0)                                                       // the drawer opens, late
    await new Promise(r => setTimeout(r, 20))
    expect(f.writes.map(w => w.id)).toEqual([added.id])
  })

  /* the third short re-read (chat 296), Opus F3: the test above held only the save half — the files the late drawer
     already held must reach the cache too */
  it('a drawer slow to open fills the cache with the files it already held, once it opens', async () => {
    const stored = { id: 'doc-held-before', name: 'scan.pdf', mime: 'application/pdf', size: 5, blob: new Blob(['paper']) }
    let req: any = null
    ;(globalThis as any).indexedDB = { open() { req = {}; return req } }             // held back: answered below
    await docBoot(idbDocStore(30))                                                    // start-up stopped waiting
    expect(docGet('doc-held-before')).toBe(null)
    const db: any = {
      close() {},
      transaction() {
        const tx: any = {}
        tx.objectStore = () => ({
          getAll() { const r: any = {}; setTimeout(() => { r.result = [stored]; r.onsuccess?.() }, 0); return r },
          put() { setTimeout(() => tx.oncomplete?.(), 0) },
        })
        return tx
      },
    }
    req.result = db; req.onsuccess?.()                                                // the drawer opens, late
    await new Promise(r => setTimeout(r, 20))
    expect(docGet('doc-held-before')?.name).toBe('scan.pdf')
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

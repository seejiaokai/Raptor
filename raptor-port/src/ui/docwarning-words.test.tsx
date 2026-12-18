// @vitest-environment jsdom
/* [DOC-WARNING-WORDS] A and B — the document warning's words and the one note for one pick (his D3457, D3458, D3463,
   9 Dec 26; the look page https://claude.ai/artifact/5v5LeoNNFBEnQgHZudARYz, A1 and B1). A file the browser could not
   keep is said in his words — "it may be gone after a reload. Keep your own copy." — never "your browser storage may be
   full", which can lead a person to clear the site's data and wipe everything the app keeps in that browser (D3458).
   Two files picked at once, one not kept and one refused as over 8 MB: ONE grey note, the warning first, then the
   refusal, each naming its file (D3457, D3463) — also when the warning comes late (a write refused, or unconfirmed
   after 3 s: Fable's view, "force the warning first"); two files not kept are said once, both named. The words were
   drafted by Opus and reviewed by a fresh Fable (D2441): docs/superpowers/briefs/2026-12-09-hosting-trial-fixreads/words/.
   Driven through the app's one Document button (ui/InputWindow.tsx DocField) as the browser hands it files. */
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { act, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { DocField } from './InputWindow'
import { HOOKS } from '../engine/hooks'
import { initStore } from '../state/store'
import { docBoot, docWarning, DOC_PUT_LIMIT_MS, type DocDurable } from '../state/docs'
import { setSession } from '../state/auth'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const ONE = "Couldn't save that document: it may be gone after a reload. Keep your own copy."
const JOINED = "Couldn't save that document: scan1.jpg may be gone after a reload. Keep your own copy. · photo2.jpg is over 8 MB — attach a smaller photo or PDF"
const TWO = "Couldn't save that document: scan1.jpg and photo2.jpg may be gone after a reload. Keep your own copies."
const TOO_BIG = 'That file is over 8 MB — attach a smaller photo or PDF'

const file = (name: string, mb = 0.001) => {
  const f = new File(['x'], name, { type: name.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg' })
  Object.defineProperty(f, 'size', { value: Math.round(mb * 1024 * 1024) })
  return f
}
/* a drawer that never opens; one that opens but never answers a write; a healthy one */
const broken = (): DocDurable => ({ load: () => Promise.reject(new Error('no drawer')), put: () => Promise.resolve() })
const silent = (): DocDurable => ({ load: () => Promise.resolve([]), put: () => new Promise<void>(() => {}) })
const healthy = (): DocDurable => ({ load: () => Promise.resolve([]), put: () => Promise.resolve() })

let host: HTMLDivElement | null = null, root: Root | null = null
function Harness() { const [ids, setIds] = useState<string[]>([]); return <DocField ids={ids} onIds={setIds} viewRow={() => ({ person: 'bane', type: 'OML' })} /> }
async function mount() {
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  await act(async () => { root!.render(<Harness />) })
}
async function pick(...files: File[]) {
  const input = host!.querySelector('.docfield input[type=file]') as HTMLInputElement
  Object.defineProperty(input, 'files', { configurable: true, value: files })
  await act(async () => { input.dispatchEvent(new Event('change', { bubbles: true })) })
}
let said: [string, any][] = []

beforeAll(() => {
  ;(URL as any).createObjectURL = vi.fn(() => 'blob:stub')
  ;(URL as any).revokeObjectURL = vi.fn()
  initStore()
})
afterEach(async () => {
  if (root) await act(async () => { root!.unmount() })
  host?.remove(); host = null; root = null
  setSession(null)
  vi.useRealTimers(); vi.restoreAllMocks()
})
afterAll(async () => { await docBoot(null) })
async function start(drawer: DocDurable) {
  await docBoot(drawer)
  said = []
  vi.spyOn(HOOKS, 'toast').mockImplementation((m: any, k: any) => { said.push([String(m), k]) })
  await mount()
}

describe('[DOC-WARNING-WORDS] B — the warning\'s words (D3458, D3463)', () => {
  it('the warning on its own reads his words, never "storage may be full"', () => {
    expect(docWarning([])).toBe(ONE)
    expect(ONE).not.toMatch(/storage|full|clear/i)
  })
  it('one file the drawer could not keep: one grey note in his words', async () => {
    await start(broken())
    await pick(file('scan1.jpg'))
    expect(said).toEqual([[ONE, 'blocked']])
  })
})

describe('[DOC-WARNING-WORDS] A — one pick, one note (D3457, D3463)', () => {
  it('a file not kept and a file over 8 MB: one grey note, the warning first, each file named', async () => {
    await start(broken())
    await pick(file('scan1.jpg'), file('photo2.jpg', 9))
    expect(said).toEqual([[JOINED, 'blocked']])
  })
  it('…in either order of the pick: still the warning first', async () => {
    await start(broken())
    await pick(file('photo2.jpg', 9), file('scan1.jpg'))
    expect(said).toEqual([[JOINED, 'blocked']])
  })
  it('two files not kept: said once, both named', async () => {
    await start(broken())
    await pick(file('scan1.jpg'), file('photo2.jpg'))
    expect(said).toEqual([[TWO, 'blocked']])
  })
  it('a warning that comes late (no answer in 3 s) still leads, and the refusal is not lost', async () => {
    vi.useFakeTimers()
    await start(silent())
    await pick(file('scan1.jpg'), file('photo2.jpg', 9))
    expect(said, 'at once: the refusal, as today').toEqual([[TOO_BIG, 'warn']])
    await act(async () => { vi.advanceTimersByTime(DOC_PUT_LIMIT_MS + 200) })
    expect(said.slice(1), 'then: one grey note, the warning first, then the refusal').toEqual([[JOINED, 'blocked']])
  })
  it('two late warnings of one pick: said once, both named', async () => {
    vi.useFakeTimers()
    await start(silent())
    await pick(file('scan1.jpg'), file('photo2.jpg'))
    expect(said).toEqual([])
    await act(async () => { vi.advanceTimersByTime(DOC_PUT_LIMIT_MS + 200) })
    expect(said).toEqual([[TWO, 'blocked']])
  })
  /* R8 of chat 346's reads (Opus 4): a write the drawer REFUSES quickly is said at once — and the pick's other file, its
     write still under way and about to land, was named with it as "may be gone": a file that was kept */
  it('R8: one file refused at once, the other kept a moment later → only the refused one is said', async () => {
    vi.useFakeTimers()
    await start({
      load: () => Promise.resolve([]),
      put: r => r.name === 'scan1.jpg'
        ? new Promise<void>((_, no) => { setTimeout(() => no(new Error('quota')), 50) })
        : new Promise<void>(ok => { setTimeout(ok, 250) }),
    })
    await pick(file('scan1.jpg'), file('photo2.jpg'))
    await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS + 200) })
    expect(said, 'scan1 alone — photo2 was kept').toEqual([[ONE, 'blocked']])
  })
  /* N1 of chat 351's fix read (a fresh Opus and a fresh Fable reader, each with its own proof, reproduced by the host):
     R8's fix said a refused file alone — so when the pick's other file was lost too, each was said alone as "it", the
     second note replacing the first, and the person never learned which two files to keep. D3463: "two lost files said
     once", both named. A refusal now waits while another file of the pick is unsettled, and the pick says once. */
  it('N1: one refused, the other never confirmed (late) → said once, both named', async () => {
    vi.useFakeTimers()
    await start({
      load: () => Promise.resolve([]),
      put: r => r.name === 'scan1.jpg'
        ? new Promise<void>((_, no) => { setTimeout(() => no(new Error('quota')), 50) })
        : new Promise<void>(() => {}),
    })
    await pick(file('scan1.jpg'), file('photo2.jpg'))
    await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS + 200) })
    expect(said).toEqual([[TWO, 'blocked']])
  })
  it('N1: both refused, a moment apart → said once, both named', async () => {
    vi.useFakeTimers()
    await start({
      load: () => Promise.resolve([]),
      put: r => new Promise<void>((_, no) => { setTimeout(() => no(new Error('quota')), r.name === 'scan1.jpg' ? 50 : 120) }),
    })
    await pick(file('scan1.jpg'), file('photo2.jpg'))
    await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS + 200) })
    expect(said).toEqual([[TWO, 'blocked']])
  })
  /* S1 of chat 352's fix read (all four readers, each with its own proof): the refusal N1 holds for the pick's other
     file is said from THAT file's settling — which skipped the rule a file's own warning keeps (state/docs.ts docAdd):
     to the person who attached it, or on the sign-in screen with nobody in, never to someone else who signed in on this
     page meanwhile (his D3459 — D2205's path lets the next person in while a text save has failed), and never once the
     document drawer has been booted again. A held note not said is dropped. */
  const heldThenSettles = (how: 'kept' | 'refused' | 'late'): DocDurable => ({
    load: () => Promise.resolve([]),
    put: r => r.name === 'scan1.jpg'
      ? new Promise<void>((_, no) => { setTimeout(() => no(new Error('quota')), 50) })
      : new Promise<void>((ok, no) => { if (how === 'kept') setTimeout(ok, 1500); if (how === 'refused') setTimeout(() => no(new Error('quota')), 1500) }),
  })
  it.each(['kept', 'refused', 'late'] as const)('S1: a refusal held for the other file is never said to the next person signed in on this page (the other file %s)', async how => {
    vi.useFakeTimers()
    await start(heldThenSettles(how))
    setSession({ user: 'acad', pid: 'stiff', role: 'admin' })
    await pick(file('scan1.jpg'), file('photo2.jpg'))
    await act(async () => { await vi.advanceTimersByTimeAsync(100) })
    expect(said, 'scan1 refused: held while photo2 is unsettled').toEqual([])
    setSession(null)
    setSession({ user: 'acad9', pid: 'kes9', role: 'admin' })
    await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS + 200) })
    expect(said, 'the next person reads of a file that is not theirs').toEqual([])
  })
  it('S1: …still said to the person who attached it, and on the sign-in screen with nobody in', async () => {
    vi.useFakeTimers()
    await start(heldThenSettles('kept'))
    setSession({ user: 'acad', pid: 'stiff', role: 'admin' })
    await pick(file('scan1.jpg'), file('photo2.jpg'))
    await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS + 200) })
    expect(said, 'to him').toEqual([[ONE, 'blocked']])
    said = []
    await pick(file('scan1.jpg'), file('photo2.jpg'))
    await act(async () => { await vi.advanceTimersByTimeAsync(100) })
    setSession(null)
    await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS + 200) })
    expect(said, 'nobody signed in: on the sign-in screen').toEqual([[ONE, 'blocked']])
  })
  it('S1: …and never under a document drawer booted since the pick', async () => {
    vi.useFakeTimers()
    await start(heldThenSettles('kept'))
    setSession({ user: 'acad', pid: 'stiff', role: 'admin' })
    await pick(file('scan1.jpg'), file('photo2.jpg'))
    await act(async () => { await vi.advanceTimersByTimeAsync(100) })
    expect(said).toEqual([])
    await docBoot(healthy())
    await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS + 200) })
    expect(said, "an old boot's held note is not the new boot's to say").toEqual([])
  })
  /* S2 of chat 352's fix read (Opus F2): what the pick held was kept by file NAME, so two files of one name — an
     iPhone's photo picks can share one — one refused and one kept, were said as two files lost */
  it('S2: two files of one name, one refused and one kept → said as one file lost', async () => {
    vi.useFakeTimers()
    let n = 0
    await start({
      load: () => Promise.resolve([]),
      put: () => (n++ === 0
        ? new Promise<void>((_, no) => { setTimeout(() => no(new Error('quota')), 50) })
        : new Promise<void>(ok => { setTimeout(ok, 250) })),
    })
    await pick(file('image.jpg'), file('image.jpg'))
    await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS + 200) })
    expect(said).toEqual([[ONE, 'blocked']])
  })
  it('S2: two files of one name, both refused → said once, as two files lost', async () => {
    vi.useFakeTimers()
    let n = 0
    await start({
      load: () => Promise.resolve([]),
      put: () => new Promise<void>((_, no) => { setTimeout(() => no(new Error('quota')), n++ === 0 ? 50 : 120) }),
    })
    await pick(file('image.jpg'), file('image.jpg'))
    await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS + 200) })
    expect(said).toEqual([["Couldn't save that document: image.jpg and image.jpg may be gone after a reload. Keep your own copies.", 'blocked']])
  })
  /* T4 of chat 352's third read (Opus F1, Fable F2, Astra's one finding — S2's twin): the files lost DURING the pick
     itself — the drawer never opened, still opening, or its write thrown at once — were still kept by NAME, so two
     files of one name lost there were said as one: "it … your own copy". The same words now as S2's late path says
     for the same two files (D3463: two lost files said once, both named). */
  const TWO_SAME = "Couldn't save that document: image.jpg and image.jpg may be gone after a reload. Keep your own copies."
  it.each([
    ['the drawer never opened (failed at start-up)', (): DocDurable => broken()],
    ['the drawer still opening (start-up stopped waiting)', (): DocDurable => ({ load: () => Promise.reject({ late: new Promise(() => {}) }), put: () => new Promise<void>(() => {}) })],
    ['the write thrown at once', (): DocDurable => ({ load: () => Promise.resolve([]), put: () => { throw new Error('write refused') } })],
  ] as const)('T4: two files of one name, both lost at the pick itself — %s → said once, as two files lost', async (_how, drawer) => {
    await start(drawer())
    setSession({ user: 'acad', pid: 'stiff', role: 'admin' })
    await pick(file('image.jpg'), file('image.jpg'))
    expect(said).toEqual([[TWO_SAME, 'blocked']])
  })
  it("T4: …and one file lost at the pick itself is still said alone, as \"it\"; three keep the pick's order", async () => {
    await start(broken())
    await pick(file('image.jpg'))
    expect(said).toEqual([[ONE, 'blocked']])
    said = []
    await pick(file('b.jpg'), file('a.jpg'), file('b.jpg'))
    expect(said).toEqual([["Couldn't save that document: b.jpg, a.jpg and b.jpg may be gone after a reload. Keep your own copies.", 'blocked']])
  })
  /* U4 of chat 352's fourth read (Astra's finding 2 — T4's twin): one pick, one file lost at the pick itself (its
     write thrown at once) and the other lost LATER (refused, or never confirmed). The first was said at the pick's
     end and the second by the late path, each alone: two notes, each "it … your own copy", neither naming both
     (D3463: two lost files said once, both named). One collection now, by file id, said once in the pick's order
     when the pick's last write has settled or reached its limit — and a file then kept is never named (R8). */
  const firstThrows = (then: 'refused' | 'late' | 'kept'): DocDurable => {
    let n = 0
    return {
      load: () => Promise.resolve([]),
      put: () => {
        if (n++ === 0) throw new Error('write refused at once')
        return new Promise<void>((ok, no) => { if (then === 'refused') setTimeout(() => no(new Error('quota')), 100); if (then === 'kept') setTimeout(ok, 100) })
      },
    }
  }
  it.each(['refused', 'late'] as const)("U4: one file lost at the pick itself and the other %s later → said once, both named (Astra's proof)", async how => {
    vi.useFakeTimers()
    await start(firstThrows(how))
    setSession({ user: 'acad', pid: 'stiff', role: 'admin' })
    await pick(file('image.jpg'), file('image.jpg'))
    expect(said, 'not yet: the other file of the pick is still unsettled').toEqual([])
    await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS + 1) })
    expect(said).toEqual([[TWO_SAME, 'blocked']])
  })
  it("U4: …in the pick's order, the file lost at once first where it was picked first", async () => {
    vi.useFakeTimers()
    await start(firstThrows('refused'))
    await pick(file('b.jpg'), file('a.jpg'))
    await act(async () => { await vi.advanceTimersByTimeAsync(200) })
    expect(said).toEqual([["Couldn't save that document: b.jpg and a.jpg may be gone after a reload. Keep your own copies.", 'blocked']])
  })
  it('U4: …and where the other file is then kept, only the lost one is said, once', async () => {
    vi.useFakeTimers()
    await start(firstThrows('kept'))
    await pick(file('scan1.jpg'), file('photo2.jpg'))
    expect(said).toEqual([])
    await act(async () => { await vi.advanceTimersByTimeAsync(200) })
    expect(said).toEqual([[ONE, 'blocked']])
    await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS) })
    expect(said.length, 'once').toBe(1)
  })
  it('U4: …and what is held from the pick itself keeps S1 — never said to the next person signed in on this page', async () => {
    vi.useFakeTimers()
    await start(firstThrows('refused'))
    setSession({ user: 'acad', pid: 'stiff', role: 'admin' })
    await pick(file('private-scan.pdf'), file('photo.pdf'))
    setSession(null)
    setSession({ user: 'acad9', pid: 'kes9', role: 'admin' })
    await act(async () => { await vi.advanceTimersByTimeAsync(DOC_PUT_LIMIT_MS + 1) })
    expect(said).toEqual([])
  })
  it('(control) a healthy drawer: a file over 8 MB is refused as today, and nothing else is said', async () => {
    vi.useFakeTimers()
    await start(healthy())
    await pick(file('scan1.jpg'), file('photo2.jpg', 9))
    await act(async () => { vi.advanceTimersByTime(DOC_PUT_LIMIT_MS + 200) })
    expect(said).toEqual([[TOO_BIG, 'warn']])
  })
})

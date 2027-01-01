// @vitest-environment jsdom
/* [DOC-WARNING-WORDS] A — THE LEAVE WAR'S DOCUMENT BUTTON SAYS ONE PICK AS ONE NOTE (his D3457, D3463; the words D3458).
   docwarning-words.test.tsx mounts the one Document button (ui/InputWindow.tsx DocField) on its own; nothing picked files
   through a Leave War window's own Document row, so the break tests of chat 355
   (scripts/handpass/breaks/draft-count-doc-words.json) left that door green when the Leave War drew a button of its own
   that stored each file by itself. Here two files are picked through the bid window's row (the grid tapped) and the drag
   window's row (one person), with the document drawer failed as the app wires it (boot.ts: the warning a lost upload
   raises outside a pick), and the person is told once, both files named. */
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { INPUTS } from '../engine/inputs'
import { HOOKS } from '../engine/hooks'
import { initStore, lwHistInit, setPeople, setRole } from '../leavewar/state/store'
import { initStore as raptorInitStore, notify } from '../state/store'
import { setSession } from '../state/auth'
import { projectPeople } from '../leavewar/state/raptorRoster'
import { wireLeaveWarSync } from '../leavewar/sync'
import { _resetTimeline } from '../undo/timeline'
import { installGlobalUndo } from '../state/undo-wire'
import { setLwOnScreen } from '../leavewar/state/screen'
import { memoryBackend } from '../leavewar/state/storage'
import { Matrix } from '../leavewar/ui/Matrix'
import { SelectSheet } from '../leavewar/ui/SelectSheet'
import { setDocView } from './pops'
import { docBoot, docWarning, type DocDurable } from '../state/docs'

/* read on a day of the app's own weeks, not on today's: left to the clock, it failed from 1 January 2027 on */
beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 6, 13, 9)) })
afterAll(() => { vi.useRealTimers() })

const ISNAP = JSON.stringify(INPUTS)
const TWO = "Couldn't save that document: scan1.jpg and photo2.jpg may be gone after a reload. Keep your own copies."
const file = (name: string) => {
  const f = new File(['x'], name, { type: 'image/jpeg' })
  Object.defineProperty(f, 'size', { value: 1024 })
  return f
}
const pick = (input: HTMLInputElement, ...files: File[]) => {
  Object.defineProperty(input, 'files', { configurable: true, value: files })
  fireEvent.change(input)
}
/* a drawer that never opens (storage refused at start-up) */
const broken = (): DocDurable => ({ load: () => Promise.reject(new Error('no drawer')), put: () => Promise.resolve() })
let said: [string, any][] = []

beforeAll(() => {
  ;(URL as any).createObjectURL = vi.fn(() => 'blob:stub')
  ;(URL as any).revokeObjectURL = vi.fn()
})
/* the Leave War on its own (the grid's world — as leavewar/ui/docchip-open.test.tsx's bid window), or wired to Raptor */
function lwOnly() { initStore(memoryBackend()); lwHistInit(); setRole('admin'); setLwOnScreen(true); act(() => { setDocView(null); notify() }) }
function wired() {
  INPUTS.length = 0
  JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  setSession({ user: 'ad', role: 'admin' })
  raptorInitStore()
  initStore(memoryBackend())
  setPeople(projectPeople())
  wireLeaveWarSync()
  _resetTimeline(); lwHistInit(); installGlobalUndo()
  setRole('admin'); setLwOnScreen(true)
  act(() => { setDocView(null); notify() })
}
/* the drawer failed, and the warning wired as the app wires it (boot.ts bootApp) */
async function drawerFailed() {
  await docBoot(broken(), () => HOOKS.toast(docWarning([]), 'blocked'))
  said = []
  vi.spyOn(HOOKS, 'toast').mockImplementation((m: any, k: any) => { said.push([String(m), k]) })
}
afterEach(() => {
  vi.restoreAllMocks()
  act(() => { setDocView(null) })
  _resetTimeline(); setSession(null)
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((i: any) => INPUTS.push(i))
})
afterAll(async () => { await docBoot(null) })

describe('[DOC-WARNING-WORDS] A — a Leave War window\'s Document button: one pick, one note (D3457, D3463)', () => {
  it('the bid window (the grid tapped): two files not kept → one grey note, both named', async () => {
    lwOnly()
    await drawerFailed()
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('cell-dusk-2026-01-30'))
    const row = screen.getByTestId('bid-doc-row')
    pick(row.querySelector('input[type=file]') as HTMLInputElement, file('scan1.jpg'), file('photo2.jpg'))
    expect(screen.getByTestId('bid-doc-row').querySelectorAll('.docchip'), 'both files are on the row for this session').toHaveLength(2)
    expect(said).toEqual([[TWO, 'blocked']])
  })

  it('the drag window (one person): two files not kept → one grey note, both named', async () => {
    wired()
    await drawerFailed()
    const P = 'dusk'
    render(<SelectSheet sel={{ people: [P], from: '2026-02-12', to: '2026-02-13', cells: [{ personId: P, date: '2026-02-12' }, { personId: P, date: '2026-02-13' }] } as any}
      people={() => 'Dusk'} role="admin" canDecide onDone={() => {}} onMove={() => {}} onClose={() => {}} onPostOut={() => undefined} />)
    pick(screen.getByTestId('sel-doc-row').querySelector('input[type=file]') as HTMLInputElement, file('scan1.jpg'), file('photo2.jpg'))
    expect(screen.getByTestId('sel-doc-row').querySelectorAll('.docchip')).toHaveLength(2)
    expect(said).toEqual([[TWO, 'blocked']])
  })
})

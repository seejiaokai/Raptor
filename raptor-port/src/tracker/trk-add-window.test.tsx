// @vitest-environment jsdom
/* THE "+ ADD" WINDOW AS DRAWN (his D4900 and D4901, 31 Dec 26 — [TRK-NO-TYPED-STUDENT], docs/mock/2026-12-31-trk-roster-only/):
   a student is picked from the roster and never typed, so the box "Or type a callsign" and OK are gone, a search that finds
   nobody adds nobody, and with no aircrew at all it says so in place of the window. It turns D191 (a callsign typed into the
   search was added) and the old "Student callsign:" box. */
import { afterEach, beforeEach, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render } from '@testing-library/react'
import { useSyncExternalStore } from 'react'
import * as core from './app/core.js'
import { setStorageImpl } from './storage.js'
import { setPeople } from './people.js'
import { Whiteboard } from '../storage/whiteboard'
import { trackerTarget } from '../storage/adapters'
import { DlgModal } from './components/Modals.jsx'

const C: any = core
const RAVEN = { id: 'zza', cs: 'Raven', seat: 'FCP', q: 'OCU', sxo: false }, MERLIN = { id: 'zzb', cs: 'Merlin', seat: 'RCP', q: 'OCU', sxo: false }
const NONE = 'There are no aircrew on the squadron roster. An admin can add them on Admin → Users.'
let board: HTMLDivElement
const $ = (s: string) => document.querySelector(s) as HTMLElement | null
const tick = () => new Promise(r => setTimeout(r, 0))
const some = async (n = 6) => { for (let i = 0; i < n; i++) await tick() }
const Live = () => { useSyncExternalStore(C.subscribe, C.getVersion); return <DlgModal /> }
const rows = () => [...document.querySelectorAll('#dlgList .dlg-item .dlg-lbl')].map(x => x.textContent)
const find = async (v: string) => { await act(async () => { fireEvent.change($('#dlgFilter')!, { target: { value: v } }) }) }
const enter = async () => { await act(async () => { fireEvent.keyDown($('#dlgFilter')!, { key: 'Enter' }); await some() }) }
let adding: Promise<any>
const press = async () => { await act(async () => { adding = C.addStudent(); await some() }) }
const over = async () => { await act(async () => { await adding; await C.whenLoaded(); await some() }) }
const on = () => C.roster.map((r: any) => C.pidOf(r.id)).filter(Boolean)

beforeEach(async () => {
  try { localStorage.clear() } catch { /* none */ }
  setStorageImpl(trackerTarget(new Whiteboard()))
  board = document.createElement('div'); board.id = 'board'; document.body.appendChild(board)
  while (C.dlg) C.dlgClose(null)
  setPeople([RAVEN, MERLIN]); C.resetInitForTests(); await C.rehydrateForTests(); await C.init(); await C.whenLoaded(); await some()
  render(<Live />)
})
afterEach(async () => { await act(async () => { while (C.dlg) C.dlgClose(null); await some() }); cleanup(); board.remove(); setPeople([]) })

it('it holds the course start, the search, the roster and Cancel: no box to type a callsign in, and no OK (D4900, D4901)', async () => {
  await press(); expect($('#dlgMsg')!.textContent).toBe('Add a crew member'); expect($('#dlgDate')).toBeTruthy(); expect($('.dlg-listtitle')!.textContent).toBe('From the squadron roster'); expect($('#dlgFilter')).toBeTruthy(); expect(rows()).toEqual(['Raven', 'Merlin'])
  expect($('#dlgInput'), 'nothing to type a name in').toBeNull(); expect($('#dlgOk'), 'a tap on a name adds him, so there is nothing to confirm').toBeNull(); expect($('#dlgCancel')!.textContent).toBe('Cancel')
  const n = C.roster.length; await act(async () => { fireEvent.click($('#dlgCancel')!) }); await over(); expect(C.dlg).toBeNull(); expect(C.roster.length).toBe(n)
})
it('a search that finds nobody says so and promises nothing; Enter then adds nobody and leaves the window as it is (D4900 over D191)', async () => {
  await press(); const n = C.roster.length; await find('Zzyx'); expect($('.dlg-none')!.textContent).toBe('No aircrew on the roster match “Zzyx”.'); await enter()
  expect(C.dlg, 'the window still stands').toBeTruthy(); expect(($('#dlgFilter') as HTMLInputElement).value).toBe('Zzyx'); expect(C.roster.length).toBe(n)
  await find(''); expect(rows()).toEqual(['Raven', 'Merlin']); await act(async () => { C.dlgClose(null) }); await over(); expect(C.roster.length).toBe(n)
})
it('Enter with one name left adds him, by his person; with two left it adds nobody', async () => {
  await press(); await find('r'); expect(rows()).toEqual(['Raven', 'Merlin']); await enter(); expect(C.dlg, 'two left: he has not chosen').toBeTruthy(); expect(on()).toEqual([])
  await find('merl'); expect(rows()).toEqual(['Merlin']); await enter(); await over(); expect(C.dlg).toBeNull(); expect(on()).toEqual(['zzb']); expect(C.nameOf(C.active)).toBe('MERLIN')
})
it('with no aircrew at all the plain message comes in place of the window, and nobody is added', async () => {
  setPeople([]); const n = C.roster.length; await press(); expect($('#dlgMsg')!.textContent).toBe(NONE)
  for (const s of ['#dlgList', '#dlgFilter', '#dlgDate', '#dlgInput', '#dlgCancel']) expect($(s), s).toBeNull()
  await act(async () => { fireEvent.click($('#dlgOk')!) }); await over(); expect(C.dlg).toBeNull(); expect(C.roster.length).toBe(n)
})
it('the last of the aircrew archived while the window stands: it says there are none, and Cancel is still the only button', async () => {
  await press(); await act(async () => { setPeople([]); await some() }); expect(rows()).toEqual([]); expect($('.dlg-none')!.textContent).toBe(NONE); expect($('#dlgOk')).toBeNull(); expect($('#dlgInput')).toBeNull()
  await act(async () => { fireEvent.click($('#dlgCancel')!) }); await over(); expect(C.dlg).toBeNull()
})

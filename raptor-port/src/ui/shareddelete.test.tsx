// @vitest-environment jsdom
/* A SHARED INPUT ON SCREEN: WHO MAY CHANGE IT, AND THE WARNING BEFORE IT IS DELETED ([ASTRA-LOOK-BACK-FAULTS] R7-1; the plan
   docs/superpowers/plans/2026-12-24-lookback-accounts-fix-plan.md §2a, §2b; the rule itself, by every door and past them:
   state/shareddelete-perms.test.ts). His rulings:
   D4239, D4492 — whoever filed it and a scheduler change or delete it, also after a scheduler added someone and after its
                  filer took himself out; everyone else in it only takes himself out.
   Saber (`stiff`) is the admin, Ranger (`bane`) the member signed in as `as('member')`, Hex (`rocky`) as `as('hex')`. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { InputsPage } from './InputsPage'
import { FILING_OFF } from './inputedit'
import { InputEditor } from './InputWindow'
import { DocViewer } from './DocViewer'
import { initStore, notify, setSession, writeInputs } from '../state/store'
import { setCalMonth, setInpMode, setInpView, setPage } from '../state/view'
import { setMe } from '../state/auth'
import { setMembersFile } from '../state/memberfile'
import { INPUTS, idsOf } from '../engine/inputs'
import { HOOKS, storeBackend } from '../engine/hooks'
import { initStore as lwInitStore, setRole as lwSetRole } from '../leavewar/state/store'
import { memoryBackend } from '../leavewar/state/storage'
import { _resetFloatWins } from './winorder'
import { setDocView, setInpEdit } from './pops'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement, root: Root
const seed = JSON.stringify(INPUTS)
const said: string[] = []
const realToast = HOOKS.toast
const $ = (sel: string) => document.querySelector(sel) as HTMLElement | null
const tid = (id: string) => $(`[data-testid="${id}"]`)
const win = () => tid('win-inputedit')
const SABER = 'stiff', RANGER = 'bane', HEX = 'rocky', OUTLAW = 'casper'
const live = (iid: string) => INPUTS.find((r: any) => r.iid === iid) as any
const inIt = (iid: string) => (live(iid) ? idsOf(live(iid)).map(String) : []) as string[]
const click = async (el: Element | null) => { expect(el, 'click target').toBeTruthy(); await act(async () => { (el as HTMLElement).click() }) }
let n = 0
const T0 = new Date('2026-09-01T08:00:00.000Z').getTime()
/* a shared input as it is kept (D756): Ranger's filing for these people, Outlaw put in by Saber where `added` */
const shared = async (people: string[], over: any = {}, added: string[] = []) => {
  const iid = 'sd' + (++n)
  const rec: any = { iid, type: 'Meeting', date: 'Oct 13', yr: 2026, allday: false, s: 600, e: 660, remarks: 'brief', mod: '2026-09-01', by: RANGER, at: T0, ...over }
  rec.people = [...people.map(p => ({ p, by: rec.by, at: T0 })), ...added.map(p => ({ p, by: SABER, at: T0 + 1 }))]
  await act(async () => { writeInputs(() => { INPUTS.push(rec) }); notify() })
  return iid
}
const openOn = async (iid: string) => act(async () => { setInpEdit(live(iid)); notify() })
const WHO = { admin: [SABER, 'admin'], member: [RANGER, 'main'], hex: [HEX, 'main'], outlaw: [OUTLAW, 'main'] } as const
const as = async (who: keyof typeof WHO) => act(async () => { setSession({ user: WHO[who][0], role: WHO[who][1] } as any); setMe(WHO[who][0]); notify() })
const switchOff = async () => { await as('admin'); await act(async () => { setMembersFile(false); notify() }) }

beforeEach(async () => {
  INPUTS.splice(0, INPUTS.length, ...JSON.parse(seed))
  const mem = new Map<string, string>()
  storeBackend.impl = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), keys: () => [...mem.keys()] }
  initStore()
  setSession({ user: SABER, role: 'admin' }); setMe(SABER)
  lwInitStore(memoryBackend()); lwSetRole('admin')
  setPage('inputs'); setInpMode('member'); setInpView('cal'); setCalMonth({ y: 2026, m: 10 })
  said.length = 0; HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any
  host = document.createElement('div'); document.body.append(host); root = createRoot(host)
  await act(async () => { root.render(<><InputsPage /><InputEditor /><DocViewer /></>) })
  await act(async () => { setCalMonth({ y: 2026, m: 10 }); notify() })
})
afterEach(async () => {
  await act(async () => { setDocView(null); setInpEdit(null); root.unmount() })
  HOOKS.toast = realToast
  host.remove(); _resetFloatWins()
})

describe('its window, for whoever may change it and whoever may not (D4239, D4492)', () => {
  it('its filer, after a scheduler has added Outlaw: Save and Delete, no refusal at the foot; a man in it reads it, with "Take me out"', async () => {
    const id = await shared([RANGER, HEX], {}, [OUTLAW])
    await as('member'); await openOn(id)
    expect([!!$('#inpEditSave'), !!$('#inpEditDel'), tid('inped-ro')]).toEqual([true, true, null])
    for (const who of ['hex', 'outlaw'] as const) {
      await as(who); await openOn(id)
      expect([$('#inpEditSave'), $('#inpEditDel')], who).toEqual([null, null])
      expect(tid('inped-ro')!.textContent).toBe('Only Ranger — who filed it — or an admin can change this for everyone.')
      expect(tid('inped-takeout')).toBeTruthy()
    }
  })
  it('its filer no longer in it, a scheduler’s man among those left: still Save and Delete (D4492)', async () => {
    const id = await shared([HEX], {}, [OUTLAW])
    await as('member'); await openOn(id)
    expect([!!$('#inpEditSave'), !!$('#inpEditDel'), tid('inped-ro'), tid('inped-takeout')]).toEqual([true, true, null, null])
  })
  it('a scheduler made it LL: the filer and Hex read why, the form read only, "Take me out" there for both — the switch off too (D4345, D655)', async () => {
    const id = await shared([RANGER, HEX], { type: 'LL', allday: true, s: undefined, e: undefined }, [OUTLAW])
    for (const off of [false, true]) {
      if (off) await switchOff()
      for (const who of ['member', 'hex'] as const) {
        await as(who); await openOn(id)
        expect([$('#inpEditSave'), $('#inpEditDel')], who).toEqual([null, null])
        expect(tid('inped-ro')!.textContent).toBe('This is LL, so only an admin can change it for everyone.')
        expect(tid('inped-takeout'), who).toBeTruthy()
      }
    }
    await as('member'); await openOn(id)
    await click(tid('inped-takeout')); await click(tid('inped-takeout-yes'))
    expect([inIt(id), live(id).by, win()]).toEqual([[HEX, OUTLAW], RANGER, null])
  })
  it('the switch off: Hex reads what its filer reads, not that Ranger can change it (D4345, D731 (8))', async () => {
    const id = await shared([RANGER, HEX])
    await switchOff()
    for (const who of ['member', 'hex'] as const) { await as(who); await openOn(id); expect(tid('inped-ro')!.textContent, who).toBe(FILING_OFF) }
  })
  it('the document viewer offers "Edit input" to whoever may change it: its filer not first in it, never a man merely first in it (D655)', async () => {
    const id = await shared([HEX, RANGER])
    for (const [who, offered] of [['member', true], ['hex', false], ['admin', true]] as const) {
      await as(who); await act(async () => { setDocView({ row: live(id) }); notify() })
      expect(tid('docview-placed') || $('#docViewDone'), 'the viewer is up').toBeTruthy()
      expect(!!$('#docViewEdit'), who).toBe(offered)
    }
  })
})

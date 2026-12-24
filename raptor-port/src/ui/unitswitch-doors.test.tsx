// @vitest-environment jsdom
/* "N PENDING" COUNTED THROUGH THE UNIT FUNCTION, READ WHERE A PERSON READS IT ([DRAFT-COUNT-HANDOVER] step 2, 24 Dec 26; design
   v6 §8, build plan step 2). With the switch on, every place that shows the count shows the SAME new number for the plan's
   five cases (D4165, D4166, D4197); with it off, as it ships, each shows today's (SAFEGUARD: that part passed before the
   change). The number and the lines themselves: engine/unitswitch.test.ts. */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { DAYS } from '../engine/data'
import { draftDup } from '../engine/drafts'
import { HOOKS } from '../engine/hooks'
import { INPUTS } from '../engine/inputs'
import { alCount, dayCurVer, dayDiscardCount, SCHED, setSign } from '../engine/publish'
import { validate } from '../engine/validate'
import { setSession } from '../state/auth'
import { commitPublishALDay, resyncSchedBaseline } from '../state/sched-commit'
import { initStore } from '../state/store'
import { DPREV, setChgWin, setPage, setRestArm, VWORK } from '../state/view'
import { clearWorld, input, land, plainDay, publishWed, setPeople, WED } from '../testing/pendworld'
import { ALPanel } from './ALPanel'
import { boardSignHTML, switchDraft } from './board'
import { ChangesWindow } from './ChangesWindow'
import { openChanges } from './changesopen'
import { dayHTML, dayInfoHTML, dayPreviewHTML } from './html'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const sw = Object.values(import.meta.glob('../engine/unitswitch.ts', { eager: true }))[0] as any
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const first = (t: string | null | undefined, what: RegExp): number => { const m = what.exec(String(t ?? '').replace(/\u00a0/g, ' ')); return m ? +m[1]! : 0 }
function shown(node: any): HTMLElement {
  const host = document.createElement('div'); document.body.appendChild(host)
  const root = createRoot(host)
  act(() => { root.render(node) })
  const copy = el(document.body.innerHTML)
  act(() => { root.unmount() }); host.remove()
  return copy
}
const signFour = () => { for (const [r, w] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]) setSign(WED, r, w) }
const said = (fn: () => void) => { const out: string[] = [], real = HOOKS.toast; HOOKS.toast = (m: any) => { out.push(String(m)) }; try { fn() } finally { HOOKS.toast = real } return out.join(' | ') }

const wed = (): any => DAYS[WED]
const rec = (id: string) => (INPUTS as any[]).find(r => r.iid === id)
/* typed: rows the scheduler typed, which a load puts back. The meetings are inputs, which a load never changes. */
type Case = { name: string, off: number, on: number, discard: [number, number], act: () => void }
const FIVE: Case[] = [
  { name: 'a slipped flight', off: 3, on: 1, discard: [3, 1], act: () => Object.assign(wed().waves[0].formations[0], { br: '07:50', to: '09:10', ld: '10:10' }) },
  { name: 'a meeting\'s time and remark', off: 1, on: 2, discard: [0, 0], act: () => Object.assign(rec('one'), { s: 610, remarks: 'Bring card' }) },
  { name: 'the only person replaced and a later start', off: 1, on: 2, discard: [0, 0], act: () => { setPeople(rec('one'), ['pike']); rec('one').s = 610 } },
  { name: 'the same with others staying', off: 3, on: 2, discard: [0, 0], act: () => { setPeople(rec('many'), ['drill', 'split', 'rocky']); rec('many').s = 730 } },
  { name: 'two in-time lines', off: 1, on: 2, discard: [1, 2], act: () => { wed().waves[0].intimes = ['VL 06:10', 'RU 07:10'] } },
  { name: 'a typed row\'s only person replaced and a later start', off: 2, on: 2, discard: [2, 2], act: () => Object.assign(wed().ground.find((g: any) => g.rid === 'g1'), { who: 'drill', str: '07:30' }) },
  { name: 'a typed crowd, one replaced, and a later start', off: 3, on: 2, discard: [3, 2], act: () => Object.assign(wed().allhands[0], { who: ['chaps', 'drill'], str: '07:10' }) },
]
function publishedDay() {
  clearWorld()
  plainDay().ground[0].who = 'wolf'
  ;(INPUTS as any[]).push(input('one', ['bane'], { title: 'Dentist' }), input('many', ['pike', 'split', 'rocky'], { title: 'Safety brief', s: 720, e: 780 }))
  land()
  publishWed()
  resyncSchedBaseline()
}
/* (made outside a command: the store takes the day as it stands for its starting point) */
const make = (c: Case) => { c.act(); land(); validate(); resyncSchedBaseline() }
const change = (c: Case) => { publishedDay(); make(c) }

let days0: string, inputs0: string
beforeAll(() => { days0 = JSON.stringify(DAYS); inputs0 = JSON.stringify(INPUTS); initStore(); setSession({ user: 'ad', role: 'admin' } as any); setPage('editsched') })
afterEach(() => { sw?.setUnitsV2ForTest(null); DPREV.clear(); VWORK.clear(); setRestArm(null, null); setChgWin(null) })
afterAll(() => {
  clearWorld()
  DAYS.length = 0; JSON.parse(days0).forEach((d: any) => DAYS.push(d))
  INPUTS.length = 0; JSON.parse(inputs0).forEach((r: any) => INPUTS.push(r))
  setSession(null as any)
})

describe.each([['OFF, as it ships (SAFEGUARD)', false], ['ON (RED FIRST)', true]] as const)('%s: every place shows one number', (_n, on) => {
  it.each(FIVE.map(c => [c.name, c] as const))('%s', (_name, c) => {
    sw?.setUnitsV2ForTest(on)
    const n = on ? c.on : c.off, discard = c.discard[on ? 1 : 0]
    change(c)
    expect(first(el(dayHTML(WED, true, true)).querySelector('.dpend')?.textContent, /^(\d+) pending/), 'the day head').toBe(n)
    expect(first(el(dayInfoHTML(WED)).querySelector('.dip-pend')?.textContent, /^(\d+) unpublished/), 'the day details panel').toBe(n)
    expect(first(shown(<ALPanel />).textContent, /· (\d+) change/), 'the Amendments panel').toBe(n)
    act(() => openChanges('2026-07-15', 'out'))
    const win = shown(<ChangesWindow />)
    const tab = [...win.querySelectorAll('button')].find(b => /^To go out/.test(b.textContent!.trim()))
    expect(first(tab?.querySelector('.c')?.textContent, /^(\d+)$/), 'the To go out tab').toBe(n)
    expect(win.querySelectorAll('.cw-out .pl-item'), 'and its list').toHaveLength(n)
    expect(first(win.querySelector('.cw-out .pl-head')?.textContent, /· (\d+) change/), 'and the list\'s own heading').toBe(n)
    act(() => setChgWin(null))
    /* "Discard N edits" on a look at the Original */
    expect(dayDiscardCount(WED), 'what a load would discard').toBe(discard)
    if (discard) {
      const ver = String(dayCurVer(WED))
      setRestArm(WED, ver)
      expect(first(el(dayPreviewHTML(WED, ver, true)).querySelector('.dprev-restore.warn')?.textContent, /^Discard (\d+) edit/), '"Discard N edits"').toBe(discard)
      setRestArm(null, null)
    }
    signFour()
    expect(first(el(boardSignHTML(WED)).textContent, /(\d+) changes? to publish/), 'the sign-off line').toBe(n)
    expect(first(said(() => commitPublishALDay(WED)), /Published AL1 · (\d+) item/), 'the publish message').toBe(n)
    expect(alCount((SCHED.als as any[])[0]), 'the amendment\'s own number').toBe(n)
    expect((SCHED.als as any[])[0].uv).toBe(on ? 2 : undefined)
  })
  it.each(FIVE.map(c => [c.name, c] as const))('the plan-switch message: %s', (_name, c) => {
    sw?.setUnitsV2ForTest(on)
    publishedDay()
    draftDup(WED)
    const [a, b] = ((SCHED.drafts as any)[WED] as any[]).map(d => d.id), cur = (SCHED.curDraft as any)[WED]
    make(c)
    said(() => switchDraft(WED, cur === a ? b : a))
    expect(first(said(() => switchDraft(WED, cur)), /(\d+) differences? from/)).toBe(on ? c.on : c.off)
  })
})

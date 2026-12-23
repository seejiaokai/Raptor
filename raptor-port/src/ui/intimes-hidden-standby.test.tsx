// @vitest-environment jsdom
/* THE LINES A STANDBY WAVE HIDES ARE NEVER LOST (his D4425, 23 Dec 26): a flying wave turned into SC keeps its In-time lines,
   drawn nowhere, through publishing, the wave's sort, "+ Line", Undo, Redo and ✕ Wave. Written by a blind reader of the
   change, by the app's own buttons. That no page draws them: ui/intimesplit.test.tsx. */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { SCHED, setSign, dayShownPendCount } from '../engine/publish'
import { ensureRowIds } from '../engine/rowids'
import { initStore, wireStore, weekstashStore, notify } from '../state/store'
import { setSession } from '../state/auth'
import { schedStore, schedPostRestore, commitSetDayApproved, commitPublishALDay } from '../state/sched-commit'
import { setPage } from '../state/view'
import { installUndo, registerUndoStore, setCutoverModules, setUndoHooks } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { openScheduler, closeScheduler, addWave } from './board'
import { viewDayHTML } from './html'
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
const C = ['days', 'sched.book', 'sched.mutes', 'sched.week', 'sched.issuance', 'sched.retraction', 'inputs', 'plan', 'notices', 'weekstash']
let host: HTMLDivElement, root: Root
const $ = (s: string) => { const e = document.querySelector(s) as HTMLElement | null; expect(e, s).toBeTruthy(); return e! }
const wait = (ms = 15) => act(async () => { await new Promise(r => setTimeout(r, ms)) })
const click = async (s: string) => { await act(async () => { $(s).click() }); await wait() }
const sign = () => act(async () => { for (const [k, v] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]) setSign(0, k, v); notify() })
const publish = async () => { await sign(); await act(async () => { commitSetDayApproved(0, true); notify() }); await wait() }
const AL = async () => { await sign(); await act(async () => { expect((commitPublishALDay(0) as any).ok).toBe(true); notify() }); await wait() }
const title = async (v: string, g = 0) => { const s = $(`#sbBoard [data-wsel="0.${g}"]`) as HTMLSelectElement; await act(async () => { s.focus(); s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })) }); await wait() }
const shown = () => { const d = document.createElement('div'); d.innerHTML = viewDayHTML(0); return [...d.querySelectorAll('.intimes')].map(b => [...b.children].map(e => e.textContent + '|' + (e.getAttribute('data-alc') || ''))) }
const L = ['11:00 IN TIME', '09:00 RU IN TIME']
beforeAll(async () => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host) })
beforeEach(async () => {
  DAYS.forEach((d: any) => Object.assign(d, { waves: [], dutywaves: [], sims: { amt: [], oft: [] }, ground: [], allhands: [], notes: [] })); INPUTS.length = 0
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, signBind: {}, orig: {}, cur: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  ensureRowIds(DAYS as any); initStore(); wireStore(); setSession({ user: 'ad', role: 'admin' } as any); setPage('editsched')
  _resetTimeline(); installUndo(); setUndoHooks({ postRestore: schedPostRestore }); registerUndoStore(schedStore, C); registerUndoStore(weekstashStore, ['weekstash']); setCutoverModules(['sched', 'inputs', 'plan'])
  await act(async () => { root.render(<App />) }); await wait()
  await act(async () => { addWave(0, null); addWave(0, null) })
  const w: any = DAYS[0]!.waves; Object.assign(w[0].formations[0], { to: '14:00', ld: '15:00', cs: 'VL' }); Object.assign(w[1].formations[0], { to: '10:00', ld: '11:00', cs: 'RU' }); w[0].intimes = L.slice()
  await act(async () => { openScheduler(0); notify() }); await wait()
})
afterEach(async () => { await act(async () => { closeScheduler(); root.render(null) }); _resetTimeline() })
afterAll(() => { act(() => root.unmount()); host.remove() })
const marks = () => [...document.querySelectorAll('#sbBoard [data-itline]')].map(e => e.getAttribute('data-aln'))
const own = () => (DAYS[0]!.waves as any[]).find(w => (w.intimes || []).length)
describe('D4425: the In-time lines of a flying wave turned into SC', () => {
  it('published as SC they are not in what goes out; published flying again they are, word for word', async () => {
    await publish(); expect(shown()).toEqual([L.map(x => x + '|')])
    await title('SC'); await AL(); expect(shown()).toEqual([])
    await title('1st wave'); expect(marks(), 'the title alone is a change, no line is').toEqual([null, null]); expect(dayShownPendCount(0)).toBe(1)
    await AL(); expect(own().intimes).toEqual(L); expect(shown().map(b => b.map(x => x.split('|')[0]))).toEqual([L])
  })
  it('kept in their order by the wave\'s sort and "+ Line"; back with Undo, hidden with Redo; ✕ Wave and its Undo bring the wave back with them', async () => {
    await publish(); await title('SC'); expect(document.querySelectorAll('[data-itline]').length).toBe(0)
    await click('#sbBoard [data-sortsec="w.0.0"]'); await click('#sbBoard [data-gline="0.0"]'); expect(own().intimes).toEqual(L)
    await click('#sbUndo'); await click('#sbUndo'); expect(own().standalone).toBeFalsy(); expect(document.querySelectorAll('#sbBoard [data-itline]').length).toBe(2)
    await click('#sbRedo'); expect(document.querySelectorAll('[data-itline]').length).toBe(0); expect(own().intimes).toEqual(L); expect(dayShownPendCount(0)).toBe(1)
    await click('#sbBoard [data-gdel="0.0"]'); expect(own()).toBeUndefined(); await click('#sbUndo'); expect(own().intimes).toEqual(L); expect(own().kind).toBe('sc')
  })
})

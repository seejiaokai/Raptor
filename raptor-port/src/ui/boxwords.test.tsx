// @vitest-environment jsdom
/* WHAT THE CODE READS OF 28 DEC 26 FOUND BESIDE THE ORDERS ([ASTRA-LOOK-BACK-FAULTS]): a store named as the typed bombs box is kept
   wiped the typed load; a dash typed in the empty bombs box waited to go out with no line of the history; the bubble of a jet that had moved named its old number; a store
   taken off the list was said by its hidden key; and Sort all said "Already in order" of a Ground list it had handed back to time order. */
import { beforeEach, expect, it } from 'vitest'
import { useMsqWorld, signInAs, on } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { dayApproved, dayPendingItems, SCHED } from '../engine/publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { writeText } from '../state/store'
import { writeSign } from './oilsign'
import { setPage, setBoardDay, setHistMode } from '../state/view'
import { DAYS } from '../engine/data'
import { ELOG } from '../engine/editlog'
import { ensureRowIds } from '../engine/rowids'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { HOOKS } from '../engine/hooks'
import { addStore, delStore, renameStore, storesLoad, storesReset, storesSave, STORE_CFG } from '../engine/stores'
import { globalRedo, globalUndo } from '../undo/timeline'
import { askSortAll, boardMbtn, sortAllCommit } from './board'
import { hideHistBub, pinHistBubAt } from './histbubble'
import { anyDot } from './changesmodel'
import { routeClick } from './interactions'
import { routeFocusOut } from './textedit'
import { pendListHTML } from './pendlist'
import { store } from '../engine/hooks'

useMsqWorld()
const di = 0
let SNAP = ''
beforeEach(() => {
  SNAP ||= JSON.stringify(DAYS)
  DAYS.length = 0; JSON.parse(SNAP).forEach((d: any) => DAYS.push(d)); ensureRowIds(DAYS as any)
  ;(INPUTS as any[]).splice(0)
  DAYS[di].ground = DAYS[di].ground.filter((g: any) => !g.src)
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, orig: {}, cur: {}, signBind: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  storesReset(); stashClear(); settleWorld(); hideHistBub()
})
const day = () => DAYS[di] as any
const jet = () => day().waves[0].formations[0].aircraft[0]
const as = (who: 'saber' | 'hunter', hour: number) => { signInAs(who); setPage('editsched'); setBoardDay(di); on(15, hour, 0) }
const turn = () => new Promise<void>(r => setTimeout(r, 0))
const press = (data: Record<string, string>) => {
  const b = document.createElement('button'); b.className = 'mbtn'; Object.assign(b.dataset, data)
  boardMbtn({ target: b } as unknown as MouseEvent)
}
const arrow = (from: string, to: string) => {
  const list = document.createElement('div')
  list.innerHTML = `<div data-move="${from}"><button class="mbtn" data-mvdn></button></div><div data-move="${to}"></div>`
  boardMbtn({ target: list.querySelector('button') } as unknown as MouseEvent)
}
const out = () => {
  writeSign(di, 'cur', 'ignite'); writeSign(di, 'sked', 'bane'); writeSign(di, 'plan', 'stiff'); writeSign(di, 'appr', 'pump')
  commitSetDayApproved(di, true); expect(dayApproved(di)).toBe(true); expect(dayPendingItems(di)).toHaveLength(0)
}
const list = () => {
  const d = document.createElement('div'); d.innerHTML = pendListHTML(di)
  return [...d.querySelectorAll('.pl-item')].map(r => [[...r.querySelectorAll('.pl-chg')].map(c => c.textContent).join(' '), r.querySelector('.pl-who')?.firstChild?.textContent || ''])
}
const leave = (data: Record<string, string>, words: string) => {
  const el = document.createElement('span'); Object.assign(el.dataset, data); el.contentEditable = 'true'; document.body.append(el); el.textContent = words
  routeFocusOut({ target: el, relatedTarget: null } as any); el.remove()
}
const menu = () => {
  const b = document.createElement('button'); b.dataset.stcfg = '0.0.0.0'; document.body.append(b)
  b.addEventListener('click', routeClick); b.click(); b.remove()
  return (q: string) => document.querySelector<HTMLElement>(`.stmenu ${q}`)!
}

it('a store added as BOMBS is a chip of its own: the typed bombs stay through adding, ticking, unticking, Undo and Redo', async () => {
  as('saber', 8); jet().opts = {}; settleWorld(); out()
  leave({ bombs: '0.0.0.0' }, 'MK82'); await turn()
  const m = menu()
  m('.st-pen').click(); (m('.st-new') as HTMLInputElement).value = 'BOMBS'; m('.st-add').click(); m('.st-pen').click()
  const key = STORE_CFG.find(([, l]) => l === 'BOMBS')![0]
  expect(key).not.toBe('bombs')
  expect(jet().opts[key], 'never ticked by hand').toBeFalsy()
  m(`[data-cfg="${key}"]`).click(); await turn()
  expect(jet().opts).toMatchObject({ bombs: 'MK82', [key]: true })
  m(`[data-cfg="${key}"]`).click(); await turn()
  expect(jet().opts.bombs).toBe('MK82')
  expect(globalUndo().ok).toBe(true); await turn(); expect(jet().opts).toMatchObject({ bombs: 'MK82', [key]: true })
  expect(globalRedo().ok).toBe(true); await turn(); expect(jet().opts.bombs).toBe('MK82')
  /* taken off and added again it is the same store, and a second is refused as any other */
  delStore(key); expect(addStore('bombs')).toBeNull(); expect(STORE_CFG.at(-1)).toEqual([key, 'BOMBS'])
  expect(addStore('BOMBS')).toMatch(/already on the list/)
})
it('BOMBS and STORE BOMBS are two stores: neither wears the other\'s tick or name, in either order, on the list or off it, and both come back from a saved list', async () => {
  as('saber', 8); jet().opts = {}; settleWorld(); out()
  for (const [first, second] of [['STORE BOMBS', 'BOMBS'], ['BOMBS', 'STORE BOMBS']] as const) {
    const keyOf = (l: string) => STORE_CFG.find(([, x]) => x === l)![0]
    expect(addStore(first)).toBeNull(); expect(addStore(second)).toBeNull()
    const one = keyOf(first), two = keyOf(second)
    expect(one).not.toBe(two); expect([one, two]).not.toContain('bombs')
    storesSave(); storesLoad(); expect([keyOf(first), keyOf(second)]).toEqual([one, two])
    const m = menu()
    m(`[data-cfg="${one}"]`).click(); await turn()
    expect(list()).toEqual([[`#1 stores · ${first}`, 'Saber']]); expect(jet().opts[two]).toBeFalsy()
    delStore(one); delStore(two); expect(list().map(x => String(x[0]).replace(/ /g, ''))).toEqual([`#1 stores · ${first}`.replace(/ /g, '')])
    expect(addStore(second)).toBeNull(); expect(jet().opts[keyOf(second)], 'the other one is not ticked by it').toBeFalsy()
    expect(addStore(first)).toBeNull(); expect(keyOf(first)).toBe(one)
    menu()(`[data-cfg="${one}"]`).click(); await turn(); expect(list()).toEqual([])
    storesReset()
  }
})
it('a saved list naming the bombs box as a store loads without that row', () => {
  store.set('stores', [['tpod', 'TPOD'], ['bombs', 'BOMBS']]); storesLoad()
  expect(STORE_CFG).toEqual([['tpod', 'TPOD']])
})
it('a store is not renamed to a name with no letter or number, as it is not added with one', () => {
  expect(renameStore('tk2', '—')).toBe(addStore('—')); expect(renameStore('tk2', '—')).toBeTruthy()
  expect(STORE_CFG.find(([k]) => k === 'tk2')![1]).toBe('2 TKS')
})
it('a dash alone in the bombs box is an empty box, as in every other: nothing waits, and over typed words it clears them', async () => {
  as('saber', 8); jet().opts = {}; jet().rmks = ''; settleWorld(); out(); as('hunter', 9)
  const n = ELOG.rows.length
  leave({ bombs: '0.0.0.0' }, '—'); await turn()
  expect(writeText('fr:0.0.0.0', '—'), 'the remarks box, the same').toBe(false)
  expect(jet().opts.bombs || '').toBe(''); expect(ELOG.rows.length).toBe(n); expect(list()).toEqual([])
  leave({ bombs: '0.0.0.0' }, 'MK82 — INERT'); await turn()
  expect(jet().opts.bombs).toBe('MK82 — INERT'); expect(list()).toEqual([['#1 stores · MK82 — INERT', 'Hunter']])
  leave({ bombs: '0.0.0.0' }, '—'); await turn()
  expect(jet().opts.bombs).toBe(''); expect(list()).toEqual([]); expect(ELOG.rows.length).toBe(n + 2)
})
it('the bubble of a jet that moved names its number today, whichever of its lines is the newest', async () => {
  as('saber', 9)
  const li = day().waves[0].formations.findIndex((f: any) => f.aircraft.length > 1), f = day().waves[0].formations[li]
  press({ lflag: `0.0.${li}.1` }); await turn()
  expect(writeText(`fr:0.0.${li}.1`, 'New remark')).toBe(true); await turn()
  f.aircraft.reverse()
  expect(f.aircraft[0].rmks).toBe('New remark')
  const el = document.createElement('input'); el.dataset.bfld = `fr:0.0.${li}.0`; document.body.append(el)
  try {
    setHistMode(true); expect(pinHistBubAt(el)).toBe(true)
    const b = document.querySelector('.histbub')!
    expect(b.textContent).toContain('red box'); expect(b.querySelector('.hb-what')!.textContent).toMatch(/#1 remarks$/)
  } finally { el.remove(); hideHistBub(); setHistMode(false) }
})
it('a name another store was renamed to is taken, as any name on the list is', () => {
  expect(renameStore('tpod', 'LGB')).toBeNull(); const n = STORE_CFG.length
  expect(addStore('lgb')).toMatch(/already on the list/); expect(STORE_CFG).toHaveLength(n)
  /* its old name is free to come back only once the renamed one is off the list: the key is the same store's */
  expect(addStore('TPOD')).toMatch(/already on the list/)
  delStore('tpod'); expect(addStore('LGB')).toBeNull()
})
it('a store since taken off the list is said by its name, never by its hidden key', async () => {
  as('saber', 8); jet().opts = {}; settleWorld(); addStore('LGB kit'); out(); as('hunter', 9)
  const m = menu(); m('[data-cfg="tk2"]').click(); m('[data-cfg="lgbkit"]').click(); await turn()
  delStore('tk2'); delStore('lgbkit')
  expect(list()[0]![0]).toBe('#1 stores · LGBKIT, 2 TKS')
})
it('the phone is told to tap a gold dot only where one is left: not once the only marked row is deleted', () => {
  as('saber', 9); ELOG.rows.splice(0); expect(anyDot()).toBe(false)
  press({ pflag: '0.0' }); expect(anyDot()).toBe(true)
  press({ pdel: '0.0' }); expect(anyDot()).toBe(false)
  press({ pflag: '0.0' }); expect(anyDot()).toBe(true)
})
it("Sort all says what it did to a Ground list set by hand that stands in time order, as Ground's own Auto sort does", () => {
  const told: string[] = [], was = HOOKS.toast; HOOKS.toast = ((m: string) => { told.push(m) }) as any
  try {
    as('saber', 9); askSortAll(di); sortAllCommit()
    arrow('mv:g.0.0', 'mv:g.0.1'); arrow('mv:g.0.0', 'mv:g.0.1'); expect(day().gman).toBeTruthy()
    const n = ELOG.rows.length; told.length = 0
    askSortAll(di); sortAllCommit()
    expect(day().gman).toBeFalsy(); expect(told).toEqual(['Ground programme back to time order']); expect(ELOG.rows.length).toBe(n)
    told.length = 0; askSortAll(di); sortAllCommit(); expect(told).toEqual(['Already in order'])
  } finally { HOOKS.toast = was }
})

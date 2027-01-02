// @vitest-environment jsdom
/* WHERE A MARK OR A STORE IS TOLD AFTER SOMETHING ELSE MOVED ([ASTRA-LOOK-BACK-FAULTS] R2-3 and R2-7; Astra's scenario design,
   28 Dec 26, its cases 3, 4 and 7; D4135, D4572, D4585). */
import { beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs, on } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { dayApproved, dayPendingItems, markEdit, SCHED } from '../engine/publish'
import { commitSetDayApproved, schedWrite, SCHED_TYPES } from '../state/sched-commit'
import { writeSign } from './oilsign'
import { setPage, setBoardDay, HISTMODE, setHistMode } from '../state/view'
import { DAYS } from '../engine/data'
import { ensureRowIds } from '../engine/rowids'
import { INPUTS } from '../engine/inputs'
import { STORE_CFG, moveStore, storesText } from '../engine/stores'
import { storesValue } from '../engine/restore'
import { stashClear } from '../engine/weekstash'
import { boardMbtn } from './board'
import { hideHistBub, pinHistBubAt } from './histbubble'
import { pendListHTML } from './pendlist'
import { commitInput, draftOf } from './inputedit'
import { type } from '../test-support/waiting-doors'

useMsqWorld()
const di = 0
let SNAP = ''
beforeEach(() => {
  SNAP ||= JSON.stringify(DAYS)
  DAYS.length = 0; JSON.parse(SNAP).forEach((d: any) => DAYS.push(d)); ensureRowIds(DAYS as any)
  ;(INPUTS as any[]).splice(0)
  DAYS[di].ground = DAYS[di].ground.filter((g: any) => !g.src)
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, orig: {}, cur: {}, signBind: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  stashClear(); settleWorld(); hideHistBub()
})
const day = () => DAYS[di] as any
const as = (who: 'saber' | 'hunter', hour: number) => { signInAs(who); setPage('editsched'); setBoardDay(di); on(15, hour, 0) }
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
const bubble = (data: Record<string, string>) => {
  const el = document.createElement('input'); Object.assign(el.dataset, data); document.body.append(el)
  try {
    if (!HISTMODE) setHistMode(true)
    expect(pinHistBubAt(el)).toBe(true)
    const b = document.querySelector('.histbub')!
    return { head: b.querySelector('.hb-what')!.textContent, lines: [...b.querySelectorAll('.hb-chg')].map(x => x.textContent) }
  } finally { el.remove(); hideHistBub() }
}

it('a mark on an input\'s own row says which mark it is in the bubble', async () => {
  as('saber', 9)
  expect(commitInput(null, draftOf({ person: 'bane', type: 'Meeting', title: 'Team meeting', date: 'Jul 13', yr: 2026, allday: false, s: 840, e: 900, remarks: '' }), ['bane'])).toBe(true)
  await Promise.resolve()
  const iid = (INPUTS as any[]).find(r => r.title === 'Team meeting').iid, ri = day().ground.findIndex((g: any) => g.src === iid)
  press({ grflag: `0.${ri}` }); await Promise.resolve(); await Promise.resolve()
  press({ grinfo: `0.${ri}` }); await Promise.resolve(); await Promise.resolve()
  expect(bubble({ inprow: String(iid) }).lines.slice(-2)).toEqual(['red box off → on', 'information only no → yes'])
})

it('a marked jet moved above its neighbour: the bubble is headed by the number it wears now, as the window is', () => {
  as('saber', 9)
  const li = day().waves[0].formations.findIndex((f: any) => f.aircraft.length > 1), f = day().waves[0].formations[li]
  press({ lflag: `0.0.${li}.1` }); arrow(`mv:ac.0.0.${li}.0`, `mv:ac.0.0.${li}.1`)
  expect(day().waves[0].formations[li].aircraft[0].flag).toBe(true)
  expect(bubble({ bfld: `fr:0.0.${li}.0` }).head).toBe(`${f.cs} ${f.msn} · #1`)
})

/* (walker of 2 Jan 27: a remark typed after the red box headed the bubble "VL · #2 REMARKS", typed before it "VL BFM · #1") */
it('a marked jet with a remark typed too: the bubble is headed by the jet, whichever came last', async () => {
  const li = day().waves[0].formations.findIndex((f: any) => f.aircraft.length > 1), f = day().waves[0].formations[li], key = `fr:0.0.${li}.1`, head = `${f.cs} ${f.msn} · #2`
  as('saber', 9); press({ lflag: `0.0.${li}.1` }); as('saber', 10); await type(key, 'ROOM 6')
  expect(bubble({ bfld: key })).toMatchObject({ head, lines: [expect.stringContaining('red box'), expect.stringContaining('ROOM 6')] })
  as('saber', 11); press({ lflag: `0.0.${li}.1` })
  expect(bubble({ bfld: key }).head).toBe(head)
})
it('…and a remark alone is headed by its own box, as before', async () => {
  const li = day().waves[0].formations.findIndex((f: any) => f.aircraft.length > 1), key = `fr:0.0.${li}.1`
  as('saber', 9); await type(key, 'ROOM 6')
  expect(bubble({ bfld: key }).head).toMatch(/#2 remarks$/i)
})

describe('stores', () => {
  it('two ticked by Hunter, then the squadron\'s store list put in another order: still Hunter\'s', () => {
    as('saber', 9); const a = day().waves[0].formations[0].aircraft[0]; delete a.opts; settleWorld(); out()
    const [one, two] = STORE_CFG.map(([k]) => k).filter(k => k !== 'bombs') as [string, string]
    as('hunter', 10)
    for (const k of [one, two]) schedWrite(SCHED_TYPES.stores, () => { const o = (a.opts = a.opts || {}), was = storesText(o), svWas = storesValue(o); o[k] = true; markEdit('st:0.0.0.0', was, storesText(o), { pl: 'stores', pv: [svWas, storesValue(o)] }) })
    const who = () => { const d = document.createElement('div'); d.innerHTML = pendListHTML(di); return [...d.querySelectorAll('.pl-who')].map(x => x.firstChild?.textContent || '') }
    expect(who()).toEqual(['Hunter'])
    const at = (key: string) => STORE_CFG.findIndex(([k]) => k === key), from = at(one), to = at(two), was = storesText(a.opts)
    expect(moveStore(from, to)).toBe(true)
    try { expect(storesText(a.opts)).not.toBe(was); expect(who()).toEqual(['Hunter']) } finally { moveStore(to, from) }
  })
})

// @vitest-environment jsdom
/* a list put in another order by a REAL drag (the grip, the pointer), not the arrows: is its hand named, is a history line written? */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs, on } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { dayPendingItems, SCHED } from '../engine/publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { writeText } from '../state/store'
import { writeSign } from './oilsign'
import { setPage, setBoardDay } from '../state/view'
import { DAYS } from '../engine/data'
import { ELOG } from '../engine/editlog'
import { ensureRowIds } from '../engine/rowids'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { boardMbtn } from './board'
import { hideHistBub } from './histbubble'
import { pendListHTML } from './pendlist'
import { wireRowDrag } from './rowdrag'

useMsqWorld()
let SNAP = '', off: (() => void) | undefined
beforeEach(() => {
  SNAP ||= JSON.stringify(DAYS)
  DAYS.length = 0; JSON.parse(SNAP).forEach((d: any) => DAYS.push(d)); ensureRowIds(DAYS as any)
  ;(INPUTS as any[]).splice(0)
  DAYS[0].ground = DAYS[0].ground.filter((g: any) => !g.src)
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, orig: {}, cur: {}, signBind: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  stashClear(); settleWorld(); hideHistBub()
})
afterEach(() => { off?.(); off = undefined })
const day = () => DAYS[0] as any
const as = (who: 'saber' | 'hunter', hour: number) => { signInAs(who); setPage('editsched'); setBoardDay(0); on(15, hour, 0) }
const press = (data: Record<string, string>) => {
  const b = document.createElement('button'); b.className = 'mbtn'; Object.assign(b.dataset, data)
  boardMbtn({ target: b } as unknown as MouseEvent)
}
const arrow = (from: string, to: string) => {
  const list = document.createElement('div')
  list.innerHTML = `<div data-move="${from}"><button class="mbtn" data-mvdn></button></div><div data-move="${to}"></div>`
  boardMbtn({ target: list.querySelector('button') } as unknown as MouseEvent)
}
const drag = (from: string, to: string) => {
  const host = document.createElement('div'); document.body.append(host); off = wireRowDrag(host)
  host.innerHTML = [from, to].map(a => `<div class="sb-arow" data-move="${a}"><span class="sb-grip">x</span></div>`).join('')
  const [a, b] = [...host.querySelectorAll('.sb-grip')], ev = (t: string) => new PointerEvent(t, { bubbles: true, pointerId: 1 })
  a!.dispatchEvent(ev('pointerdown')); b!.dispatchEvent(ev('pointermove')); document.dispatchEvent(ev('pointerup'))
}
const out = () => {
  writeSign(0, 'cur', 'ignite'); writeSign(0, 'sked', 'bane'); writeSign(0, 'plan', 'stiff'); writeSign(0, 'appr', 'pump')
  commitSetDayApproved(0, true); expect(dayPendingItems(0)).toHaveLength(0)
}
const whoOf = () => {
  const d = document.createElement('div'); d.innerHTML = pendListHTML(0)
  return [...d.querySelectorAll('.pl-item')].filter(r => /order changed/i.test(r.textContent || '')).map(r => r.querySelector('.pl-who')?.firstChild?.textContent || '')
}
const LISTS: [string, string, string, () => string][] = [
  ['the day\'s notes', 'mv:n.0.0', 'mv:n.0.1', () => JSON.stringify(day().notes.map((n: any) => n.t))],
  ['a duty desk', 'mv:d.0.0.0', 'mv:d.0.0.1', () => JSON.stringify(day().dutywaves[0].rows.map((n: any) => n.rid))],
  ['the Ground Programme', 'mv:g.0.0', 'mv:g.0.1', () => JSON.stringify(day().ground.map((n: any) => n.rid))],
  ['the waves', 'mv:w.0.0', 'mv:w.0.1', () => JSON.stringify(day().waves.map((n: any) => n.rid))],
  ['the Common Programme', 'mv:p.0.0', 'mv:p.0.1', () => JSON.stringify(day().allhands.map((n: any) => n.rid))],
  ['a sim list', 'mv:s.0.amt.0', 'mv:s.0.amt.1', () => JSON.stringify(day().sims.amt.map((n: any) => n.rid))],
  ['the formations of a wave', 'mv:ac.0.0.0.0', 'mv:ac.0.0.1.0', () => JSON.stringify(day().waves[0].formations.map((n: any) => n.rid))],
  ['the jets of a formation', 'mv:ac.0.0.0.0', 'mv:ac.0.0.0.1', () => JSON.stringify(day().waves[0].formations[0].aircraft.map((n: any) => n.rid))],
]
for (const [how, move] of [['the arrows', arrow], ['a real drag', drag]] as const) describe(how, () => {
  it.each(LISTS)('%s: "To go out" names Hunter, and the history has a line of it', (_n, from, to, now) => {
    as('saber', 9)
    while (day().notes.length < 2) press({ nadd: '0' })
    ;['ALPHA', 'BRAVO'].forEach((t, i) => { if (day().notes[i].t !== t) expect(writeText(`dn:0.${i}`, t)).toBe(true) })
    settleWorld(); out()
    as('hunter', 10); const was = now(), n = ELOG.rows.length
    move(from, to); settleWorld()
    expect(now(), 'it moved').not.toBe(was)
    expect([whoOf(), ELOG.rows.length - n]).toEqual([['Hunter'], 1])
  })
})

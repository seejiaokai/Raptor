// @vitest-environment jsdom
/* WHO PUT A LIST IN ORDER, FOR THE TWO LISTS THAT ARE NOT ROWS OF A TABLE, AND A SORT THAT MOVES NOTHING ([ASTRA-LOOK-BACK-FAULTS]
   R2-3; the scenario designer's finds of 28 Dec 26; D4585, D4135, D4078). The day's notes and a wave's In-time lines wrote their line
   and "To go out" still said "earlier"; Sort all said it had sorted a day nobody could see change. */
import { beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs, on } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { dayApproved, dayPendingItems, SCHED } from '../engine/publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { writeText } from '../state/store'
import { writeSign } from './oilsign'
import { setPage, setBoardDay } from '../state/view'
import { DAYS } from '../engine/data'
import { ELOG, elogLoad } from '../engine/editlog'
import { ensureRowIds } from '../engine/rowids'
import { drawnGround } from '../engine/order'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { globalUndo } from '../undo/timeline'
import { askSortAll, boardMbtn, sortAllCommit } from './board'
import { hideHistBub } from './histbubble'
import { pendListHTML } from './pendlist'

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
const said = (from: number) => ELOG.rows.slice(from).map(r => r.lbl)
const whoOf = () => {
  const d = document.createElement('div'); d.innerHTML = pendListHTML(di)
  return [...d.querySelectorAll('.pl-item')].filter(r => /order changed/i.test(r.textContent || '')).map(r => r.querySelector('.pl-who')?.firstChild?.textContent || '')
}

describe('the day\'s notes', () => {
  const three = () => {
    while (day().notes.length < 3) press({ nadd: '0' })
    ;['ALPHA', 'BRAVO', 'CHARLIE'].forEach((t, i) => { if (day().notes[i].t !== t) expect(writeText(`dn:0.${i}`, t)).toBe(true) })
    settleWorld(); out()
  }
  it('put in another order: "To go out" names the hand, after a reload too; his Undo leaves nothing', () => {
    as('saber', 9); three()
    as('hunter', 10); arrow('mv:n.0.1', 'mv:n.0.2')
    expect(day().notes.map((n: any) => n.t)).toEqual(['ALPHA', 'CHARLIE', 'BRAVO'])
    expect(whoOf()).toEqual(['Hunter'])
    elogLoad(); expect(whoOf()).toEqual(['Hunter'])
    expect(globalUndo().ok).toBe(true); expect(whoOf()).toEqual([])
  })
  it('two hands, two pairs: both, the newest last (D4780, D4880)', () => {
    as('saber', 9); three()
    as('saber', 10); arrow('mv:n.0.0', 'mv:n.0.1')
    as('hunter', 11); arrow('mv:n.0.1', 'mv:n.0.2')
    expect(whoOf()).toEqual(['Saber, Hunter'])
    expect(globalUndo().ok).toBe(true); expect(whoOf()).toEqual(['Saber'])
  })
})

describe('a wave\'s In-time lines', () => {
  const two = () => { day().waves[0].intimes = ['IN TIME 0900 + WX', 'IN TIME 0700 + NOTAMS']; settleWorld(); out() }
  const sorted = ['IN TIME 0700 + NOTAMS', 'IN TIME 0900 + WX']
  it('sorted by the wave\'s Auto sort: its hand', () => {
    as('saber', 9); two()
    as('hunter', 10); press({ sortsec: 'w.0.0' }); expect(day().waves[0].intimes).toEqual(sorted)
    expect(whoOf()).toContain('Hunter'); expect(new Set(whoOf())).toEqual(new Set(['Hunter']))
  })
  it('sorted by Sort all: its hand', () => {
    as('saber', 9); two()
    as('hunter', 10); askSortAll(di); sortAllCommit(); expect(day().waves[0].intimes).toEqual(sorted)
    expect(whoOf().length).toBeGreaterThan(0); expect(new Set(whoOf())).toEqual(new Set(['Hunter']))
  })
  it('(control) dragged: its hand, as before', () => {
    as('saber', 9); two()
    as('hunter', 10); arrow('mv:it.0.0.0', 'mv:it.0.0.1'); expect(day().waves[0].intimes).toEqual(sorted)
    expect(whoOf()).toEqual(['Hunter'])
  })
})

describe('Sort all and a Ground row added last with the first time (D4880)', () => {
  it('it stands where it was added till Sort all takes it to its time: one line, and none when pressed again', () => {
    as('saber', 9); askSortAll(di); sortAllCommit()
    press({ gradd: '0' }); const i = day().ground.length - 1
    expect(writeText(`gr:0.${i}.str`, '04:00')).toBe(true); expect(writeText(`gr:0.${i}.end`, '04:30')).toBe(true)
    const drawn = () => drawnGround(day()).map((x: any) => x.row.rid), before = drawn(); let n = ELOG.rows.length
    askSortAll(di); sortAllCommit(); expect(drawn()).toEqual([before.at(-1), ...before.slice(0, -1)]); expect(said(n)).toHaveLength(1); n = ELOG.rows.length
    askSortAll(di); sortAllCommit(); expect(said(n)).toEqual([])
  })
})

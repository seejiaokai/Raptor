// @vitest-environment jsdom
/* EVERY LIST THAT CAN BE PUT IN ANOTHER ORDER HAS A READER AND A DOOR ([ASTRA-LOOK-BACK-FAULTS] R2-3, redesigned 28 Dec 26; D4585).
   The day's notes and a sorted wave's In-time lines were counted and written, and nobody read who did it: three places each kept
   their own list of lists. engine/orderplaces.ts is the one list now. Here each kind on it is put in another order on a published
   day the way the app does it, and "To go out" must name the hand; a kind added there without a door here fails. */
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs, on } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { dayApproved, dayPendingItems, markEdit, SCHED } from '../engine/publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { afterSchedMutate, writeText } from '../state/store'
import { writeSign } from './oilsign'
import { setPage, setBoardDay } from '../state/view'
import { DAYS } from '../engine/data'
import { ELOG, elogLoad } from '../engine/editlog'
import { aspectOf } from '../engine/units'
import { ORDER_KINDS, ROW_LISTS, type OrderKind } from '../engine/orderplaces'
import { ensureRowIds } from '../engine/rowids'
import { setSlotVal } from '../engine/slots'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { globalRedo, globalUndo } from '../undo/timeline'
import { askSortAll, boardMbtn, sortAllCommit } from './board'
import { hideHistBub } from './histbubble'
import { AirPop } from './Modals'
import { pendListHTML } from './pendlist'
import { setAirKey } from './pops'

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
const as = (who: 'saber' | 'hunter', hour: number, m = 0) => { signInAs(who); setPage('editsched'); setBoardDay(di); on(15, hour, m) }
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
  settleWorld()
  writeSign(di, 'cur', 'ignite'); writeSign(di, 'sked', 'bane'); writeSign(di, 'plan', 'stiff'); writeSign(di, 'appr', 'pump')
  commitSetDayApproved(di, true); expect(dayApproved(di)).toBe(true); expect(dayPendingItems(di)).toHaveLength(0)
}
const orders = () => dayPendingItems(di).filter(i => i.unit?.aspect === 'order')
const whoOf = () => {
  const d = document.createElement('div'); d.innerHTML = pendListHTML(di)
  return [...d.querySelectorAll('.pl-item')].filter(r => /order changed/i.test(r.textContent || '')).map(r => r.querySelector('.pl-who')?.firstChild?.textContent || '')
}

/* the first of each list with two rows or more */
const wave = () => day().waves.findIndex((w: any) => w.formations.length > 1)
const jets = () => { const w = day().waves.findIndex((x: any) => x.formations.some((f: any) => f.aircraft.length > 1)); return [w, day().waves[w].formations.findIndex((f: any) => f.aircraft.length > 1)] }
const block = () => day().dutywaves.findIndex((x: any) => x.rows.length > 1)
const sim = () => Object.keys(day().sims).find(k => day().sims[k].length > 1)!
const LINES = ['IN TIME 0900 + WX', 'IN TIME 0700 + NOTAMS', 'IN TIME 0800 + STEP']
/* the Traffic window itself: each box typed over and left, which saves it — so a swap is two saves, never one */
const traffic = async (list: string[]) => {
  ;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true
  setAirKey('0|0'); const host = document.createElement('div'); document.body.append(host); const root = createRoot(host)
  try {
    await act(async () => { root.render(createElement(AirPop)) })
    for (const [i, v] of list.entries()) {
      const b = host.querySelector(`[data-airi="${i}"]`) as HTMLInputElement
      await act(async () => { b.focus(); b.value = v; b.dispatchEvent(new Event('input', { bubbles: true })) })
      await act(async () => { b.blur() })
    }
  } finally { await act(async () => { root.unmount() }); host.remove(); setAirKey(null) }
}
/* which list a new order is of, from the name the count gives it */
const kindOf = (item: string): string => /^mov:\d+\.([a-z]+)/.exec(item)?.[1] ?? (item.startsWith('dn:') ? 'note' : item.startsWith('it:') ? 'intimes' : item.startsWith('tr:') ? 'traffic' : /\.[LP]$/.test(item) ? 'people' : '')

type Door = { name: string; ready?: () => void; go: () => void | Promise<void> }
const DOORS: Record<OrderKind, Door[]> = {
  wave: [{ name: 'moved', go: () => arrow('mv:w.0.0', 'mv:w.0.1') }],
  programme: [{ name: 'moved', go: () => arrow('mv:p.0.0', 'mv:p.0.1') }, { name: 'Auto sort', ready: () => { day().allhands[0].str = '20:00' }, go: () => press({ sortsec: 'p.0' }) }],
  ground: [{ name: 'moved', go: () => arrow('mv:g.0.0', 'mv:g.0.1') }],
  dutyblock: [{ name: 'Sort all', ready: () => { day().dutywaves.reverse() }, go: () => { askSortAll(di); sortAllCommit() } }],
  sim: [{ name: 'moved', go: () => arrow(`mv:s.0.${sim()}.0`, `mv:s.0.${sim()}.1`) }],
  formation: [{ name: 'moved', go: () => arrow(`mv:ac.0.${wave()}.0.0`, `mv:ac.0.${wave()}.1.0`) }],
  aircraft: [{ name: 'moved', go: () => { const [w, l] = jets(); arrow(`mv:ac.0.${w}.${l}.0`, `mv:ac.0.${w}.${l}.1`) } }],
  duty: [{ name: 'moved', go: () => arrow(`mv:d.0.${block()}.0`, `mv:d.0.${block()}.1`) }],
  note: [{ name: 'moved', ready: () => { while (day().notes.length < 2) press({ nadd: '0' }); writeText('dn:0.0', 'ALPHA'); writeText('dn:0.1', 'BRAVO') }, go: () => arrow('mv:n.0.0', 'mv:n.0.1') }],
  intimes: [
    { name: 'dragged', ready: () => { day().waves[0].intimes = LINES.slice(0, 2) }, go: () => arrow('mv:it.0.0.0', 'mv:it.0.0.1') },
    { name: 'the wave\'s Auto sort', ready: () => { day().waves[0].intimes = LINES.slice(0, 2) }, go: () => press({ sortsec: 'w.0.0' }) },
    { name: 'Sort all', ready: () => { day().waves[0].intimes = LINES.slice(0, 2) }, go: () => { askSortAll(di); sortAllCommit() } },
  ],
  traffic: [{ name: 'the Traffic window', ready: () => { day().waves[0].traffic = ['TANKER 0900', 'HELO 1000'] }, go: () => traffic(['HELO 1000', 'TANKER 0900']) }],
  people: [{ name: 'two places swapped', ready: () => { day().allhands[0].who = ['bane', 'stiff'] }, go: () => { setSlotVal('a:0.0.0', 'stiff'); setSlotVal('a:0.0.1', 'bane'); afterSchedMutate() } }],
}

describe('the one list of lists', () => {
  it('every kind has a door here, and the count knows exactly the lists of rows', () => {
    expect(Object.keys(DOORS).sort()).toEqual([...ORDER_KINDS].sort())
    for (const k of ORDER_KINDS) expect(!!aspectOf(`mov:0.${k}`).unknown, k).toBe(!(ROW_LISTS as readonly string[]).includes(k))
  })
  for (const [kind, doors] of Object.entries(DOORS)) for (const door of doors) {
    it(`${kind}, ${door.name}: "To go out" names the hand, after a reload, an Undo and a Redo`, async () => {
      as('saber', 9); door.ready?.(); out()
      as('hunter', 10); await door.go()
      const mine = orders().filter(i => kindOf(i.unit!.item) === kind)
      /* (Sort all may put the same kind of list in order on another wave of the day as well) */
      if (door.name === 'Sort all') expect(mine.length).toBeGreaterThan(0)
      else expect(mine, 'one new order of this list').toHaveLength(1)
      settleWorld(); const lists = new Set(ELOG.rows.flatMap((r: any) => Object.values(r.did ?? {}).flatMap((d: any) => Object.keys(d.of ?? {}))))
      expect(orders().filter(i => !lists.has(i.unit!.item)).map(i => i.unit!.item), 'each is a list the record of an act keeps').toEqual([])
      const all = () => { const w = whoOf(); expect(w.length).toBeGreaterThan(0); expect(new Set(w)).toEqual(new Set(['Hunter'])) }
      all(); elogLoad(); all()
      while (dayPendingItems(di).length) expect(globalUndo().ok).toBe(true)
      expect(whoOf()).toEqual([])
      while (!orders().length) expect(globalRedo().ok).toBe(true)
      if (kind !== 'people') all()                              // (its two writes are two steps here)
    })
  }
})

describe('a wave\'s lines, followed through later changes', () => {
  const three = (lines = LINES) => { as('saber', 9); day().waves[0].intimes = lines.slice(); out() }
  const lines = () => day().waves[0].intimes as string[]
  const drag = (from: number, to: number) => arrow(`mv:it.0.0.${from}`, `mv:it.0.0.${to}`)
  const type = (i: number, words: string) => { const was = lines().slice(); lines()[i] = words; markEdit('it:0.0', was.join(' / '), lines().join(' / ')); afterSchedMutate() }

  it('dragged by Saber, then another line retimed by Hunter: the order is still Saber\'s', () => {
    three(); as('saber', 10); drag(0, 1)
    as('hunter', 11); type(2, 'IN TIME 0830 + STEP')
    expect(whoOf()).toEqual(['Saber'])
  })
  it('Saber turns two; Hunter puts a new line of his own above them: Saber\'s', () => {
    three(); as('saber', 10); drag(0, 1)
    as('hunter', 11); const was = lines().slice(); day().waves[0].intimes = ['IN TIME 0600 + BUS', ...was]
    markEdit('it:0.0', was.join(' / '), lines().join(' / ')); afterSchedMutate()
    expect(whoOf()).toEqual(['Saber'])
  })
  it('two hands, two pairs: both, the newest last (D4780), and the first alone once undone; both put back, nothing', () => {
    three(); as('saber', 10); drag(0, 1)
    as('hunter', 11); drag(1, 2)
    expect(whoOf()).toEqual(['Saber, Hunter'])
    expect(globalUndo().ok).toBe(true); expect(whoOf()).toEqual(['Saber'])
    drag(0, 1); expect(whoOf()).toEqual([])
  })
  it('two lines alike beside a third: the hand that moved the third past them; the two alike swapped is no change', () => {
    three(['IN TIME 0900 + WX', 'IN TIME 0900 + WX', 'IN TIME 0700 + NOTAMS'])
    as('hunter', 10); drag(0, 1); expect(orders()).toEqual([])
    press({ sortsec: 'w.0.0' }); expect(lines()[0]).toBe('IN TIME 0700 + NOTAMS'); expect(whoOf()).toContain('Hunter'); expect(whoOf()).not.toContain('earlier')
  })
  it('a line holding the history\'s own " / ": nobody is named wrongly', () => {
    three(['VL / RU IN TIME 0900', 'IN TIME 0700 + NOTAMS']); as('hunter', 10); drag(0, 1)
    expect(['Hunter', 'earlier']).toContain(whoOf()[0])
  })
  it('sorted by Sort all, then one list turned again by Saber: that one alone has his name, beside the sorter\'s (D4780)', () => {
    as('saber', 9); day().waves[0].intimes = LINES.slice(); day().allhands[0].str = '20:00'; out()
    as('hunter', 10); askSortAll(di); sortAllCommit(); expect(new Set(whoOf())).toEqual(new Set(['Hunter']))
    as('saber', 11); const n = day().allhands.length; arrow(`mv:p.0.${n - 2}`, `mv:p.0.${n - 1}`)
    expect(whoOf().sort().filter((w, i, a) => a.indexOf(w) === i)).toEqual(n > 2 ? ['Hunter', 'Hunter, Saber'] : ['Hunter'])
  })
})

// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs } from '../test-support/msq-world'
import { SCHED, dayApproved, dayPendingItems, daySigned, signShown } from './publish'
import { commitSetDayApproved } from '../state/sched-commit'
import { writeSign } from '../ui/oilsign'
import { setPage } from '../state/view'
import { DAYS } from './data'
import { dayKeys } from './restore'
import { storesText } from './stores'
import { writeText } from '../state/store'
import { routeClick } from '../ui/interactions'
import { STORE_CFG, moveStore } from './stores'
import { globalUndo, globalRedo } from '../undo/timeline'
import { pendItemWords, valueWords } from '../ui/pendlist'
import { stashClear } from './weekstash'
import { settleWorld } from '../test-support/world'

useMsqWorld()
const WEEK = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.length = 0; JSON.parse(WEEK).forEach((d: any) => DAYS.push(d))
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, orig: {}, cur: {}, signBind: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  stashClear(); settleWorld()
})
const di = 2

function sign() {
  writeSign(di, 'cur', 'ignite')
  writeSign(di, 'sked', 'bane')
  writeSign(di, 'plan', 'stiff')
  writeSign(di, 'appr', 'pump')
}

it('D98 D103 — deselecting the only Stores option restores the published and signed states', () => {
  signInAs('saber')
  setPage('editsched')
  const jet = DAYS[di].waves[0].formations[0].aircraft[0]
  const other = DAYS[di].waves[0].formations[0].aircraft[1]
  jet.opts = {}
  other.opts = {}
  settleWorld()
  sign()
  commitSetDayApproved(di, true)
  expect(dayApproved(di)).toBe(true)
  expect(dayPendingItems(di)).toHaveLength(0)
  const empty = storesText(jet.opts)
  const button = document.createElement('button')
  button.dataset.stcfg = '2.0.0.0'
  document.body.appendChild(button)
  button.addEventListener('click', routeClick)
  button.click()
  function toggle() {
    const option = document.querySelector<HTMLButtonElement>('.stmenu [data-cfg="tk2"]')!
    expect(option).toBeTruthy()
    option.click()
  }
  toggle()
  expect(storesText(jet.opts)).not.toBe(empty)
  expect(dayPendingItems(di)).toHaveLength(1)
  toggle()
  expect(storesText(jet.opts)).toBe(empty)
  expect.soft(dayPendingItems(di).length, 'pending after deselection').toBe(0)
  // Sign with the other field still empty, then repeat on that field.
  button.dataset.stcfg = '2.0.0.1'
  button.click()
  expect(writeText('dn:2.0', 'New orders')).toBe(true)
  sign()
  expect(daySigned(di)).toBe(true)
  const signed = signShown(di)
  toggle()
  expect(storesText(other.opts)).not.toBe(empty)
  expect(daySigned(di)).toBe(false)
  toggle()
  expect(storesText(other.opts)).toBe(empty)
  expect.soft(signShown(di)).toEqual(signed)
  button.remove()
})

/* WHAT A JET CARRIES IS WHAT IS COMPARED (D98), never how its record came to say so */
describe('D98 — two records of the same load are the same load', () => {
  const st = (opts: any) => {
    const d = JSON.parse(JSON.stringify(DAYS[di])); d.waves[0].formations[0].aircraft[0].opts = opts
    return dayKeys(d, di).get(`st:${di}.0.0.0`)
  }
  it('a store ticked and unticked is no store; ticked in another order, or kept as 1 or true, it is the same load', () => {
    expect(st({ tk2: false })).toBe(st({}))
    expect(st({ tk2: false, tpod: true })).toBe(st({ tpod: true }))
    expect(st({ tpod: true, tk2: true })).toBe(st({ tk2: 1, tpod: 1 }))
    expect(st({ bombs: '' })).toBe(st(undefined))
  })
  it('a real difference still tells: another store, the bombs typed, and a store since taken off the squadron\'s list', () => {
    expect(st({ tk2: true })).not.toBe(st({}))
    expect(st({ tk2: true })).not.toBe(st({ tks3: true }))
    expect(st({ bombs: 'MK82×2' })).not.toBe(st({}))
    expect(st({ bombs: 'MK82×2' })).not.toBe(st({ bombs: 'MK82×4' }))
    expect(st({ notonthelist: true })).not.toBe(st({}))
  })
})

/* the walk a person takes: signed with a store waiting, the squadron's list re-ordered, the store put back and Undone */
describe('D98 D103 — a store waiting, by name, and what the four signed over', () => {
  const jet = () => DAYS[di].waves[0].formations[0].aircraft[0]
  const words = () => dayPendingItems(di).map((i: any) => pendItemWords(di, i)).map((w: any) => [w.from, w.to])
  const out = () => {
    signInAs('saber'); setPage('editsched'); jet().opts = {}; settleWorld(); sign(); commitSetDayApproved(di, true)
    expect(dayPendingItems(di)).toHaveLength(0)
  }
  const tick = (key: string) => {
    const b = document.createElement('button'); b.dataset.stcfg = '2.0.0.0'; document.body.appendChild(b)
    b.addEventListener('click', routeClick); b.click()
    document.querySelector<HTMLButtonElement>(`.stmenu [data-cfg="${key}"]`)!.click(); b.remove()
  }
  it('"To go out" says the store as its chip does, "2 TKS", never its hidden key', () => {
    out(); tick('tk2')
    expect(valueWords('st:2.0.0.0', '{"tk2":true}')).toBe('2 TKS')
    expect(valueWords('st:2.0.0.0', '{"bombs":"MK82×2","tk2":true}')).toBe('2 TKS, MK82×2')
    expect(JSON.stringify(words())).toContain('2 TKS')
    expect(JSON.stringify(words())).not.toContain('tk2')
  })
  it('two stores ticked and signed over: the squadron\'s list re-ordered leaves the four names', () => {
    out(); tick('tk2'); tick('tpod'); sign()
    expect(daySigned(di)).toBe(true)
    const was = STORE_CFG.map(x => x[0]).join()
    expect(moveStore(0, 2)).toBe(true)
    try {
      expect(STORE_CFG.map(x => x[0]).join()).not.toBe(was)
      expect(daySigned(di)).toBe(true)
    } finally { moveStore(2, 0) }
  })
  it('ticked, unticked, then both Undone and Redone: 1, 0, 1, 0, 1, 0', async () => {
    const n = () => dayPendingItems(di).length, turn = () => new Promise(r => setTimeout(r, 0))
    out(); await turn()
    tick('tk2'); await turn(); expect(n()).toBe(1)
    tick('tk2'); await turn(); expect(n()).toBe(0)
    expect(globalUndo().ok).toBe(true); await turn(); expect(n()).toBe(1)
    expect(globalUndo().ok).toBe(true); await turn(); expect(n()).toBe(0)
    expect(globalRedo().ok).toBe(true); await turn(); expect(n()).toBe(1)
    expect(globalRedo().ok).toBe(true); await turn(); expect(n()).toBe(0)
  })
})

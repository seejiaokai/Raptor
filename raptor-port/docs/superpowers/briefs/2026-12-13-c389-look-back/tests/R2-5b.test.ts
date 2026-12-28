// @vitest-environment jsdom
/* Neighbours of R2-1 (b), R2-4 and R2-5, written by chat 615 on 28 Dec 26 on `main` at 2dc7bd4d8d. Run from src/lookback/, as the others.
   B and E FAIL there: a man's own part of a shared input, cut out by Saber, is deleted or rejected by Hunter, and "To go out" names Saber.
   A, C, D and F pass. */
import { beforeEach, expect, it } from 'vitest'
import { useMsqWorld, signInAs, PID, on } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { DAYS } from '../engine/data'
import { INPUTS, idsOf, inpId, placeOf } from '../engine/inputs'
import { SCHED, dayPendingItems, signShown, dayCurVer } from '../engine/publish'
import { slotVal } from '../engine/slots'
import { stashClear } from '../engine/weekstash'
import { commitSetDayApproved, commitPublishALDay } from '../state/sched-commit'
import { writeSlot, writeText } from '../state/store'
import { setPage, setBoardDay } from '../state/view'
import { loadVersionToWorkingCopy } from '../engine/drafts'
import { writeSign } from '../ui/oilsign'
import { commitInput, commitInputEdit, draftOf, removeInput, setInpField } from '../ui/inputedit'
import { accCtl } from '../ui/html'
import { routeClick } from '../ui/interactions'
import { rowPut } from '../ui/reqdoor'
import { pendListHTML } from '../ui/pendlist'

useMsqWorld()
const WED = 2, HEX = 'rocky'
const SNAP = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.length = 0; JSON.parse(SNAP).forEach((d: any) => DAYS.push(d))
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, orig: {}, cur: {}, signBind: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  stashClear(); settleWorld()
})
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const as = (who: 'saber' | 'hunter', hour: number) => { signInAs(who); setPage('editsched'); setBoardDay(WED); on(15, hour, 0) }
const sign = () => { writeSign(WED, 'cur', 'ignite'); writeSign(WED, 'sked', 'bane'); writeSign(WED, 'plan', 'stiff'); writeSign(WED, 'appr', 'pump') }
const list = () => {
  const d = document.createElement('div'); d.innerHTML = pendListHTML(WED)
  return [...d.querySelectorAll('.pl-item')].map(r => [r.querySelector('.pl-where')?.textContent, [...r.querySelectorAll('.pl-chg')].map(c => c.textContent).join(' | '), r.querySelector('.pl-who')?.textContent])
}
const show = (_t: string, _x: unknown) => {}
const byId = (id: string) => INPUTS.find((r: any) => String(r.iid) === id) as any
const ods = () => INPUTS.filter((r: any) => r.type === 'OD' && String(r.remarks || '').startsWith('Exercise X')) as any[]
const own = () => ods().find(r => idsOf(r).length === 1 && String(idsOf(r)[0]) === HEX)!
const fileFour = () => expect(commitInput(null, draftOf({ person: 'bane', type: 'OD', date: 'Jul 15', yr: 2026, allday: true, remarks: 'Exercise X' }), ['bane', 'split', HEX, 'ignite'])).toBe(true)
const press = (dest: string, id: string) => {
  const box = document.createElement('div'); box.innerHTML = accCtl(WED, byId(id)); const b = box.querySelector(`[data-acc="${dest}"]`)
  expect(b).toBeTruthy(); document.body.append(box)
  try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { box.remove() }
}

it('A rejected part re-timed after the four sign: the line they signed over keeps its words', async () => {
  as('saber', 9); fileFour(); sign(); commitSetDayApproved(WED, true); await settle()
  as('saber', 10); expect(setInpField(ods()[0], 'rmks', 'Exercise X back Thursday', HEX)).toBe(true); await settle()
  const id = String(inpId(own())); press('x', id); await settle(); expect(placeOf(byId(id))).toBe('r')
  sign(); const before = list(), names = signShown(WED); show('A before', before)
  const r = byId(id); expect(commitInputEdit(r, { ...draftOf(r), allday: false, sTime: '10:00', eTime: '23:59' } as any)).toBeTruthy(); await settle()
  show('A after', list()); show('A names', signShown(WED))
  expect(signShown(WED)).toEqual(names)
  expect(list()).toEqual(before)
})

it('B Saber cuts Hex out, Hunter deletes that part: the line is the deleter\'s', async () => {
  as('saber', 9); fileFour(); sign(); commitSetDayApproved(WED, true); await settle()
  as('saber', 10); expect(setInpField(ods()[0], 'rmks', 'Exercise X back Thursday', HEX)).toBe(true); await settle(); show('B cut', list())
  as('hunter', 11); expect(removeInput(own())).toBeTruthy(); await settle(); show('B deleted', list())
  expect(list().map(l => l[2]).join()).toMatch(/Hunter/)
})

it('C a man joins a meeting and is then taken off SODB', async () => {
  as('saber', 9)
  expect(commitInput(null, draftOf({ person: 'bane', type: 'Meeting', title: 'Team meeting', date: 'Jul 15', yr: 2026, allday: false, s: 840, e: 900, remarks: '' }), ['bane', HEX])).toBe(true)
  writeSlot('a:2.0.0', 'pike'); expect(slotVal('a:2.0.0')).toBe('pike'); sign(); commitSetDayApproved(WED, true); await settle()
  expect(dayPendingItems(WED)).toHaveLength(0)
  const row = DAYS[WED].ground.findIndex((g: any) => g.src === inpId(INPUTS.find((r: any) => r.title === 'Team meeting')))
  as('hunter', 10); show('C put', rowPut(`g:2.${row}.+`, 'pike')); await settle(); show('C joined', list())
  as('hunter', 11); writeSlot('a:2.0.0', ''); await settle(); show('C off SODB', list())
  expect(list().map(l => l.join(' ')).join(' ')).toMatch(/Nomad.*SODB → Team meeting/)
  expect(list().every(l => /Hunter/.test(String(l[2])))).toBe(true)
})

it('D AL1 out, Hunter loads the Original: a change made before AL1 is not credited to its writer', async () => {
  as('saber', 9); expect(writeText('dn:2.0', 'Alpha')).toBe(true); sign(); commitSetDayApproved(WED, true); await settle()
  const first = dayCurVer(WED)
  as('saber', 10); expect(writeText('dn:2.0', 'Alpha two')).toBe(true); sign(); commitPublishALDay(WED); await settle()
  show('D als', SCHED.als.length); expect(SCHED.als).toHaveLength(1); expect(dayPendingItems(WED)).toHaveLength(0)
  as('hunter', 11); show('D load', loadVersionToWorkingCopy(WED, first)); await settle(); show('D loaded', list())
  expect(dayPendingItems(WED).length).toBeGreaterThan(0)
  expect(list().map(l => l[2]).join()).not.toMatch(/Saber/)
})

it('E Saber cuts Hex out, Hunter rejects that part: the line is the rejecter\'s', async () => {
  as('saber', 9); fileFour(); sign(); commitSetDayApproved(WED, true); await settle()
  as('saber', 10); expect(setInpField(ods()[0], 'rmks', 'Exercise X back Thursday', HEX)).toBe(true); await settle()
  as('hunter', 11); press('x', String(inpId(own()))); await settle(); show('E rejected', list())
  expect(list().map(l => l[2]).join()).toMatch(/Hunter/)
})

it('F the control: Hunter re-words the part Saber cut out: the line names Hunter for the words', async () => {
  as('saber', 9); fileFour(); sign(); commitSetDayApproved(WED, true); await settle()
  as('saber', 10); expect(setInpField(ods()[0], 'rmks', 'Exercise X back Thursday', HEX)).toBe(true); await settle()
  as('hunter', 11); expect(setInpField(own(), 'rmks', 'Exercise X back Friday', HEX)).toBe(true); await settle(); show('F re-worded', list())
  expect(list().map(l => l[2]).join()).toMatch(/Hunter/)
})

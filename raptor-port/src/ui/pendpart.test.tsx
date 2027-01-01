// @vitest-environment jsdom
/* A PERSON'S OWN PART OF A SHARED INPUT, TAKEN OFF THE DAY BY SOMEONE ELSE ([ASTRA-LOOK-BACK-FAULTS], R2-5b, 28 Dec 26; D99, D119,
   D4585: "To go out" names whoever made the change that stands). Saber cuts Hex out of an overseas duty four share, which gives Hex
   an input of his own; Hunter then deletes or rejects that one. The day's line says Hex is out, and it is Hunter who took him off
   it: it named Saber, the hand that only gave him the part. */
import { beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld, signInAs, PID, on, at } from '../test-support/msq-world'
import { settleWorld } from '../test-support/world'
import { DAYS } from '../engine/data'
import { ELOG } from '../engine/editlog'
import { INPUTS, idsOf, inpId, placeOf } from '../engine/inputs'
import { PEOPLE } from '../engine/people'
import { SCHED } from '../engine/publish'
import { stashClear } from '../engine/weekstash'
import { commitSetDayApproved } from '../state/sched-commit'
import { notify } from '../state/store'
import { setPage, setBoardDay } from '../state/view'
import { globalUndo, globalRedo } from '../undo/timeline'
import { postOut, runPoOutcomes } from '../leavewar/sync'
import { writeSign } from './oilsign'
import { commitInput, commitInputEdit, commitNewInput, draftOf, removeInput, setInpField } from './inputedit'
import { accCtl } from './html'
import { routeClick } from './interactions'
import { pendListHTML } from './pendlist'

useMsqWorld()
const WED = 2, THU = 3, HEX = 'rocky', RANGER = PID.ranger
const SNAP = JSON.stringify(DAYS)
beforeEach(() => {
  DAYS.length = 0; JSON.parse(SNAP).forEach((d: any) => DAYS.push(d))
  Object.assign(SCHED, { pending: {}, changes: {}, added: {}, als: [], al: 0, dayOK: {}, sign: {}, orig: {}, cur: {}, signBind: {}, drafts: {}, curDraft: {}, retired: {}, correcting: {} })
  stashClear(); settleWorld()
})
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const as = (who: 'saber' | 'hunter' | 'ranger', hour: number) => { signInAs(who); setPage(who === 'ranger' ? 'inputs' : 'editsched'); setBoardDay(null as any); on(15, hour, 0) }
const sign = (di: number) => { writeSign(di, 'cur', 'ignite'); writeSign(di, 'sked', PID.ranger); writeSign(di, 'plan', PID.saber); writeSign(di, 'appr', 'pump') }
/* who each line of the day about these people names */
const who = (di = WED) => {
  const d = document.createElement('div'); d.innerHTML = pendListHTML(di)
  return [...d.querySelectorAll('.pl-item')].map(r => r.querySelector('.pl-who')?.firstChild?.textContent || '')
}
const words = (di = WED) => { const d = document.createElement('div'); d.innerHTML = pendListHTML(di); return d.textContent || '' }
const duties = () => (INPUTS as any[]).filter(r => /^Exercise X/.test(String(r.remarks || '')))
const byId = (id: string) => (INPUTS as any[]).find(r => String(inpId(r)) === id)
const own = (man = HEX, date?: string) => duties().find(r => idsOf(r).length === 1 && String(idsOf(r)[0]) === man && (!date || r.date === date))
const share = async (over: object = {}, di = WED, ids = [RANGER, 'split', HEX, 'ignite']) => {
  as('saber', 9)
  expect(commitInput(null, { ...draftOf({ person: RANGER, type: 'OD', date: 'Jul 15', yr: 2026, allday: true, remarks: 'Exercise X' }), ...over } as any, ids)).toBe(true)
  sign(di); expect((commitSetDayApproved(di, true) as { ok?: boolean }).ok).toBe(true); await settle()
  expect(who(di)).toEqual([])
}
const cut = async (man = HEX, hour = 10) => { as('saber', hour); expect(setInpField(duties().find(r => idsOf(r).length > 1), 'rmks', 'Exercise X back Thursday', man)).toBe(true); await settle() }
const press = async (dest: string, r: any) => {
  const box = document.createElement('div'); box.innerHTML = accCtl(WED, r); const b = box.querySelector(`[data-acc="${dest}"]`)
  expect(b, dest).toBeTruthy(); document.body.append(box)
  try { routeClick({ target: b, stopPropagation() {}, preventDefault() {} } as any) } finally { box.remove() }
  await settle()
}
const drop = async (r = own()) => { expect(r).toBeTruthy(); expect(removeInput(r)).toBeTruthy(); await settle() }
const move = async (r: any, start: string, end = '') => { expect(commitInputEdit(r, { ...draftOf(r), start, end } as any)).toBeTruthy(); await settle() }

describe('the person taken out of a shared input, whose own part then goes: whoever took that part off the day', () => {
  it('deleted by Hunter; his Undo gives Saber\'s cut again, Redo Hunter', async () => {
    await share(); await cut()
    expect(who()).toEqual(['Saber'])
    as('hunter', 11); await drop()
    expect(who()).toEqual(['Hunter'])
    expect(globalUndo().ok).toBe(true); await settle()
    expect(who()).toEqual(['Saber'])
    expect(globalRedo().ok).toBe(true); await settle()
    expect(who()).toEqual(['Hunter'])
    /* the kept history read back from its saved text says the same */
    // eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- the history as it is saved and read back: a structuredClone would keep a field left undefined, which the saved text never holds
    ELOG.rows = JSON.parse(JSON.stringify(ELOG.rows))
    expect(who()).toEqual(['Hunter'])
  })
  it('rejected by Hunter, and deleted by Saber after: Hunter, whose act took it off the day', async () => {
    await share(); await cut()
    const id = String(inpId(own()))
    as('hunter', 11); await press('x', byId(id)); expect(placeOf(byId(id))).toBe('r')
    expect(who()).toEqual(['Hunter'])
    as('saber', 12); await drop(byId(id))
    expect(who()).toEqual(['Hunter'])
  })
  it('rejected by Saber, put back by him, then deleted by Hunter: Hunter', async () => {
    await share(); await cut()
    const id = String(inpId(own()))
    as('saber', 11); await press('x', byId(id))
    as('saber', 12); await press('u', byId(id)); expect(placeOf(byId(id))).not.toBe('r')
    as('hunter', 13); await drop(byId(id))
    expect(who()).toEqual(['Hunter'])
  })
  it('moved to another day by Hunter, and changed there by Saber: Hunter', async () => {
    await share(); await cut()
    const id = String(inpId(own()))
    as('hunter', 11); await move(byId(id), '2026-07-17')
    expect(who()).toEqual(['Hunter'])
    as('saber', 12); expect(commitInputEdit(byId(id), { ...draftOf(byId(id)), remarks: 'Exercise X later' } as any)).toBeTruthy(); await settle()
    expect(who()).toEqual(['Hunter'])
    as('saber', 13); await drop(byId(id))
    expect(who(), 'deleted on Friday: nothing to do with Wednesday').toEqual(['Hunter'])
  })
  it('two people cut out, one part deleted: that one\'s is the deleter\'s, the other keeps the cutter', async () => {
    await share(); await cut(HEX, 10); await cut('split', 11)
    as('hunter', 12); await drop(own(HEX))
    expect(who().sort()).toEqual(['Hunter', 'Saber'])
    expect(words()).toMatch(/Hex/)
  })
  it('a member deletes his own part: he is named (D4239 lets the one it is for do so)', async () => {
    await share(); await cut(RANGER)
    as('ranger', 11); await drop(own(RANGER))
    as('saber', 12)
    expect(who()).toEqual(['Ranger'])
  })
  it('the control: Hunter re-words the part, which stands: his line for the words', async () => {
    await share(); await cut()
    as('hunter', 11); expect(setInpField(own(), 'rmks', 'Exercise X back Friday', HEX)).toBe(true); await settle()
    expect(who()).toEqual(['Hunter'])
  })
  it('the control: Saber takes him out in the input\'s window, no part made: Saber, and Hunter\'s delete of another duty of his is not it', async () => {
    await share()
    as('saber', 10); const r = duties()[0]
    expect(commitInput(r, draftOf(r) as any, idsOf(r).map(String).filter(p => p !== HEX))).toBe(true); await settle()
    expect(who()).toEqual(['Saber'])
  })
})

describe('parts over several days', () => {
  const LL = { type: 'LL', start: '2026-07-13', end: '2026-07-17', remarks: 'Exercise X' }
  const sick = (day: string) => commitNewInput({ person: HEX, type: 'ATT C', allday: true, half: '', start: day, end: '', sTime: '06:00', eTime: '18:00', remarks: 'flu', sans: null, docIds: [] } as any)
  it('sick leave on Wednesday cuts Hex out of a shared leave, then is deleted by Hunter: off the leave by Saber\'s hand still', async () => {
    await share(LL)
    as('saber', 10); expect(sick('2026-07-15')).toBe(true); await settle()
    const att = (INPUTS as any[]).find(r => /ATT C/.test(String(r.type)) && idsOf(r).map(String).includes(HEX) && r.remarks === 'flu')
    expect(att, JSON.stringify((INPUTS as any[]).filter(r => idsOf(r).map(String).includes(HEX)))).toBeTruthy()
    as('hunter', 11); await drop(att)
    const lines = (() => { const d = document.createElement('div'); d.innerHTML = pendListHTML(WED); return [...d.querySelectorAll('.pl-item')].map(r => [r.textContent, r.querySelector('.pl-who')?.firstChild?.textContent]) })()
    expect(lines.filter(l => /LL/.test(String(l[0]))).map(l => l[1])).toEqual(['Saber'])
  })
  it('his part, Monday to Friday, split by sick leave on Wednesday, its Thursday piece deleted by Hunter: Thursday\'s line is Hunter\'s, Wednesday\'s is not', async () => {
    await share(LL, THU)
    await cut()
    as('saber', 11); expect(sick('2026-07-15')).toBe(true); await settle()
    expect(who(THU)).toEqual(['Saber'])
    const late = duties().find(r => idsOf(r).length === 1 && String(idsOf(r)[0]) === HEX && r.date === 'Jul 16')
    expect(late, 'the piece after the sick leave').toBeTruthy()
    as('hunter', 12); await drop(late)
    expect(who(THU)).toEqual(['Hunter'])
  })
  /* A PIECE THE SICK LEAVE LEFT BEHIND IS NO NEW FILING (the walk, 2 Jan 27, case W2-8; D4780, D4782): Hunter's sick leave for Wednesday cuts Hex's own leave in two.
     Thursday's piece is a record of its own, filed in Hunter's step, and its line there is still Saber's remark: it named Hunter. */
  const timed = (di: number) => { const d = document.createElement('div'); d.innerHTML = pendListHTML(di); return [...d.querySelectorAll('.pl-who')].map(x => (x.textContent || '').replace(/\s+/g, ' ')) }
  const piece = (date: string) => duties().find(r => idsOf(r).length === 1 && String(idsOf(r)[0]) === HEX && r.date === date)
  it('his remark changed by Saber, then sick leave filed by Hunter for the day before: on Thursday still Saber', async () => {
    await share(LL, THU); await cut()
    expect(timed(THU)).toEqual(['Saber15/7 10:00'])
    as('hunter', 11); expect(sick('2026-07-15')).toBe(true); await settle()
    expect(piece('Jul 16')).toBeTruthy(); expect(timed(THU)).toEqual(['Saber15/7 10:00'])
    globalUndo(); await settle(); expect(timed(THU)).toEqual(['Saber15/7 10:00'])
    globalRedo(); await settle(); expect(timed(THU)).toEqual(['Saber15/7 10:00'])
  })
  it('…and two sick leaves, one after the other: a piece of a piece', async () => {
    await share({ ...LL, end: '2026-07-19' }, THU); await cut()
    as('hunter', 11); expect(sick('2026-07-13')).toBe(true); await settle()
    as('hunter', 12); expect(sick('2026-07-15')).toBe(true); await settle()
    expect(piece('Jul 16')).toBeTruthy(); expect(timed(THU)).toEqual(['Saber15/7 10:00'])
  })
  it('…the piece changed since by Hunter: Hunter, at that change', async () => {
    await share(LL, THU); await cut()
    as('hunter', 11); expect(sick('2026-07-15')).toBe(true); await settle()
    as('hunter', 12); expect(setInpField(piece('Jul 16'), 'rmks', 'Exercise X back Friday')).toBe(true); await settle()
    expect(timed(THU)).toEqual(['Hunter15/7 12:00'])
  })
  it('…the first piece changed since by Hunter: Thursday\'s is another, still Saber\'s', async () => {
    await share(LL, THU); await cut()
    as('hunter', 11); expect(sick('2026-07-15')).toBe(true); await settle()
    as('hunter', 12); expect(setInpField(piece('Jul 13'), 'rmks', 'Exercise X at home')).toBe(true); await settle()
    expect(timed(THU)).toEqual(['Saber15/7 10:00'])
  })
  it('a leave of his own, out as one: its remark changed by Saber, then the sick leave by Hunter: still Saber; nothing changed: nothing waits', async () => {
    await share(LL, THU, [HEX])
    as('hunter', 9); expect(sick('2026-07-14')).toBe(true); await settle(); expect(timed(THU)).toEqual([])
    as('saber', 10); expect(setInpField(piece('Jul 15'), 'rmks', 'Exercise X back Thursday')).toBe(true); await settle()
    expect(timed(THU)).toEqual(['Saber15/7 10:00'])
    as('hunter', 11); expect(sick('2026-07-15')).toBe(true); await settle()
    expect(timed(THU)).toEqual(['Saber15/7 10:00'])
  })
  it('…and the first piece then changed by Hunter: on Thursday still Saber', async () => {
    await share(LL, THU, [HEX])
    as('saber', 10); expect(setInpField(duties()[0], 'rmks', 'Exercise X back Thursday')).toBe(true); await settle()
    as('hunter', 11); expect(sick('2026-07-15')).toBe(true); await settle(); expect(timed(THU)).toEqual(['Saber15/7 10:00'])
    as('hunter', 12); expect(setInpField(piece('Jul 13'), 'rmks', 'Exercise X at home')).toBe(true); await settle()
    expect(timed(THU)).toEqual(['Saber15/7 10:00'])
  })
  it('a piece of one day, nothing of it changed: nothing waits', async () => {
    await share({ ...LL, end: '2026-07-16' }, THU, [HEX])
    as('hunter', 11); expect(sick('2026-07-15')).toBe(true); await settle()
    expect(piece('Jul 16')).toBeTruthy(); expect(timed(THU)).toEqual([])
  })
  it('the sick leave takes the last day off his leave: its "till" on Tuesday is Hunter\'s', async () => {
    await share(LL, 1); await cut()
    as('hunter', 11); expect(sick('2026-07-15')).toBe(true); await settle()
    expect(timed(1)).toEqual(['Hunter15/7 11:00'])
  })
  it('a posting out to be deleted takes his part by itself: nobody is named, never the one who gave it him', async () => {
    await share({ start: '2026-07-16' }, THU); await cut()
    at('2026-07-16', 9); notify()
    signInAs('hunter')
    expect(postOut(HEX, '2026-07-16', 'delete')).toBe(true); runPoOutcomes(); notify(); await settle()
    expect((PEOPLE as any)[HEX].deleted).toBe(true)
    expect(who(THU).length).toBeGreaterThan(0)
    expect(who(THU)).not.toContain('Saber')
  })
})

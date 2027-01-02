// @vitest-environment jsdom
/* WHOSE CHANGE IS IT, WHEN WHO AN ALL AVAIL STANDS FOR MOVES ([DRAFT-COUNT-HANDOVER], the last read of 27 Dec 26: three blind
   readers; the rule redesigned and written by Astra, D4589). On a published day "N pending" counts:
   - a crowd that moved with a person's input as that input's one change (D114, D4165, D4540);
   - one that moved for a reason of its own on the schedule, a desk or a ground job, as a change of its own that names who left
     or came (D44, D45, D99), whatever else that person filed;
   - the crowd that comes or goes with its own row, added, taken off or cancelled, as part of that one change; a row RE-TIMED or
     MOVED whose people then differ has the crowd's line always, whatever moved them (D4620, his "1 A"). Leave beside a job at that
     hour: 3, until he answers (READING D4165).
   Through the app's own doors, the crowd worked out by the app's own availableFor, on a day that earns OIL and one that does not. */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { INPUTS, inpId, idsOf } from '../engine/inputs'
import { PEOPLE, ID_BY_CS, indexCallsigns } from '../engine/people'
import { DAYS } from '../engine/data'
import { CURWEEK } from '../engine/waves'
import { storeBackend, HOOKS } from '../engine/hooks'
import { stashClear } from '../engine/weekstash'
import { SCHED, signOf, dayShownPendCount, dayPendingItems, dayDiscardCount, dayDelta, alCount, itemCounts, dayCurVer } from '../engine/publish'
import { loadVersionToWorkingCopy, inputsLeftSaid } from '../engine/drafts'
import { setUnitsV2ForTest } from '../engine/unitswitch'
import { schedWrite, SCHED_TYPES } from './sched-commit'
import { afterSchedMutate } from './view'
import { ridKey, ensureRowIds } from '../engine/rowids'
import { oilEvidence } from '../engine/oilev'
import { inputItemKey } from '../engine/oil'
import { PLANPUCKS, DAYRMK } from './plan'
import { initStore, weekStashSnap, weekDirty, loadWeek } from './store'
import { commitSetDayApproved, commitPublishALDay, commitUnpublish } from './sched-commit'
import { setSession, setMe, DEFAULT_ME } from './auth'
import { hydrate, wirePersist } from './persist'
import { bootStorage } from '../storage/boot'
import { settingsAdapter } from '../storage/adapters'
import { MemoryBackend } from '../storage/memory'
import { SCHEMA_VERSION } from '../storage/reset'
import { globalUndo, globalRedo } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { installGlobalUndo } from './undo-wire'
import { _resetDisclosure } from './disclosure'
import { setPage, setBoardDay } from './view'
import * as view from './view'
import { commitNewInput, commitInput, draftOf, removeInput, setInpField } from '../ui/inputedit'
import { reqRowText } from '../ui/reqrow'
import { rowPut, rowTake, rowMove } from '../ui/reqdoor'
import { answerOilWait } from '../ui/oilwait'
import { OILWAIT } from './view'
import { slotVal, setSlotVal } from '../engine/slots'
import { boardMbtn, cxCommit } from '../ui/board'
import { routeClick } from '../ui/interactions'
import { pendListHTML } from '../ui/pendlist'
import { noRecordAsked } from '../testing/record-rule'

/* (testing/record-rule.ts: a step that leaves no line of its own says why) */
const NO_CONTROL = "the day is written straight into, as no control does"

const ISNAP = JSON.stringify(INPUTS)
const PSNAP = JSON.stringify(PEOPLE)
const DSNAP = JSON.stringify(DAYS)
const W1 = '13/07/2026'
const WED = 2, THU = 3, SAT = 5
const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }
const toast = HOOKS.toast, earning = HOOKS.oilEarningDay, sentinel = HOOKS.oilSentinel, dayISO = HOOKS.oilDayISO
const ISO = ['2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17', '2026-07-18', '2026-07-19']
const oilOn = (earns: number[], crowd: string[] = []) => {
  HOOKS.oilDayISO = (di: number) => ISO[di] as string
  HOOKS.oilEarningDay = (di: number) => earns.includes(di)
  HOOKS.oilSentinel = () => crowd.slice()
}

function resetWorld() {
  if (CURWEEK !== W1) loadWeek(W1)
  INPUTS.length = 0; JSON.parse(ISNAP).forEach((r: any) => INPUTS.push(r))
  for (const k of Object.keys(PEOPLE)) delete PEOPLE[k]
  Object.assign(PEOPLE, JSON.parse(PSNAP))
  for (const k of Object.keys(ID_BY_CS)) delete ID_BY_CS[k]
  indexCallsigns()
  PLANPUCKS.length = 0; for (const k of Object.keys(DAYRMK)) delete DAYRMK[k]
  DAYS.length = 0; JSON.parse(DSNAP).forEach((d: any) => DAYS.push(d))
  SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}; SCHED.als = []
  SCHED.al = 0; SCHED.dayOK = {}; SCHED.sign = {}; SCHED.orig = {}; SCHED.cur = {}
  SCHED.signBind = {}; SCHED.drafts = {}; SCHED.curDraft = {}; SCHED.retired = {}; SCHED.correcting = {}
  view.WARNOFF.clear(); view.disarmSlot()
  stashClear()
}
async function boot() {
  const be = new MemoryBackend()
  be.seed({ settings: { schema: JSON.stringify(SCHEMA_VERSION) } })
  const p = bootStorage(be)
  await vi.advanceTimersByTimeAsync(be.latency)
  const { wb } = await p
  storeBackend.impl = settingsAdapter(wb)
  hydrate(wb)
  initStore()
  wirePersist(wb, { weekSnap: weekStashSnap, weekDirty })
  _resetDisclosure()
  _resetTimeline(); installGlobalUndo()
  setSession({ user: 'ad', role: 'admin', name: 'ad' }); setMe('stiff')      // Saber, a scheduler
  setPage('editsched'); setBoardDay(WED)
}

const cs = (p: string) => String((PEOPLE as any)[p].cs)
const TITLE = 'Range safety brief'
const HEAD = `<span class="pl-where">${TITLE}</span>`
const dOf = (di: number) => (di === SAT ? 'Jul 18' : 'Jul 15')
const recs = (di = WED) => INPUTS.filter((x: any) => x.title === TITLE && x.date === dOf(di)) as any[]
const rec = (di = WED) => { const l = recs(di); expect(l, 'ONE record').toHaveLength(1); return l[0] }
const ground = (di = WED) => ((DAYS[di] as any).ground || []) as any[]
const riOf = (di = WED, on = di) => ground(on).findIndex((g: any) => g && g.src === String(inpId(rec(di))))
const rowKey = (di = WED) => `g:${di}.${riOf(di)}`
const keyOf = (p: string, di = WED) => { const r = ground(di)[riOf(di)], k = rowKey(di); if (r.who === p) return k; const n = (r.more || []).indexOf(p); expect(n, `${p} is on the row`).toBeGreaterThanOrEqual(0); return `${k}.x${n}` }
const DRAFT = (di = WED, over: any = {}) => ({ ...draftOf({ person: 'bane', type: di === SAT ? 'Duty' : 'Meeting', title: TITLE, date: dOf(di), yr: 2026, allday: false, s: 840, e: 900, remarks: 'Bring your logbook' }), ...over })
const file = (ppl: string[], di = WED, over: any = {}) => expect(commitInput(null, DRAFT(di, over), ppl)).toBe(true)
const fileOne = (p: string, di = WED) => expect(commitNewInput(DRAFT(di, { person: p }))).toBe(true)
const publish = (di: number) => { sign(di); commitSetDayApproved(di, true) }
const press = (data: Record<string, string>) => { const b = document.createElement('button'); b.className = 'mbtn'; Object.assign(b.dataset, data); document.body.appendChild(b); boardMbtn({ target: b } as any); b.remove() }
const FOUR = ['bane', 'pike', 'split', 'rocky']
/* THE count — and every reader of it agrees: the list's own length, the day head's number, the Amendments box's total */
const waiting = (di = WED): number => {
  const n = dayPendingItems(di).length
  expect(dayShownPendCount(di), 'the day head reads the same list').toBe(n)
  expect(itemCounts(dayPendingItems(di)).total, 'the Amendments box').toBe(n)
  expect(n === 0, 'never zero while something would go out, never something while nothing would').toBe(dayDelta(di).length === 0)
  return n
}
/* the acts, as a scheduler makes them */
const take = (p: string, di = WED) => expect(rowTake(keyOf(p, di)), `${p} taken out`).toBe('done')
const add = (p: string, di = WED) => expect(rowPut(`${rowKey(di)}.+`, p), `${p} added`).toBe('done')
const retime = (di = WED) => expect(reqRowText(`gr:${di}.${riOf(di)}.str`, '1430')).toBe('saved')
const takeOffWhole = (di = WED) => { setBoardDay(di); press({ grdel: `${di}.${riOf(di)}` }) }
const cx = (di = WED) => { setBoardDay(di); press({ grcx: `${di}.${riOf(di)}` }); cxCommit(true, 'WX') }
const deleteWhole = (di = WED) => expect(removeInput(rec(di))).toBe(true)

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 6, 13, 9, 0, 0)); resetWorld(); HOOKS.toast = () => {} })
afterEach(() => { HOOKS.toast = toast; HOOKS.oilEarningDay = earning; HOOKS.oilSentinel = sentinel; HOOKS.oilDayISO = dayISO; _resetTimeline(); vi.useRealTimers(); resetWorld(); setSession(null); setMe(DEFAULT_ME); storeBackend.impl = null })

import { availableFor } from '../leavewar/sync'
const A = 'allavail'
const real = () => { HOOKS.oilDayISO = (di: number) => ISO[di] as string; HOOKS.oilEarningDay = (di: number) => di === SAT; HOOKS.oilSentinel = (iso: string, win: [number, number], d: any) => availableFor(iso, win, d) }
const row = (di: number, str: string, end: string) => { noRecordAsked(NO_CONTROL); ground(di).push({ prog: 'SQN PT', str, end, who: A, rmks: '' }); ensureRowIds(DAYS); view.afterSchedMutate() }
const crowdOf = (di: number) => JSON.stringify((oilEvidence(di) as any).sent)
const html = (di: number) => { const d = document.createElement('div'); d.innerHTML = pendListHTML(di); return [...d.querySelectorAll('.pl-item')].map(l => [...l.querySelectorAll('.pl-where,.pl-chg')].map(x => x.textContent).join(' | ')) }

const oils = (di: number) => dayPendingItems(di).filter((x: any) => x.axis === 'oil')
const said = (di: number) => { const d = document.createElement('div'); d.innerHTML = pendListHTML(di); return [...d.querySelectorAll('.pl-item')].map(l => l.textContent || '').filter(x => /who it stands for/.test(x)).join(' | ') }
/* the list, the day's number and the Amendments box agree, and how many of the lines are the crowd's own */
const reads = (di: number) => [waiting(di), oils(di).length]
const job = (di: number, prog: string, str: string, end: string, who = '') => { noRecordAsked(NO_CONTROL); ground(di).push({ prog, str, end, who, rmks: '' }); ensureRowIds(DAYS); view.afterSchedMutate() }
const at = (di: number, prog: string) => ground(di).find((x: any) => x.prog === prog)
const put = (di: number, prog: string, patch: any) => { noRecordAsked(NO_CONTROL); Object.assign(at(di, prog), patch); view.afterSchedMutate() }
const drop = (di: number, prog: string) => { noRecordAsked(NO_CONTROL); const g = ground(di); g.splice(g.findIndex((x: any) => x.prog === prog), 1); view.afterSchedMutate() }
const crowd = (di: number, prog = 'STORES') => ((oilEvidence(di) as any).sent['r:' + at(di, prog).rid] || []) as string[]
const absent = (di: number, type: string, who: string[], s?: string, e?: string) => {
  expect(commitInput(null, { ...DRAFT(di), type, title: '', remarks: '', ...(s ? { allday: false, sTime: s, eTime: e } : { allday: true }) } as any, who)).toBe(true)
}
const mine = (di: number, type: string, p: string) => INPUTS.find((x: any) => x.type === type && x.date === dOf(di) && idsOf(x).map(String).includes(p)) as any
const DAYS2: [string, number][] = [['an ordinary day', WED], ['a day that earns OIL', SAT]]
/* the row re-timed or moved, beside `more` other changes: the crowd's line exactly where its people differ (D4620) */
const moved = (was: string[], now: string[], more = 0) => [...was].sort().join() === [...now].sort().join() ? [1 + more, 0] : [2 + more, 1]
const go = async (set: () => void, di: number) => { await boot(); real(); set(); publish(di); expect(dayPendingItems(di), 'nothing waits once it is out').toHaveLength(0) }

describe.each(DAYS2)('%s', (_name, di) => {
  const stores = () => { job(di, 'STORES', '11:00', '12:00', A); job(di, 'PLANNING', '11:00', '12:00') }

  it('Ranger files ATT B, then is put on Planning at that hour: 3, the crowd on a line of its own', async () => {
    await go(stores, di)
    expect(crowd(di)).toContain('bane')
    absent(di, 'ATT B', ['bane']); expect(crowd(di), 'he may still work on the ground').toContain('bane')
    expect(reads(di)).toEqual([1, 0])
    put(di, 'PLANNING', { who: 'bane' })
    expect(crowd(di)).not.toContain('bane')
    expect(reads(di)).toEqual([3, 1]); expect(said(di)).toContain(cs('bane'))
  })
  it('Ranger files leave: the leave\'s one change', async () => {
    await go(stores, di); absent(di, 'LL', ['bane'])
    expect(crowd(di)).not.toContain('bane'); expect(reads(di)).toEqual([1, 0])
  })
  it('Ranger is put on Planning: 2, and nothing filed', async () => {
    await go(stores, di); put(di, 'PLANNING', { who: 'bane' })
    expect(reads(di)).toEqual([2, 1]); expect(said(di)).toContain(cs('bane'))
  })
  it('leave filed AND put on Planning: 3; both there as it went out and both taken away: 3', async () => {
    await go(stores, di); absent(di, 'LL', ['bane']); put(di, 'PLANNING', { who: 'bane' })
    expect(reads(di)).toEqual([3, 1])
  })
  it('…and both there as the day went out, both taken away: 3', async () => {
    await go(() => { stores(); absent(di, 'LL', ['bane']); put(di, 'PLANNING', { who: 'bane' }) }, di)
    expect(removeInput(mine(di, 'LL', 'bane'))).toBe(true); put(di, 'PLANNING', { who: '' })
    expect(crowd(di)).toContain('bane'); expect(reads(di)).toEqual([3, 1])
  })
  it('one person by leave, another by a job, out of one crowd: 3', async () => {
    await go(stores, di)
    const other = crowd(di).find(p => p !== 'bane' && p !== 'rocky')!
    absent(di, 'LL', ['bane']); expect(crowd(di)).toContain(other); put(di, 'PLANNING', { who: other })
    expect(crowd(di)).not.toContain(other); expect(reads(di)).toEqual([3, 1]); expect(said(di)).toContain(cs(other))
  })
  it('two crowds, one moved by leave, the other by a job: 3', async () => {
    await go(() => { stores(); job(di, 'SQN PT', '07:00', '08:00', A); job(di, 'EARLY', '07:00', '08:00') }, di)
    const other = crowd(di, 'SQN PT').find(p => p !== 'bane')!
    absent(di, 'LL', ['bane'], '11:00', '12:00'); put(di, 'EARLY', { who: other })
    expect(crowd(di, 'SQN PT')).not.toContain(other); expect(reads(di)).toEqual([3, 1]); expect(said(di)).toContain(cs(other))
  })
  it('a row for ALL AVAIL added, and taken off again; one that was out, removed: 1 each', async () => {
    await go(() => job(di, 'PLANNING', '11:00', '12:00'), di)
    job(di, 'STORES', '11:00', '12:00', A); expect(reads(di)).toEqual([1, 0])
    drop(di, 'STORES'); expect(reads(di)).toEqual([0, 0])
  })
  it('…removed, cancelled, the puck taken off, the puck put on: 1 each', async () => {
    for (const act of [() => drop(di, 'STORES'), () => put(di, 'STORES', { cx: 1 }), () => put(di, 'STORES', { who: '' })]) {
      resetWorld(); await go(stores, di); act(); expect(reads(di)).toEqual([1, 0])
    }
    resetWorld(); await go(() => job(di, 'STORES', '11:00', '12:00'), di); put(di, 'STORES', { who: A }); expect(reads(di)).toEqual([1, 0])
  })
  it('ALL AVAIL moved to a row of the same hours, the same people: 1, the move', async () => {
    await go(stores, di); put(di, 'STORES', { who: '' }); put(di, 'PLANNING', { who: A })
    expect(reads(di)).toEqual([1, 0])
  })
  it('its row slipped over a job Ranger already had: 2, the slip and who it stands for (D4620); the job given in the same round: 3', async () => {
    await go(() => { stores(); job(di, 'LATE JOB', '15:00', '16:00', 'bane') }, di)
    put(di, 'STORES', { str: '15:00', end: '16:00' }); expect(crowd(di)).not.toContain('bane'); expect(reads(di)).toEqual([2, 1])
    resetWorld(); await go(() => { stores(); job(di, 'LATE JOB', '15:00', '16:00') }, di)
    put(di, 'STORES', { str: '15:00', end: '16:00' }); put(di, 'LATE JOB', { who: 'bane' }); expect(reads(di)).toEqual([3, 1])
  })
  it('his own hours of a shared overseas duty now meet the crowd\'s: 1, on his own line (D4540)', async () => {
    await go(() => { job(di, 'STORES', '07:00', '08:00', A); absent(di, 'OD', ['rocky', 'split'], '14:00', '17:00') }, di)
    expect(crowd(di)).toContain('rocky')
    expect(setInpField(mine(di, 'OD', 'rocky'), 'str', '07:00', 'rocky')).toBe(true)
    expect(crowd(di)).not.toContain('rocky'); expect(reads(di)).toEqual([1, 0])
  })
  it('✕ on the meeting that kept Ranger out: 1, as deleting it is (D114)', async () => {
    await go(() => { job(di, 'STORES', '14:00', '15:00', A); fileOne('bane', di) }, di)
    takeOffWhole(di); expect(crowd(di)).toContain('bane'); expect(reads(di)).toEqual([1, 0])
  })
  it('all put back: nothing waits', async () => {
    await go(stores, di); absent(di, 'ATT B', ['bane']); put(di, 'PLANNING', { who: 'bane' })
    expect(removeInput(mine(di, 'ATT B', 'bane'))).toBe(true); put(di, 'PLANNING', { who: '' })
    expect(reads(di)).toEqual([0, 0])
  })
})
it('a meeting filed for ALL AVAIL re-timed, its people different: 2 (D4620)', async () => {
  await go(() => file([A], WED), WED)
  expect(reqRowText(`gr:${WED}.${riOf()}.str`, '0900')).toBe('saved'); expect(reqRowText(`gr:${WED}.${riOf()}.end`, '1000')).toBe('saved')
  expect(reads(WED)).toEqual([2, 1])
})

/* THE CORRECTION, 27 Dec 26: the crowd's own item re-timed in the same round as another cause, and its like (Astra) */
describe.each(DAYS2)('D44 D45 D99 D114, corrected count, %s', (_name, di) => {
  const base = () => {
    job(di, 'STORES', '11:00', '12:00', A)
    job(di, 'EARLY', '11:00', '12:00')
    job(di, 'LATE', '15:00', '16:00')
  }
  const slip = () => put(di, 'STORES', { str: '15:00', end: '16:00' })

  it('shortening a job frees Ranger only at the new STORES time', async () => {
    await go(() => {
      job(di, 'PLANNING', '10:00', '16:00', 'bane')
      job(di, 'STORES', '11:00', '12:00', A)
    }, di)
    expect(crowd(di)).not.toContain('bane')
    slip()
    expect(crowd(di)).not.toContain('bane')
    put(di, 'STORES', { str: '11:00', end: '12:00' })
    put(di, 'PLANNING', { end: '14:00' })
    expect(crowd(di)).not.toContain('bane')
    slip()
    expect(crowd(di)).toContain('bane')
    expect(reads(di)).toEqual([3, 1])
    expect(said(di)).toContain(cs('bane'))
  })

  it('M1: the destination job comes off while the earlier job stays', async () => {
    await go(() => {
      base()
      put(di, 'EARLY', { who: 'bane' })
      put(di, 'LATE', { who: 'bane' })
    }, di)
    const out = crowd(di)
    slip()
    expect(crowd(di)).not.toContain('bane')
    expect(reads(di)).toEqual(moved(out, crowd(di)))
    put(di, 'LATE', { who: '' })
    expect(crowd(di)).toContain('bane')
    expect(reads(di)).toEqual([3, 1])
    expect(said(di)).toContain(cs('bane'))
  })

  it('M2: the slip and its people are 2 (D4620); a job given at the abandoned hours adds only itself', async () => {
    await go(() => { base(); put(di, 'LATE', { who: 'bane' }) }, di)
    expect(crowd(di)).toContain('bane')
    slip()
    expect(crowd(di)).not.toContain('bane')
    expect(reads(di)).toEqual([2, 1])
    put(di, 'EARLY', { who: 'bane' })
    expect(reads(di)).toEqual([3, 1])
  })

  it('M3: the slip and its people are 2 (D4620); leave filed at the abandoned hours adds only itself', async () => {
    await go(() => { base(); put(di, 'LATE', { who: 'bane' }) }, di)
    slip()
    absent(di, 'LL', ['bane'], '11:00', '12:00')
    expect(crowd(di)).not.toContain('bane')
    expect(reads(di)).toEqual([3, 1])
  })

  it('M4: a filed crowd follows the same destination rule', async () => {
    await go(() => {
      file([A], di)
      job(di, 'J14', '14:00', '15:00', 'bane')
      job(di, 'J16', '16:00', '17:00', 'bane')
    }, di)
    const behind = () => oilEvidence(di).sent[inputItemKey(inpId(rec(di)))]
    expect(behind()).not.toContain('bane')
    expect(reqRowText(`gr:${di}.${riOf(di)}.end`, '1700')).toBe('saved')
    expect(reqRowText(`gr:${di}.${riOf(di)}.str`, '1600')).toBe('saved')
    expect(behind()).not.toContain('bane')
    put(di, 'J16', { who: '' })
    expect(behind()).toContain('bane')
    expect(reads(di)).toEqual([3, 1])
    expect(said(di)).toContain(cs('bane'))
  })

  it('F2: a person named beside the placeholder is on its own row', async () => {
    await go(base, di)
    expect(crowd(di)).toContain('bane')
    put(di, 'STORES', { more: ['bane'] })
    expect(crowd(di)).not.toContain('bane')
    expect(reads(di)).toEqual([1, 0])
    put(di, 'STORES', { more: [] })
    expect(reads(di)).toEqual([0, 0])
  })

  it('a name removed from the holder rejoins its crowd once', async () => {
    await go(() => { base(); put(di, 'STORES', { more: ['bane'] }) }, di)
    expect(crowd(di)).not.toContain('bane')
    put(di, 'STORES', { more: [] })
    expect(crowd(di)).toContain('bane')
    expect(reads(di)).toEqual([1, 0])
  })

  it('a name on the holder cannot hide an independent overlapping job', async () => {
    await go(base, di)
    put(di, 'STORES', { more: ['bane'] })
    put(di, 'EARLY', { who: 'bane' })
    expect(reads(di)).toEqual([3, 1])
    expect(said(di)).toContain(cs('bane'))
  })

  it('a meeting shortened over the destination is a change of its own beside the slip and its people (D4620)', async () => {
    await go(() => {
      base()
      file(['bane'], di, { sTime: '10:00', eTime: '16:00' })
    }, di)
    expect(crowd(di)).not.toContain('bane')
    slip()
    expect(crowd(di)).not.toContain('bane')
    expect(reqRowText(`gr:${di}.${riOf(di)}.end`, '1400')).toBe('saved')
    expect(crowd(di)).toContain('bane')
    expect(reads(di)).toEqual([3, 1])
  })

  it('leave removed at the destination: the old hour is still occupied', async () => {
    await go(() => {
      base()
      put(di, 'EARLY', { who: 'bane' })
      absent(di, 'LL', ['bane'], '15:00', '16:00')
    }, di)
    slip()
    expect(crowd(di)).not.toContain('bane')
    expect(removeInput(mine(di, 'LL', 'bane'))).toBe(true)
    expect(crowd(di)).toContain('bane')
    expect(reads(di)).toEqual([3, 1])
  })

  it('D109: follow a moved holder through an independent destination job', async () => {
    await go(() => {
      base()
      job(di, 'BRIEF', '15:00', '16:00')
    }, di)
    expect(crowd(di)).toContain('bane')
    const out = crowd(di)
    put(di, 'STORES', { who: '' })
    put(di, 'BRIEF', { who: A })
    expect(crowd(di, 'BRIEF')).toContain('bane')
    expect(reads(di)).toEqual(moved(out, crowd(di, 'BRIEF')))
    put(di, 'LATE', { who: 'bane' })
    expect(crowd(di, 'BRIEF')).not.toContain('bane')
    expect(reads(di)).toEqual([3, 1])
  })

  it('D109: move onto an existing job, then give him the old hour', async () => {
    await go(() => {
      base()
      job(di, 'BRIEF', '15:00', '16:00')
      put(di, 'LATE', { who: 'bane' })
    }, di)
    put(di, 'STORES', { who: '' })
    put(di, 'BRIEF', { who: A })
    expect(crowd(di, 'BRIEF')).not.toContain('bane')
    expect(reads(di)).toEqual([2, 1])
    put(di, 'EARLY', { who: 'bane' })
    expect(reads(di)).toEqual([3, 1])
  })

  it('D360: an open-ended destination uses the assumed hour', async () => {
    await go(() => {
      base()
      put(di, 'LATE', { str: '15:30', end: '16:00', who: 'bane' })
    }, di)
    const out = crowd(di)
    put(di, 'STORES', { str: '15:00', end: '' })
    expect(crowd(di)).not.toContain('bane')
    expect(reads(di)).toEqual([2, 1])
    put(di, 'LATE', { who: '' })
    expect(crowd(di)).toContain('bane')
    expect(reads(di)).toEqual(moved(out, crowd(di), 1))
  })

  it('a cancelled destination job releases him independently', async () => {
    await go(() => {
      base()
      put(di, 'EARLY', { who: 'bane' })
      put(di, 'LATE', { who: 'bane' })
    }, di)
    slip()
    put(di, 'LATE', { cx: 1 })
    expect(crowd(di)).toContain('bane')
    expect(reads(di)).toEqual([3, 1])
  })

  it('an information-only destination job releases him independently', async () => {
    await go(() => {
      base()
      put(di, 'EARLY', { who: 'bane' })
      put(di, 'LATE', { who: 'bane' })
    }, di)
    slip()
    put(di, 'LATE', { info: 1 })
    expect(crowd(di)).toContain('bane')
    expect(reads(di)).toEqual([3, 1])
  })

  it('a destination job that ends exactly at the new start does not overlap', async () => {
    await go(() => {
      base()
      put(di, 'EARLY', { who: 'bane' })
      put(di, 'LATE', { str: '14:00', who: 'bane' })
    }, di)
    slip()
    put(di, 'LATE', { end: '15:00' })
    expect(crowd(di)).toContain('bane')
    expect(reads(di)).toEqual([3, 1])
  })
})

it('D2313: leave at the old hours cannot explain a SANS loss', async () => {
  const { updatePersonField } = await import('./quals-write')
  await go(() => job(SAT, 'STORES', '11:00', '12:00', A), SAT)
  expect(crowd(SAT)).toContain('bane')
  put(SAT, 'STORES', { str: '15:00', end: '16:00' })
  expect(crowd(SAT)).toContain('bane')
  expect(updatePersonField('bane', { tick: 'san' })).toBeNull()
  expect(crowd(SAT)).not.toContain('bane')
  expect(said(SAT)).toContain(cs('bane'))
  const before = waiting(SAT)
  absent(SAT, 'LL', ['bane'], '11:00', '12:00')
  expect(mine(SAT, 'LL', 'bane')).toMatchObject({ s: 660, e: 720 })
  expect(crowd(SAT)).not.toContain('bane')
  expect(said(SAT)).toContain(cs('bane'))
  expect(oils(SAT)).toHaveLength(1)
  expect(waiting(SAT)).toBe(before + 1)
})

it('F1: an archive beside leave at the abandoned hours keeps its line', async () => {
  const { archivePerson } = await import('../leavewar/sync')
  await go(() => job(SAT, 'STORES', '07:00', '08:00', A), SAT)
  expect(crowd(SAT)).toContain('rocky')
  absent(SAT, 'LL', ['rocky'], '07:00', '08:00')
  put(SAT, 'STORES', { str: '15:00', end: '16:00' })
  expect(crowd(SAT)).toContain('rocky')
  const before = waiting(SAT), line = said(SAT)
  expect(line, 'the row re-timed and its people differ: the line is there').not.toBe('')
  expect(line).not.toContain(cs('rocky'))
  expect(archivePerson('rocky').bad).toBeNull()
  expect(crowd(SAT)).not.toContain('rocky')
  expect(oils(SAT)).toHaveLength(1)
  expect(said(SAT), 'he joins the one line').toContain(cs('rocky'))
  expect(waiting(SAT)).toBe(before)
})

it('F4 D114: crossed-off Duty with no placeholder carries its own claim', async () => {
  await go(() => {
    Object.assign(DAYS[SAT] as any, {
      waves: [], dutywaves: [], sims: {}, ground: [], allhands: [], oild: undefined
    })
    fileOne('bane', SAT)
  }, SAT)
  expect(Object.keys(oilEvidence(SAT).sent)).toHaveLength(0)
  takeOffWhole(SAT)
  expect(dayDelta(SAT).some(e => e.addr.startsWith('oil:'))).toBe(true)
  expect(reads(SAT)).toEqual([1, 0])
  expect(dayPendingItems(SAT).map(x => !!x.oilFold)).toEqual([true])
})

it('D114 D4165: a shared Duty crossed off also carries its own claim', async () => {
  await go(() => file(FOUR, SAT), SAT)
  takeOffWhole(SAT)
  expect(reads(SAT)).toEqual([1, 0])
  expect(dayPendingItems(SAT).map(x => !!x.oilFold)).toEqual([true])
})

it('D2313: a SANS member joins through his first landed input', async () => {
  const { updatePersonField } = await import('./quals-write')
  await go(() => {
    expect(updatePersonField('bane', { tick: 'san' })).toBeNull()
    job(SAT, 'STORES', '11:00', '12:00', A)
  }, SAT)
  expect(crowd(SAT)).not.toContain('bane')
  fileOne('bane', SAT)
  expect(crowd(SAT)).toContain('bane')
  expect(reads(SAT)).toEqual([1, 0])
})

it('D2313: a SANS member loses his last landed input', async () => {
  const { updatePersonField } = await import('./quals-write')
  await go(() => {
    expect(updatePersonField('bane', { tick: 'san' })).toBeNull()
    job(SAT, 'STORES', '11:00', '12:00', A)
    fileOne('bane', SAT)
  }, SAT)
  expect(crowd(SAT)).toContain('bane')
  takeOffWhole(SAT)
  expect(crowd(SAT)).not.toContain('bane')
  expect(reads(SAT)).toEqual([1, 0])
})

it('D2313: a SANS member joins through an independent programme job', async () => {
  const { updatePersonField } = await import('./quals-write')
  await go(() => {
    expect(updatePersonField('bane', { tick: 'san' })).toBeNull()
    job(SAT, 'STORES', '11:00', '12:00', A)
    job(SAT, 'PLANNING', '15:00', '16:00')
  }, SAT)
  expect(crowd(SAT)).not.toContain('bane')
  put(SAT, 'PLANNING', { who: 'bane' })
  expect(crowd(SAT)).toContain('bane')
  expect(reads(SAT)).toEqual([2, 1])
})

it('a person named on the input itself leaves its crowd once', async () => {
  await go(() => file([A], WED), WED)
  const behind = () => oilEvidence(WED).sent[inputItemKey(inpId(rec(WED)))]
  expect(behind()).toContain('bane')
  add('bane', WED)
  expect(behind()).not.toContain('bane')
  expect(reads(WED)).toEqual([1, 0])
  take('bane', WED)
  expect(behind()).toContain('bane')
  expect(reads(WED)).toEqual([0, 0])
})

it('the old-hour replay refuses an unexplained change beside a slip', async () => {
  await boot()
  oilOn([], ['bane', 'rocky'])
  job(WED, 'STORES', '11:00', '12:00', A)
  publish(WED)
  put(WED, 'STORES', { str: '15:00', end: '16:00' })
  expect(reads(WED)).toEqual([1, 0])
  HOOKS.oilSentinel = () => ['rocky']
  expect(reads(WED)).toEqual([2, 1])
  expect(said(WED)).toContain(cs('bane'))
})

it('a new old-hour job cannot explain an otherwise unexplained arrival', async () => {
  await boot()
  oilOn([], ['rocky'])
  job(WED, 'STORES', '11:00', '12:00', A)
  job(WED, 'PLANNING', '11:00', '12:00')
  publish(WED)
  put(WED, 'STORES', { str: '15:00', end: '16:00' })
  put(WED, 'PLANNING', { who: 'bane' })
  HOOKS.oilSentinel = (_iso, win) =>
    win[0] === 660 ? ['rocky'] : ['bane', 'rocky']
  expect(reads(WED)).toEqual([3, 1])
})

it('an empty holder is still a holder when it is removed', async () => {
  await boot()
  oilOn([], [])
  job(WED, 'STORES', '11:00', '12:00', A)
  publish(WED)
  expect(Object.keys(oilEvidence(WED).sent)).toContain('r:' + at(WED, 'STORES').rid)
  put(WED, 'STORES', { who: '' })
  expect(reads(WED)).toEqual([1, 0])
  put(WED, 'STORES', { who: A })
  expect(reads(WED)).toEqual([0, 0])
})

it('a whole crowd needs evidence of its own holder', async () => {
  const { daySnapOf } = await import('../engine/publish')
  await go(() => job(WED, 'PLANNING', '11:00', '12:00'), WED)
  const snap: any = daySnapOf(WED, dayCurVer(WED))
  // Deliberately incomplete evidence: no row owns this recorded crowd.
  snap.d.oilev.sent['r:unexplained'] = ['bane']
  absent(WED, 'ATT B', ['bane'])
  expect(reads(WED)).toEqual([2, 1])
})

it('a difference that has no other line must never read zero', async () => {
  await boot()
  oilOn([], ['bane'])
  job(WED, 'STORES', '11:00', '12:00', A)
  publish(WED)
  HOOKS.oilSentinel = () => []
  expect(reads(WED)).toEqual([1, 1])
  expect(said(WED)).toContain(cs('bane'))
})

it('an identical re-filing follows the same crowd when a job takes Ranger out', async () => {
  await go(() => {
    file([A], WED)
    job(WED, 'PLANNING', '14:00', '15:00')
  }, WED)
  const original = String(inpId(rec(WED)))
  expect(oilEvidence(WED).sent[inputItemKey(original)]).toContain('bane')
  deleteWhole(WED)
  file([A], WED)
  const again = String(inpId(rec(WED)))
  expect(again).not.toBe(original)
  expect(oilEvidence(WED).sent[inputItemKey(again)]).toContain('bane')
  const before = waiting(WED)
  put(WED, 'PLANNING', { who: 'bane' })
  expect(oilEvidence(WED).sent[inputItemKey(again)]).not.toContain('bane')
  expect(oils(WED)).toHaveLength(1)
  expect(waiting(WED)).toBe(before + 2 - Number(before === 1 && oils(WED).length === 1))
})

it('an independent earned-leave decision keeps its line beside a filing', async () => {
  await go(() => fileOne('bane', SAT), SAT)
  takeOffWhole(SAT)
  const d = DAYS[SAT] as any
  d.oild = { ...(d.oild || {}), blanket: !d.oild?.blanket }
  noRecordAsked(NO_CONTROL); view.afterSchedMutate()
  expect(reads(SAT)).toEqual([2, 1])
  expect(dayPendingItems(SAT).some(x => x.oilFold)).toBe(false)
})

/* WHAT ENDED THE WORKING OUT (two blind Astras, 27 Dec 26, D4620): causes no rule had named, each beside the row re-timed or moved */
it('moving ALL AVAIL away from ALL keeps an independent destination job visible', async () => {
  await go(() => {
    job(SAT, 'STORES', '11:00', '12:00', 'all')
    put(SAT, 'STORES', { more: [A] })
    job(SAT, 'BRIEF', '15:00', '16:00')
    job(SAT, 'LATE', '15:00', '16:00')
  }, SAT)

  expect(crowd(SAT)).toContain('bane')
  put(SAT, 'STORES', { more: [] })
  put(SAT, 'BRIEF', { who: A })
  expect(crowd(SAT, 'BRIEF')).toContain('bane')
  expect(reads(SAT)).toEqual([1, 0])

  put(SAT, 'LATE', { who: 'bane' })
  expect(crowd(SAT)).toContain('bane')
  expect(crowd(SAT, 'BRIEF')).not.toContain('bane')
  expect(reads(SAT)).toEqual([3, 1])
  /* the brief had no crowd as it went out, so its line lists whom it stands for now: without him */
  expect(said(SAT)).toContain('BRIEF'); expect(said(SAT)).not.toContain(cs('bane'))
})

async function startPostingDay() {
  const lw = await import('../leavewar/state/store')
  const { memoryBackend } = await import('../leavewar/state/storage')
  const { projectPeople } = await import('../leavewar/state/raptorRoster')
  await boot()
  real()
  lw.initStore(memoryBackend())
  lw.setPeople(projectPeople())
  lw.setRole('admin')
  Object.assign(DAYS[SAT] as any, {
    waves: [], dutywaves: [], sims: {}, ground: [],
    allhands: [], oild: undefined
  })
  job(SAT, 'STORES', '07:00', '08:00', A)
  return (date: string | null) => {
    expect(lw.setPostIn('rocky', date)).toBe(true)
    expect(lw.getState().postOuts.rocky?.from ?? null).toBe(date)
    noRecordAsked(NO_CONTROL); view.afterSchedMutate()
  }
}

it('D44 D99 D2328: an earlier posting admits Hex independently of the change of hours', async () => {
  const join = await startPostingDay()
  try {
    absent(SAT, 'LL', ['rocky'], '07:00', '08:00')
    expect(mine(SAT, 'LL', 'rocky')).toMatchObject({
      s: 420, e: 480
    })
    join('2026-07-19')
    publish(SAT)
    expect(reads(SAT)).toEqual([0, 0])
    expect(crowd(SAT)).not.toContain('rocky')

    put(SAT, 'STORES', { str: '15:00', end: '16:00' })
    expect(crowd(SAT)).not.toContain('rocky')
    expect(reads(SAT)).toEqual([1, 0])

    join('2026-07-17')
    expect(crowd(SAT)).toContain('rocky')
    expect(reads(SAT)).toEqual([2, 1])
    expect(said(SAT)).toContain(cs('rocky'))

    join('2026-07-19')
    expect(crowd(SAT)).not.toContain('rocky')
    expect(reads(SAT)).toEqual([1, 0])
  } finally {
    join(null)
  }
})

it('D44 D99 D2328: leave at the new hours cannot swallow a later posting', async () => {
  const join = await startPostingDay()
  try {
    join('2026-07-17')
    publish(SAT)
    expect(reads(SAT)).toEqual([0, 0])
    expect(crowd(SAT)).toContain('rocky')

    put(SAT, 'STORES', { str: '15:00', end: '16:00' })
    expect(crowd(SAT)).toContain('rocky')
    expect(reads(SAT)).toEqual([1, 0])

    join('2026-07-19')
    expect(crowd(SAT)).not.toContain('rocky')
    expect(reads(SAT)).toEqual([2, 1])
    expect(said(SAT)).toContain(cs('rocky'))

    absent(SAT, 'LL', ['rocky'], '15:00', '16:00')
    expect(mine(SAT, 'LL', 'rocky')).toMatchObject({
      s: 900, e: 960
    })
    expect(crowd(SAT)).not.toContain('rocky')
    expect(reads(SAT)).toEqual([3, 1])
    expect(said(SAT)).toContain(cs('rocky'))
  } finally {
    join(null)
  }
})

it('D4620: slipped over two jobs already there, one line names both; put back, nothing', async () => {
  await go(() => {
    job(SAT, 'STORES', '11:00', '12:00', A)
    job(SAT, 'ONE', '15:00', '16:00', 'bane')
    job(SAT, 'TWO', '15:00', '16:00', 'pike')
  }, SAT)
  put(SAT, 'STORES', { str: '15:00', end: '16:00' })
  expect(crowd(SAT)).not.toContain('bane'); expect(crowd(SAT)).not.toContain('pike')
  expect(reads(SAT)).toEqual([2, 1])
  expect(said(SAT)).toContain(cs('bane')); expect(said(SAT)).toContain(cs('pike'))
  put(SAT, 'STORES', { str: '11:00', end: '12:00' }); expect(reads(SAT)).toEqual([0, 0])
})
it('D4620: moved to a row of the same hours that already names Ranger: 2, his going with it said', async () => {
  await go(() => { job(SAT, 'STORES', '11:00', '12:00', A); job(SAT, 'BRIEF', '11:00', '12:00', 'bane') }, SAT)
  expect(crowd(SAT)).not.toContain('bane')
  put(SAT, 'STORES', { who: '' }); put(SAT, 'BRIEF', { more: [A] })
  expect(reads(SAT)).toEqual(crowd(SAT, 'BRIEF').includes('bane') ? [2, 1] : [1, 0])
})

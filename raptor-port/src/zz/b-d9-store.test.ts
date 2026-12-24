// @vitest-environment jsdom
/* DESIGN 9, ON A REAL SAVED STORE (the harness of state/p6c-requestonread.test.ts: the Memory backend behind the whiteboard; a
   "reload" is a second boot from the same store, which is what another device reads). A row that is off its day: what the
   stored day row holds, what a reload, a week left and reopened and another week's read make of it, and what an old saved
   week (no list of rows that are off) reads as. */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { inView } from '../engine/unitview'
import { INPUTS, inpId } from '../engine/inputs'
import { PEOPLE, ID_BY_CS, indexCallsigns } from '../engine/people'
import { DAYS } from '../engine/data'
import { CURWEEK } from '../engine/waves'
import { storeBackend } from '../engine/hooks'
import { stashClear, stashDays } from '../engine/weekstash'
import { SCHED, signOf, dayPendingItems, dayApproved, dayCurVer, daySnapOf } from '../engine/publish'
import { draftDup, dayDrafts } from '../engine/drafts'
import { PLANPUCKS, DAYRMK } from '../state/plan'
import { initStore, weekStashSnap, weekDirty, loadWeek, writeText } from '../state/store'
import { commitSetDayApproved, commitPublishALDay, commitSchedVoid, SCHED_TYPES } from '../state/sched-commit'
import { setSession, setMe, DEFAULT_ME } from '../state/auth'
import { hydrate, wirePersist, weekId } from '../state/persist'
import { bootStorage } from '../storage/boot'
import { settingsAdapter } from '../storage/adapters'
import { MemoryBackend } from '../storage/memory'
import { SCHEMA_VERSION } from '../storage/reset'
import type { Whiteboard } from '../storage/whiteboard'
import { globalUndo, globalRedo } from '../undo'
import { _resetTimeline } from '../undo/timeline'
import { installGlobalUndo } from '../state/undo-wire'
import { _resetDisclosure } from '../state/disclosure'
import * as view from '../state/view'
import { commitNewInput, commitInputEdit, draftOf, removeInput } from '../ui/inputedit'
import '../ui/reqrow'

const ISNAP = JSON.stringify(INPUTS)
const PSNAP = JSON.stringify(PEOPLE)
const DSNAP = JSON.stringify(DAYS)
const W1 = '13/07/2026', W2 = '20/07/2026'
const WED = 2
const sign = (di: number) => { const g = signOf(di); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump' }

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
  view.WARNOFF.clear()
  stashClear()
}
let WB: Whiteboard
async function boot(be: MemoryBackend): Promise<Whiteboard> {
  if (!be.peek('settings', 'schema')) be.seed({ settings: { schema: JSON.stringify(SCHEMA_VERSION) } })
  const p = bootStorage(be)
  await vi.advanceTimersByTimeAsync(be.latency)
  const { wb } = await p
  WB = wb
  storeBackend.impl = settingsAdapter(wb)
  hydrate(wb)
  initStore()
  wirePersist(wb, { weekSnap: weekStashSnap, weekDirty })
  _resetDisclosure()
  _resetTimeline(); installGlobalUndo()
  setSession({ user: 'ad', role: 'admin' })
  return wb
}
async function reload(be: MemoryBackend): Promise<Whiteboard> { await vi.advanceTimersByTimeAsync(1000); resetWorld(); return boot(be) }
const file = (r: any = {}): string => {
  const d: any = draftOf({ person: 'bane', type: 'Meeting', date: 'Jul 15', yr: 2026, allday: false, s: 600, e: 660, remarks: 'd9', ...r })
  expect(commitNewInput(d, false)).toBe(true)
  return String(inpId(INPUTS[0]))
}
const reqOf = (iid: string) => INPUTS.find((x: any) => String(inpId(x)) === iid) as any
const edit = (iid: string, change: any) => { const r = reqOf(iid); const d: any = { ...draftOf(r), ...change }; expect(commitInputEdit(r, d)).toBe(true) }
const publish = (di: number) => { sign(di); commitSetDayApproved(di, true); expect(dayApproved(di)).toBe(true) }
const ground = (di: number) => ((DAYS[di] as any).ground || []) as any[]
const order = (di: number, iid: string) => ground(di).map((g: any) => (g.src === iid ? 'MEETING' : g.src ? 'req' : 'row') + '#' + g.rid).join(' ')
/* (the whiteboard holds what the app has written and not yet posted; the backend what a reload reads) */
const rowText = (be: MemoryBackend, id: string): string | null => { const w = WB.get('weeks', id) ?? be.peek('weeks', id); return w == null ? null : typeof w === 'string' ? w : JSON.stringify(w) }
const storedDay = (be: MemoryBackend, wk: string, di: number): any => { const raw = rowText(be, `${weekId(inView(wk))}#${di}`); return raw ? JSON.parse(raw) : null }
const storedAll = (be: MemoryBackend): string => { const out: string[] = []; for (const sfx of ['', '#0', '#1', '#2', '#3', '#4', '#5', '#6']) { const r = rowText(be, weekId(inView(W1)) + sfx); if (r) out.push(r) } return out.join('\n') }
/* the meeting filed, the day saved with it, a plain item put AFTER it (so its place is told), then published */
const setUp = async (be: MemoryBackend, pub = true) => {
  await boot(be)
  const iid = file()
  commitSchedVoid(SCHED_TYPES.mutate, () => { const d: any = DAYS[WED]; d.ground = [...(d.ground || []), { prog: 'AFTER', str: '15:00', end: '16:00', who: 'bane', more: [], rmks: '' }] })
  if (pub) publish(WED)
  return iid
}
const snapDay = (di: number) => JSON.parse(JSON.stringify(DAYS[di]))

beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 6, 13, 9, 0, 0)); resetWorld() })
afterEach(() => { _resetTimeline(); vi.useRealTimers(); resetWorld(); setSession(null); setMe(DEFAULT_ME); storeBackend.impl = null })

describe.each([['published', true], ['not published', false]])('a %s Wednesday', (_n, pub) => {
  it('THE STORED ROW: the meeting deleted and the day saved: the stored day keeps its row off the programme; a reload reads the same screen; Undo is not there after a reload, the date typed back is', async () => {
    const be = new MemoryBackend()
    const iid = await setUp(be, pub as boolean)
    const was = snapDay(WED), place = order(WED, iid)
    edit(iid, { start: '2026-07-22' })                       // off this week: to Wed 22 Jul
    writeText(`dn:${WED}.0`, 'SAVED WHILE IT IS AWAY')        // the holder saves Wednesday
    const st = storedDay(be, W1, WED)
    expect(st, 'Wednesday has a stored row').toBeTruthy()
    expect((st.d.ground as any[]).some((g: any) => g.src === iid), 'the stored programme does not hold it').toBe(false)
    expect(Array.isArray(st.d.groundOff) && st.d.groundOff.length === 1 && st.d.groundOff[0].row.src === iid, 'the stored day keeps it, off the programme').toBe(true)
    const screen = snapDay(WED), pend = dayPendingItems(WED).length
    await reload(be)
    expect(snapDay(WED), 'after a reload: the same screen').toEqual(screen)
    expect(dayPendingItems(WED).length).toBe(pend)
    edit(iid, { start: '2026-07-15' })                       // its date typed back
    expect(order(WED, iid), 'back in its place, the same row').toBe(place)
    const now = snapDay(WED); delete now.notes; const then = { ...was }; delete then.notes
    expect(now).toEqual(then)
    if (pub) expect(dayPendingItems(WED).some((x: any) => JSON.stringify(x).includes(iid)), 'nothing of the meeting waits to go out').toBe(false)
  })

  it('THE WEEK LEFT AND REOPENED half way: deleted, the day saved, week 2 opened and week 1 again, Undo twice: the day as it was', async () => {
    const be = new MemoryBackend()
    const iid = await setUp(be, pub as boolean)
    const was = snapDay(WED)
    expect(removeInput(reqOf(iid))).toBe(true)
    writeText(`dn:${WED}.0`, 'SAVED')
    loadWeek(W2); loadWeek(W1)
    expect(ground(WED).some((g: any) => g.src === iid), 'still off').toBe(false)
    const u = [globalUndo(), globalUndo()].map((x: any) => x.ok ? 'ok' : `REFUSED ${x.reason}`)
    expect(u).toEqual(['ok', 'ok'])
    expect(snapDay(WED)).toEqual(was)
    const r = [globalRedo(), globalRedo()].map((x: any) => x.ok ? 'ok' : `REFUSED ${x.reason}`)
    expect(r).toEqual(['ok', 'ok'])
    expect(ground(WED).some((g: any) => g.src === iid)).toBe(false)
  })

  it('ANOTHER WEEK’S READ of this one (the cross-week checks read it so): while the meeting is off, week 1 read from week 2 holds no row of it; its date typed back from week 2, it holds the row in its place', async () => {
    const be = new MemoryBackend()
    const iid = await setUp(be, pub as boolean)
    const place = order(WED, iid)
    edit(iid, { start: '2026-07-22' })
    writeText(`dn:${WED}.0`, 'SAVED')
    loadWeek(W2)
    const read = () => { const s = stashDays(W1); return s ? ((s.days[WED].ground || []) as any[]).map((g: any) => (g.src === iid ? 'MEETING' : g.src ? 'req' : 'row') + '#' + g.rid).join(' ') : 'UNREADABLE' }
    expect(read(), 'read from week 2 while it is away').not.toMatch(/MEETING/)
    expect(ground(2).some((g: any) => g.src === iid), 'it stands on Wed 22 Jul').toBe(true)
    edit(iid, { start: '2026-07-15' })
    expect(ground(2).some((g: any) => g.src === iid), 'gone from week 2').toBe(false)
    expect(read(), 'read from week 2 once it is back').toBe(place)
    loadWeek(W1)
    expect(order(WED, iid)).toBe(place)
  })
})

it('NOTHING THAT GOES OUT HOLDS A ROW THAT IS OFF: the Original, an amendment published while it is off, a saved plan’s published version; a saved plan itself keeps it, never on its programme', async () => {
  const be = new MemoryBackend()
  const iid = await setUp(be, true)
  expect(removeInput(reqOf(iid))).toBe(true)
  commitSchedVoid(SCHED_TYPES.mutate, () => { draftDup(WED) })               // two plans, made while it is off
  writeText(`dn:${WED}.0`, 'SAVED')
  sign(WED); expect(commitPublishALDay(WED).ok, 'AL1 goes out').toBe(true)
  const issued = JSON.stringify([SCHED.orig, SCHED.als, SCHED.retired])
  expect(issued.includes('"groundOff":'), 'no version in memory holds it').toBe(false)
  const all = storedAll(be)
  const al = daySnapOf(WED, dayCurVer(WED)) as any
  expect(((al.d.ground || []) as any[]).some((g: any) => g.src === iid)).toBe(false)
  expect(JSON.stringify(al).includes('"groundOff":')).toBe(false)
  const plans = dayDrafts(WED)
  expect(plans.length).toBe(2)
  for (const p of plans) expect(((p.d.ground || []) as any[]).some((g: any) => g.src === iid), 'no plan’s programme holds it').toBe(false)
  expect(all.includes('"groundOff":'), 'the stored week does keep it (the day, and its plans)').toBe(true)
})

it('AN OLD SAVED WEEK (saved before this build: no list of rows that are off, a row of a deleted request still in its programme): it loads, the row is not on screen, the first press on the day saves it off the programme, and a version made then holds none', async () => {
  const be = new MemoryBackend()
  const iid = await setUp(be, false)
  writeText(`dn:${WED}.0`, 'SAVED WITH ITS ROW')
  const st = storedDay(be, W1, WED)
  expect((st.d.ground as any[]).some((g: any) => g.src === iid), 'the premise: the stored programme holds the row').toBe(true)
  expect(st.d.groundOff).toBeUndefined()
  /* the request deleted with NO press on the day: the stored day is exactly what today's build leaves behind */
  expect(removeInput(reqOf(iid))).toBe(true)
  expect((storedDay(be, W1, WED).d.ground as any[]).some((g: any) => g.src === iid), 'still stored in the programme').toBe(true)
  await reload(be)
  expect(ground(WED).some((g: any) => g.src === iid), 'not on screen').toBe(false)
  writeText(`dn:${WED}.0`, 'PRESSED AFTER THE RELOAD')
  const st2 = storedDay(be, W1, WED)
  expect((st2.d.ground as any[]).some((g: any) => g.src === iid)).toBe(false)
  expect(st2.d.groundOff.length).toBe(1)
  publish(WED)
  expect(JSON.stringify(SCHED.orig).includes('"groundOff":')).toBe(false)
})

// @vitest-environment jsdom
/* D4882, AN INPUT'S DATES: a change of dates is an arrival only where its line leaves the day it stood on, and a saved row of a line that has left never
   brings it back (the plan's reader, 31 Dec 26, finds 1 and 2, and their neighbours). THE LINE IS THE ROW THAT WEARS THE INPUT'S NUMBER: where it stands is
   read off the saved rows by that number, on the week on screen and on any other, never worked out from the dates. By the app's own controls. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { as, copyPlan, FRI, load, meeting, plainDay, plan, plans, publish, save, settle, two, type, useFriday, version } from '../test-support/waiting-doors'
import { arrow, press, route } from '../test-support/waiting-kit'
import { DAYS } from '../engine/data'
import { weekDates } from '../engine/editlog'
import { drawnGround } from '../engine/order'
import { posKey } from '../engine/rowids'
import { acceptInput } from '../engine/slots'
import { dayApproved, dayShownPendCount } from '../engine/publish'
import { CURWEEK } from '../engine/waves'
import { UNIT } from '../engine/unitview'
import { loadWeek } from '../state/store'
import { FRESHADD, setBoardDay, setPage } from '../state/view'
import { globalRedo, globalUndo } from '../undo/timeline'
import { commitChipMove } from './caldrag'
import { accCtl } from './html'
import { commitInput, draftOf } from './inputedit'

useMsqWorld(); useFriday()
const THIS = '13/07/2026', NEXT = '20/07/2026', MON = 0, TUE = 1, WED = 2, THU = 3, SAT = 5
/* (the demo's own filings land where they will: only the lines of these tests are read) */
const MINE = new Set(['BRIEF', 'BUS', 'REVIEW', 'KIT', 'GYM', 'KBRIEF', 'KBUS'])
const rows = (di = FRI) => drawnGround(DAYS[di]).map(x => x.row.prog).filter(p => MINE.has(p)).join(' ')
const at = (p: string, di = FRI) => (DAYS[di] as any).ground.findIndex((g: any) => g.prog === p)
const count = (di = FRI) => (dayApproved(di) ? dayShownPendCount(di) : 0)
const board = (di = FRI) => { setPage('editsched'); setBoardDay(di) }
const undo = async (n = 1) => { for (let i = 0; i < n; i++) { globalUndo(); board(); await settle() } }
const redo = async (n = 1) => { for (let i = 0; i < n; i++) { globalRedo(); board(); await settle() } }
/** the line `p` put where `q` stands */
const drag = async (p: string, q: string, di = FRI) => { board(di); arrow(`mv:g.${di}.${at(p, di)}`, `mv:g.${di}.${at(q, di)}`); await settle(); board() }
const line = async (p: string, t: string, di = FRI) => { board(di); press({ gradd: String(di) }); await settle(); const k = `gr:${di}.${(DAYS[di] as any).ground.length - 1}`; await type(k + '.prog', p); await type(k + '.str', t); await type(k + '.end', '16:00'); board() }
const iso = (d: number) => weekDates(THIS)[d]!, nxt = (d: number) => weekDates(NEXT)[d]!
const fileOn = async (who: string[], t: string, from: string, to = from, title = 'Review') => {
  const s = +t.slice(0, 2) * 60 + +t.slice(3), draft = draftOf({ person: who[0], type: 'Meeting', title, date: 'Jul 17', yr: 2026, allday: false, s, e: s + 60, remarks: '' })
  expect(commitInput(null, { ...draft, start: from, end: to } as any, who)).toBe(true); await settle()
}
const span = (from: string, to = from, title = 'Review') => save({ start: from, end: to }, title)
const retime = (t: string, title = 'Review') => save({ sTime: t, eTime: `${String(+t.slice(0, 2) + 1).padStart(2, '0')}:00` }, title)
const bar = async (from: string, to: string, title = 'Review') => { expect(commitChipMove({ kind: 'input', iid: meeting(title).iid }, from, to)).toBe(true); await settle() }
/** the meeting's own buttons on the card of day `di`: Accept onto the programme (g), Reject (x) */
const acc = async (dest: 'g' | 'x', di = FRI) => {
  const box = document.createElement('div'); box.innerHTML = accCtl(di, meeting()); const b = box.querySelector(`[data-acc="${dest}"]`); expect(b, `${dest} on day ${di}`).toBeTruthy()
  document.body.append(box); try { route({ ...(b as HTMLElement).dataset } as Record<string, string>) } finally { box.remove() }
  await settle()
}
const empty = (...days: number[]) => { for (const di of days) (DAYS[di] as any).ground = [] }
const open = async (v: string, di = FRI) => { loadWeek(v); board(di); await settle() }
const num = (title = 'Review') => meeting(title).came?.t
const ringed = () => [...new Set([...FRESHADD].map(k => posKey(k, DAYS)).flatMap(k => (k ? [(DAYS[+k.split(/[:.]/)[1]!] as any).ground[+k.split('.')[1]!].prog] : [])))].join()
const brief = async (di = FRI) => { await line('BRIEF', '10:00', di); await line('BUS', '12:00', di) }
/** next week's Friday saved with BRIEF 10:00 and BUS 12:00, and this week on screen again */
const nextFriday = async () => { await open(NEXT); empty(MON, THU, FRI); await brief(); expect(rows()).toBe('BRIEF BUS'); await open(THIS) }
beforeEach(() => { plainDay(); empty(TUE, WED, THU, FRI); as('saber', 7); board() })
afterEach(async () => { if (String(CURWEEK) !== THIS) { loadWeek(THIS); await settle() } })

/* ---- FIND 1: a week that is not on screen ---- */
describe('a week that is not on screen', () => {
  it('1a moved from this Friday to next Friday, then given a new time: the new time moves nothing', async () => {
    await nextFriday(); await fileOn(['pike'], '09:00', iso(FRI)); await span(nxt(FRI)); await retime('14:00')
    await open(NEXT); expect(rows()).toBe('REVIEW BRIEF BUS')
  })
  it('1a the same filed there from the start', async () => {
    await nextFriday(); await fileOn(['pike'], '09:00', nxt(FRI)); await retime('14:00')
    await open(NEXT); expect(rows()).toBe('REVIEW BRIEF BUS')
  })
  const dragged = async (who: string = 'pike') => {
    await nextFriday(); await fileOn([who], '09:00', nxt(FRI)); await open(NEXT); expect(rows()).toBe('REVIEW BRIEF BUS'); await drag('REVIEW', 'BUS'); expect(rows()).toBe('BRIEF BUS REVIEW'); await open(THIS)
  }
  it('1b dragged on next Friday; from this week made next Thursday and next Friday again: at its time, a new arrival', async () => {
    await dragged(); const was = num(); await span(nxt(THU)); await span(nxt(FRI)); expect(num()).not.toBe(was)
    await open(NEXT); expect(rows()).toBe('REVIEW BRIEF BUS')
  })
  it('1b …and with that week open: the same', async () => {
    await dragged(); await open(NEXT); FRESHADD.clear(); await span(nxt(THU)); expect([rows(), rows(THU)]).toEqual(['BRIEF BUS', 'REVIEW']); FRESHADD.clear(); await span(nxt(FRI)); expect([rows(), ringed()]).toEqual(['REVIEW BRIEF BUS', 'REVIEW'])
  })
  it('1c by its bar on the Calendar, a day back and a day on', async () => {
    await dragged(); await bar(nxt(FRI), nxt(THU)); await bar(nxt(THU), nxt(FRI))
    await open(NEXT); expect(rows()).toBe('REVIEW BRIEF BUS')
  })
  it('1c by the member himself (Ranger), on his own meeting', async () => {
    await dragged(PID.ranger); signInAs('ranger'); await span(nxt(THU)); await span(nxt(FRI))
    as('saber', 9); await open(NEXT); expect(rows()).toBe('REVIEW BRIEF BUS')
  })
  it('1b undone twice from this week: where it was dragged; redone: at its time', async () => {
    await dragged(); await span(nxt(THU)); await span(nxt(FRI)); await undo(2)
    await open(NEXT); expect(rows()).toBe('BRIEF BUS REVIEW'); await open(THIS); await redo(2); await open(NEXT); expect(rows()).toBe('REVIEW BRIEF BUS')
  })
  /* (accepted on the Monday of the next week: rejected where it landed, this Friday; the card of that Monday asks about the weekend's OIL, so the row is put by the engine's own Accept, as ground-arrive does) */
  const onMonday = async () => {
    await brief(); await fileOn(['pike'], '09:00', iso(FRI), nxt(TUE)); await acc('x'); await open(NEXT, MON); empty(MON)
    await line('KIT', '10:00', MON); expect(acceptInput(MON, meeting(), 'g')).toBe(true); await settle(); await drag('KIT', 'REVIEW', MON); expect(rows(MON)).toBe('KIT REVIEW'); await open(THIS); expect(rows()).toBe('BRIEF BUS')
  }
  it('must stay: Friday to next Tuesday, accepted and dragged on the Monday, that Monday made its first day FROM THIS WEEK', async () => {
    await onMonday(); const was = num(); await span(nxt(MON), nxt(TUE)); expect(num()).toBe(was); await open(NEXT, MON); expect(rows(MON)).toBe('KIT REVIEW')
  })
  it('several weeks: accepted and dragged on next Monday, cut short of it from this week, then stretched over it again: it stays on Friday', async () => {
    await onMonday(); const was = num(); FRESHADD.clear()
    await span(iso(FRI), iso(SAT)); expect([rows(), ringed(), num() === was]).toEqual(['REVIEW BRIEF BUS', 'REVIEW', false])
    await span(iso(FRI), nxt(TUE)); expect(rows()).toBe('REVIEW BRIEF BUS'); await open(NEXT, MON); expect(rows(MON)).toBe('KIT')
  })
  it('several weeks: its line on this Friday, made to start next Monday and this Friday again: each time at its time', async () => {
    await brief(); await fileOn(['pike'], '09:00', iso(FRI), nxt(TUE)); await drag('REVIEW', 'BUS'); expect(rows()).toBe('BRIEF BUS REVIEW')
    await open(NEXT, MON); empty(MON); await line('KIT', '08:00', MON); await open(THIS)
    await span(nxt(MON), nxt(TUE)); expect(rows()).toBe('BRIEF BUS'); await span(iso(FRI), nxt(TUE)); expect(rows()).toBe('REVIEW BRIEF BUS')
    await open(NEXT, MON); expect(rows(MON)).toBe('KIT')
  })
})

/* ---- FIND 2: a saved row of a line that has left ---- */
describe('a line that has left a day does not come back by its old saved row', () => {
  const foot = async (out = true) => { await brief(); await fileOn(['pike'], '09:00', iso(FRI)); await drag('REVIEW', 'BUS'); expect(rows()).toBe('BRIEF BUS REVIEW'); if (out) await publish() }
  it('2 moved to Thursday, stretched Thursday to Friday, then Friday alone', async () => {
    await foot(); await span(iso(THU)); expect([rows(), rows(THU)]).toEqual(['BRIEF BUS', 'REVIEW'])
    await span(iso(THU), iso(FRI)); expect([rows(), rows(THU)]).toEqual(['BRIEF BUS', 'REVIEW'])
    FRESHADD.clear(); await span(iso(FRI)); expect([rows(), rows(THU), ringed()]).toEqual(['REVIEW BRIEF BUS', '', 'REVIEW'])
  })
  it('2 …on a draft', async () => {
    await foot(false); await span(iso(THU)); await span(iso(THU), iso(FRI)); expect([rows(), rows(THU)]).toEqual(['BRIEF BUS', 'REVIEW']); await span(iso(FRI)); expect(rows()).toBe('REVIEW BRIEF BUS')
  })
  it('2 …all undone: as it went out, nothing waits; redone: at its time; the week left and opened again: the same', async () => {
    await foot(); await span(iso(THU)); await span(iso(THU), iso(FRI)); await span(iso(FRI))
    await undo(3); expect([rows(), count()]).toEqual(['BRIEF BUS REVIEW', 0]); await redo(3); expect(rows()).toBe('REVIEW BRIEF BUS')
    await open(NEXT); await open(THIS); expect([rows(), rows(THU)]).toEqual(['REVIEW BRIEF BUS', ''])
    await undo(1); expect([rows(), rows(THU)]).toEqual(['BRIEF BUS', 'REVIEW'])
  })
  it('2 …with Thursday saved with it meanwhile (dragged there)', async () => {
    await foot(); await line('GYM', '08:00', THU); await span(iso(THU)); expect(rows(THU)).toBe('GYM REVIEW'); await drag('REVIEW', 'GYM', THU); expect(rows(THU)).toBe('REVIEW GYM')
    await span(iso(THU), iso(FRI)); expect([rows(), rows(THU)]).toEqual(['BRIEF BUS', 'REVIEW GYM']); await span(iso(FRI)); expect([rows(), rows(THU)]).toEqual(['REVIEW BRIEF BUS', 'GYM'])
  })
  it('2 …with Friday saved without it meanwhile', async () => {
    await foot(); await span(iso(THU)); await type(`gr:${FRI}.${at('BRIEF')}.rmks`, 'R'); await span(iso(THU), iso(FRI)); expect([rows(), rows(THU)]).toEqual(['BRIEF BUS', 'REVIEW']); await span(iso(FRI)); expect(rows()).toBe('REVIEW BRIEF BUS')
  })
  /* (accepted on its last day: rejected where it landed, accepted on the Friday) */
  const lastDay = async (from: number) => { await brief(); await fileOn(['pike'], '09:00', iso(from), iso(FRI)); await acc('x'); await acc('g'); await drag('REVIEW', 'BUS'); expect(rows()).toBe('BRIEF BUS REVIEW') }
  it('2 by its bar: Wednesday to Friday, accepted and dragged on Friday, a day back and a day on: on the day it starts, at its time', async () => {
    await lastDay(WED); await publish(); await bar(iso(WED), iso(TUE)); expect([rows(TUE), rows()]).toEqual(['REVIEW', 'BRIEF BUS'])
    await bar(iso(TUE), iso(WED)); expect([rows(TUE), rows(WED), rows()]).toEqual(['', 'REVIEW', 'BRIEF BUS'])
  })
  it('its last day: cut short of the Friday it stood on, then stretched over it again: it stays on the day it came to', async () => {
    await lastDay(WED); const was = num(); FRESHADD.clear(); await span(iso(WED), iso(THU)); expect([rows(WED), rows(), ringed(), num() === was]).toEqual(['REVIEW', 'BRIEF BUS', 'REVIEW', false])
    const now = num(); await span(iso(WED), iso(FRI)); expect([rows(WED), rows(), num() === now]).toEqual(['REVIEW', 'BRIEF BUS', true])
  })
  it('an old saved row on the day that becomes its first, while its line stands on a later day: the line stays', async () => {
    await line('GYM', '08:00', WED); await fileOn(['pike'], '09:00', iso(WED)); expect(rows(WED)).toBe('GYM REVIEW'); await drag('REVIEW', 'GYM', WED); expect(rows(WED)).toBe('REVIEW GYM')
    await brief(); await span(iso(FRI)); await drag('REVIEW', 'BUS'); expect([rows(WED), rows()]).toEqual(['GYM', 'BRIEF BUS REVIEW'])
    const was = num(); FRESHADD.clear(); await span(iso(WED), iso(FRI)); expect([rows(WED), rows(), ringed(), num() === was]).toEqual(['GYM', 'BRIEF BUS REVIEW', '', true])
  })
  it('two and three plans, one parked while the line was on another day: at its time on each', async () => {
    await foot(); const { a, b } = await two(); await span(iso(THU)); const c = await copyPlan(); expect(plans().length).toBe(3)
    await span(iso(THU), iso(FRI)); expect(rows()).toBe('BRIEF BUS'); await span(iso(FRI)); expect(rows()).toBe('REVIEW BRIEF BUS')
    await plan(b); expect(rows()).toBe('REVIEW BRIEF BUS'); await plan(a); expect(rows()).toBe('REVIEW BRIEF BUS'); await plan(c); expect(rows()).toBe('REVIEW BRIEF BUS')
  })
  it('the version that went out loaded while it is stretched from Thursday: its row is left out, and Friday alone brings it at its time', async () => {
    await foot(); const v = version(); await type(`gr:${FRI}.${at('BRIEF')}.rmks`, 'R'); await span(iso(THU)); await span(iso(THU), iso(FRI))
    await load(v); expect([rows(), rows(THU)]).toEqual(['BRIEF BUS', 'REVIEW']); await span(iso(FRI)); expect([rows(), rows(THU)]).toEqual(['REVIEW BRIEF BUS', ''])
  })
  it('made ALL AVAIL while it is away, named again with Friday alone: at its time', async () => {
    await foot(); await span(iso(THU)); await save({}, 'Review', ['allavail']); expect([rows(), rows(THU)]).toEqual(['BRIEF BUS', ''])
    await save({ start: iso(FRI), end: iso(FRI) }, 'Review', ['pike']); expect(rows()).toBe('REVIEW BRIEF BUS')
  })
  it('rejected, its dates changed, accepted on the Friday it now ends on, then Friday alone and stretched again: one arrival, at the Accept', async () => {
    await brief(); await fileOn(['pike'], '09:00', iso(FRI)); await drag('REVIEW', 'BUS'); await acc('x'); FRESHADD.clear()
    await span(iso(WED), iso(FRI)); expect([rows(WED), rows(), ringed()]).toEqual(['', 'BRIEF BUS', ''])
    await acc('g'); expect([rows(), ringed()]).toEqual(['REVIEW BRIEF BUS', 'REVIEW']); await drag('REVIEW', 'BUS'); const was = num(); FRESHADD.clear()
    await span(iso(FRI)); await span(iso(THU), iso(FRI)); expect([rows(THU), rows(), ringed(), num() === was]).toEqual(['', 'BRIEF BUS REVIEW', '', true])
  })
  it('the other squadron\'s own Friday (149, by Kestrel): the same', async () => {
    signInAs('kestrel'); expect(UNIT).toBe('u149'); board(); await settle(); empty(THU, FRI)
    await line('KBRIEF', '10:00'); await line('KBUS', '12:00'); await fileOn(['osp9'], '09:00', iso(FRI)); await drag('REVIEW', 'KBUS'); expect(rows()).toBe('KBRIEF KBUS REVIEW')
    await span(iso(THU)); await span(iso(THU), iso(FRI)); expect([rows(), rows(THU)]).toEqual(['KBRIEF KBUS', 'REVIEW']); await span(iso(FRI)); expect(rows()).toBe('REVIEW KBRIEF KBUS')
  })
  /* (NO PRESSES KNOWN: the Inputs page shows the squadron in view's inputs, so the master admin has no control for this while 142 is on screen. A hand-made
     save, kept because it is the one road through the saved days of a squadron that is not in view) */
  it('hand-made: 149\'s meeting, dragged on 149\'s Friday, its dates changed and changed back while 142 is on screen', async () => {
    signInAs('kestrel'); expect(UNIT).toBe('u149'); board(); await settle(); empty(THU, FRI)
    await line('KBRIEF', '10:00'); await line('KBUS', '12:00'); await fileOn(['osp9'], '09:00', iso(FRI)); await drag('REVIEW', 'KBUS'); expect(rows()).toBe('KBRIEF KBUS REVIEW')
    as('saber', 9); expect(UNIT).toBe('u142'); const was = num(); await span(iso(THU)); await span(iso(FRI)); expect(num()).not.toBe(was)
    signInAs('kestrel'); expect(UNIT).toBe('u149'); board(); await settle(); expect(rows()).toBe('REVIEW KBRIEF KBUS')
  })
})

/* ---- MUST STAY RIGHT: a line that stands on a day its input still covers is not moved by its dates ---- */
describe('the dates of one whose line stays on its day', () => {
  const here = 'BRIEF BUS REVIEW'
  /** on day `on` of its dates, accepted there if it did not land there, and dragged to the foot */
  const low = async (from: number, to: number, on = FRI, who = 'pike') => {
    await brief(on); await fileOn([who], '09:00', iso(from), iso(to))
    if (!rows(on).includes('REVIEW')) { await acc('x', from); await acc('g', on) }
    await drag('REVIEW', 'BUS', on); expect(rows(on)).toBe(here)
  }
  /** nothing moves, nothing is ringed, the number is the same; `pend`: what waits on the day (its "till" date, D189, where that changed) */
  const still = async (act: () => Promise<unknown>, pend = 0, on = FRI) => { const was = num(); FRESHADD.clear(); await act(); expect([rows(on), ringed(), num() === was, count(on)]).toEqual([here, '', true, pend]) }
  it('Wednesday to Friday, on Friday: Friday made its first day; then Wednesday again', async () => { await low(WED, FRI); await publish(); await still(() => span(iso(FRI)), 1); await still(() => span(iso(WED), iso(FRI))); await still(() => undo(1), 1); await still(() => undo(1)); await still(() => redo(2)) })
  it('Friday to Saturday: made to start Thursday, and Friday again', async () => { await low(FRI, SAT); await publish(); await still(() => span(iso(THU), iso(SAT))); await still(() => span(iso(FRI), iso(SAT))) })
  it('a day inside: Tuesday to Friday, on Thursday: its first and its last day both changed round it', async () => {
    await low(TUE, FRI, THU); await still(() => span(iso(WED), iso(THU)), 0, THU); await still(() => span(iso(TUE), iso(FRI)), 0, THU); await still(() => span(iso(THU)), 0, THU); await still(() => span(iso(THU), iso(FRI)), 0, THU)
  })
  it('by the member, and by the bar a day back while its day stays inside', async () => {
    await low(TUE, FRI, THU, PID.ranger); signInAs('ranger'); await still(() => span(iso(WED), iso(FRI)), 0, THU); as('saber', 9); await still(() => bar(iso(WED), iso(TUE)), 0, THU)
  })
  it('with its time changed in the same save', async () => { await low(WED, FRI); const was = num(); await save({ start: iso(FRI), end: iso(FRI), sTime: '14:00', eTime: '15:00' }); expect([rows(), num() === was]).toEqual([here, true]) })
})

/* ---- A LINE NO DAY IS SAVED WITH: it is on the day its input starts, and follows it there as a new arrival (as before this) ---- */
describe('a line no day was saved with since it came', () => {
  it('a member\'s own: a new time moves nothing; its first day changed and changed back is a coming again', async () => {
    await brief(); signInAs('ranger'); await fileOn([PID.ranger], '09:00', iso(FRI), iso(SAT)); expect(rows()).toBe('REVIEW BRIEF BUS'); await retime('14:00'); expect(rows()).toBe('REVIEW BRIEF BUS')
    await span(iso(THU), iso(SAT)); expect([rows(THU), rows()]).toEqual(['REVIEW', 'BRIEF BUS']); await span(iso(FRI), iso(SAT)); expect([rows(THU), rows()]).toEqual(['', 'BRIEF BUS REVIEW'])
  })
  it('its last day changed: nothing moves, no new number', async () => {
    await brief(); signInAs('ranger'); await fileOn([PID.ranger], '09:00', iso(FRI), iso(SAT)); await retime('14:00'); const was = num()
    await span(iso(FRI)); await span(iso(FRI), iso(SAT)); expect([rows(), num() === was]).toEqual(['REVIEW BRIEF BUS', true])
  })
})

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

/* (appended to the head of ground-dates.test.tsx: its own helpers) */
describe('a rejected input, and the row its line left behind', () => {
  const away = async () => { await brief(); await fileOn(['pike'], '09:00', iso(FRI)); await drag('REVIEW', 'BUS'); await publish(); await span(iso(THU)); await span(iso(THU), iso(FRI)); expect([rows(), rows(THU)]).toEqual(['BRIEF BUS', 'REVIEW']) }
  it('RED 1 moved from Friday to Thursday, made Thursday to Friday, rejected: on no day', async () => { await away(); await acc('x', THU); expect([rows(), rows(THU)]).toEqual(['BRIEF BUS', '']) })
  it('RED 2 …and accepted on Friday: on Friday, at its time', async () => { await away(); await acc('x', THU); await acc('g', FRI); expect([rows(), rows(THU)]).toEqual(['REVIEW BRIEF BUS', '']) })
  it('RED 3 moved to Thursday, rejected there, given Friday again: on no day', async () => { await brief(); await fileOn(['pike'], '09:00', iso(FRI)); await drag('REVIEW', 'BUS'); await publish(); await span(iso(THU)); await acc('x', THU); await span(iso(FRI)); expect(rows()).toBe('BRIEF BUS') })
  it('RED 4 two weeks: dragged next Monday, moved to this Friday, made Friday to next Monday, rejected: it can be accepted here again', async () => {
    await open(NEXT, MON); empty(MON); await line('KIT', '10:00', MON); await open(THIS); await fileOn(['pike'], '09:00', nxt(MON)); await open(NEXT, MON); await drag('REVIEW', 'KIT', MON); await open(THIS)
    await span(iso(FRI)); await span(iso(FRI), nxt(MON)); await acc('x', FRI)
    const card = document.createElement('div'); card.innerHTML = accCtl(FRI, meeting()); expect(card.querySelector('[data-acc="g"]'), card.textContent || '').toBeTruthy()
  })
})
it('RED 5 a version loaded leaves a rejected input off, on every day (turned 1 Jan 27: it came back on the day that version had it): Wednesday to Friday, accepted on Friday, out, rejected, loaded', async () => {
  await brief(); await fileOn(['pike'], '09:00', iso(WED), iso(FRI)); await acc('x', WED); await acc('g', FRI); await publish(); const v = version(); await acc('x', FRI); await load(v); expect([rows(), rows(WED), count()]).toEqual(['BRIEF BUS', '', 1])
})

// @vitest-environment jsdom
/* Row 19's sequences (chats 507 and 515): a holiday lengthened, taken away, undone and redone over an input answered for some of its days;
   and what a man's move does to a holiday line's count, to a held sign-off and to who is on the day's list. */
import { expect, it } from 'vitest'
import { ACCT, PID, moveMan, on, pastMidnight, signInAs, useMsqWorld } from '../test-support/msq-world'
import { setGrant } from '../state/units'
import { enterSquadron, notify, switchRoleViewRaw } from '../state/store'
import { INPUTS } from '../engine/inputs'
import { DAYS } from '../engine/data'
import { commitInput, draftOf } from '../ui/inputedit'
import { saveOilDay } from '../ui/oilday'
import { OILLIST, setOilList } from '../ui/pops'
import { NOTICES, noticeLeft, noticeLive, noticeSpan, noticesFor } from '../state/notices'
import { availableFor, holidaysIn, oilOpenOn, oilPendingFor, postOut, undoPostOut } from './sync'
import { holidayAdd, holidayChange, holidayRemove, setShowSans } from './state/store'
import { holdLater, holdSave, holdStands, signPick } from '../ui/oilsign'
import { resetSched, signPeople, signShown } from '../engine/publish'
import { afterSchedMutate } from '../state/view'
import { globalRedo, globalUndo } from '../undo'
import { isScheduler } from '../engine/people'
import { updatePersonField } from '../state/quals-write'
import '../state/sign-more'

useMsqWorld()
const THU = '2026-07-16', FRI = '2026-07-17', SAT = '2026-07-18', SUN = '2026-07-19'
function clean() { signInAs('saber'); INPUTS.length = NOTICES.length = 0; setOilList(null) }
function file(people: string[], title: string, date: string, endDate = '', oil?: Record<string, number>) {
  const d = draftOf({ person: people[0], type: 'Duty', title, date, endDate, yr: 2026, allday: true, remarks: '' })
  expect(commitInput(null, d, people, oil ? { oil } : undefined)).toBe(true)
  return INPUTS.find(r => r.title === title)!.iid
}
const read = (id: string) => INPUTS.find(r => r.iid === id)!.oil

it('a Friday holiday lengthened back to Thursday over an input answered for its weekend: one line, in either order of the notices, through an answer, a removal, an Undo and a Redo', () => {
  clean()
  const id = file([PID.saber], 'Week', 'Jul 16', 'Jul 19', { [SAT]: 1, [SUN]: 0 })
  const left = () => noticesFor(PID.saber).filter(n => noticeSpan(n)).map(n => [noticeSpan(n)!.a, noticeSpan(n)!.b, noticeLeft(n)])
  const h = { kind: 'ph' as const, name: 'Long', from: FRI, to: FRI }
  const get = () => holidaysIn(2026).find(x => x.name === 'Long')!
  expect(holidayAdd(h).ok).toBe(true); setOilList(null)
  expect(left()).toEqual([[FRI, FRI, 1]])
  /* (objectContaining: the question's own days are another part's to add) */
  expect(oilPendingFor(PID.saber)).toContainEqual(expect.objectContaining({ iid: id, iso: FRI }))
  on(15, 11); expect(holidayChange(get(), { ...h, from: THU }).ok).toBe(true)
  expect(left()).toEqual([[THU, FRI, 1]])
  NOTICES.reverse(); expect(left()).toEqual([[THU, FRI, 1]])
  expect(oilOpenOn(THU, SUN, 'u142').find(x => x.iid === id)?.days).toEqual([THU, FRI])
  setOilList(null); expect(saveOilDay(THU, THU, { [id]: 'n' }, 'u142')).toBe(1)
  expect(left()).toEqual([[THU, FRI, 1]])
  expect(read(id)).toEqual({ [SAT]: 1, [SUN]: 0, [THU]: 0 })
  expect(holidayRemove(get()).ok).toBe(true); expect(left()).toEqual([])
  expect(globalUndo().ok).toBe(true); expect(left()).toEqual([[THU, FRI, 1]])
  expect(globalRedo().ok).toBe(true); expect(left()).toEqual([])
})

it.each(['Save', 'Later'])('a held Plan holder leaves, undoes it and signs at %s', press => {
  clean()
  const p = PID.hunter
  expect(setGrant(ACCT.hunter, 'u149', 'admin', p).ok).toBe(true)
  if (!isScheduler(p)) expect(updatePersonField(p, { tick: 'sched' })).toBeNull()
  enterSquadron('u149'); resetSched()
  Object.assign(DAYS[5]!, { waves: [], sims: {}, dutywaves: [], ground: [], notes: [], allhands: [] }); afterSchedMutate()
  const id = file([PID.osprey], 'Held', 'Jul 18')
  expect(signPick(5, 'plan', p)).toBe('held')
  const hold = OILLIST!.hold!
  const ok = () => holdStands(hold, SAT, 'u149')
  expect(ok()).toBe(true)
  enterSquadron('u142'); expect(postOut(p, FRI, 'overseas')).toBe(true)
  enterSquadron('u149'); expect(ok()).toBe(false)
  enterSquadron('u142'); expect(undoPostOut(p)).toBe(true)
  enterSquadron('u149'); expect(ok()).toBe(true)
  expect(OILLIST?.hold).toEqual(hold)
  if (press === 'Save') expect(holdSave(hold, SAT, 'u149', { [id]: 'y' })).toBe(true)
  else holdLater(hold, SAT, 'u149')
  expect(signShown(5).plan).toBe(p)
  expect(read(id)?.[SAT]).toBe(press === 'Save' ? 1 : undefined)
  setOilList(null)
})

/* D2195, D2294 with D783 (6): the line says what its squadron's list still asks, whoever reads it. One of the two duties
   is shared with a man who then moves, so Hunter may no longer answer it: it is on the list his line opens all the same,
   and it stays counted, on his own bell as on Saber's. (What the list's Save does with such a row: ui/oilday.ts's tests.) */
it('a duty its reader may no longer answer stays counted on his holiday line, and leaves it with the member view', () => {
  clean()
  file(['rocky', PID.ranger], 'Shared', 'Jul 17'); file(['ammo'], 'Local', 'Jul 17')
  expect(holidayAdd({ kind: 'ph', name: 'Home', from: FRI, to: FRI }).ok).toBe(true)
  const line = (pid: string) => NOTICES.find(n => n.to === pid && noticeSpan(n)?.a === FRI)!
  signInAs('hunter')
  expect(noticeLeft(line(PID.hunter))).toBe(2)
  signInAs('saber'); expect(moveMan(PID.ranger, 'u149').ok).toBe(true)
  expect(noticeLeft(line(PID.saber))).toBe(2)
  signInAs('hunter')
  expect(noticeLeft(line(PID.hunter))).toBe(2)
  expect(noticeLeft(line(PID.saber)), 'the same, whoever is signed in').toBe(2)
  expect(noticeLive(line(PID.hunter))).toBe(true)
  switchRoleViewRaw(); notify()
  expect(noticeLive(line(PID.hunter))).toBe(false)
})

it('a man posted out as SANS and moved is on each squadron’s day only where he belongs, SANS shown or not, before and after midnight', () => {
  clean()
  const p = PID.ranger
  const ours = (di: number) => signPeople(false, null, di).includes(p)
  expect(postOut(p, FRI, 'sans')).toBe(true)
  expect(ours(2)).toBe(true)
  expect(moveMan(p, 'u149').ok).toBe(true)
  for (const show of [true, false]) {
    setShowSans(show)
    expect(ours(2)).toBe(true); expect(ours(3)).toBe(false)
    enterSquadron('u149')
    expect(ours(2)).toBe(false); expect(ours(3)).toBe(true)
    expect(availableFor(SAT, [600, 660], DAYS[5]!)).toContain(p)
    enterSquadron('u142')
  }
  pastMidnight(); enterSquadron('u149')
  expect(ours(2)).toBe(false); expect(ours(3)).toBe(true)
  expect(availableFor(SAT, [600, 660], DAYS[5]!)).toContain(p)
})

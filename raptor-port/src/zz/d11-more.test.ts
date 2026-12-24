// @vitest-environment jsdom
/* DESIGN 11, the rest: one hand-made write that adds a row AND issues the day; what is saved; the known roads left as today's; 149's own
   side of the same fault; who is told, and by which button. */
import { afterEach, expect } from 'vitest'
import { signInAs, withThird } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { INPUTS } from '../engine/inputs'
import { stashClear } from '../engine/weekstash'
import { dayApproved, dayCurVer, daySnapOf, publishALDay, setDayApproved, setSign } from '../engine/publish'
import { loadVersionToWorkingCopy } from '../engine/drafts'
import { SCHED_TYPES, commitSchedVoid, schedRecordsNow } from '../state/sched-commit'
import { CURWEEK } from '../engine/waves'
import { inView } from '../engine/unitview'
import { enterSquadron, writeInputs } from '../state/store'
import { baseSnapshot } from '../state/holderbase'
import { accCtl } from '../ui/html'
import { removeInput } from '../ui/inputedit'
import { signed, A, B, THU, FRI, day, inp, start, meeting, lay, publish, item, signBox, list, four, undoN, redoN, oks } from './kit9'
import { it, report, diff, hand, named, other, drop, re, order, cross, accept, seen, pressAccept, note, MIX, OSPREY } from './d11kit'

withThird()
afterEach(() => { stashClear() })
const row = (src: string, more: any = {}) => ({ prog: 'X', str: '13:00', end: '14:00', who: OSPREY, more: [], rmks: '', src, ...more })
const out = () => { const v = dayCurVer(FRI); return v == null ? '' : JSON.stringify((daySnapOf(FRI, v) as any).d) }

const WORLD: Record<string, () => void> = {
  'its own meeting standing there': () => { meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']) },
  'its own meeting dated Thursday': () => { meeting('own', { date: 'Jul 16' }); lay(FRI, ['BRIEF', 'TAIL']) },
  'an id no meeting has': () => { lay(FRI, ['BRIEF', 'TAIL']) },
  'a meeting of 149’s, naming Osprey alone': () => { meeting('own', { people: [{ p: OSPREY }], title: 'Secret' }); lay(FRI, ['BRIEF', 'TAIL']) },
}
for (const w of Object.keys(WORLD)) for (const how of ['published', 'amended']) it(`1 ONE write that adds a row with the id of ${w}, naming Osprey, and issues the day (${how}): no version names him`, () => {
  start(); WORLD[w]!(); if (how === 'amended') publish(FRI)
  const v0 = dayCurVer(FRI)
  /* (the four names signed in the same write, on the day as it then stands: a publish asks for them) */
  const go = (r: any[]) => hand(() => { day(FRI).ground = [...day(FRI).ground, ...r]; signed(FRI); if (how === 'amended') publishALDay(FRI); else setDayApproved(FRI, true) })
  const one = go([row('own')]); report(one, v0, dayCurVer(FRI), out().includes(OSPREY), order(FRI))
  /* …and it is a real publish: the same write with one of 142's own men goes out */
  expect(one, 'refused').toBe(false)
  { expect(go([{ prog: 'PLAIN', str: '15:00', end: '16:00', who: A, more: [], rmks: '' }])).toBe(true); expect(dayCurVer(FRI)).not.toBe(v0); expect(out()).toContain('PLAIN') }
  expect([out().includes(OSPREY), named(FRI)]).toEqual([false, false])
})
it('1b an ordinary publish and an ordinary amendment of a day whose own meeting names Osprey still go, the button pressed before', () => {
  start(); meeting('mix', MIX); lay(FRI, ['BRIEF', 'mix', 'TAIL']); publish(FRI); expect(out()).toContain(OSPREY)
  removeInput(inp('mix')); signBox(FRI); expect(undoN(2)).toEqual(['ok', 'ok']); item(FRI, 'NEW'); pressAccept(FRI, 'mix'); four(FRI)
  const r = hand(() => { publishALDay(FRI) }); report(r, dayCurVer(FRI), order(FRI), list(FRI))
  expect(r).toBe(true); expect(out()).toContain(OSPREY); expect(out()).toContain('NEW'); expect(list(FRI)).toEqual([])
})
it('2 a row planted and gone again is in nothing the app saved', () => {
  start(); meeting('own', { date: 'Jul 16' }); lay(FRI, ['BRIEF', 'TAIL']); publish(FRI)
  const one = hand(() => { day(FRI).ground = [...day(FRI).ground, row('own')] })
  expect(hand(() => { day(FRI).ground = [...day(FRI).ground, { prog: 'PLAIN', str: '15:00', end: '16:00', who: A, more: [], rmks: '' }] })).toBe(true)
  const saved = JSON.stringify(schedRecordsNow().get(`days/${inView(CURWEEK)}#${FRI}`)?.value); report(one, saved.length)
  expect(saved, 'the premise: what the row writer saves of Friday').toContain('PLAIN'); expect(saved).not.toContain(OSPREY)
})
/* LEFT AS TODAY'S: a row its meeting can no longer stand behind is the DAY's own (D363), so it is judged whole */
for (const how of ['deleted', 'moved to the 24th']) it(`3 KNOWN, today's too: the published version loaded back after the meeting naming Osprey was ${how}: refused, nothing half done`, () => {
  start(); meeting('mix', MIX); lay(FRI, ['BRIEF', 'mix', 'TAIL']); publish(FRI); item(FRI, 'NEW')
  if (how === 'deleted') removeInput(inp('mix')); else writeInputs(() => re('mix', 'Jul 24')); signBox(FRI)
  const was = order(FRI), r: any = commitSchedVoid(SCHED_TYPES.mutate, () => { loadVersionToWorkingCopy(FRI, dayCurVer(FRI)) }); report(r.ok, was, order(FRI))
  expect(r.ok).toBe(false); expect(order(FRI)).toBe(was)
})
it('3b the same with 142’s own men: the row comes back dead, as today', () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); publish(FRI); item(FRI, 'NEW'); removeInput(inp('own')); signBox(FRI)
  const r: any = commitSchedVoid(SCHED_TYPES.mutate, () => { loadVersionToWorkingCopy(FRI, dayCurVer(FRI)) }); report(r.ok, order(FRI)); expect([r.ok, order(FRI)]).toEqual([true, 'BRIEF own(dead) TAIL'])
})
it('4 KNOWN, today’s too: taken off by the cross, HUNTER takes Osprey out of the meeting, Saber’s Undo of the cross: what happens', () => {
  start(); meeting('mix', { people: [{ p: A }, { p: B }, { p: OSPREY }] }); lay(FRI, ['BRIEF', 'mix', 'TAIL']); publish(FRI); item(FRI, 'NEW'); cross(FRI, 'mix'); signBox(FRI)
  other(() => { inp('mix').people = inp('mix').people.filter((x: any) => x.p !== OSPREY) })
  const u = undoN(3); report(u, order(FRI), named(FRI)); expect(named(FRI)).toBe(false); expect(order(FRI)).toMatch(/^BRIEF( mix)? TAIL( NEW)?$/)
})
/* 149'S SIDE: the same meeting on 149's Friday, Kestrel pressing */
for (const how of ['deleted', 'moved to Thursday']) it(`5 149’s Friday: HUNTER, who may plan 149, on 149’s published day, the meeting naming 142’s Hunter ${how}, a box signed, Undo twice, the button, the older Undo`, () => {
  start(); expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'mix', type: 'Meeting', title: 'Sync mix', date: 'Jul 17', remarks: 'Trip', people: [{ p: OSPREY }, { p: A }] } as any) }), 'filed by Saber').toBe(true)
  signInAs('hunter'); enterSquadron('u149'); report('149 at the start', order(FRI))
  expect(commitSchedVoid(SCHED_TYPES.mutate, () => { Object.assign(day(FRI), { waves: [], dutywaves: [], sims: {}, allhands: [], ground: [{ prog: 'BRIEF', str: '08:00', end: '09:00', who: 'kes9', more: [], rmks: '' }, ...(day(FRI).ground || []).filter((g: any) => g.src === 'mix')] }) }).ok).toBe(true)
  expect(order(FRI), 'the premise').toBe('BRIEF mix'); publish(FRI); const P0 = seen(FRI)
  expect(commitSchedVoid(SCHED_TYPES.mutate, () => { day(FRI).ground = [...day(FRI).ground, { prog: 'NEW', str: '11:00', end: '12:00', who: 'kes9', more: [], rmks: '' }] }).ok).toBe(true); const P1 = seen(FRI)
  if (how === 'deleted') expect(removeInput(inp('mix'))).not.toBe(false); else expect(writeInputs(() => re('mix', 'Jul 16'))).toBe(true)
  expect(commitSchedVoid(SCHED_TYPES.sign, () => { setSign(FRI, 'cur', 'kes9') }).ok).toBe(true); const u = undoN(2), off = order(FRI), said = pressAccept(FRI, 'mix'); report(u, off, said, order(FRI))
  const every = (p: any) => (p.day.ground as any[]).map(g => JSON.stringify(g)).sort()
  expect(u).toEqual(['ok', 'ok']); expect(every(seen(FRI)), 'the same rows').toEqual(every(P1)); expect(undoN(2)).toEqual(oks(2)); expect(diff(seen(FRI), P0)).toEqual([])
})
it('6 the button on 142’s Friday writes nothing of 149’s Friday, and 149 may still press Undo there', () => {
  start(); meeting('mix', MIX); lay(FRI, ['BRIEF', 'mix', 'TAIL']); publish(FRI)
  signInAs('kestrel'); enterSquadron('u149'); expect(order(FRI)).toMatch(/mix/)
  expect(commitSchedVoid(SCHED_TYPES.mutate, () => { day(FRI).ground = [...day(FRI).ground, { prog: 'NEW', str: '11:00', end: '12:00', who: 'kes9', more: [], rmks: '' }] }).ok).toBe(true)
  const k0 = JSON.stringify(day(FRI))
  start(); removeInput(inp('mix')); signBox(FRI); expect(undoN(2)).toEqual(['ok', 'ok']); pressAccept(FRI, 'mix'); expect(order(FRI)).toBe('BRIEF mix TAIL')
  signInAs('kestrel'); enterSquadron('u149'); report(order(FRI)); expect(diff(day(FRI), JSON.parse(k0))).toEqual([])
})
/* WHO IS TOLD, AND THE BUTTON'S OWN NAME */
const KINDS: Record<string, any> = { 'a meeting': {}, 'a meeting naming Osprey': MIX, 'a meeting with ALL AVAIL': { people: [{ p: A }, { p: 'allavail' }] }, 'an Other': { type: 'Other', title: 'Brief' }, 'an Other with ALL AVAIL': { type: 'Other', title: 'Brief', people: [{ p: A }, { p: 'allavail' }] } }
for (const k of Object.keys(KINDS)) it(`7 ${k}: the note names the button by the name it wears`, () => {
  start(); meeting('own', KINDS[k]); lay(FRI, ['BRIEF', 'own', 'TAIL']); expect(order(FRI)).toBe('BRIEF own TAIL'); publish(FRI); removeInput(inp('own')); signBox(FRI); expect(undoN(2)).toEqual(['ok', 'ok'])
  const box = document.createElement('div'); box.innerHTML = accCtl(FRI, inp('own')); const btn = box.querySelector('[data-acc="g"]')?.textContent, n = note()
  report(btn, n); expect(btn).toBeTruthy(); expect(n).toContain(`Press ${btn} under Personal Inputs`); expect(n).toContain('Friday')
})
it('8 a member who may not press the button is not told to; the scheduler sees the line in "To go out"', () => {
  start(); lay(FRI, ['BRIEF', 'TAIL']); signInAs('ranger'); enterSquadron('u142')
  expect(writeInputs(() => { INPUTS.push({ yr: 2026, allday: true, iid: 'own', type: 'Meeting', title: 'Sync own', date: 'Jul 17', remarks: '', people: [{ p: B }], by: B } as any) })).toBe(true)
  start(); expect(order(FRI)).toBe('BRIEF TAIL own'); publish(FRI)
  signInAs('ranger'); enterSquadron('u142'); const gone = removeInput(inp('own')); other(() => { (DAYS[FRI] as any).rmks = 'x' }, SCHED_TYPES.mutate)
  const u = undoN(1), n = note(); report(gone, u, n, order(FRI)); expect(u).toEqual(['ok']); expect(n).not.toMatch(/programme/)
  start(); report(list(FRI)); expect(dayApproved(FRI)).toBe(true)
})
it('9 the Redo that moves it away says nothing of the kind, and the Redo that brings it back does', () => {
  start(); meeting('mix', MIX); lay(FRI, ['BRIEF', 'mix', 'TAIL']); lay(THU, ['BRIEF']); publish(FRI)
  writeInputs(() => re('mix', 'Jul 16')); signBox(FRI); writeInputs(() => re('mix', 'Jul 17')); const o = order(FRI)
  undoN(1); redoN(1); const n = note(); report(o, order(FRI), n); expect(order(FRI)).toBe('BRIEF TAIL'); expect(n).toMatch(/not back on Friday/)
  undoN(1); expect(note()).not.toMatch(/not back/)
})
it('10 after the button the note is not said again, and an Undo of something else says nothing of it', () => {
  start(); meeting('mix', MIX); lay(FRI, ['BRIEF', 'mix', 'TAIL']); publish(FRI); drop; removeInput(inp('mix')); signBox(FRI); undoN(2); pressAccept(FRI, 'mix'); item(FRI, 'NEW'); undoN(1); const n = note(); report(n); expect(n).not.toMatch(/not back/)
  accept; expect(baseSnapshot()).toBeTruthy()
})
/* THE DAY'S LAST ROW, an item added since: Accept has nothing published after it to stand before, so it goes to the end. The same today
   for 142's own men (engine/slots.ts acceptInput, untouched) */
for (const iid of ['own', 'mix']) it(`11 ${iid} the last row of the published day, an item added since, deleted, a box signed, Undo twice, the button: back whole, below the item; Undo of both: exact`, () => {
  start(); meeting(iid, iid === 'mix' ? MIX : {}); lay(FRI, ['BRIEF', iid]); publish(FRI); four(FRI); const P0 = seen(FRI); item(FRI, 'NEW'); const l1 = list(FRI)
  removeInput(inp(iid)); signBox(FRI); expect(undoN(2)).toEqual(['ok', 'ok']); pressAccept(FRI, iid); const o = order(FRI), l2 = list(FRI)
  const u = undoN(2); report(o, l1, l2, u, order(FRI)); expect(o).toBe(`BRIEF NEW ${iid}`); expect(l2).toEqual(l1); expect(u).toEqual(['ok', 'ok']); expect(diff(seen(FRI), P0)).toEqual([])
})
/* ON THE STANDING ROW ITSELF: a man of 149's in a field no re-make touches */
for (const pub of [true, false]) for (const f of ['p', 'w', 'id', 'pax']) it(`12 ${pub ? 'published' : 'not published'}: Osprey written into the field ${f} of the standing row of 142's own meeting: refused`, () => {
  start(); meeting('own'); lay(FRI, ['BRIEF', 'own', 'TAIL']); if (pub) publish(FRI)
  const one = hand(() => { (day(FRI).ground as any[])[1][f] = f === 'pax' ? [OSPREY] : OSPREY }); report(one, day(FRI).ground[1]); expect([one, named(FRI)]).toEqual([false, false])
})
/* KNOWN, TODAY'S TOO (seed 759 of the two-admin presses): the stored Friday still holds the row the meeting had there; once the meeting
   covers Friday again and reads "taken off", that old row stands as it was written, though it was taken off on Thursday */
for (const iid of ['own', 'mix']) it(`13 KNOWN ${iid}: on Friday, moved to Thursday, an item saved there, HUNTER takes a man out, stretched over both days, taken off by the cross: Friday's old row is back`, () => {
  start(); meeting(iid, iid === 'mix' ? MIX : {}); lay(FRI, ['BRIEF', iid, 'TAIL']); lay(THU, ['BRIEF']); publish(FRI); publish(THU)
  writeInputs(() => re(iid, 'Jul 16')); item(THU, 'NEW'); other(() => { inp(iid).people = inp(iid).people.slice(0, 1) }); writeInputs(() => re(iid, 'Jul 16', 'Jul 17')); const before = [order(THU), order(FRI)]
  cross(THU, iid); const g = (day(FRI).ground as any[]).find(x => x.src === iid); report(before, order(THU), order(FRI), g && [g.who, ...(g.more || [])])
  expect(order(FRI)).toBe(`BRIEF ${iid} TAIL`); expect([g.who, ...(g.more || [])]).toHaveLength(2)
})
it('14 two meetings deleted in one act and brought back by one Undo: the note counts them', () => {
  start(); meeting('mix', MIX); meeting('own'); lay(FRI, ['BRIEF', 'mix', 'own', 'TAIL']); publish(FRI); writeInputs(() => { for (const i of ['mix', 'own']) INPUTS.splice(INPUTS.findIndex((x: any) => x.iid === i), 1) })
  signBox(FRI); expect(undoN(2)).toEqual(['ok', 'ok']); const n = note(); report(n); expect(n).toContain('2 rows are not back on the programme')
  pressAccept(FRI, 'mix'); pressAccept(FRI, 'own'); expect(order(FRI)).toBe('BRIEF mix own TAIL'); expect(list(FRI)).toEqual([])
})

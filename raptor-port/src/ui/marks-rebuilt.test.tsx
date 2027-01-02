// @vitest-environment jsdom
/* [UNPUBLISH-MARKS] (1 Jan 27, the redesign after the first mend failed its read: D4340, D4856). A DAY'S AMENDMENT MARKS, MADE AGAIN.
   A mark says "this differs from the version that is out now" (AM20, D98); a thing nobody changed wears none; an earlier amendment's
   own mark stays (D2618, D2619, D2971, D2974). The marks a day holds are worked out in ONE place from the day as it stands and the
   version that is out (engine/drafts.ts rebaseDayPending); every road ends there: a press on the day, an amendment withdrawn, a
   version loaded, a plan picked, a meeting filed. So the three things these cases hold, for every kind of thing a day has:
     1. made again, the marks of a day edited by hand are the marks it already wears (the rebuild is no coarser than the press);
     2. an amendment put out and withdrawn leaves the marks, the count and the paint as they stood before it went out (D101, AM37c);
     3. an amendment withdrawn leaves the day as if it had never gone out, whatever was done since, with one, two and three out.
   The doors are the app's own (test-support/waiting-doors.ts, ground-load-kit.ts, waiting-kit.ts). */
import { appendFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useMsqWorld } from '../test-support/msq-world'
import { as, friday, intime, note, plainDay, redBox, said, seat, startOver, traffic, useFriday } from '../test-support/waiting-doors'
import { arrow, press, route } from '../test-support/waiting-kit'
import { DAYS } from '../engine/data'
import { DAYTPL_CFG } from '../engine/daytpl'
import { INPUTS } from '../engine/inputs'
import { keyDay } from '../engine/keys'
import { SCHED } from '../engine/publish'
import { posKey } from '../engine/rowids'
import { WAVETPL_CFG, addWaveTpl, delWaveTpl, setWaveTplLine } from '../engine/wavetpl'
import { hideKey } from '../engine/warnhide'
import { remarkDay } from '../state/holderbase'
import { displayedByDay } from '../state/view'
import { blockMenu, cxCommit, dayTplMenu, pickDayTpl, waveMenu } from './board'
import { setDayTplEdit } from './pops'
import { dayHTML, viewDayHTML } from './html'
import { routeFocusOut } from './textedit'
import * as K from '../test-support/ground-load-kit'
const { THU, FRI, amend, card, copyPlan, del, drag, file, go, line, load, pend, plan, plans, pub, redo, save, settle, span, txt, undo, ver } = K

useMsqWorld()
useFriday()

/* ---- the day that goes out: every kind of thing a day holds, each with an id of its own ---- */
const rich = () => {
  const d = friday()
  const jet = (rid: string, p: string, w = '', more: object = {}) => ({ rid, p, w, rmks: '', area: null, atime: null, opts: {}, ...more })
  d.waves = [
    { rid: 'w1', label: 'WAVE 1', night: false, intimes: ['06:00 A', '06:30 B'], traffic: ['RWY 1', 'RWY 2'], formations: [
      { rid: 'f1', cs: 'VL', msn: 'BFM', to: '09:00', ld: '10:00', br: '07:30', rl: '', area: 'WSD 205', atime: '0910-0950',
        aircraft: [jet('j1', 'rocky', '', { rmks: 'LEAD', opts: { bombs: '2' } }), jet('j2', 'pike', 'shaft')] },
      { rid: 'f2', cs: 'RX', msn: 'ACM', to: '09:30', ld: '10:30', br: '', rl: '', aircraft: [jet('j3', 'split')] }] },
    { rid: 'w2', label: 'WAVE 2', night: false, intimes: [], traffic: [], formations: [
      { rid: 'f3', cs: 'KO', msn: 'NAV', to: '13:00', ld: '14:00', br: '', rl: '', aircraft: [jet('j4', 'ignite')] }] }]
  d.dutywaves = [
    { rid: 'b1', label: 'DUTY', rows: [{ rid: 'd1', role: 'SXO', str: '08:00', end: '12:00', id: 'pike', more: ['split', 'ignite'], rmks: '' },
      { rid: 'd2', role: 'OPS', str: '08:00', end: '12:00', id: 'shaft', rmks: '' }] },
    { rid: 'b2', label: 'LATE DUTY', rows: [{ rid: 'd3', role: 'DO', str: '18:00', end: '22:00', id: '', rmks: '' }] }]
  d.sims = { amt: [{ rid: 's1', label: 'AMT 1', str: '08:00', end: '09:00', p: 'pike', w: 'shaft', more: [], rmks: '' },
    { rid: 's2', label: 'AMT 2', str: '08:00', end: '09:00', p: 'split', w: '', rmks: '' }], oft: [] }
  d.notes = [{ rid: 'n1', t: 'NOTE A' }, { rid: 'n2', t: 'NOTE B' }, { rid: 'n3', t: 'NOTE C' }]
  d.ground = [{ rid: 'g1', prog: 'BASE', str: '11:00', end: '16:00', who: '' }, { rid: 'g2', prog: 'STORES', str: '11:00', end: '16:00', who: '' }]
  d.simnotes = 'SIM WORDS'
}
const start = async () => {
  plainDay(); as('saber', 7); (INPUTS as any[]).splice(0)
  for (const d of DAYS as any[]) d.ground = []
  rich(); await settle(); await go(FRI)
}
beforeEach(start)
/* (a wave template a case made for itself goes with the case) */
afterEach(() => { for (const t of [...WAVETPL_CFG]) delWaveTpl(t.id) })

/* ---- the doors ---- */
const p = async (o: Record<string, string>) => { press(o); await settle() }
const mv = async (a: string, b: string) => { arrow(a, b); await settle() }
/** a box of a flying line that saves itself when left: its area, its area time, a jet's typed stores */
const box = async (kind: 'area' | 'atime' | 'bombs', at: string, v: string) => {
  const el = document.createElement('span'); el.setAttribute('contenteditable', 'true'); el.dataset[kind] = at; el.textContent = v
  document.body.append(el); try { routeFocusOut({ target: el } as any) } finally { el.remove() }
  await settle()
}
/** a row's CX button, and the reason given in its window */
const cx = async (o: Record<string, string>, why = 'WX') => { press(o); cxCommit(true, why); await settle() }
/** "+ Wave" and "+ Block": the menu opened, one of its lines pressed. false where the menu has no such line */
const pick = async (open: (a: HTMLElement, di: number) => unknown, sel: string) => {
  const a = document.createElement('button'); document.body.append(a); open(a, FRI)
  const b = document.querySelector<HTMLElement>('.wavemenu ' + sel)
  if (b) b.click()
  a.remove(); document.querySelector('.wavemenu')?.remove(); await settle()
  return !!b
}
const withdraw = async () => {
  await go(FRI); expect(dayHTML(FRI, true), 'the Unpublish button').toContain(`data-unpub="${FRI}"`)
  route({ unpub: String(FRI) }); await settle()
}
/** the next amendment put out; false where the app puts none out (nothing waits, or a time is missing) */
const issue = async () => { const n = (SCHED.als as any[]).length; await amend(FRI); return (SCHED.als as any[]).length > n }
const out = async () => { expect(await issue(), 'the amendment goes out').toBe(true) }
const g = (name: string) => friday().ground.findIndex((r: any) => r.prog === name)
const meeting = () => friday().ground.findIndex((r: any) => r.src && !r.kept)

/* ---- what the day wears ---- */
/** a mark by the place it stands at now; a removal and a new order by their kind alone (their number is only a counter) */
const norm = (k: string) => String(posKey(k, DAYS as any) ?? 'GONE ' + k).replace(/^(del|mov):(\d+)\.\d+\./, '$1:$2.')
  /* (a ground line by its name, a meeting's by R: a meeting that comes or goes moves the places of the rest) */
  .replace(/^(gr?:4\.)(\d+)/, (_m, head, i) => { const r = friday().ground[+i]; return head + (r ? (r.src ? 'R' : r.prog || '-') : i) })
const mine = (b: any) => Object.keys(b || {}).filter(k => keyDay(k) === FRI)
type Book = { waiting: string[]; out: string[]; added: string[] }
const book = (): Book => ({
  waiting: mine(SCHED.pending).map(norm).sort(),
  out: mine(SCHED.changes).map(k => `${norm(k)}=${SCHED.changes[k]}`).sort(),
  added: mine(SCHED.added).map(norm).sort(),
})
/** every marked word and puck on the sheet: w = waiting, a number = gone out in that amendment, o = an older one */
const paint = (issued = false) => {
  const x = document.createElement('div'); x.innerHTML = issued ? viewDayHTML(FRI) : dayHTML(FRI, true)
  return [...x.querySelectorAll<HTMLElement>('[data-aln],[data-alc]')].map(e =>
    `${(e.textContent || '').trim().slice(0, 24) || '□'}:${e.dataset.aln ? 'w' : e.dataset.alc + (e.dataset.alo ? 'o' : '')}`)
    .filter(s => !/^AL\d+( waiting)?:/.test(s))   // (the day's own version labels are no mark on the day)
}
/** the day's marks made again from scratch, read, and the day's own put back as they were */
const rebuilt = () => {
  const keep = [SCHED.pending, SCHED.changes, SCHED.added].map(b => JSON.stringify(b))
  remarkDay(FRI)
  const now = { book: book(), paint: paint() }
  ;[SCHED.pending, SCHED.changes, SCHED.added].forEach((b: any, i) => { for (const k of Object.keys(b)) delete b[k]; Object.assign(b, JSON.parse(keep[i]!)) })
  return now
}
const seen = () => ({ book: book(), paint: paint(), count: pend(FRI), lines: said().length })
/** kept beside the run when asked (MARKS_RECORD=<file>): what each case showed, to lay one build of the app beside another */
const record = (name: string, o: object) => { const f = process.env.MARKS_RECORD; if (f) appendFileSync(f, JSON.stringify({ name, ...o }) + '\n') }

/* ---- one change, of every kind ---- */
type Step = () => Promise<unknown>
const ONE: Record<string, Step | [Step, Step]> = {
  // overall notes
  'a note added': () => note(3, 'NOTE D'),
  'the first note taken off': () => note(0, null),
  'a middle note taken off': () => note(1, null),
  'the last note taken off': () => note(2, null),
  'a note changed': () => note(1, 'NEW WORDS'),
  'a note changed and put back': async () => { await note(1, 'NEW WORDS'); await note(1, 'NOTE B') },
  'a note moved': () => mv('mv:n.4.0', 'mv:n.4.1'),
  'a note moved and changed': async () => { await mv('mv:n.4.0', 'mv:n.4.1'); await note(1, 'NOTE A2') },
  'a note moved and moved back': async () => { await mv('mv:n.4.0', 'mv:n.4.1'); await mv('mv:n.4.0', 'mv:n.4.1') },
  'the first note taken off, the next changed': async () => { await note(0, null); await note(0, 'NOTE B2') },
  'the first note taken off, the next changed and put back': async () => { await note(0, null); await note(0, 'X'); await note(0, 'NOTE B') },
  'a note added and taken off again': async () => { await note(3, 'NOTE D'); await note(3, null) },
  'a note added, the first taken off': async () => { await note(3, 'NOTE D'); await note(0, null) },
  'a note added and the new one moved up': async () => { await note(3, 'NOTE D'); await mv('mv:n.4.2', 'mv:n.4.3') },
  // waves
  'a wave added': () => pick(waveMenu, '[data-wmkind=""]'),
  'a standby wave added': () => pick(waveMenu, '[data-wmkind]:not([data-wmkind=""])'),
  'a wave added from a template': [async () => { const t = addWaveTpl('Pairs', 'fly')!; setWaveTplLine(t.id, 0, 'cs', 'TP'); setWaveTplLine(t.id, 0, 'msn', 'BFM'); setWaveTplLine(t.id, 0, 'to', '14:00'); setWaveTplLine(t.id, 0, 'ld', '15:00') }, () => pick(waveMenu, '[data-wmtpl]')],
  'a wave taken off': () => p({ gdel: '4.1' }),
  'a wave taken off and another added in its place': async () => { await p({ gdel: '4.1' }); await pick(waveMenu, '[data-wmkind=""]') },
  'a wave taken off, another added and a line typed on it': async () => { await p({ gdel: '4.1' }); await pick(waveMenu, '[data-wmkind=""]'); await txt('ff:4.1.0.cs', 'NEW'); await txt('ff:4.1.0.to', '11:00'); await txt('ff:4.1.0.ld', '12:00'); await seat('4.1.0.0.p', 'ignite') },
  'a wave title changed': () => txt('wl:4.0', 'FIRST WAVE'),
  'a wave title changed and put back': async () => { await txt('wl:4.0', 'FIRST WAVE'); await txt('wl:4.0', 'WAVE 1') },
  'a wave moved': () => mv('mv:w.4.0', 'mv:w.4.1'),
  'a wave moved and its title changed': async () => { await mv('mv:w.4.0', 'mv:w.4.1'); await txt('wl:4.1', 'FIRST WAVE') },
  'an in-time added': () => intime(2, '07:00 C'),
  'an in-time changed': () => intime(0, '06:10 A'),
  'an in-time taken off': () => intime(0, null),
  'an in-time moved': () => mv('mv:it.4.0.0', 'mv:it.4.0.1'),
  'a traffic line added': () => traffic(2, 'RWY 3'),
  'a traffic line changed': () => traffic(0, 'RWY 9'),
  'a traffic line taken off': () => traffic(0, null),
  // lines
  'a line added': () => p({ gline: '4.0' }),
  'a line added and filled': async () => { await p({ gline: '4.0' }); await txt('ff:4.0.2.cs', 'NEW'); await txt('ff:4.0.2.to', '11:00'); await txt('ff:4.0.2.ld', '12:00'); await seat('4.0.2.0.p', 'ignite') },
  'a line added, a box typed and emptied again': async () => { await p({ gline: '4.0' }); await txt('ff:4.0.2.msn', 'X'); await txt('ff:4.0.2.msn', '') },
  /* what a person presses on a row that is itself new: each is theirs, and is marked (a CX, a red box, a Flies tick); MAIN or SPARE is
     what the row is, not a box on it */
  'a line added, its jet cancelled': async () => { await p({ gline: '4.0' }); await cx({ lcx: '4.0.2.0' }) },
  'a line added, its jet given a red box': async () => { await p({ gline: '4.0' }); await p({ lflag: '4.0.2.0' }) },
  'a wave added, its line cancelled': async () => { await pick(waveMenu, '[data-wmkind=""]'); await cx({ lcx: '4.2.0.0' }) },
  'a standby wave added, a row ticked to fly': async () => { await pick(waveMenu, '[data-wmkind]:not([data-wmkind=""])'); route({ safly: '4.2.0.0' }); await settle() },
  'a standby wave added, a row flipped MAIN to SPARE': async () => { await pick(waveMenu, '[data-wmkind]:not([data-wmkind=""])'); route({ sarole: '4.2.0.0' }); await settle() },
  'an empty duty block added, a row on it given a red box': async () => { await pick(blockMenu, '[data-blktpl=""]'); if (!friday().dutywaves[2].rows.length) await p({ dradd: '4.2' }); await p({ drflag: '4.2.0' }) },
  'a line taken off': () => p({ ldel: '4.0.1.0' }),
  'a callsign changed': () => txt('ff:4.0.0.cs', 'VX'),
  'a take-off changed': () => txt('ff:4.0.0.to', '09:20'),
  'a take-off changed and put back': async () => { await txt('ff:4.0.0.to', '09:20'); await txt('ff:4.0.0.to', '09:00') },
  'a line moved': () => mv('mv:ac.4.0.0.0', 'mv:ac.4.0.1.0'),
  'a line moved and its take-off changed': async () => { await mv('mv:ac.4.0.0.0', 'mv:ac.4.0.1.0'); await txt('ff:4.0.1.to', '09:20') },
  'a line given a red box': () => p({ lflag: '4.0.0.0' }),
  'a line cancelled': () => cx({ lcx: '4.0.1.0' }),
  // jets, seats, remarks, stores
  'a jet added': () => p({ lac: '4.0.0' }),
  'a jet added and crewed': async () => { await p({ lac: '4.0.0' }); await seat('4.0.0.2.p', 'ignite') },
  'a jet taken off': () => p({ ldel: '4.0.0.1' }),
  'a jet added and taken off again': async () => { await p({ lac: '4.0.0' }); await p({ ldel: '4.0.0.2' }) },
  'a jet moved': () => mv('mv:ac.4.0.0.0', 'mv:ac.4.0.0.1'),
  'a jet moved and its seat changed': async () => { await mv('mv:ac.4.0.0.0', 'mv:ac.4.0.0.1'); await seat('4.0.0.1.w', 'ignite') },
  'a seat changed': () => seat('4.0.0.0.w', 'ignite'),
  'a seat emptied': () => seat('4.0.0.0.p', ''),
  'a seat emptied and filled as it was': async () => { await seat('4.0.0.0.p', ''); await seat('4.0.0.0.p', 'rocky') },
  'a remark changed': () => txt('fr:4.0.0.0', 'TWO'),
  'a remark taken off': () => txt('fr:4.0.0.0', ''),
  'stores changed': () => box('bombs', '4.0.0.0', '4'),
  'stores taken off': () => box('bombs', '4.0.0.0', ''),
  // a line's area and area time
  'an area changed': () => box('area', '4.0.0', 'WSD 300'),
  'an area time changed': () => box('atime', '4.0.0', '1000-1030'),
  'an area changed and put back': async () => { await box('area', '4.0.0', 'WSD 300'); await box('area', '4.0.0', 'WSD 205') },
  'an area taken off': () => box('area', '4.0.0', ''),
  'an area given to a line that had none': () => box('area', '4.0.1', 'NORTH'),
  'an area changed, then a jet added': async () => { await box('area', '4.0.0', 'WSD 300'); await p({ lac: '4.0.0' }) },
  'a jet added, the area changed and put back': async () => { await p({ lac: '4.0.0' }); await box('area', '4.0.0', 'WSD 300'); await box('area', '4.0.0', 'WSD 205') },
  'a jet taken off, the area time changed and put back': async () => { await p({ ldel: '4.0.0.1' }); await box('atime', '4.0.0', '1000-1030'); await box('atime', '4.0.0', '0910-0950') },
  // duties
  'an empty duty block added': () => pick(blockMenu, '[data-blktpl=""]'),
  'a duty block added from a template': () => pick(blockMenu, '[data-blktpl]:not([data-blktpl=""])'),
  'a duty block taken off': () => p({ dwdel: '4.1' }),
  'a duty block title changed': () => txt('dl:4.0', 'DESKS'),
  'a duty row added': () => p({ dradd: '4.0' }),
  'a duty row added and filled': async () => { await p({ dradd: '4.0' }); await txt('dr:4.0.2.role', 'DO'); await txt('dr:4.0.2.str', '13:00'); await txt('dr:4.0.2.end', '15:00'); await seat('d:4.0.2', 'rocky') },
  'a duty row taken off': () => p({ drdel: '4.0.0' }),
  'a duty row added and taken off again': async () => { await p({ dradd: '4.0' }); await p({ drdel: '4.0.2' }) },
  'a duty row moved': () => mv('mv:d.4.0.0', 'mv:d.4.0.1'),
  'a duty row moved and its time changed': async () => { await mv('mv:d.4.0.0', 'mv:d.4.0.1'); await txt('dr:4.0.1.str', '08:30') },
  'a duty man changed': () => seat('d:4.0.1', 'rocky'),
  'a duty man taken off': () => seat('d:4.0.0', ''),
  'a duty extra taken off': () => seat('d:4.0.0.x0', ''),
  'the last duty extra taken off': () => seat('d:4.0.0.x1', ''),
  'the last duty extra taken off, an empty place before him': [async () => { friday().dutywaves[1].rows[0].more = ['', 'ignite']; await settle() }, () => seat('d:4.1.0.x1', '')],
  'a duty time changed': () => txt('dr:4.0.0.str', '08:30'),
  'a duty remark typed': () => txt('dr:4.0.0.rmks', 'BRING KIT'),
  'a duty extra put on': () => seat('d:4.0.1.x0', 'rocky'),
  'a duty given a red box': () => p({ drflag: '4.0.0' }),
  'a duty cancelled': () => cx({ drcx: '4.0.1' }),
  // sims
  'a sim row added': () => p({ sradd: '4.amt' }),
  'an AMT block added': () => p({ sblkadd: '4' }),
  'a sim row taken off': () => p({ srdel: '4.amt.0' }),
  'a sim row moved': () => mv('mv:s.4.amt.0', 'mv:s.4.amt.1'),
  'a sim seat emptied': () => seat('s:4.amt.0.w', ''),
  'a sim seat changed': () => seat('s:4.amt.1.w', 'ignite'),
  'a sim time changed': () => txt('sr:4.amt.0.str', '08:10'),
  'a sim given a red box': () => p({ srflag: '4.amt.0' }),
  // the Common Programme
  'a Common row added': () => p({ padd: '4' }),
  'a Common row added and filled': async () => { await p({ padd: '4' }); await txt('ap:4.4.prog', 'TALK'); await txt('ap:4.4.str', '12:00'); await txt('ap:4.4.end', '13:00') },
  'a Common row taken off': () => p({ pdel: '4.1' }),
  'a Common row moved': () => mv('mv:p.4.0', 'mv:p.4.1'),
  'a Common row moved and its time changed': async () => { await mv('mv:p.4.0', 'mv:p.4.1'); await txt('ap:4.1.str', '06:10') },
  'a man put on a Common row': () => seat('a:4.1.0', 'pike'),
  'a man taken off a Common row': () => seat('a:4.0.0', ''),
  'ALL AVAIL put on a Common row': () => seat('a:4.1.0', 'allavail'),
  'a Common time changed': () => txt('ap:4.1.str', '07:10'),
  'a Common row made information only': () => p({ pinfo: '4.1' }),
  'a Common row given a red box': () => p({ pflag: '4.1' }),
  'a Common row cancelled': () => cx({ pcx: '4.1' }),
  // the Ground Programme, typed lines
  'a ground line added and typed': () => line(FRI, 'FOD', '12:00'),
  'a ground line added, left empty': () => p({ gradd: '4' }),
  'a ground line taken off': () => p({ grdel: '4.1' }),
  'a ground line added and taken off again': async () => { await line(FRI, 'FOD', '12:00'); await p({ grdel: `4.${g('FOD')}` }) },
  'a ground line moved': () => drag(FRI, 'STORES', 'BASE'),
  'a ground line moved and its remark typed': async () => { await drag(FRI, 'STORES', 'BASE'); await txt(`gr:4.${g('STORES')}.rmks`, 'ROOM 2') },
  'a ground time changed': () => txt('gr:4.0.end', '15:00'),
  'a ground time changed and put back': async () => { await txt('gr:4.0.end', '15:00'); await txt('gr:4.0.end', '16:00') },
  'a man put on a ground line': () => seat('g:4.0', 'pike'),
  'two men put on a ground line': async () => { await seat('g:4.0', 'pike'); await seat('g:4.0.x0', 'shaft') },
  'a ground line made information only': () => p({ grinfo: '4.0' }),
  'a ground line given a red box': () => p({ grflag: '4.0' }),
  // inputs
  'a meeting filed for one person': () => file(['pike'], FRI),
  'a meeting filed for several': () => file(['pike', 'shaft'], FRI),
  'a meeting filed for ALL AVAIL': () => file(['allavail'], FRI),
  'a meeting filed for a person and ALL AVAIL': () => file(['pike', 'allavail'], FRI),
  'a meeting for ALL AVAIL: a new time': [() => file(['allavail'], FRI), () => save({ sTime: '09:15' })],
  'a meeting: a person added': [() => file(['pike'], FRI), () => save({}, 'Review', ['pike', 'shaft'])],
  'a meeting: the first of three people taken out': [() => file(['pike', 'shaft', 'split'], FRI), () => save({}, 'Review', ['shaft', 'split'])],
  'a meeting: a new time': [() => file(['pike'], FRI), () => save({ sTime: '09:15' })],
  'a meeting: a remark': [() => file(['pike'], FRI), () => save({ remarks: 'bring kit' })],
  'a meeting: its start typed on the row': [() => file(['pike'], FRI), () => txt(`gr:4.${meeting()}.str`, '08:30')],
  'a meeting rejected': [() => file(['pike'], FRI), () => card('x', FRI)],
  'a meeting rejected and accepted again': [() => file(['pike'], FRI), async () => { await card('x', FRI); await card('g', FRI) }],
  'a meeting put under Unavailable': [() => file(['pike'], FRI), () => card('u', FRI)],
  'a meeting moved to Thursday': [() => file(['pike'], FRI), async () => { await span(THU); await go(FRI) }],
  'a meeting deleted': [() => file(['pike'], FRI), () => del()],
  'a meeting given a red box': [() => file(['pike'], FRI), () => redBox()],
  // a warning hidden: it is counted, and no box is marked by it
  'a warning hidden': async () => { const w = displayedByDay(FRI).warns.find((x: any) => x.who.includes('split')); route({ woff: '4.0', wkey: hideKey(w) }); await settle() },
  // a section's notes
  'the sims note changed': () => txt('sn:4', 'NEW SIM WORDS'),
  'the sims note made public': async () => { route({ notepub: 'sn:4' }); await settle() },
}

describe('one change on a published day', () => {
  for (const [name, how] of Object.entries(ONE)) it(name, async (ctx) => {
    const [setup, edit] = Array.isArray(how) ? how : [async () => {}, how]
    await setup(); await pub(FRI)
    /* the screen has no such button here (this world keeps no wave template; a meeting has no "Unavailable" button): shown as
       skipped, never as passed */
    if ((await edit()) === false) return ctx.skip()
    const hand = seen(), again = rebuilt()
    let withdrawn: ReturnType<typeof seen> | null = null, first: string[] | null = null, second: string[] | null = null
    if (await issue()) {
      first = paint(true)
      await withdraw(); withdrawn = seen()
      if (await issue()) second = paint(true)
    }
    record(name, { hand, again, withdrawn, first, second })
    expect.soft(again, 'made again, the marks are the ones the presses made').toEqual({ book: hand.book, paint: hand.paint })
    if (withdrawn) expect.soft(withdrawn, 'put out and withdrawn, the day stands as before it went out').toEqual(hand)
    if (second) expect.soft(second, 'out again, the amendment marks what it marked the first time').toEqual(first)
  })
})

/* ---- the marks themselves, said outright: what the rule gives, whoever works it out ---- */
describe('the marks a change leaves, said outright', () => {
  const none: Book = { waiting: [], out: [], added: [] }
  const SAID: Record<string, [Step, Book, string[]]> = {
    'a note taken off: one removal, and no note that stays is marked': [() => note(0, null), { ...none, waiting: ['del:4.note'] }, []],
    'two notes swapped: one new order, and neither note is marked': [() => mv('mv:n.4.0', 'mv:n.4.1'), { ...none, waiting: ['mov:4.note'] }, []],
    'two notes swapped and swapped back: nothing': [async () => { await mv('mv:n.4.0', 'mv:n.4.1'); await mv('mv:n.4.0', 'mv:n.4.1') }, none, []],
    'a note typed back after the one above it was taken off: the removal alone': [async () => { await note(0, null); await note(0, 'X'); await note(0, 'NOTE B') }, { ...none, waiting: ['del:4.note'] }, []],
    'a jet added to a line: the jet, and not the line\u2019s area or area time': [() => p({ lac: '4.0.0' }), { ...none, waiting: ['fr:4.0.0.2'], added: ['fr:4.0.0.2'] }, ['\u25a1:w']],
    'a jet taken off a line: one removal': [() => p({ ldel: '4.0.0.1' }), { ...none, waiting: ['del:4.line'] }, []],
    'an area typed back after a jet was added: the jet alone': [async () => { await p({ lac: '4.0.0' }); await box('area', '4.0.0', 'WSD 300'); await box('area', '4.0.0', 'WSD 205') }, { ...none, waiting: ['fr:4.0.0.2'], added: ['fr:4.0.0.2'] }, ['\u25a1:w']],
    'a line added and left empty: its name box, and no empty box or seat beside it': [() => p({ gline: '4.0' }), { ...none, waiting: ['ff:4.0.2.cs'], added: ['ff:4.0.2.cs'] }, ['\u25a1:w']],
    'a line added, a box typed and emptied again: its name box alone': [async () => { await p({ gline: '4.0' }); await txt('ff:4.0.2.msn', 'X'); await txt('ff:4.0.2.msn', '') }, { ...none, waiting: ['ff:4.0.2.cs'], added: ['ff:4.0.2.cs'] }, ['\u25a1:w']],
    'a wave taken off and another added in its place: one removal and the new title, nothing on its empty line': [async () => { await p({ gdel: '4.1' }); await pick(waveMenu, '[data-wmkind=""]') }, { ...none, waiting: ['del:4.wave', 'wl:4.1'], added: ['wl:4.1'] }, ['WAVE 2:w']],
    /* on a row that is itself new, what a person presses is marked as theirs: a CX, a red box, a Flies tick. What the row is made with is not */
    'a line added and its jet cancelled: the line\u2019s name box and the cancelled jet': [async () => { await p({ gline: '4.0' }); await cx({ lcx: '4.0.2.0' }) }, { ...none, waiting: ['ff:4.0.2.cs', 'fr:4.0.2.0'], added: ['ff:4.0.2.cs'] }, ['\u25a1:w', '\u25a1:w']],
    'a line added and its jet given a red box: the same two': [async () => { await p({ gline: '4.0' }); await p({ lflag: '4.0.2.0' }) }, { ...none, waiting: ['ff:4.0.2.cs', 'fr:4.0.2.0'], added: ['ff:4.0.2.cs'] }, ['\u25a1:w', '\u25a1:w']],
    'a standby wave added: its title and the words its lines came with, and no empty box': [() => pick(waveMenu, '[data-wmkind]:not([data-wmkind=""])'), { ...none, waiting: ['ff:4.2.0.cs', 'ff:4.2.0.ld', 'ff:4.2.0.msn', 'ff:4.2.0.to', 'ff:4.2.1.cs', 'ff:4.2.1.ld', 'ff:4.2.1.msn', 'ff:4.2.1.to', 'wl:4.2'], added: ['wl:4.2'] }, ['SC:w', 'SC:w', 'AM:w', '07:00:w', '13:00:w', 'SC:w', 'PM:w', '13:00:w', '19:00:w']],
    'a standby wave added and a row ticked to fly: the tick as well': [async () => { await pick(waveMenu, '[data-wmkind]:not([data-wmkind=""])'); route({ safly: '4.2.0.0' }); await settle() }, { ...none, waiting: [...['ff:4.2.0.cs', 'ff:4.2.0.ld', 'ff:4.2.0.msn', 'ff:4.2.0.to', 'ff:4.2.1.cs', 'ff:4.2.1.ld', 'ff:4.2.1.msn', 'ff:4.2.1.to', 'wl:4.2'], 'fr:4.2.0.0'].sort(), added: ['wl:4.2'] }, ['SC:w', 'SC:w', 'AM:w', '07:00:w', '13:00:w', '\u25a1:w', 'SC:w', 'PM:w', '13:00:w', '19:00:w']],
    'a standby wave added and a row flipped to SPARE: what the row is, not a box on it \u2014 no mark of its own': [async () => { await pick(waveMenu, '[data-wmkind]:not([data-wmkind=""])'); route({ sarole: '4.2.0.0' }); await settle() }, { ...none, waiting: ['ff:4.2.0.cs', 'ff:4.2.0.ld', 'ff:4.2.0.msn', 'ff:4.2.0.to', 'ff:4.2.1.cs', 'ff:4.2.1.ld', 'ff:4.2.1.msn', 'ff:4.2.1.to', 'wl:4.2'], added: ['wl:4.2'] }, ['SC:w', 'SC:w', 'AM:w', '07:00:w', '13:00:w', 'SC:w', 'PM:w', '13:00:w', '19:00:w']],
    'a duty row added and left empty: its name box': [() => p({ dradd: '4.0' }), { ...none, waiting: ['dr:4.0.2.role'], added: ['dr:4.0.2.role'] }, ['\u25a1:w']],
    'a ground line added and typed: the three boxes typed, and no empty one': [() => line(FRI, 'FOD', '12:00'), { ...none, waiting: ['gr:4.FOD.end', 'gr:4.FOD.prog', 'gr:4.FOD.str'], added: ['gr:4.FOD.prog'] }, ['FOD:w', '12:00:w', '16:00:w']],
    'a meeting filed for two: one mark, on its name': [() => file(['pike', 'shaft'], FRI), { ...none, waiting: ['gr:4.R.prog'], added: ['gr:4.R.prog'] }, ['REVIEW:w']],
  }
  for (const [name, [edit, wears, shows]] of Object.entries(SAID)) it(name, async () => {
    await pub(FRI); await edit()
    expect.soft([book(), paint()], 'after the presses').toEqual([wears, shows])
    remarkDay(FRI); expect.soft([book(), paint()], 'made again').toEqual([wears, shows])
    const waits = wears.waiting.length > 0
    expect(await issue(), 'an amendment goes out exactly where something waits').toBe(waits)
    if (waits) { await withdraw(); expect.soft([book(), paint()], 'put out and withdrawn').toEqual([wears, shows]) }
  })
  /* (ui/al-emptied.test.tsx, the fix list's item 7, holds the press; this holds the working-out from the two documents) */
  it('a desk that went out with an empty place and then a man: the man taken off, one place is marked, his', async () => {
    friday().dutywaves[1].rows[0].more = ['', 'ignite']; await settle()
    await pub(FRI); await seat('d:4.1.0.x1', '')
    const wears = { ...none, waiting: ['d:4.1.0.x1'] }
    expect.soft(book(), 'after the press').toEqual(wears)
    remarkDay(FRI); expect.soft(book(), 'made again').toEqual(wears)
    await out(); await withdraw(); expect.soft(book(), 'put out and withdrawn').toEqual(wears)
  })
})

/* ---- an amendment withdrawn leaves the day as if it had never gone out ---- */
const OUT = 'the amendment goes out'
type Run = (Step | typeof OUT)[]
const B2 = () => note(1, 'NOTE B2'), AOFF = () => note(0, null), SWAP = () => mv('mv:n.4.0', 'mv:n.4.1')
const AREA = (v = 'WSD 300') => () => box('area', '4.0.0', v), ATIME = (v = '1000-1030') => () => box('atime', '4.0.0', v)
const JET = () => p({ lac: '4.0.0' }), JETOFF = () => p({ ldel: '4.0.0.1' })
const MANY: Record<string, [Run, number]> = {
  // notes, over one, two and three amendments
  'AL1 changed a note, AL2 took the first off; AL2 withdrawn': [[B2, OUT, AOFF, OUT], 1],
  'AL1 took the first note off; the next changed since; AL1 withdrawn': [[AOFF, OUT, () => note(0, 'NOTE B2')], 1],
  'AL1 took the first note off, AL2 changed the next; both withdrawn': [[AOFF, OUT, () => note(0, 'NOTE B2'), OUT], 2],
  'AL1 changed a note, AL2 swapped two, AL3 took one off; AL3 withdrawn': [[B2, OUT, SWAP, OUT, () => note(2, null), OUT], 1],
  'AL1 changed a note, AL2 swapped two, AL3 took one off; AL3 and AL2 withdrawn': [[B2, OUT, SWAP, OUT, () => note(2, null), OUT], 2],
  'AL1 changed a note, AL2 swapped two, AL3 took one off; all three withdrawn': [[B2, OUT, SWAP, OUT, () => note(2, null), OUT], 3],
  'AL1 swapped two notes; swapped back since; AL1 withdrawn': [[SWAP, OUT, SWAP], 1],
  'AL1 added a note, AL2 took the first off; a note changed since; AL2 withdrawn': [[() => note(3, 'NOTE D'), OUT, AOFF, OUT, () => note(1, 'NOTE C2')], 1],
  'AL1 added a note; it is taken off since; AL1 withdrawn': [[() => note(3, 'NOTE D'), OUT, () => note(3, null)], 1],
  // a line's area and its jets
  'AL1 changed the area and its time, AL2 added a jet; AL2 withdrawn': [[AREA(), ATIME(), OUT, JET, () => seat('4.0.0.2.p', 'ignite'), OUT], 1],
  'AL1 added a jet, AL2 changed the area; AL2 withdrawn': [[JET, OUT, AREA(), OUT], 1],
  'AL1 added a jet; the area changed since; AL1 withdrawn': [[JET, OUT, AREA()], 1],
  'AL1 took a jet off, AL2 changed the area time; the area time put back since; AL2 withdrawn': [[JETOFF, OUT, ATIME(), OUT, ATIME('0910-0950')], 1],
  'AL1 changed the area; a jet taken off since; AL1 withdrawn': [[AREA(), OUT, JETOFF], 1],
  'AL1 changed the area, AL2 put it back; AL2 withdrawn': [[AREA(), OUT, AREA('WSD 205'), OUT], 1],
  // rows made by hand, and what is typed on them
  'AL1 added a line, AL2 typed its callsign; AL2 withdrawn': [[() => p({ gline: '4.0' }), OUT, () => txt('ff:4.0.2.cs', 'NEW'), OUT], 1],
  'AL1 added a line, AL2 typed its callsign; both withdrawn': [[() => p({ gline: '4.0' }), OUT, () => txt('ff:4.0.2.cs', 'NEW'), OUT], 2],
  'AL1 added a jet; crewed since; AL1 withdrawn': [[JET, OUT, () => seat('4.0.0.2.p', 'ignite')], 1],
  'AL1 added a duty row, AL2 took another off; AL2 withdrawn': [[() => p({ dradd: '4.0' }), OUT, () => p({ drdel: '4.0.0' }), OUT], 1],
  'AL1 added a sim row; its seat filled since; AL1 withdrawn': [[() => p({ sradd: '4.amt' }), OUT, () => seat('s:4.amt.2.p', 'rocky')], 1],
  'AL1 added a Common row, AL2 moved two others; AL2 withdrawn': [[() => p({ padd: '4' }), OUT, () => mv('mv:p.4.0', 'mv:p.4.1'), OUT], 1],
  'AL1 added a ground line, AL2 changed its time; AL2 withdrawn': [[() => line(FRI, 'FOD', '12:00'), OUT, () => txt(`gr:4.${g('FOD')}.end`, '15:00'), OUT], 1],
  'AL1 added a ground line; it is taken off since; AL1 withdrawn': [[() => line(FRI, 'FOD', '12:00'), OUT, () => p({ grdel: `4.${g('FOD')}` })], 1],
  'AL1 added a wave, AL2 a line on it; AL2 withdrawn': [[() => pick(waveMenu, '[data-wmkind=""]'), OUT, () => p({ gline: '4.2' }), OUT], 1],
  // things changed, moved, taken off, and changed again
  'AL1 changed a take-off, AL2 changed it again; AL2 withdrawn': [[() => txt('ff:4.0.0.to', '09:20'), OUT, () => txt('ff:4.0.0.to', '09:40'), OUT], 1],
  'AL1 changed a take-off, AL2 put it back; AL2 withdrawn': [[() => txt('ff:4.0.0.to', '09:20'), OUT, () => txt('ff:4.0.0.to', '09:00'), OUT], 1],
  'AL1 changed a take-off; put back since; AL1 withdrawn': [[() => txt('ff:4.0.0.to', '09:20'), OUT, () => txt('ff:4.0.0.to', '09:00')], 1],
  'AL1 emptied a seat, AL2 moved its jet; AL2 withdrawn': [[() => seat('4.0.0.0.p', ''), OUT, () => mv('mv:ac.4.0.0.0', 'mv:ac.4.0.0.1'), OUT], 1],
  'AL1 emptied a seat, AL2 took the other jet off; AL2 withdrawn': [[() => seat('4.0.0.0.p', ''), OUT, JETOFF, OUT], 1],
  'AL1 moved a line, AL2 changed its callsign, AL3 took the other line off; AL3 and AL2 withdrawn': [[() => mv('mv:ac.4.0.0.0', 'mv:ac.4.0.1.0'), OUT, () => txt('ff:4.0.1.cs', 'VX'), OUT, () => p({ ldel: '4.0.0.0' }), OUT], 2],
  'AL1 took a duty extra off, AL2 the duty man; AL2 withdrawn': [[() => seat('d:4.0.0.x0', ''), OUT, () => seat('d:4.0.0', ''), OUT], 1],
  'AL1 took a duty row off; another moved since; AL1 withdrawn': [[() => p({ drdel: '4.0.0' }), OUT, () => txt('dr:4.0.0.str', '08:30')], 1],
  'AL1 took a man off a Common row, AL2 put another on; AL2 withdrawn': [[() => seat('a:4.0.0', ''), OUT, () => seat('a:4.1.0', 'pike'), OUT], 1],
  'AL1 changed traffic, AL2 an in-time, AL3 the title; AL3 and AL2 withdrawn': [[() => traffic(0, 'RWY 9'), OUT, () => intime(0, '06:10 A'), OUT, () => txt('wl:4.0', 'FIRST WAVE'), OUT], 2],
  'AL1 moved a ground line, AL2 typed its remark; AL2 withdrawn': [[() => drag(FRI, 'STORES', 'BASE'), OUT, () => txt(`gr:4.${g('STORES')}.rmks`, 'ROOM 2'), OUT], 1],
  'AL1 moved a ground line; moved back since; AL1 withdrawn': [[() => drag(FRI, 'STORES', 'BASE'), OUT, () => drag(FRI, 'BASE', 'STORES')], 1],
  'AL1 cancelled a Common row and gave another a red box, AL2 made one information only; AL2 withdrawn': [[() => cx({ pcx: '4.1' }), () => p({ pflag: '4.2' }), OUT, () => p({ pinfo: '4.3' }), OUT], 1],
  'AL1 made the sims note public, AL2 changed its words; AL2 withdrawn': [[async () => { route({ notepub: 'sn:4' }); await settle() }, OUT, () => txt('sn:4', 'NEW SIM WORDS'), OUT], 1],
  // inputs
  'AL1 filed a meeting, AL2 added a person; AL2 withdrawn': [[() => file(['pike'], FRI), OUT, () => save({}, 'Review', ['pike', 'shaft']), OUT], 1],
  'AL1 filed a meeting; a note taken off since; AL1 withdrawn': [[() => file(['pike'], FRI), OUT, AOFF], 1],
  'AL1 took a note off; a meeting filed since; AL1 withdrawn': [[AOFF, OUT, () => file(['pike'], FRI)], 1],
  'AL1 added a jet; a meeting filed since; AL1 withdrawn': [[JET, OUT, () => file(['pike'], FRI)], 1],
}
describe('an amendment withdrawn leaves the day as if it had never gone out', () => {
  for (const [name, [run, back]] of Object.entries(MANY)) it(name, async () => {
    /* the same presses, the last `back` amendments never put out */
    const kept = run.filter(s => s === OUT).length - back
    const play = async (all: boolean) => {
      let n = 0
      await pub(FRI)
      for (const s of run) { if (s !== OUT) await s(); else if (all || n++ < kept) await out() }
    }
    await play(false); const never = seen(), neverAgain = rebuilt()
    startOver(); await start()
    await play(true)
    for (let i = 0; i < back; i++) await withdraw()
    const now = seen()
    record(name, { never, neverAgain, now })
    expect.soft(neverAgain, 'made again, the marks are the ones the presses made').toEqual({ book: never.book, paint: never.paint })
    expect.soft(now).toEqual(never)
  })
})

/* ---- the other roads to the same body ---- */
describe('the other roads make the same marks', () => {
  const edits: Step[] = [AOFF, () => note(0, 'NOTE B2'), JET, () => p({ dradd: '4.0' }), () => line(FRI, 'FOD', '12:00'), () => seat('4.0.1.0.p', ''), () => mv('mv:p.4.0', 'mv:p.4.1')]
  /** AL1 out with one change, then one of each kind waiting */
  const busy = async () => { await pub(FRI); await txt('ff:4.0.0.to', '09:20'); await out(); for (const e of edits) await e() }
  const marks = () => ({ book: book(), paint: paint() })

  it('a meeting filed on the day, re-timed and deleted: the marks of everything else stand', async () => {
    await busy(); const was = seen()
    const withIt = { waiting: [...was.book.waiting, 'gr:4.R.prog'].sort(), out: was.book.out, added: [...was.book.added, 'gr:4.R.prog'].sort() }
    await file(['pike'], FRI); expect.soft(book(), 'filed').toEqual(withIt)
    await save({ sTime: '09:15' }); expect.soft(book(), 're-timed').toEqual(withIt)
    await del(); expect.soft(seen(), 'deleted again').toEqual(was)
  })
  it('a copy of the plan, and a pick of the other plan and back: the marks stand', async () => {
    await busy(); const was = seen()
    const b = await copyPlan(FRI), a = plans(FRI).find(x => x !== b)!
    expect.soft(seen(), 'copied').toEqual(was)
    await plan(FRI, a); expect.soft(seen(), 'the first plan picked').toEqual(was)
    await plan(FRI, b); expect.soft(seen(), 'the copy picked again').toEqual(was)
  })
  it('the version that is out loaded: nothing waits and its own marks stand; Undo of the load puts the waiting ones back', async () => {
    await busy(); const was = seen()
    await out(); const issued = marks()
    await undo(); expect.soft(seen(), 'Undo of the amendment').toEqual(was)
    await redo(); expect.soft(marks(), 'Redo').toEqual(issued)
    await txt('ff:4.0.0.cs', 'VX'); await note(0, null)
    const edited = seen()
    await load(FRI, ver(FRI)); expect.soft({ ...marks(), count: pend(FRI) }, 'loaded').toEqual({ ...issued, count: 0 })
    await undo(); expect.soft(seen(), 'Undo of the load').toEqual(edited)
  })
  it('an older version loaded: only what differs from the version that is out waits; that one loaded again, nothing', async () => {
    await pub(FRI); const orig = ver(FRI)
    for (const e of [AOFF, JET, () => p({ dradd: '4.0' })]) await e()
    await out(); const issued = marks()
    await load(FRI, orig)
    const older = seen()
    expect.soft(rebuilt(), 'made again, the same').toEqual({ book: older.book, paint: older.paint })
    /* the Original has NOTE A, a jet less and a duty row less than AL1: the note came, a line and a duty row went */
    expect.soft(older.book, 'the Original on the working copy').toEqual({ waiting: ['del:4.duty', 'del:4.line', 'dn:4.0'], out: ['del:4.note=1'], added: ['dn:4.0'] })
    expect.soft(older.paint, 'one note is marked, the one that came back').toEqual(['NOTE A:w'])
    await load(FRI, ver(FRI)); expect.soft({ ...marks(), count: pend(FRI) }, 'AL1 loaded again').toEqual({ ...issued, count: 0 })
  })
  it('a day template is refused on a published day, and nothing moves', async () => {
    await busy(); const was = seen()
    await pick(dayTplMenu, '[data-daytplsave]'); setDayTplEdit(false)
    const day = JSON.stringify(friday())
    expect((DAYTPL_CFG as any[]).length, 'the day saved as a template').toBeGreaterThan(0)
    expect(pickDayTpl(FRI, (DAYTPL_CFG as any[])[0].id)).toBe('refused'); await settle()
    expect([seen(), JSON.stringify(friday())]).toEqual([was, day])
  })
  it('Undo and Redo of a withdrawal, and of each change before it', async () => {
    await pub(FRI); const steps = [seen()]
    for (const e of [AOFF, JET, () => seat('4.0.0.0.p', ''), () => mv('mv:p.4.0', 'mv:p.4.1')]) { await e(); steps.push(seen()) }
    for (let i = steps.length - 1; i > 0; i--) { await undo(); expect.soft(seen(), `Undo ${i}`).toEqual(steps[i - 1]) }
    for (let i = 1; i < steps.length; i++) { await redo(); expect.soft(seen(), `Redo ${i}`).toEqual(steps[i]) }
    await out(); const issued = seen()
    await withdraw(); const back = seen()
    expect.soft(back, 'withdrawn').toEqual(steps.at(-1))
    await undo(); expect.soft(seen(), 'Undo of the withdrawal').toEqual(issued)
    await redo(); expect.soft(seen(), 'Redo of the withdrawal').toEqual(back)
  })
  it('what must not move: the count, "To go out" and its names, the signatures, the frozen versions', async () => {
    await pub(FRI); await note(0, null); await p({ lac: '4.0.0' }); await out()
    const frozen = JSON.stringify([SCHED.orig, SCHED.als])
    await box('area', '4.0.0', 'WSD 300'); await seat('4.0.0.0.w', 'ignite')
    const lines = said(), count = pend(FRI)
    await out(); const al2 = JSON.stringify((SCHED.als as any[]).at(-1))
    await withdraw()
    expect(JSON.stringify([SCHED.orig, SCHED.als]), 'the Original and AL1, to the letter').toBe(frozen)
    expect(Object.values<any>(SCHED.retired).map(r => JSON.stringify(r.rec)), 'AL2 kept whole').toEqual([al2])
    expect(Object.values((SCHED.sign as any)[FRI]), 'the four sign again').toEqual(['', '', '', ''])
    expect([pend(FRI), said()], 'the count and the list, with who and when').toEqual([count, lines])
    expect(count).toBe(2)
  })
})

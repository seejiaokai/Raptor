// @vitest-environment jsdom
/* EVERY COMMAND SETTLES A PUBLISHED DAY'S MARKS ONCE, AT ITS OWN ENDING ([UNPUBLISH-MARKS], 1 Jan 27; state/sched-commit.ts applyEnd;
   D98, AM20): one step, the days it touched and no other, and Undo and Redo give the same book. The checkers' and readers' cases. */
import { describe, expect, it } from 'vitest'
import { signInAs } from '../test-support/msq-world'
import { as, friday, FRONT, intime, note, seat, traffic } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { amend, file, FRI, go, inp, pend, pub, redo, SAT, settle, sheet, THU, txt, undo, unpub, ver } from '../test-support/ground-load-kit'
import { at, R, T, useMarksWorld, wave } from '../test-support/marks-kit'
import { alAttr, SCHED } from '../engine/publish'
import { rebaseDayPending } from '../engine/drafts'
import { slotVal } from '../engine/slots'
import { idsOf } from '../engine/inputs'
import { commandStream } from '../command'
import { deletePerson } from '../state/person-delete'
import { commitSchedVoid, resyncSchedBaseline, schedBaselineClean, SCHED_TYPES } from '../state/sched-commit'
import { baseSnapshot } from '../state/holderbase'
import { setBoardDay, setPage } from '../state/view'
import * as view from '../state/view'
import { subscribe } from '../state/store'
import { _timelineEntries } from '../undo/timeline'
import { clearPreservedBlob, setPreservedBlob } from '../engine/weekstash'
import { CURWEEK } from '../engine/waves'
import { boardHTML, cxCommit } from './board'
import { dayHTML, itMarks } from './html'
import { applyDrop, dragFrom, setDrag } from './drag'
import { wireRowDrag } from './rowdrag'
import { logEdit } from '../engine/editlog'
import { keyDay } from '../engine/keys'
import { posKey } from '../engine/rowids'
import { DAYS } from '../engine/data'

const solid = 'data-alc="1"', front = FRONT
const title = () => txt('wl:4.0', 'EARLY')
useMarksWorld()
const book = () => JSON.stringify([SCHED.pending, SCHED.changes, SCHED.added].map(b => Object.keys(b || {}).sort().map(k => k + '=' + (b as any)[k])))
const wrote = (from: number) => [...new Set(commandStream().slice(from).flatMap(e => e.changes)
  .filter(c => ['days', 'sched.book', 'sched.mutes'].includes(c.collection)).map(c => c.id.slice(c.id.indexOf('#') + 1)))]

it('5 and 6 others\' commands beside a stale mark: no published day written, the saved base the same', async () => {
  await pub(THU); await pub(FRI)
  await txt('wl:4.0', 'EARLY'); await txt('ap:4.1.prog', 'LATER'); await txt('gr:3.0.prog', 'OTHER'); await note(0, 'N1'); await note(1, 'N2')
  SCHED.pending['ap:4.mb.prog'] = 1; resyncSchedBaseline()
  const stale = () => SCHED.pending['ap:4.mb.prog']
  await txt('gr:3.0.prog', 'AGAIN'); expect(stale(), 'an edit of Thursday mends no Friday').toBe(1)
  const b0 = JSON.stringify(baseSnapshot()), k0 = book(), s = commandStream().length
  signInAs('ranger'); setPage('inputs')
  await file(['ranger'], 8, 8, 'MINE')
  expect(inp('MINE')).toBeTruthy()
  expect([wrote(s), schedBaselineClean(), JSON.stringify(baseSnapshot()) === b0, book() === k0]).toEqual([[], true, true, true])
  as('saber', 8); await settle()
  const s2 = commandStream().length
  await file(['pike'], 8, 8, 'HIS'); await txt('gr:3.0.prog', 'ONCE MORE')
  expect([wrote(s2), stale()]).toEqual([['3'], 1])
})

it('7 random presses: at most one step each, Undo and Redo give the same book, the rebuild agrees', async () => {
  let x = 11
  const rnd = (n: number) => { x = (x * 1103515245 + 12345) % 2147483648; return Math.floor(x / 65536) % n }
  await note(0, 'AAA'); await note(1, 'BBB'); await intime(0, '06:00 VL'); await pub(FRI); await note(1, 'CCC'); await amend(FRI)
  const W = ['AAA', 'BBB', 'CCC', 'DDD']
  let undone = 0
  for (let i = 0; i < 70; i++) {
    const before = book(), day = JSON.stringify(friday()), n = _timelineEntries().length, t = commandStream().length, k = rnd(9), len = friday().notes.length
    if (k < 2) { if (len) await txt('dn:4.' + rnd(len), W[rnd(4)]!) }
    else if (k === 2) { if (len > 1) { arrow('mv:n.4.0', 'mv:n.4.' + (len - 1)); await settle() } }
    else if (k === 3) { if (len) { press({ ndel: '4.' + rnd(len) }); await settle() } }
    else if (k === 4) { press({ nadd: '4' }); await settle() }
    else if (k === 5) await seat(FRONT, ['rocky', 'pike', ''][rnd(3)]!)
    else if (k === 6) await txt('ff:4.0.0.to', ['09:00', '09:10'][rnd(2)]!)
    else if (k === 7) { arrow('mv:p.4.0', 'mv:p.4.1'); await settle() }
    else await txt('wl:4.0', ['WAVE 1', 'EARLY'][rnd(2)]!)
    const after = book(), dayAfter = JSON.stringify(friday()), steps = _timelineEntries().length - n
    expect([0, 1], 'steps of press ' + i + ' kind ' + k).toContain(steps)
    if (day === dayAfter) { expect([commandStream().length - t, after], 'nothing changed, press ' + i + ' kind ' + k).toEqual([0, before]) }
    rebaseDayPending(FRI); expect(book(), 'rebuild ' + i).toBe(after)
    if (dayAfter !== day && steps === 1) {
      await undo(); expect([JSON.stringify(friday()), book()], 'undo ' + i + ' kind ' + k).toEqual([day, before])
      await redo(); expect([JSON.stringify(friday()), book()], 'redo ' + i + ' kind ' + k).toEqual([dayAfter, after])
      undone++
    }
  }
  expect(undone, 'presses undone and redone').toBeGreaterThan(40)
}, 200000)

it('7c Undo, another week and back, Redo', async () => {
  await pub(FRI); await txt('wl:4.0', 'EARLY'); await undo()
  await go(7); await go(FRI); await redo()
  expect([wave().label, at('wl:4.0')]).toEqual(['EARLY', -1])
})

it('8 a person deleted, another box edited and undone, a meeting filed after, another week\'s meeting', async () => {
  await pub(FRI); setPage('admin'); expect(deletePerson('rocky')).toBeNull(); await settle(); await go(FRI)
  expect.soft(at(FRONT), 'after').toBe(-1)
  await txt('wl:4.0', 'EARLY'); await undo(); expect.soft(at(FRONT), 'undone').toBe(-1)
  const s = commandStream().length; await file(['pike'], FRI); expect.soft([at(FRONT), wrote(s)], 'filed').toEqual([-1, []])
  await undo(); expect.soft(at(FRONT), 'filing undone').toBe(-1)
  const b = JSON.stringify(baseSnapshot()); await file(['pike'], 9, 9, 'FAR'); expect.soft(JSON.stringify(baseSnapshot()) === b).toBe(true)
  const s2 = commandStream().length
  signInAs('ranger'); setPage('inputs'); await file(['ranger'], 9, 9, 'MINE'); expect.soft([!!inp('MINE'), wrote(s2)], 'a member files').toEqual([true, []])
  as('saber', 8); await settle()
  await seat(FRONT, 'pike'); expect.soft(at(FRONT)).toBe(-1); await amend(FRI); expect.soft(at(FRONT)).toBe(1)
  await unpub(FRI); expect.soft(at(FRONT)).toBe(-1)
})

it('9 a weekend drop that waits on its OIL question leaves everything as it was', async () => {
  await file(['shaft'], SAT, SAT, 'Review', 9); await pub(SAT); await pub(FRI); await seat(FRONT, 'pike')
  setBoardDay(null)
  const h = document.createElement('div'); h.innerHTML = dayHTML(FRI, true) + dayHTML(SAT, true)
  const from = h.querySelector('[data-slot="' + FRONT + '"]')!, to = h.querySelector('[data-fill^="g:5."]') ?? h.querySelector('[data-slot^="g:5."]')!
  expect(from && to).toBeTruthy()
  const n = _timelineEntries().length, k = book(), s = commandStream().length, b = JSON.stringify(baseSnapshot())
  setDrag(dragFrom(from)); const landed = applyDrop(to, 0, 0); await settle()
  expect(!!view.OILWAIT, 'the OIL question is up').toBe(true)
  expect([landed, _timelineEntries().length, book() === k, wrote(s), JSON.stringify(baseSnapshot()) === b, schedBaselineClean()]).toEqual([false, n, true, [], true, true])
})

it('10 endings nested in one command: the last write decides, one step, one day', async () => {
  await pub(FRI); await txt('wl:4.0', 'ONE'); await amend(FRI)
  const n = _timelineEntries().length, s = commandStream().length
  commitSchedVoid(SCHED_TYPES.mutate, () => {
    commitSchedVoid(SCHED_TYPES.mutate, () => { wave().label = 'TWO' })
    expect(at('wl:4.0'), 'after the child').toBe(-2)
    wave().label = 'ONE'; friday().allhands[0].prog = 'BRIEF'; logEdit('ap:4.0.prog', 'MASS BRIEF', 'BRIEF')
  })
  await settle()
  expect.soft([at('wl:4.0'), at('ap:4.0.prog'), _timelineEntries().length - n, wrote(s)]).toEqual([1, -2, 1, ['4']])
  await undo(); expect.soft([at('wl:4.0'), at('ap:4.0.prog'), pend(FRI)]).toEqual([1, 0, 0])
  await redo(); expect.soft([at('wl:4.0'), at('ap:4.0.prog')]).toEqual([1, -2])
  const s2 = commandStream().length
  commitSchedVoid(SCHED_TYPES.mutate, () => { commitSchedVoid(SCHED_TYPES.mutate, () => { wave().label = 'TWO' }); wave().label = 'ONE' })
  await settle(); expect.soft([wrote(s2), at('wl:4.0'), schedBaselineClean()]).toEqual([[], 1, true])
})

it('11 the Traffic button and the in-time key are marked exactly where a line or a gap is', async () => {
  for (const [i, v] of ['HELO 10:00', 'HELO 10:00', 'TANKER 11:00'].entries()) { await traffic(i, v); await intime(i, v) }
  await pub(FRI)
  for (const [i, v] of [[0, null], [0, 'HELO 10:10'], [1, 'HELO 10:00'], [0, null], [0, null]] as [number, string | null][]) {
    await traffic(i, v); await intime(i, v)
    const w = (l: string[]) => l.some(x => x.endsWith(':-1'))
    expect.soft(at('tr:4.0') === -1, 'traffic ' + R()).toBe(w(R()))
    if (T().length) expect.soft(at('it:4.0') === -1, 'in-times ' + T()).toBe(w(T()))
  }
})

it('12 a read-only week: other commands leave it as it was', async () => {
  await pub(FRI); SCHED.pending['ap:4.mb.prog'] = 1; resyncSchedBaseline()
  const all = () => JSON.stringify([DAYS, SCHED]), was = all()
  setPreservedBlob(CURWEEK, was)
  try { commitSchedVoid(SCHED_TYPES.mutate, () => {}); await file(['pike'], 8, 8, 'FAR'); await settle(); expect(all() === was).toBe(true) } finally { clearPreservedBlob(CURWEEK) }
})

it('13 an id on two days: every mark names a live row', async () => {
  await pub(THU); await pub(FRI)
  commitSchedVoid(SCHED_TYPES.mutate, () => { friday().ground.push(JSON.parse(JSON.stringify(sheet(THU).ground.find((g: any) => g.rid)))); logEdit('gr:4.' + (friday().ground.length - 1) + '.prog', '', 'X') })
  await settle()
  const keys = Object.keys(SCHED.pending).filter(k => !/^(del|mov|inp):/.test(k))
  expect(keys.length).toBeGreaterThan(0)
  for (const k of keys) expect(posKey(k, DAYS), k).not.toBeNull()
})

it('15 the last repaint a press asks for reads the finished marks', async () => {
  await note(0, 'A'); await note(1, 'B'); await pub(FRI)
  let seen = ''
  const off = subscribe(() => { seen = book() })
  try {
    const doors: [string, () => unknown][] = [
      ['note off', () => press({ ndel: '4.0' })], ['note added', () => press({ nadd: '4' })], ['moved', () => arrow('mv:n.4.0', 'mv:n.4.1')],
      ['typed', () => txt('dn:4.1', 'B')], ['seat', () => seat(FRONT, 'pike')], ['in-time', () => intime(0, '06:00 VL')], ['traffic', () => traffic(0, 'HELO')],
      ['undo', () => undo()], ['redo', () => redo()], ['amend', () => amend(FRI)], ['withdraw', () => unpub(FRI)],
    ]
    for (const [name, run] of doors) { await run(); await settle(); expect.soft(seen === book(), name).toBe(true) }
  } finally { off() }
})

const mine = (b: any) => Object.keys(b).filter(k => keyDay(k) === FRI)
const row = (k: string) => posKey(k, DAYS as any) ?? 'GONE ' + k
const waits = () => mine(SCHED.pending).map(row).sort()
const out = () => mine(SCHED.changes).map(k => row(k) + '=' + SCHED.changes[k]).sort()
const paint = () => { const x = document.createElement('div'); x.innerHTML = dayHTML(FRI, true); return [...x.querySelectorAll<HTMLElement>('[data-aln],[data-alc]')].map(e => (e.textContent || '').trim().slice(0, 24) + ':' + (e.dataset.aln ? 'waits' : 'AL' + e.dataset.alc)).filter(s => !/^AL[0-9]+( waiting)?:/.test(s)) }
const cx = async (o: Record<string, string>, why: string) => { press(o); cxCommit(true, why); await settle() }

describe('the CX window, Save reason pressed with the reason unchanged', () => {
  for (const [name, o] of Object.entries({ 'a jet': { lcx: '4.0.0.0' }, 'a Common row': { pcx: '4.1' } } as Record<string, Record<string, string>>)) it(name, async () => {
    await pub(FRI); await cx(o, 'WX'); await amend(FRI)
    const was = { waits: waits(), out: out(), paint: paint(), count: pend(FRI) }
    await cx(o, 'WX')
    expect({ waits: waits(), out: out(), paint: paint(), count: pend(FRI) }).toEqual(was)
  })
  it('the same where the row went out cancelled in the Original', async () => {
    await cx({ pcx: '4.1' }, 'WX'); await pub(FRI); await cx({ pcx: '4.1' }, 'WX')
    expect([waits(), paint(), pend(FRI)]).toEqual([[], [], 0])
  })
})
describe('a man deleted who sits on a published day', () => {
  it('the emptied seat waits, and is marked', async () => {
    await pub(FRI); expect(deletePerson('rocky')).toBe(null); await settle()
    expect.soft(pend(FRI)).toBe(1)
    expect.soft([waits(), paint()], 'marked at once').toEqual([['4.0.0.0.p'], [expect.stringMatching(/:waits$/)]])
  })
  it('the seat AL1 filled keeps no AL1 mark on the place he left', async () => {
    await pub(FRI); await seat('4.0.0.0.p', 'ignite'); await amend(FRI)
    expect.soft(out()).toEqual(['4.0.0.0.p=1'])
    expect(deletePerson('ignite')).toBe(null); await settle()
    expect.soft([pend(FRI), waits(), out(), paint()]).toEqual([1, ['4.0.0.0.p'], [], [expect.stringMatching(/:waits$/)]])
  })
  it('another change, and its Undo: the seat stays marked', async () => {
    await pub(FRI); expect(deletePerson('rocky')).toBe(null); await settle()
    await txt('wl:4.0', 'FIRST'); expect.soft(waits(), 'after a press elsewhere on the day').toEqual(['4.0.0.0.p', 'wl:4.0'])
    await undo(); expect.soft(waits(), 'that press undone').toEqual(['4.0.0.0.p'])
  })
})

async function removePilot(){
  setPage('admin')
  expect(deletePerson('rocky')).toBeNull()
  await settle()
  await go(4)
  expect(pend(4)).toBeGreaterThan(0)
}

it('pilot on Original',async()=>{
  await pub(4)
  await removePilot()
  expect(friday().waves[0].formations[0].aircraft[0].p)
    .toBe('')
  await go(7)
  await go(4)
  expect(alAttr(front)).toContain('data-aln="1"')
})

it('pilot added in AL1',async()=>{
  await seat(front,'')
  await pub(4)
  await seat(front,'rocky')
  expect(await amend(4)).toBe(true)
  expect(alAttr(front)).toContain(solid)
  await removePilot()
  const page=document.createElement('div')
  page.innerHTML=dayHTML(4,true)
  const box=page.querySelector('[data-slot="4.0.0.0.p"]')!
  expect(box.classList.contains('empty-slot')).toBe(true)
  expect.soft(box.getAttribute('data-aln')).toBe('2')
  expect.soft(box.getAttribute('data-alc')).toBeNull()
  await title()
  expect(alAttr(front)).toContain('data-aln="2"')
})

it('equal in-times',async()=>{
  await intime(0,'06:00 VL')
  await intime(1,'06:00 VL')
  await pub(4)
  arrow('mv:it.4.0.0','mv:it.4.0.1')
  await settle()
  expect(pend(4)).toBe(0)
  expect(itMarks(4,0,friday().waves[0]).lines)
    .toEqual(['',''])
})

function week() {
  setBoardDay(null)
  const w = document.createElement('div')
  w.innerHTML = dayHTML(THU, true) + dayHTML(FRI, true)
  return w
}

it('deleted person leaves a marked seat', async () => {
  await pub(FRI)
  as('saber', 8)
  expect(deletePerson('rocky')).toBeNull()
  await settle()

  expect(slotVal(FRONT)).toBe('')
  expect(pend(FRI)).toBeGreaterThan(0)
  expect.soft(week().querySelector(
    '[data-slot="' + FRONT + '"]'
  )!.getAttribute('data-aln')).toBe('1')
  expect.soft(alAttr(FRONT)).toContain('data-aln="1"')

  await go(7)
  await go(FRI)
  expect.soft(alAttr(FRONT)).toContain('data-aln="1"')
})

for (const swap of [false, true])
it('seat restored across days, swap ' + swap, async () => {
  await file(swap ? ['pike'] : ['pike', 'shaft'], THU)
  await pub(FRI)
  await seat(FRONT, 'pike')
  await amend(FRI)

  expect(ver(FRI)).toMatch(/#1$/)
  const issued = alAttr(FRONT)
  expect(issued).toContain('data-alc="1"')

  await seat(FRONT, 'rocky')
  const w = week()
  const jet = w.querySelector('[data-slot="' + FRONT + '"]')!
  const person = w.querySelector(
    '[data-slot^="g:3."] [data-person="pike"]'
  )!
  expect(person).toBeTruthy()

  setDrag(dragFrom(swap ? jet : person))
  expect(applyDrop(swap ? person : jet, 0, 0)).toBe(true)
  await settle()

  expect(idsOf(inp())).toEqual(swap ? ['rocky'] : ['shaft'])
  expect(slotVal(FRONT)).toBe('pike')
  expect(pend(FRI)).toBe(0)
  expect.soft(alAttr(FRONT)).toBe(issued)
  expect.soft(week().querySelector(
    '[data-slot="' + FRONT + '"]'
  )!.getAttribute('data-alc')).toBe('1')

  await undo()
  expect(slotVal(FRONT)).toBe('rocky')
  await redo()
  expect.soft(alAttr(FRONT)).toBe(issued)

  await go(7)
  await go(FRI)
  expect.soft(alAttr(FRONT)).toBe(issued)
})

it('in-times moved past the same words', async () => {
  await intime(0, '06:00 A')
  await intime(1, '06:00 A')
  await pub(4)
  expect(sheet(4).waves[0].intimes).toHaveLength(2)

  const h = document.createElement('div')
  document.body.append(h)
  h.innerHTML = boardHTML(4)
  const rows = h.querySelectorAll('.itrow')
  const off = wireRowDrag(h)
  const send = (el: EventTarget, t: string) =>
    el.dispatchEvent(new PointerEvent(t, {
      bubbles: true, pointerId: 1
    }))

  try {
    send(rows[1]!.querySelector('.sb-grip')!, 'pointerdown')
    send(rows[0]!, 'pointermove')
    send(document, 'pointerup')
    await settle()
  } finally {
    off()
    h.remove()
  }

  expect(pend(4)).toBe(0)
  expect.soft(alAttr('it:4.0')).toBe('')
  expect.soft(itMarks(4, 0, sheet(4).waves[0]).lines)
    .toEqual(['', ''])
})

// @vitest-environment jsdom
/* A WAITING LINE NAMES WHO MADE THAT CHANGE (D99, D119, D4165; the last read of 27 Dec 26, both Astras, and the cloud walk's
   F4): "To go out" took the newest line of the whole input, or of the whole row, so one scheduler's edit stood under the next
   one's name, and the newest change was not first. Then (his "2 B", 27 Dec 26) each difference that still stands has its own author,
   whoever last gave it the value that stands: an Undo, a LATE mark hidden or a title put back lends no line another name. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { noRecordAsked } from '../testing/record-rule'
import { useMsqWorld, signInAs, PID, on } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { ELOG, logAction, weekDates } from '../engine/editlog'
import { dayDrafts, draftDup, loadVersionToWorkingCopy } from '../engine/drafts'
import { CURWEEK } from '../engine/waves'
import { INPUTS, idsOf, isLateInput } from '../engine/inputs'
import { SCHED, dayCurVer } from '../engine/publish'
import { fillSlot, setSlotVal, txtSet } from '../engine/slots'
import { setLateOff, setPage, setBoardDay, VWORK, DPREV } from '../state/view'
import { commitSchedVoid, commitSetDayApproved, schedWriteValue, SCHED_TYPES } from '../state/sched-commit'
import { writeInputsAs } from '../state/store'
import { updatePersonField } from '../state/quals-write'
import { globalUndo, globalRedo } from '../undo/timeline'
import { writeSign } from './oilsign'
import { commitInput, draftOf, removeInput } from './inputedit'
import { switchDraft } from './board'
import { pendListHTML } from './pendlist'

const WEEK0 = JSON.stringify(DAYS)
const clear = () => {
  DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0))
  SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {}; SCHED.signBind = {}; SCHED.als = []; SCHED.pending = {}; SCHED.changes = {}; SCHED.added = {}
  SCHED.drafts = {}; SCHED.curDraft = {}
  VWORK.clear(); DPREV.clear()
}
beforeEach(clear)
afterEach(clear)
useMsqWorld()

const FRI = 4
const settle = async () => { await Promise.resolve(); await Promise.resolve() }
const as = (who: 'saber' | 'hunter', hour: number) => { signInAs(who); setPage('editsched'); setBoardDay(null as any); on(15, hour, 0) }
const publish = async () => {
  for (const role of ['cur', 'sked', 'plan', 'appr']) writeSign(FRI, role, PID.saber)
  expect((commitSetDayApproved(FRI, true) as { ok?: boolean }).ok).toBe(true); await settle()
}
const meeting = () => (INPUTS as any[]).find(r => r.title === 'Review')
const people = () => idsOf(meeting()).map(String)
const file = async (who: string[]) => {
  const day = weekDates(CURWEEK)[FRI]!, draft = draftOf({ person: who[0], type: 'Meeting', title: 'Review', date: 'Jul 17', yr: 2026, allday: false, s: 540, e: 600, remarks: '' })
  expect(commitInput(null, { ...draft, start: day, end: day } as any, who)).toBe(true); await settle()
}
const save = async (patch: object, who = people()) => { expect(commitInput(meeting(), { ...draftOf(meeting()), ...patch } as any, who)).toBe(true); await settle() }
const write = (fn: () => void) => { expect((commitSchedVoid('sched.slot', fn) as { ok?: boolean }).ok).toBe(true) }
/* the list as it stands: what each line of the meeting, or of the row, says, then who */
const list = () => {
  const d = document.createElement('div'); d.innerHTML = pendListHTML(FRI)
  return [...d.querySelectorAll('.pl-item')].filter(r => /Review|MASS BRIEF/.test(r.querySelector('.pl-where')?.textContent || '')).map(r => [[...r.querySelectorAll('.pl-chg')].map(c => c.textContent).join(' '), r.querySelector('.pl-who')?.firstChild?.textContent])
}
const like = (rows: [string, string][]) => rows.map(([what, who]) => [expect.stringContaining(what), who])

it('Saber moves a meeting\'s start, Hunter then changes its remark: each line its own name, the newest first; Undo and Redo too', async () => {
  as('saber', 9); await file([PID.ranger]); await publish()
  as('saber', 10); await save({ sTime: '09:30' })
  as('hunter', 11); await save({ remarks: 'Room 4' })
  const both = like([['Room 4', 'Hunter'], ['09:30', 'Saber']])
  expect(list()).toEqual(both)
  expect(globalUndo().ok).toBe(true); await settle()
  expect(list()).toEqual(like([['09:30', 'Saber']]))
  expect(globalRedo().ok).toBe(true); await settle()
  expect(list()).toEqual(both)
})

it('the other way round: Hunter\'s remark, then Saber\'s times', async () => {
  as('saber', 9); await file([PID.ranger]); await publish()
  as('hunter', 10); await save({ remarks: 'Room 4' })
  as('saber', 11); await save({ sTime: '09:30' })
  expect(list()).toEqual(like([['09:30', 'Saber'], ['Room 4', 'Hunter']]))
})

it('a meeting of two: Hunter puts a third person in, Saber then changes its times', async () => {
  as('saber', 9); await file([PID.ranger, 'rocky']); await publish()
  as('hunter', 10); await save({}, [PID.ranger, 'rocky', 'pike'])
  as('saber', 11); await save({ sTime: '09:30' })
  expect(list()).toEqual(like([['09:30', 'Saber'], ['added', 'Hunter']]))
})

it('one row\'s list: Hunter puts one person on, then Saber another', async () => {
  DAYS[FRI].allhands = [{ rid: 'mb', prog: 'MASS BRIEF', str: '0600', end: '0630', who: ['bane'] }]
  as('saber', 9); await publish()
  as('hunter', 10); write(() => fillSlot(`a:${FRI}.0.+`, 'pike'))
  as('saber', 11); write(() => fillSlot(`a:${FRI}.0.+`, 'split'))
  expect(list()).toEqual(like([['added', 'Saber'], ['added', 'Hunter']]))
})

it('one person for another by two hands is one line, and the later hand\'s: Hunter puts one on, Saber takes the first off', async () => {
  DAYS[FRI].allhands = [{ rid: 'mb', prog: 'MASS BRIEF', str: '0600', end: '0630', who: ['bane'] }]
  as('saber', 9); await publish()
  as('hunter', 10); write(() => fillSlot(`a:${FRI}.0.+`, 'pike'))
  as('saber', 11); write(() => setSlotVal(`a:${FRI}.0.0`, ''))
  expect(list()).toEqual(like([['replaces', 'Saber']]))
})

/* every line of the day, whatever it is about: [its place, its change, who, when], the newest first as drawn */
const all = () => {
  const d = document.createElement('div'); d.innerHTML = pendListHTML(FRI)
  return [...d.querySelectorAll('.pl-item')].map(r => {
    const by = r.querySelector('.pl-who'), who = by?.firstChild?.textContent || ''
    return [r.querySelector('.pl-where')?.textContent || '', [...r.querySelectorAll('.pl-chg')].map(c => c.textContent).join(' '), who, (by?.textContent || '').slice(who.length)] as [string, string, string, string]
  })
}
const one = (word: string) => { const l = all().filter(r => r[0].includes(word) || r[1].includes(word)); expect(l, word).toHaveLength(1); return l[0]! }
const at = (hour: string) => expect.stringContaining(`15/7 ${hour}`)
const brief = (who: string[] = ['bane']) => { DAYS[FRI].allhands = [{ rid: 'mb', prog: 'MASS BRIEF', str: '0600', end: '0630', who }] }
const flight = (p: string, w: string) => { DAYS[FRI].waves = [{ rid: 'w1', label: 'WAVE 1', night: false, intimes: [], traffic: [], formations: [{ rid: 'f1', cs: 'VL', msn: 'BFM', to: '09:00', ld: '10:00', br: '07:30', rl: '', aircraft: [{ rid: 'j1', p, w, rmks: '', area: null, atime: null, opts: {} }] }] }] }
const text = (key: string, v: string) => write(() => { txtSet(key, v) })
const value = async (fn: () => unknown) => { expect(schedWriteValue(SCHED_TYPES.mutate, fn)).toBeTruthy(); await settle() }
const undo = async () => { expect(globalUndo().ok).toBe(true); await settle() }
const redo = async () => { expect(globalRedo().ok).toBe(true); await settle() }

describe('whose act gave the value that stands (his "2 B", 27 Dec 26; D99, D119)', () => {
  it.each(['LATE hidden', 'the title changed and put back'])('%s by another hand takes no line from its writer, nor its place', async act => {
    as('saber', 9); await file([PID.ranger]); await publish()
    as('saber', 10); await save({ remarks: 'Room 4' })
    as('hunter', 11); await save({ sTime: '09:30' })
    const before = all()
    expect(list()).toEqual(like([['09:30', 'Hunter'], ['Room 4', 'Saber']]))
    as('saber', 12)
    if (act === 'LATE hidden') {
      expect(isLateInput(meeting())).toBe(true)
      expect(writeInputsAs(SCHED_TYPES.lateOff, () => { setLateOff(meeting(), true) })).toBe(true); await settle()
    } else {
      await save({ title: 'Room review' })
      const r = (INPUTS as any[]).find(x => x.title === 'Room review')
      expect(commitInput(r, { ...draftOf(r), title: 'Review' } as any, [PID.ranger])).toBe(true); await settle()
    }
    expect(all()).toEqual(before)
  })

  it('a move from an input to the programme is the later hand\'s, whichever half it was (D109)', async () => {
    brief(['rocky']); as('saber', 9); await file([PID.ranger, 'pike']); await publish()
    as('hunter', 10); await save({}, [PID.ranger])
    as('saber', 11); write(() => fillSlot(`a:${FRI}.0.+`, 'pike')); await settle()
    expect(one('Review → MASS BRIEF').slice(2)).toEqual(['Saber', at('11:00')])
  })

  it('Undo of the second change of one time gives the first writer back, with his hour; Redo the second', async () => {
    as('saber', 9); await file([PID.ranger]); await publish()
    as('saber', 10); await save({ sTime: '09:30' })
    as('hunter', 11); await save({ sTime: '09:45' })
    on(15, 12, 0); await undo()
    expect(one('09:30').slice(2)).toEqual(['Saber', at('10:00')])
    on(15, 13, 0); await redo()
    expect(one('09:45').slice(2)).toEqual(['Hunter', at('11:00')])
  })

  it('leave deleted, then filed again in other words: the new filing\'s writer', async () => {
    const day = weekDates(CURWEEK)[FRI]!
    const leave = async (remarks: string) => { expect(commitInput(null, { type: 'LL', start: day, end: day, allday: true, remarks } as any, [PID.ranger])).toBe(true); await settle() }
    as('saber', 9); await leave('Old place'); await publish()
    as('hunter', 10); expect(removeInput((INPUTS as any[]).find(x => String(x.remarks).includes('Old place')))).toBe(true); await settle()
    as('saber', 11); await leave('New place')
    expect(one('New place').slice(2)).toEqual(['Saber', at('11:00')])
  })

  it('a plan switched back to: its people are still theirs who put them on, not the hand that took them off the other plan, nor who switched', async () => {
    brief(); as('saber', 9); await publish()
    as('saber', 10); write(() => fillSlot(`a:${FRI}.0.+`, 'pike')); await settle()
    await value(() => { const t = draftDup(FRI); logAction(FRI, `Plan "${t!.name}" created`); return t })      // as "+ Alt Plan" does, its line with it
    const a = dayDrafts(FRI)[0]!.id
    as('hunter', 11); write(() => setSlotVal(`a:${FRI}.0.1`, '')); await settle()
    expect(all()).toEqual([])
    as('hunter', 12); await value(() => switchDraft(FRI, a))
    expect(one('added').slice(2)).toEqual(['Saber', at('10:00')])
  })

  it('the published version loaded back leaves no line, so no name', async () => {
    noRecordAsked('the load alone, without the button that gives its line')
    brief(); as('saber', 9); await publish()
    as('saber', 10); write(() => fillSlot(`a:${FRI}.0.+`, 'pike')); await settle()
    as('hunter', 11); await value(() => loadVersionToWorkingCopy(FRI, dayCurVer(FRI)))
    expect(all()).toEqual([])
  })

  it('put back to what was published and changed again: the last hand', async () => {
    as('saber', 9); await file([PID.ranger]); await publish()
    as('saber', 10); await save({ sTime: '09:30' })
    as('hunter', 11); await save({ sTime: '09:00' }); expect(all()).toEqual([])
    on(15, 12, 0); await save({ sTime: '09:30' })
    expect(one('09:30').slice(2)).toEqual(['Hunter', at('12:00')])
  })

  it('start by one hand, end by another and put back: the start\'s', async () => {
    as('saber', 9); await file([PID.ranger]); await publish()
    as('saber', 10); await save({ sTime: '09:30' })
    as('hunter', 11); await save({ eTime: '10:15' })
    expect(one('10:15').slice(2)).toEqual(['Hunter', at('11:00')])
    on(15, 12, 0); await save({ eTime: '10:00' })
    expect(one('09:30').slice(2)).toEqual(['Saber', at('10:00')])
  })

  it('a flying line\'s take-off and landing the same, with Undo and Redo', async () => {
    flight('bane', 'pike'); as('saber', 9); await publish()
    as('saber', 10); text(`ff:${FRI}.0.0.to`, '09:10')
    as('hunter', 11); text(`ff:${FRI}.0.0.ld`, '10:20'); await settle()
    expect(one('10:20').slice(2)).toEqual(['Hunter', at('11:00')])
    on(15, 12, 0); await undo(); expect(one('09:10').slice(2)).toEqual(['Saber', at('10:00')])
    on(15, 13, 0); await redo(); expect(one('10:20').slice(2)).toEqual(['Hunter', at('11:00')])
  })

  it('a person put on, the list put in another order after: his line keeps its writer', async () => {
    brief(['rocky', 'split']); as('saber', 9); await publish()
    as('saber', 10); write(() => fillSlot(`a:${FRI}.0.+`, 'pike'))
    as('hunter', 11); write(() => { setSlotVal(`a:${FRI}.0.0`, 'split'); setSlotVal(`a:${FRI}.0.1`, 'rocky') }); await settle()
    expect(one('added').slice(2)).toEqual(['Saber', at('10:00')])
  })

  it('a leave moved off the day by one hand, its words changed after by another: the hand that moved it', async () => {
    const [day, next] = weekDates(CURWEEK).slice(FRI, FRI + 2) as [string, string]
    const leave = () => (INPUTS as any[]).find(x => x.type === 'LL' && /Home|Away/.test(String(x.remarks)))
    as('saber', 9); expect(commitInput(null, { type: 'LL', start: day, end: day, allday: true, remarks: 'Home' } as any, [PID.ranger])).toBe(true); await settle(); await publish()
    as('hunter', 10); expect(commitInput(leave(), { ...draftOf(leave()), start: next, end: next } as any, [PID.ranger])).toBe(true); await settle()
    as('saber', 11); expect(commitInput(leave(), { ...draftOf(leave()), remarks: 'Away' } as any, [PID.ranger])).toBe(true); await settle()
    expect(one('no longer on this day').slice(2)).toEqual(['Hunter', at('10:00')])
  })

  it('a CAT printed that day: the hand whose CAT it is, and after his Undo the first', async () => {
    flight('pike', 'bane'); as('saber', 9); updatePersonField('pike', { cat: 'C' }); await settle(); await publish()
    as('saber', 10); expect(updatePersonField('pike', { cat: 'B' })).toBeNull(); await settle()
    expect(one('CAT').slice(2)).toEqual(['Saber', at('10:00')])
    as('hunter', 11); expect(updatePersonField('pike', { cat: 'A' })).toBeNull(); await settle()
    expect(one('CAT').slice(2)).toEqual(['Hunter', at('11:00')])
    on(15, 12, 0); await undo()
    expect(one('CAT').slice(2)).toEqual(['Saber', at('10:00')])
  })

  it('its history gone: nobody is named, never the writer of something else', async () => {
    brief(); as('saber', 9); await publish()
    as('saber', 10); text(`ap:${FRI}.0.str`, '06:10')
    as('hunter', 11); text(`ap:${FRI}.0.rmks`, 'BRING MAPS'); await settle()
    expect(all().map(r => r[2])).toEqual(['Hunter', 'Saber'])
    const kept = ELOG.rows.slice()
    try {
      ELOG.rows = kept.filter(r => !String(r.key || '').endsWith('.str'))
      expect(one('06:10')[2]).not.toMatch(/Hunter|Saber/)
      expect(one('BRING MAPS')[2]).toBe('Hunter')
    } finally { ELOG.rows = kept }
  })
})

/* TWO HANDS AT RANDOM, against a yardstick of its own: every act is written down with the value it replaced; the writer of a
   value is the last act still standing (not undone) on that very box, and a line has the newest of its boxes that differ.
   More rounds: PENDWHO_ROUNDS, from PENDWHO_FIRST. A sign-in empties the Undo list, so the yardstick empties its own. */
const ROUNDS = Number(process.env.PENDWHO_ROUNDS || 8), FIRST = Number(process.env.PENDWHO_FIRST || 1)
it.each(Array.from({ length: ROUNDS }, (_, i) => i + FIRST))('two hands at random, round %i', async seed => {
  let n = seed * 7919
  const rnd = (k: number) => { n = (n * 48271) % 2147483647; return n % k }
  brief(['rocky']); as('saber', 9); await file([PID.ranger, 'rocky']); await publish()
  type Act = { box: string, was: string, is: string, who: string, when: string, undone?: boolean }
  const now: Record<string, string> = { 'in.sTime': '09:00', 'in.eTime': '10:00', 'in.remarks': '', 'in.pike': '', 'in.split': '', 'row.str': '06:00', 'row.end': '06:30', 'row.rmks': '', 'row.drill': '', 'row.wolf': '' }
  const issued = { ...now }, acts: Act[] = [], said: string[] = []
  const choices: Record<string, string[]> = { 'in.sTime': ['09:00', '09:10', '09:20'], 'in.eTime': ['10:00', '10:10', '10:20'], 'in.remarks': ['', 'Room 4', 'Room 5'], 'row.str': ['06:00', '06:05', '06:10'], 'row.end': ['06:30', '06:35', '06:40'], 'row.rmks': ['', 'MAPS', 'PENS'] }
  /* the boxes one line holds (D4165): its times together, its words together, each person his own */
  const units = [['in.sTime', 'in.eTime'], ['in.remarks'], ['in.pike'], ['in.split'], ['row.str', 'row.end'], ['row.rmks'], ['row.drill'], ['row.wolf']]
  let who: 'saber' | 'hunter' = 'saber', mine: Act[] = [], back: Act[] = []
  for (let step = 1; step <= 16; step++) {
    if (rnd(3) === 0) { who = who === 'saber' ? 'hunter' : 'saber'; as(who, 10); mine = []; back = [] }
    on(15, 10, step)
    const when = `10:${String(step).padStart(2, '0')}`, k = rnd(10)
    if (k < 3 && mine.length) { await undo(); const a = mine.pop()!; a.undone = true; now[a.box] = a.was; back.push(a); said.push(`${when} ${who} undo ${a.box}`) }
    else if (k < 5 && back.length) { await redo(); const a = back.pop()!; a.undone = false; now[a.box] = a.is; mine.push(a); said.push(`${when} ${who} redo ${a.box}`) }
    else {
      const boxes = Object.keys(now), box = boxes[rnd(boxes.length)]!, [side, f] = box.split('.') as [string, string], was = now[box]!
      const next = choices[box] ? choices[box]![rnd(3)]! : was ? '' : 'on'
      if (next === was) continue
      if (choices[box]) { if (side === 'in') await save({ [f]: next }); else { text(`ap:${FRI}.0.${f}`, next); await settle() } }
      else if (side === 'in') await save({}, next ? [...people(), f] : people().filter(p => p !== f))
      else {
        const i = ((DAYS[FRI] as any).allhands[0].who as string[]).indexOf(f)
        write(() => next ? fillSlot(`a:${FRI}.0.+`, f) : setSlotVal(`a:${FRI}.0.${i}`, '')); await settle()
      }
      const a = { box, was, is: next, who: who === 'saber' ? 'Saber' : 'Hunter', when }
      acts.push(a); mine.push(a); back = []; now[box] = next; said.push(`${when} ${who} ${box}: ${was || 'none'} > ${next || 'none'}`)
    }
    const want = units.map(u => u.filter(b => now[b] !== issued[b]).map(b => acts.filter(a => a.box === b && !a.undone).pop()!).sort((a, b) => a.when < b.when ? 1 : -1)[0])
      .flatMap(a => a ? [`${a.when} ${a.who} ${a.box.split('.')[0]}`] : []).sort().reverse()
    const got = all().map(r => `${/\d\d:\d\d$/.exec(r[3])?.[0]} ${r[2]} ${/MASS BRIEF/.test(r[0]) ? 'row' : 'in'}`)
    expect(got, said.join(' | ')).toEqual(want)
  }
})

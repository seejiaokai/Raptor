// @vitest-environment jsdom
/* WHICH SHELF A LINE OF "TO GO OUT" ASKS (engine/waiting.ts, the one rule; D4780, D99). Each waiting change is named by what it belongs to: its
   plan, the whole day, or the meeting or the person it is about. Pressed through the app's own controls on a published Friday
   (test-support/waiting-doors.ts); the same with everything at once: whodid-shelves-random.test.tsx.
   Sixteen of the first thirty-four named another person, or nobody, before D4780 was built; the rest stand beside them so that a cure breaks no neighbour. */
import { describe, expect, it } from 'vitest'
import { PID, on, pastMidnight, useMsqWorld } from '../test-support/msq-world'
import { route } from '../test-support/waiting-kit'
import {
  accept, amend, as, copyPlan, file, FRI, friday, FRONT, intime, load, moveTo, note, plainDay, plan, publish, redBox, remove, said, save, seat, settle, traffic, two, type, useFriday, version,
  whoFor, withdraw,
} from '../test-support/waiting-doors'
import { elogLoad } from '../engine/editlog'
import { validate } from '../engine/validate'
import { hideKey } from '../engine/warnhide'
import { postOut } from '../leavewar/sync'
import { deletePerson } from '../state/person-delete'
import { updatePersonField } from '../state/quals-write'
import { displayedByDay } from '../state/view'
import { globalRedo, globalUndo } from '../undo/timeline'

useMsqWorld(); useFriday()

/** Plan A and Plan B, B the live one, as Saber (142's master admin) puts the day out at seven */
const out = async (before?: () => Promise<unknown>) => { plainDay(); as('saber', 7); await file([PID.ranger]); await before?.(); const p = await two(); await publish(); return p }
const who = (what: RegExp) => { const now = whoFor(what); elogLoad(); expect(whoFor(what)).toEqual(now); return now }
const hide = async () => { validate(); const w = (displayedByDay(FRI) as any).warns, i = w.findIndex((x: any) => x.code === 'DOUBLE_BOOK' && x.who.includes('split')); route({ woff: `${FRI}.${i}`, wkey: hideKey(w[i]) }); await settle() }
const tickSans = async () => { expect(updatePersonField(PID.ranger, { tick: 'san' } as any)).toBeNull(); await settle() }

describe('the whole day: what its plans share', () => {
  it('a warning hidden stays with who hid it, whoever picks another plan, and with who hid it again', async () => {
    const { a, b } = await out()
    as('saber', 8); await hide()
    as('hunter', 9); await plan(a)
    expect(who(/hidden/)).toEqual(['Saber'])
    await hide(); expect(who(/hidden/)).toEqual([])
    as('hunter', 10); await hide()
    as('saber', 11); await plan(b)
    expect(who(/hidden/)).toEqual(['Hunter'])
  })
})

describe('the meeting itself', () => {
  it.each([
    ['re-timed', () => save({ sTime: '09:20' })], ['its red box pressed', redBox], ['rejected', () => accept('x')], ['rejected, then put under Unavailable', async () => { await accept('x'); await accept('u') }], ['moved to Thursday', () => moveTo(3)], ['deleted', () => remove()],
  ] as const)('%s by Saber, then another plan picked by Hunter: Saber', async (_, act) => {
    const { a, b } = await out()
    as('saber', 8); await act()
    expect(who(/Review/)).toEqual(['Saber'])
    as('hunter', 9); await plan(a); expect(who(/Review/)).toEqual(['Saber'])
    as('hunter', 10); await plan(b); expect(who(/Review/)).toEqual(['Saber'])
  })
  /* row 14 */
  it('rejected as the day went out, put back by Saber; Hunter picks another plan and the first again: Saber, on both', async () => {
    const { a, b } = await out(() => accept('x'))
    as('saber', 8); await accept('g'); expect(who(/on the programme$/)).toEqual(['Saber'])
    as('hunter', 9); await plan(a); expect(who(/on the programme$/)).toEqual(['Saber'])
    as('hunter', 10); await plan(b); expect(said()).toMatchObject([{ who: 'Saber', when: '15/7 08:00' }])
  })
  /* row 19: what the load changed is the loader's, the meeting's own line stays its re-timer's */
  it('re-timed by Saber, a version loaded by Hunter over a time typed since: each his own', async () => {
    await out(); const v0 = version(); await type(`ap:${FRI}.0.str`, '05:05'); expect(await amend()).toBe(true)
    as('saber', 8); await save({ sTime: '09:20' })
    as('hunter', 9); await load(v0)
    expect(who(/MASS BRIEF/)).toEqual(['Hunter']); expect(who(/Review/)).toEqual(['Saber'])
  })
  /* row 27: moved off the day and back with a plan picked between, it stays off a day that went out with it; an amendment then goes out without it, and the
     app puts it on by itself ([APP-PUTS-MEETING-ON]) */
  /* (TURNED ROUND, 31 Dec 26: a meeting that comes back to a day it stood on is back in its own place at once (the reading of D4880; D98), with a plan
     picked between too. So it never stays off the day that went out with it, no amendment goes out without it, and the app has nothing to put on by
     itself. Before, this read: an amendment goes out, then "not on the programme → on the programme" with no name.) */
  it('moved off the day and back with a plan picked between: back at once, nothing waits, whoever picks a plan next; re-timed since, theirs who did that', async () => {
    const { a, b } = await out()
    as('hunter', 8); await moveTo(3); await plan(a); as('saber', 9); await moveTo(FRI); expect(said()).toEqual([])
    as('hunter', 11); await plan(b); expect(said()).toEqual([]); await plan(a); expect(said()).toEqual([])
    as('saber', 12); await save({ sTime: '09:20' }); expect(who(/Start/)).toEqual(['Saber'])
  })
  it('re-timed on one plan, and a version loaded that has it as it was: who re-timed it', async () => {
    await out(); const v0 = version()
    as('saber', 8); await save({ sTime: '09:20' })
    as('hunter', 9); await load(v0)
    expect(who(/Review/)).toEqual(['Saber'])
  })
  it('moved off the day by one and deleted by another: the line says deleted, and names who deleted it', async () => {
    await out()
    as('hunter', 8); await moveTo(3); expect(who(/Review.*no longer on this day/)).toEqual(['Hunter'])
    as('saber', 9); await remove(); expect(who(/Review.*deleted/)).toEqual(['Saber'])
  })
  it('moved off the day by one and re-timed there by another: who moved it', async () => {
    await out()
    as('hunter', 8); await moveTo(3)
    as('saber', 9); await save({ sTime: '09:20' })
    expect(who(/Review/)).toEqual(['Hunter'])
  })
})

/* (row 26 of the plan: until D4781 and D4783, 29 Dec 26, a plan kept its own row of such a meeting, and the six cases here that say "nothing waits"
   named whoever filed it, brought it or took it off: ui/plan-inputs.test.tsx holds the rule itself) */
describe('a meeting that is on the programme no more is on no plan', () => {
  it('filed on one plan and rejected on the other: nothing waits, on either', async () => {
    const { a, b } = await out()
    as('saber', 8); await file(['pike'], 'Lunch')
    as('hunter', 9); await plan(a); await accept('x', 'Lunch')
    as('hunter', 10); await plan(b)
    expect(said()).toEqual([])
  })
  it('…a version loaded between, which has no such row: nothing either', async () => {
    const { a, b } = await out(); const v0 = version()
    as('saber', 8); await file(['pike'], 'Lunch')
    as('hunter', 9); await type(`ap:${FRI}.0.str`, '05:05'); await load(v0)
    as('hunter', 10); await plan(a); await accept('x', 'Lunch'); await plan(b)
    expect(who(/lunch/i)).toEqual([])
  })
  it('rejected, another plan picked and an amendment out: it went out without it. Put under Unavailable by Saber, then moved to Thursday by Hunter: nothing waits', async () => {
    const { a, b } = await out(); await accept('x'); await plan(a); expect(await amend()).toBe(true)
    as('saber', 8); await accept('u')
    as('hunter', 9); await moveTo(3)
    expect(said()).toEqual([]); await plan(b); expect(said()).toEqual([])
  })
  it('went out rejected, put under Unavailable by Saber, then moved to Thursday and back by Hunter: Saber', async () => {
    await out(); as('hunter', 7, 40); await accept('x'); expect(await amend()).toBe(true)
    as('saber', 8); await accept('u')
    as('hunter', 9); await moveTo(3); await moveTo(FRI)
    expect(who(/Review.*Unavailable/i)).toEqual(['Saber'])
  })
  it('an empty note that went out, taken off by Saber; Hunter types a new one: the empty one is still Saber’s', async () => {
    plainDay(); as('saber', 7); await note(0, 'MAPS'); await note(1, 'BUS'); await note(2, ''); await publish()
    as('saber', 8); await note(2, null); await note(1, null)
    as('hunter', 9); await note(1, 'TANKER')
    expect(said().map(l => [l.where, l.who])).toEqual(expect.arrayContaining([['Day note removed', 'Saber']]))
    expect(who(/TANKER/)).toEqual(['Hunter'])
  })
  it('an In-time line gone with the plan Saber picked: a version loaded since by Hunter took off what that plan had, not the line', async () => {
    plainDay(); as('saber', 7); await intime(0, 'TANKER'); const { a, b } = await two(); await plan(a); await intime(0, 'VIP VISIT'); await plan(b)
    await publish(); await intime(1, 'BUS'); expect(await amend()).toBe(true)
    as('saber', 8); await plan(a); await intime(1, 'HELO DROP'); as('hunter', 9); await load('2026-07-17#0')
    expect(who(/In-time removed.*BUS/)).toEqual(['Saber'])
  })
  /* HELO DROP and BUS went out; BUS typed over so that both read HELO DROP; a version loaded that has one HELO DROP. Which of the two is left nobody
     can tell, so BUS went as it was typed over, or as the version came */
  const oneOfTwo = async (typer: 'saber' | 'hunter') => {
    plainDay(); as('saber', 7); await intime(0, 'HELO DROP'); await publish(); const v0 = version(); await intime(1, 'BUS'); expect(await amend()).toBe(true)
    as(typer, 8); await intime(1, 'HELO DROP'); as('hunter', 9); await load(v0)
    return said().filter(l => /In-time removed/.test(l.where)).map(l => [l.what, l.who, l.when])
  }
  it('one of two In-time lines alike is left: of one person’s two presses that can each be meant, the newer', async () => {
    expect(await oneOfTwo('hunter')).toEqual([['BUS', 'Hunter', '15/7 09:00']])
  })
  it('…and where the two presses are two people’s: earlier', async () => {
    expect(await oneOfTwo('saber')).toEqual([['BUS', 'earlier', '']])
  })
  /* filed by Saber with Plan B live; on Plan A rejected and put under Unavailable by Hunter; Plan B, which has its row, put in again */
  const heldByB = async () => { const p = await two(); await publish(); as('saber', 8); await file([PID.ranger]); as('hunter', 9); await plan(p.a); expect(await accept('x')).toBe(true); expect(await accept('u')).toBe(true); await plan(p.b) }
  it('a plan put in that was parked with the row of a meeting now under Unavailable: it is without it, and nothing waits once Hunter has rejected it', async () => {
    plainDay(); as('saber', 7); await heldByB()
    as('hunter', 10); expect(await accept('x')).toBe(true)
    expect(said()).toEqual([])
  })
  it('…or moved to Thursday by Hunter: nothing waits either', async () => {
    plainDay(); as('saber', 7); await heldByB()
    as('hunter', 10); await moveTo(3)
    expect(friday().ground.filter((g: any) => g.src).length).toBe(0)
    expect(said()).toEqual([])
  })
  it('a plan parked before AL1 was taken back and another AL1 put out: once AL2 is taken back too, what it brought is its picker’s', async () => {
    const { a, b } = await out(); await type(`ap:${FRI}.0.str`, '05:15'); expect(await amend()).toBe(true)
    await plan(a); expect(await withdraw()).toBe(true)
    as('saber', 8); await type(`ap:${FRI}.0.str`, '05:25'); expect(await amend()).toBe(true); await type(`ap:${FRI}.1.str`, '05:35'); expect(await amend()).toBe(true)
    as('hunter', 9); await plan(b); as('saber', 10); expect(await withdraw()).toBe(true)
    expect(who(/MASS BRIEF/)).toEqual(['Hunter'])
  })
  it('filed on one plan, and deleted since on another: nothing waits, on either', async () => {
    const { a, b } = await out()
    as('saber', 8); await file(['pike'], 'Lunch')
    as('hunter', 9); await plan(a); await copyPlan()
    as('saber', 10); await plan(b); await remove('Lunch')
    as('saber', 11); await plan(a)
    expect(said()).toEqual([])
  })
})

describe('the person', () => {
  it('SANS: who changed Friday’s answer, not who ticked for later days', async () => {
    const { a } = await out()
    as('saber', 8); await tickSans()
    as('hunter', 9); await plan(a); expect(who(/SANS/)).toEqual(['Saber'])
    as('hunter', 9, 0, 18); await tickSans()
    expect(who(/SANS/)).toEqual(['Saber'])
    as('hunter', 9, 0, 19); await tickSans()
    expect(who(/SANS/)).toEqual(['Saber'])
  })
  it('a posting out set before the day went out, that runs after it: who set it', async () => {
    plainDay(); as('hunter', 7); expect(postOut(PID.ranger, '2026-07-16', 'overseas')).toBe(true); await settle()
    as('saber', 8); await publish(); expect(who(/Posted out/)).toEqual([])
    pastMidnight(); as('saber', 9, 0, 16)
    expect(who(/Posted out/)).toEqual(['Hunter'])
  })
  it('a person deleted, off a seat of both plans: who deleted them, whoever picks a plan after', async () => {
    const { a, b } = await out()
    as('saber', 8); expect(deletePerson('rocky')).toBeNull(); await settle()
    as('hunter', 9); await plan(a); expect(who(/FCP/)).toEqual(['Saber'])
    as('hunter', 10); await plan(b); expect(who(/FCP/)).toEqual(['Saber'])
  })
  it('…but a plan picked first that never had them there: who picked it', async () => {
    plainDay(); as('saber', 7); const { a, b } = await two(); await seat(FRONT, ''); await plan(a); await publish()
    as('hunter', 8); await plan(b); expect(who(/FCP/)).toEqual(['Hunter'])
    as('saber', 9); expect(deletePerson('rocky')).toBeNull(); await settle()
    expect(who(/FCP/)).toEqual(['Hunter'])
  })
})

describe('one line about a person and a plan both', () => {
  /** Plan A with this person in this place, Plan B without, and B put out */
  const with1 = async (place: string, person: string) => { plainDay(); as('saber', 7); await file([PID.ranger, 'pike']); const p = await two(); await plan(p.a); await seat(place, person); await plan(p.b); await publish(); return p }
  it('Hex deleted by Hunter; Saber then picks a plan with Nomad in that seat: Saber, who put Nomad there', async () => {
    const { a } = await with1(FRONT, 'badger'); as('hunter', 8); expect(deletePerson('rocky')).toBeNull(); await settle(); expect(who(/Hex/)).toEqual(['Hunter'])
    as('saber', 9); await plan(a); expect(who(/replaces Hex/)).toEqual(['Saber'])
  })
  it('Nomad taken out of the meeting by Saber; Hunter picks a plan that has Nomad on a row: Hunter, for the one line that says both', async () => {
    const { a } = await with1(`a:${FRI}.1.0`, 'pike'); as('saber', 8); await save({}, 'Review', [PID.ranger]); expect(who(/Nomad taken out/)).toEqual(['Saber'])
    as('hunter', 9); await plan(a); expect(who(/Review → SODB/)).toEqual(['Hunter'])
  })
})

describe('its plan', () => {
  it('what a plan differed by as the day went out is its putter’s, and older than what is typed on it after', async () => {
    plainDay(); as('saber', 7); const { a, b } = await two(); await type(`ap:${FRI}.0.str`, '05:05'); await plan(a); await publish()
    as('saber', 8); await plan(b); expect(who(/MASS BRIEF/)).toEqual(['Saber'])
    as('hunter', 9); await type(`ap:${FRI}.0.end`, '06:15'); await plan(a)
    as('saber', 10); await plan(b)
    expect(who(/MASS BRIEF/)).toEqual(['Hunter'])
  })
  it('an amendment taken back: what the plan put in differs by from the older day is its putter’s', async () => {
    plainDay(); as('saber', 7); const { a, b } = await two(); await publish()
    as('saber', 8); await type(`ap:${FRI}.0.str`, '05:05'); expect(await amend()).toBe(true); await plan(a); await plan(b)
    as('hunter', 9); await plan(a); await type(`ap:${FRI}.1.str`, '05:55'); await plan(b)
    as('saber', 10); expect(await withdraw()).toBe(true)
    expect(who(/MASS BRIEF/)).toEqual(['Saber'])
  })
})

describe('lines that read the same', () => {
  const doors = { 'In-time': intime, traffic } as const
  it.each(['In-time', 'traffic'] as const)('two %s lines given the same words by two people: each is its own maker’s, at its own time', async list => {
    const door = doors[list]
    await out(async () => { await door(0, 'ALPHA'); await door(1, 'BRAVO') })
    as('saber', 8); await door(0, 'BUS')
    as('hunter', 9); await door(1, 'BUS')
    expect(said().map(l => [l.what, l.who, l.when]).sort()).toEqual([['ALPHA → BUS', 'Saber', '15/7 08:00'], ['BRAVO → BUS', 'Hunter', '15/7 09:00']])
    expect(globalUndo().ok).toBe(true); await settle(); expect(who(/BUS/)).toEqual(['Saber'])
    expect(globalRedo().ok).toBe(true); await settle(); expect(who(/BUS/).sort()).toEqual(['Hunter', 'Saber'])
  })
  it.each(['In-time', 'traffic'] as const)('one of two %s lines alike taken off: who took it, though the other is typed over and back', async list => {
    const door = doors[list]
    await out(async () => { await door(0, 'BUS'); await door(1, 'BUS') })
    as('saber', 8); await door(0, null)
    as('hunter', 9); await door(0, 'JET'); await door(0, 'BUS')
    expect(who(/BUS/)).toEqual(['Saber'])
  })
  it('two notes of the same words: one written over by Saber, the other typed over and back by Hunter', async () => {
    await out(async () => { await note(0, 'MAPS'); await note(1, 'MAPS') })
    as('saber', 8); await note(0, 'PENS')
    as('hunter', 9); await note(1, 'BOOKS'); await note(1, 'MAPS')
    expect(who(/PENS/)).toEqual(['Saber'])
  })
  it('a line cleared and its blank taken off by Saber; another blank come and gone by Hunter: Saber', async () => {
    await out(async () => { await traffic(0, 'ALPHA'); await traffic(1, 'BRAVO'); await note(0, 'MAPS') })
    as('saber', 8); await traffic(0, ''); await traffic(0, null); await note(0, ''); await note(0, null)
    as('hunter', 9); await traffic(0, ''); await traffic(0, 'BRAVO'); await note(0, ''); await note(0, null)
    expect(said().map(l => [l.what, l.who, l.when])).toEqual([['ALPHA', 'Saber', '15/7 08:00'], ['MAPS', 'Saber', '15/7 08:00']])
  })
  it('a line cleared by Saber and that same blank taken off by Hunter: Hunter', async () => {
    await out(async () => { await traffic(0, 'ALPHA'); await note(0, 'MAPS') })
    as('saber', 8); await traffic(0, ''); await note(0, '')
    as('hunter', 9); await traffic(0, null); await note(0, null)
    expect(said().map(l => [l.what, l.who])).toEqual([['ALPHA', 'Hunter'], ['MAPS', 'Hunter']])
  })
  it('a list that reads as it went out again is done with: who changes it next', async () => {
    await out(async () => { await traffic(0, 'BUS'); await traffic(1, 'BUS') })
    as('saber', 8); await traffic(0, null); await traffic(1, 'BUS'); expect(said()).toEqual([])
    as('hunter', 9); await traffic(1, null)
    expect(who(/BUS/)).toEqual(['Hunter'])
  })
})

it('two placeholders alike on one row, put there by two people for two different people: each is its own maker’s', async () => {
  plainDay(); friday().allhands[0].who = [PID.ranger, 'pike']; as('saber', 7); await publish()
  as('saber', 8); await seat(`a:${FRI}.0.0`, 'ALL AVAIL')
  as('hunter', 9); await seat(`a:${FRI}.0.1`, 'ALL AVAIL')
  expect(said().map(l => [l.what, l.who, l.when]).sort()).toEqual([['ALL AVAIL replaces Nomad', 'Hunter', '15/7 09:00'], ['ALL AVAIL replaces Ranger', 'Saber', '15/7 08:00']])
})

it('a copy names nobody: it starts with its original’s names', async () => {
  await out()
  as('saber', 8); await type(`ap:${FRI}.0.str`, '05:05'); await save({ sTime: '09:20' })
  as('hunter', 9); await copyPlan(); on(15, 10)
  expect(said().map(l => l.who)).toEqual(['Saber', 'Saber'])
})

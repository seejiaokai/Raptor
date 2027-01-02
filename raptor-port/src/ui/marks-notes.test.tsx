// @vitest-environment jsdom
/* THE DAY'S NOTES ARE MARKED BY THEIR WORDS ALONE (his D4964, 1 Jan 27; D98, D4165; [UNPUBLISH-MARKS]). A note whose words are on
   no note of the version that is out waits, then wears the amendment's colour; one whose words are there wears no new mark, dragged,
   typed over another or typed afresh, and an earlier colour stays on its words. Of two notes of the very same words either may wear
   the colour: accepted, so no case here names which, but where the app is steady about it. Most are the readers' and checkers' cases
   that failed a design before this one. In-times and traffic keep their own marks. */
import { describe, expect, it } from 'vitest'
import { friday, intime, note, said } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { amend, FRI, go, pend, pub, settle, txt, unpub } from '../test-support/ground-load-kit'
import { drag, dragT, issue, N, notes, R, returnsThrough, round, T, three, useMarksWorld } from '../test-support/marks-kit'
import { alAttr, SCHED } from '../engine/publish'
import { noteText } from '../engine/note'

const A = 'FIRST', B = 'SECOND', C = 'THIRD', solid = 'data-alc="1"'
const title = () => txt('wl:4.0', 'EARLY')
useMarksWorld()

describe('1 twins', () => {
  it('1a the line above two equal lines taken off: the colour stays on the one AL1 changed', async () => {
    await three(0, 'FOO'); await three(1, 'X'); await three(2, 'CHECK'); await pub(FRI)
    await three(1, 'CHECK'); await amend(FRI)
    expect.soft([N(), T(), R()], 'AL1 out').toEqual(Array(3).fill(['FOO:0', 'CHECK:1', 'CHECK:0']))
    await three(0, null)
    expect(pend(FRI)).toBe(3)
    expect.soft(R().filter(x => !x.startsWith('gap')), 'traffic').toEqual(['CHECK:1', 'CHECK:0'])
    expect.soft(N(), 'notes').toEqual(['CHECK:1', 'CHECK:0'])
    await amend(FRI)
    expect.soft(N(), 'notes, AL2 out').toEqual(['CHECK:1', 'CHECK:0'])
    await unpub(FRI)
    expect.soft(N(), 'notes, AL2 withdrawn').toEqual(['CHECK:1', 'CHECK:0'])
  })
  it('1b a line added above two equal lines', async () => {
    await note(0, 'X'); await note(1, 'CHECK'); await pub(FRI); await note(0, 'CHECK'); await amend(FRI)
    expect(N()).toEqual(['CHECK:1', 'CHECK:0'])
    await note(2, 'NEW'); arrow('mv:n.4.2', 'mv:n.4.0'); await settle()
    expect(pend(FRI)).toBe(1)
    expect.soft(N()).toEqual(['NEW:-2', 'CHECK:1', 'CHECK:0'])
  })
  it('1c the first copy and a line above gone: the copy AL1 added keeps its colour', async () => {
    await note(0, 'EP'); await note(1, 'CHECK'); await note(2, 'FOD'); await pub(FRI)
    await note(3, 'CHECK'); await amend(FRI)
    expect(N()).toEqual(['EP:0', 'CHECK:0', 'FOD:0', 'CHECK:1'])
    await note(0, null); await note(0, null)
    expect(pend(FRI)).toBe(2)
    expect.soft(N()).toEqual(['FOD:0', 'CHECK:1'])
  })
  it('1d the first of two equal notes taken off, AL1 on the second', async () => {
    await note(0, 'CHECK'); await pub(FRI); await note(1, 'CHECK'); await amend(FRI); await note(0, null)
    expect(pend(FRI)).toBe(1)
    expect.soft(N()).toEqual(['CHECK:1'])
  })
  it('1e the in-times alone, a line above two equal ones taken off and another re-timed', async () => {
    await intime(0, '05:00 GYM'); await intime(1, '06:10 VL'); await intime(2, '06:00 VL'); await intime(3, '07:00 RU'); await pub(FRI)
    await intime(1, '06:00 VL'); await amend(FRI)
    expect.soft(T()).toEqual(['05:00 GYM:0', '06:00 VL:1', '06:00 VL:0', '07:00 RU:0'])
    await intime(0, null); await intime(2, '07:10 RU')
    expect.soft(T()).toEqual(['06:00 VL:1', '06:00 VL:0', '07:10 RU:-2'])
  })
})

it("2 words typed into each other's place: a new order alone, no note marked (D4964); in-times and traffic keep their marks", async () => {
  await three(0, 'AAA'); await three(1, 'BBB'); await pub(FRI)
  await three(0, 'BBB'); await three(1, 'AAA')
  expect(pend(FRI)).toBe(3)
  expect(said().map(l => l.where)).toEqual(['WAVE 1 · In-time · order changed', 'WAVE 1 · traffic · order changed', 'Day note · order changed'])
  expect.soft(N(), 'notes').toEqual(['BBB:0', 'AAA:0'])
  expect.soft(T(), 'in-times').toEqual(['BBB:-1', 'AAA:-1'])
  expect.soft(R(), 'traffic').toEqual(['BBB:-1', 'AAA:0', 'gap:-1'])
  await amend(FRI); expect.soft(N(), 'out').toEqual(['BBB:0', 'AAA:0'])
  await unpub(FRI); expect.soft(N(), 'withdrawn').toEqual(['BBB:0', 'AAA:0'])
})

it('2b a note typed over another with the words of one taken off: no note marked (D4964)', async () => {
  await note(0, 'AAA'); await note(1, 'BBB'); await note(2, 'CCC'); await pub(FRI)
  await note(0, null); await note(1, 'AAA')
  expect([pend(FRI), said().map(l => l.where + ' ' + l.what)]).toEqual([2, ['Day note removed CCC', 'Day note · order changed AAA, BBB, CCC → BBB, AAA']])
  await round(['BBB:0', 'AAA:0'], ['BBB:0', 'AAA:0'])
})

it('2c words on no note of the version that is out wait, wherever they were typed, and go out in the colour (D4964)', async () => {
  await note(0, 'AAA'); await note(1, 'BBB'); await pub(FRI)
  await note(0, 'BBB'); await note(1, 'NEW')
  expect(said().map(l => l.where)).toHaveLength(pend(FRI))
  await round(['BBB:0', 'NEW:-1'], ['BBB:0', 'NEW:1'])
})

it('3 moved and changed, AL1 colour, both press orders, typed back', async () => {
  await note(0, 'X'); await note(1, 'B'); await pub(FRI); await note(0, 'A'); await amend(FRI)
  for (const moveFirst of [true, false]) {
    if (moveFirst) { arrow('mv:n.4.0', 'mv:n.4.1'); await settle(); await note(1, 'C') } else { await note(0, 'C'); arrow('mv:n.4.0', 'mv:n.4.1'); await settle() }
    expect.soft(N(), 'moveFirst ' + moveFirst).toEqual(['B:0', 'C:-2'])
    await amend(FRI); expect.soft(N()).toEqual(['B:0', 'C:2'])
    await unpub(FRI); expect.soft(N()).toEqual(['B:0', 'C:-2'])
    await note(1, 'A'); expect.soft(N()).toEqual(['B:0', 'A:1']); expect(pend(FRI)).toBe(1)
    arrow('mv:n.4.1', 'mv:n.4.0'); await settle(); expect.soft([pend(FRI), N()]).toEqual([0, ['A:1', 'B:0']])
  }
})

it('4 deleted, retyped, one added above, published: no leftover add', async () => {
  await note(0, 'X'); await note(1, 'FOD'); await pub(FRI); await note(0, 'EP'); await amend(FRI)
  await note(1, null); await note(1, 'FOD'); await note(2, 'NEW'); arrow('mv:n.4.2', 'mv:n.4.0'); await settle()
  expect.soft(Object.keys(SCHED.added)).toEqual(['dn:4.0'])
  expect.soft([pend(FRI), N()]).toEqual([1, ['NEW:-2', 'EP:1', 'FOD:0']])
  await amend(FRI)
  const c = SCHED.als[1].snap.c
  expect.soft([c['dn:4.0'], c['dn:4.1'], c['dn:4.2']]).toEqual([2, 1, undefined])
  await unpub(FRI); expect.soft(N()).toEqual(['NEW:-2', 'EP:1', 'FOD:0'])
})

describe('put back, then another note dragged', () => {
  it('P1 the last note taken off and typed again, then the first dragged to the foot', async () => {
    await note(0, 'FOD'); await note(1, 'BRIEF'); await note(2, 'BUS'); await pub(FRI)
    await note(2, null); await note(2, 'BUS')
    expect([pend(FRI), N()]).toEqual([0, ['FOD:0', 'BRIEF:0', 'BUS:0']])
    await drag(0, 2)
    expect(pend(FRI)).toBe(1)
    await round(['BRIEF:0', 'BUS:0', 'FOD:0'], ['BRIEF:0', 'BUS:0', 'FOD:0'])
  })
  it('P2 the same with AL1\'s colour on the note typed again', async () => {
    await note(0, 'FOD'); await note(1, 'BRIEF'); await note(2, 'TAXI'); await pub(FRI); await note(2, 'BUS'); await amend(FRI)
    await note(2, null); await note(2, 'BUS')
    expect([pend(FRI), N()]).toEqual([0, ['FOD:0', 'BRIEF:0', 'BUS:1']])
    await drag(0, 2)
    await round(['BRIEF:0', 'BUS:1', 'FOD:0'], ['BRIEF:0', 'BUS:1', 'FOD:0'])
  })
  it('P3 two notes dragged round and their words typed back, then a third dragged to the top', async () => {
    await note(0, 'FOD'); await note(1, 'BRIEF'); await note(2, 'BUS'); await pub(FRI)
    await drag(0, 1); await note(0, 'FOD'); await note(1, 'BRIEF')
    expect([pend(FRI), N()]).toEqual([0, ['FOD:0', 'BRIEF:0', 'BUS:0']])
    await drag(2, 0)
    expect.soft(N()).toEqual(['BUS:0', 'FOD:0', 'BRIEF:0'])
  })
  it('P4 the control: the same drag with nothing put back first', async () => {
    await note(0, 'FOD'); await note(1, 'BRIEF'); await note(2, 'BUS'); await pub(FRI); await drag(0, 2)
    await round(['BRIEF:0', 'BUS:0', 'FOD:0'], ['BRIEF:0', 'BUS:0', 'FOD:0'])
  })
})

describe('equal notes', () => {
  it('E0 of two equal notes, one in the colour of AL1, one taken off: nothing waits on the one that stays', async () => {
    await note(0, 'POOL'); await note(1, 'GYM'); await pub(FRI); await note(0, 'GYM'); await amend(FRI)
    await drag(0, 1); expect(pend(FRI)).toBe(0)
    await note(0, null)
    expect([pend(FRI), N().length]).toEqual([1, 1])
    expect(['GYM:0', 'GYM:1']).toContain(N()[0])
  })
  it('E1 three equal, coloured by the Original, AL1 and AL2; a line added above, then the middle one gone', async () => {
    await note(0, 'GYM'); await pub(FRI); await note(1, 'GYM'); await amend(FRI); await note(2, 'GYM'); await amend(FRI)
    expect(N()).toEqual(['GYM:0', 'GYM:1', 'GYM:2'])
    await note(3, 'NEW'); await drag(3, 0)
    await round(['NEW:-3', 'GYM:0', 'GYM:1', 'GYM:2'], ['NEW:3', 'GYM:0', 'GYM:1', 'GYM:2'])
    await note(2, null)
    await round(['NEW:-3', 'GYM:0', 'GYM:2'], ['NEW:3', 'GYM:0', 'GYM:2'])
  })
  it('E2 four equal, AL1 on the third; a twin typed over and back, then the first gone', async () => {
    for (const [i, v] of ['GYM', 'GYM', 'POOL', 'GYM'].entries()) await note(i, v)
    await pub(FRI); await note(2, 'GYM'); await amend(FRI)
    await note(1, 'ZED'); expect.soft(N()).toEqual(['GYM:0', 'ZED:-2', 'GYM:1', 'GYM:0'])
    await note(1, 'GYM'); expect.soft([pend(FRI), N()]).toEqual([0, ['GYM:0', 'GYM:0', 'GYM:1', 'GYM:0']])
    await note(0, null)
    await round(['GYM:0', 'GYM:1', 'GYM:0'], ['GYM:0', 'GYM:1', 'GYM:0'])
  })
  it('E3 a twin dragged past the other, nothing waits; then a line added above', async () => {
    await note(0, 'POOL'); await note(1, 'GYM'); await pub(FRI); await note(0, 'GYM'); await amend(FRI)
    await drag(0, 1); expect.soft([pend(FRI), N()]).toEqual([0, ['GYM:1', 'GYM:0']])
    await note(2, 'NEW'); await drag(2, 0)
    await round(['NEW:-2', 'GYM:1', 'GYM:0'], ['NEW:2', 'GYM:1', 'GYM:0'])
  })
  it('E4 in-times: three equal with two colours, a line above taken off, another re-timed', async () => {
    for (const [i, v] of ['05:00 GYM', '06:10 VL', '06:20 VL', '06:00 VL', '07:00 RU'].entries()) await intime(i, v)
    await pub(FRI); await intime(1, '06:00 VL'); await amend(FRI); await intime(2, '06:00 VL'); await amend(FRI)
    expect.soft(T()).toEqual(['05:00 GYM:0', '06:00 VL:1', '06:00 VL:2', '06:00 VL:0', '07:00 RU:0'])
    await intime(0, null); await intime(3, '07:10 RU')
    await round(['06:00 VL:1', '06:00 VL:2', '06:00 VL:0', '07:10 RU:-3'], ['06:00 VL:1', '06:00 VL:2', '06:00 VL:0', '07:10 RU:3'], T)
    await dragT(3, 0); expect([pend(FRI), T()]).toEqual([3, ['07:10 RU:-3', '06:00 VL:1', '06:00 VL:2', '06:00 VL:0']])
  })
  it('E5 a second copy added and dragged above the first: one waits and one keeps the colour, whichever (D4964)', async () => {
    await note(0, 'POOL'); await pub(FRI); await note(0, 'GYM'); await amend(FRI); await note(1, 'GYM'); await drag(1, 0)
    expect([pend(FRI), N().sort()]).toEqual([1, ['GYM:-2', 'GYM:1']])
  })
})

describe('typed (D4964)', () => {
  it('Y1 three notes typed round', async () => {
    await note(0, 'AAA'); await note(1, 'BBB'); await note(2, 'CCC'); await pub(FRI)
    await note(0, 'BBB'); await note(1, 'CCC'); await note(2, 'AAA')
    expect(pend(FRI)).toBe(1)
    await round(['BBB:0', 'CCC:0', 'AAA:0'], ['BBB:0', 'CCC:0', 'AAA:0'])
  })
  it('Y2 A, C: A taken off and A typed over C', async () => {
    await note(0, 'AAA'); await note(1, 'CCC'); await pub(FRI); await note(0, null); await note(0, 'AAA')
    expect([pend(FRI), N()]).toEqual([1, ['AAA:0']])
  })
  it('Y3 a swap typed, then one of them dragged, and the day put back', async () => {
    await note(0, 'AAA'); await note(1, 'BBB'); await note(2, 'CCC'); await pub(FRI)
    await note(0, 'BBB'); await note(1, 'AAA'); await drag(2, 0)
    expect([pend(FRI), N()]).toEqual([1, ['CCC:0', 'BBB:0', 'AAA:0']])
    await drag(0, 2); await note(0, 'AAA'); await note(1, 'BBB')
    expect.soft([pend(FRI), N(), Object.keys(SCHED.pending)]).toEqual([0, ['AAA:0', 'BBB:0', 'CCC:0'], []])
  })
  it('Y4 a typed note beside a box that was put back', async () => {
    await note(0, 'AAA'); await note(1, 'BBB'); await pub(FRI); press({ ndel: '4.1' }); await settle(); await note(1, 'BBB'); await txt('wl:4.0', 'EARLY')
    await round(['AAA:0', 'BBB:0'], ['AAA:0', 'BBB:0'])
  })
})

describe('typed order (D4964)', () => {
  for (const action of ['swap', 'drag', 'remove and overwrite', 'remove and drag']) it(action, async () => {
    const remove = action.startsWith('remove'), drag = action.endsWith('drag')
    await note(0, 'OLD'); await note(1, B); if (remove) await note(2, C)
    await pub(FRI); await note(0, A); await issue(1)
    const original = () => expect(notes()).toEqual(remove ? [1, 0, 0] : [1, 0])
    await returnsThrough(1, async () => {
      if (remove) await note(drag ? 2 : 0, null)
      if (drag) { arrow('mv:n.4.0', 'mv:n.4.1'); await settle() }
      else { if (!remove) await note(0, B); await note(1, A) }
      expect(pend(FRI)).toBe(remove ? 2 : 1)
      expect(said().filter(l => l.where === 'Day note · order changed')).toHaveLength(1)
      expect(Object.keys(SCHED.added)).toEqual([])
    }, original, (_, stage) => {
      expect(friday().notes.map(noteText)).toEqual([B, A])
      /* D4964: by their words alone, so a typed swap reads as a drag does, and AL1's colour stays on its words */
      expect.soft(notes(), stage).toEqual([0, 1])
    })
  })
  it('typing the words back after a drag stays clean beside an unrelated swap', async () => {
    for (const [i, s] of [A, B, C, 'FOURTH'].entries()) await note(i, s)
    await pub(FRI)
    arrow('mv:n.4.0', 'mv:n.4.1'); await settle()
    await note(0, A); await note(1, B)
    expect(pend(FRI)).toBe(0)
    arrow('mv:n.4.2', 'mv:n.4.3'); await settle()
    expect(pend(FRI)).toBe(1)
    expect(notes()).toEqual([0, 0, 0, 0])
  })
  it('a deletion with the surviving words back in their issued order marks no word', async () => {
    await note(0, A); await note(1, C); await pub(FRI)
    await note(0, null); await note(0, A)
    expect([pend(FRI), notes()]).toEqual([1, [0]])
    expect(said().map(l => l.where)).toEqual(['Day note removed'])
  })
  it('a deleted note typed afresh across another note is a new order alone: no mark (D4964)', async () => {
    await note(0, A); await note(1, B); await pub(FRI)
    await note(0, null); await note(1, A)
    expect(pend(FRI)).toBe(1)
    expect.soft(notes()).toEqual([0, 0])
    expect(said().map(l => l.where)).toEqual(['Day note · order changed'])
    arrow('mv:n.4.1', 'mv:n.4.0'); await settle()
    expect([pend(FRI), notes()]).toEqual([0, [0, 0]])
  })
  it('one twin now reads as the deleted note, the untouched twin keeps its colour', async () => {
    await note(0, A); await note(1, B); await pub(FRI)
    await note(2, B); await issue(1)
    await returnsThrough(1, async () => {
      await note(0, null); await note(0, A)
      expect(said().map(l => l.where)).toEqual(['Day note removed'])
    }, () => expect(notes()).toEqual([0, 0, 1]), (_, stage) => {
      expect(friday().notes.map(noteText)).toEqual([A, B])
      expect.soft(notes(), stage).toEqual([0, 1])
    })
  })
})

describe('copies of several colours', () => {
  const vl = '06:00 VL', ru = '07:00 RU', later = '07:10 RU'
  for (const i of [0, 1, 2]) it('remove copy ' + (i + 1) + ' from three different colours', async () => {
    await note(0, A); await note(1, B); await pub(FRI)
    await note(2, B); await issue(1); await note(0, B); await issue(2)
    const ids = friday().notes.map((x: { rid: string }) => x.rid)
    expect(new Set(ids).size).toBe(3)
    const keep = (_: unknown, j: number) => j !== i
    await returnsThrough(2, async () => { await note(i, null); expect(pend(FRI)).toBe(1) },
      () => expect(notes()).toEqual([2, 0, 1]), (_, stage) => {
        expect(friday().notes.map((x: { rid: string }) => x.rid)).toEqual(ids.filter(keep))
        expect.soft(notes(), stage).toEqual([2, 0, 1].filter(keep))
      })
  })
  for (const first of [true, false]) it('drop the line above and one twin, first ' + first, async () => {
    await note(0, A); await note(1, B); await note(2, C); await pub(FRI)
    await note(3, B); await issue(1)
    await note(0, null)
    expect.soft(notes()).toEqual([0, 0, 1])
    await note(first ? 0 : 2, null)
    expect(pend(FRI)).toBe(2)
    expect.soft(notes()).toEqual(first ? [0, 1] : [0, 0])
  })
  for (const remove of [0, 1]) it('in-times without a distinguishing line, remove ' + remove, async () => {
    await intime(0, '06:10 VL'); await intime(1, vl); await intime(2, ru); await pub(FRI)
    await intime(0, vl); await issue(1)
    expect(T().map(x => +x.slice(x.lastIndexOf(':') + 1))).toEqual([1, 0, 0])
    await intime(remove, null)
    expect(T().map(x => +x.slice(x.lastIndexOf(':') + 1))).toEqual([-2, -2])
    await intime(1, later)
    // Both removals give precisely the same documents. The first equal line wins the tie.
    expect(T().map(x => +x.slice(x.lastIndexOf(':') + 1))).toEqual([1, -2])
  })
  it('an added second copy remains the last through two shifts and another issue', async () => {
    await note(0, A); await note(1, B); await pub(FRI)
    await note(2, B); await issue(1)
    expect(notes()).toEqual([0, 0, 1])
    await note(0, null); expect.soft(notes()).toEqual([0, 1])
    await issue(2); expect.soft(notes()).toEqual([0, 1])
    await note(2, C); arrow('mv:n.4.2', 'mv:n.4.0'); await settle()
    expect.soft(notes()).toEqual([-3, 0, 1])
    await issue(3); expect.soft(notes()).toEqual([3, 0, 1])
    await unpub(FRI); expect.soft(notes()).toEqual([-3, 0, 1])
  })
})

it('restored note words',async()=>{
  await note(0,'FOD')
  await note(1,'BRIEF')
  await pub(4)
  arrow('mv:n.4.0','mv:n.4.1')
  await settle()
  await note(0,'FOD')
  await note(1,'BRIEF')
  expect(pend(4)).toBe(0)
  expect.soft([0,1].map(i=>alAttr('dn:4.'+i)))
    .toEqual(['',''])
  await title()
  expect(pend(4)).toBe(1)
  expect(await amend(4)).toBe(true)
  const a=SCHED.als[0]
  expect(a.units).toBe(1)
  expect([0,1].map(i=>a.snap.c['dn:4.'+i]))
    .toEqual([undefined,undefined])
})

it('replacement note',async()=>{
  await pub(4)
  await note(0,'FOD')
  await amend(4)
  await note(0,null)
  await note(0,'FOD')
  expect(pend(4)).toBe(0)
  expect.soft(alAttr('dn:4.0')).toContain(solid)
  await title()
  expect(await amend(4)).toBe(true)
  expect.soft(SCHED.als[1].snap.c['dn:4.0']).toBe(1)
  expect(await unpub(4)).toBe(true)
  expect.soft(alAttr('dn:4.0')).toContain(solid)
})

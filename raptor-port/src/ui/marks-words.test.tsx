// @vitest-environment jsdom
/* [UNPUBLISH-MARKS] D98, AM20, AM37c. The same edits through all three editors, checked against literal
   positions and colours, including a real amendment beside a put-back. No call to the rebuild as an oracle. */
import { describe, expect, it } from 'vitest'
import { intime, note, said, traffic } from '../test-support/waiting-doors'
import { arrow } from '../test-support/waiting-kit'
import { copyPlan, FRI, load, pend, plan, plans, pub, redo, settle, txt, undo, unpub, ver } from '../test-support/ground-load-kit'
import { air, at, issue, notes, three as edit, times, useMarksWorld, wave, words } from '../test-support/marks-kit'
import { SCHED } from '../engine/publish'

useMarksWorld(true)

const swap = async (i: number) => {
  const [x, y] = wave().traffic.slice(i)
  for (const p of ['mv:n.4.', 'mv:it.4.0.']) { arrow(p + i, p + (i + 1)); await settle() }
  // Traffic has no grip. Type the opposite words on its two lines.
  await traffic(i, y); await traffic(i + 1, x)
}
const A = 'FIRST', B = 'SECOND', C = 'THIRD'
type Case = {
  run: () => Promise<void>, text: string[], colours: string, count: number, add?: number, gone?: number,
  move?: boolean, reporting?: string, traffic?: string
}
// b = the second line's issued colour, * = the amendment, . = plain, - = a removed Traffic line.
// An order or removal alone still marks the in-time list (al-gaps), and a Traffic swap keeps the
// first line and shows the second as added and removed (D3283). A note move has no word mark.
const cases: Record<string, Case> = {
  'delete then type again': { run: async () => { await edit(1, null); await edit(1, B) }, text: [A, B], colours: '.b', count: 0 },
  'swap then type back': { run: async () => { await swap(0); await edit(0, A); await edit(1, B) }, text: [A, B], colours: '.b', count: 0 },
  'first typed over with second': { run: () => edit(0, B), text: [B, B], colours: '*b', count: 3 },
  'second typed over with first': { run: () => edit(1, A), text: [A, A], colours: '.*', count: 3 },
  'two equal words pass each other': { run: async () => { await edit(0, B); await swap(0) }, text: [B, B], colours: '*b', count: 3 },
  'insert above': { run: async () => { await edit(2, C); await swap(1); await swap(0) }, text: [C, A, B], colours: '*.b', count: 3, add: 0 },
  'remove above': { run: () => edit(0, null), text: [B], colours: 'b', count: 3, gone: 1, reporting: '*', traffic: '-b' },
  'move then change': { run: async () => { await swap(0); await edit(1, C) }, text: [B, C], colours: 'b*', count: 6, add: 1, gone: 1, traffic: '-b*' },
  'swap': { run: () => swap(0), text: [B, A], colours: 'b.', count: 3, move: true, reporting: '**', traffic: '*.-' },
  'empty one box': { run: () => edit(0, ''), text: ['', B], colours: '*b', count: 3, reporting: '*' },
  'remove both': { run: async () => { await edit(1, null); await edit(0, null) }, text: [], colours: '', count: 6, gone: 2, traffic: '--' },
}
async function prepare(n: number) {
  await edit(0, A); await edit(1, n > 1 ? 'OLD' : B); await pub(FRI)
  if (n > 1) { await edit(1, B); await issue(1) }
  if (n > 2) { await txt('wl:4.0', 'EARLY'); await issue(2) }
  expect(pend(FRI)).toBe(0)
  expect(words()).toEqual(Array(3).fill([A, B]))
}
function check(c: Case, n: number, out: boolean, stage: string) {
  const seq = out ? n : -n, old = n > 1 ? 1 : 0
  const read = (s: string) => [...s].map(x => x === 'b' ? old : x === '*' ? seq : x === '-' ? 'gap' + seq : 0)
  expect(words(), stage).toEqual([c.text, c.text.filter(Boolean), c.text])
  expect.soft(notes(), stage + ' notes').toEqual(read(c.colours))
  expect.soft(times(), stage + ' in-times').toEqual(read(c.reporting ?? c.colours))
  expect.soft(air(), stage + ' traffic').toEqual(read(c.traffic ?? c.colours))
  expect.soft([at('it:4.0'), at('tr:4.0')], stage + ' lists').toEqual(Array(2).fill(c.count ? seq : old))
  const which = (book: object, re: RegExp) => Object.keys(book).filter(k => re.test(k)).sort()
  expect.soft(which(SCHED.added, /^dn:4\./), stage + ' additions').toEqual(out || c.add == null ? [] : ['dn:4.' + c.add])
  expect.soft(which(SCHED.pending, /^del:4\.\d+\.note$/), stage + ' removals').toHaveLength(out ? 0 : c.gone ?? 0)
  expect.soft(which(SCHED.pending, /^mov:4\.\d+\.note$/), stage + ' moves').toHaveLength(!out && c.move ? 1 : 0)
}
for (const n of [1, 2, 3]) describe('AL' + n, () => {
  for (const [name, c] of Object.entries(cases)) it(name, async () => {
    await prepare(n)
    const frozen = JSON.stringify([SCHED.orig, SCHED.als])
    await c.run()
    expect.soft(pend(FRI), 'the three lists').toBe(c.count)
    check(c, n, false, 'before')
    await txt('wl:4.0', 'LATE')
    const list = said()
    expect(list).toHaveLength(1 + c.count)
    await issue(n)
    check(c, n, true, 'issued')
    const rec = JSON.stringify(SCHED.als.at(-1))
    expect(await unpub(FRI)).toBe(true)
    check(c, n, false, 'withdrawn')
    expect(JSON.stringify([SCHED.orig, SCHED.als])).toBe(frozen)
    expect(Object.values<any>(SCHED.retired).map(x => JSON.stringify(x.rec))).toContain(rec)
    expect(Object.values(SCHED.sign[FRI])).toEqual(['', '', '', ''])
    expect([pend(FRI), said()]).toEqual([c.count + 1, list])
    await undo(); check(c, n, true, 'Undo')
    await redo(); check(c, n, false, 'Redo')
    await issue(n); check(c, n, true, 'again')
    expect(Object.values<any>(SCHED.retired).map(x => JSON.stringify(x.rec))).toContain(rec)
    // Now actually make those edits after a withdrawal. Load the version that is out to start from
    // its words, then repeat the presses. The old published marks should come back with that load.
    expect(await unpub(FRI)).toBe(true)
    await load(FRI, ver(FRI))
    check(cases['delete then type again']!, n, false, 'load after withdrawal')
    await c.run()
    expect(pend(FRI)).toBe(c.count)
    check(c, n, false, 'edited after withdrawal')
  }, 60000)
})

it('twins with different colours, then change the first and then delete it', async () => {
  await edit(0, B); await pub(FRI); await edit(1, B); await issue(1)
  expect([notes(), times(), air()]).toEqual(Array(3).fill([0, 1]))
  await swap(0)
  expect(pend(FRI)).toBe(0)
  expect.soft([notes(), times(), air()]).toEqual(Array(3).fill([0, 1]))
  await edit(0, A)
  expect.soft([notes(), times(), air()]).toEqual(Array(3).fill([-2, 1]))
  await edit(0, null)
  expect.soft(notes()).toEqual([0])
  expect.soft(times()).toEqual([-2])
  expect.soft(air()).toEqual([0, 'gap-2'])
})

it('a third copy leaves the second in place and the first moves', async () => {
  await prepare(2)
  await note(2, A); await note(0, B)
  expect(pend(FRI)).toBe(2)
  expect.soft(notes()).toEqual([-2, 1, 0])
  expect.soft(SCHED.added['dn:4.0']).toBeTruthy()
  await issue(2)
  expect.soft(notes()).toEqual([2, 1, 0])
  expect(await unpub(FRI)).toBe(true)
  expect.soft(notes()).toEqual([-2, 1, 0])
})

it('an older colour on the second of two equal lines survives another edit of the first', async () => {
  await prepare(2)
  await edit(0, B); await issue(2)
  expect.soft([notes(), times(), air()]).toEqual(Array(3).fill([2, 1]))
  await edit(0, C)
  expect.soft([notes(), times(), air()]).toEqual(Array(3).fill([-3, 1]))
  await issue(3); expect.soft([notes(), times(), air()]).toEqual(Array(3).fill([3, 1]))
  expect(await unpub(FRI)).toBe(true)
  expect.soft([notes(), times(), air()]).toEqual(Array(3).fill([-3, 1]))
})

it('D4531 2A, words added above and the original typed again past another line', async () => {
  await intime(0, 'TANKER 09:00'); await intime(1, 'HELO 10:00')
  await pub(FRI)
  await intime(0, 'TANKER 09:00 WX'); await intime(2, 'TANKER 09:00')
  expect(pend(FRI)).toBe(2)
  expect(times()).toEqual([-1, 0, -1])
  await issue(1); expect(times()).toEqual([1, 0, 1])
  await unpub(FRI); expect(times()).toEqual([-1, 0, -1])
})

it('an in-time removal colour survives a later edit of a different remaining line', async () => {
  await intime(0, A); await intime(1, B); await intime(2, C); await pub(FRI)
  await intime(2, null); await issue(1)
  expect(times()).toEqual([1, 1])
  await intime(0, C); expect(times()).toEqual([-2, 1])
  await issue(2); expect(times()).toEqual([2, 1])
  await unpub(FRI); expect(times()).toEqual([-2, 1])
})

it('a new plan, a load of the current version and of an older one, Undo and Redo', async () => {
  await prepare(2)
  const latest = ver(FRI), b = await copyPlan(FRI), a = plans(FRI).find(x => x !== b)!
  await cases['swap then type back']!.run()
  await plan(FRI, a); await plan(FRI, b)
  const same = () => expect.soft([notes(), times(), air()]).toEqual(Array(3).fill([0, 1]))
  same()
  await edit(0, C)
  const different = () => expect.soft([notes(), times(), air()]).toEqual(Array(3).fill([-2, 1]))
  different()
  await load(FRI, latest); same()
  await undo(); different()
  await redo(); same()
  await load(FRI, latest.replace(/#1$/, '#0'))
  expect(words()).toEqual(Array(3).fill([A, 'OLD']))
  expect.soft([notes(), times(), air()]).toEqual(Array(3).fill([0, -2]))
  await undo(); same()
  await redo(); expect.soft([notes(), times(), air()]).toEqual(Array(3).fill([0, -2]))
}, 60000)

it('edit while AL3 is out, withdraw it, type the issued words again after withdrawal', async () => {
  await prepare(3)
  await edit(0, C); await issue(3)
  await edit(0, A)
  expect([notes(), times(), air()]).toEqual(Array(3).fill([-4, 1]))
  expect(await unpub(FRI)).toBe(true)
  expect(pend(FRI)).toBe(0)
  expect.soft([notes(), times(), air()]).toEqual(Array(3).fill([0, 1]))
  await cases['delete then type again']!.run()
  check(cases['delete then type again']!, 3, false, 'after withdrawal')
  await txt('wl:4.0', 'LATE'); await issue(3)
  expect.soft([notes(), times(), air()]).toEqual(Array(3).fill([0, 1]))
})

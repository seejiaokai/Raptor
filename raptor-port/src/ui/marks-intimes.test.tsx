// @vitest-environment jsdom
/* [INTIME-LINE-COLOURS] (D98, D2618, D4309, D4531; AM20). An amendment's colour says what changed when, so nothing done to a
   formation's callsign later may change it, and a line nobody touched wears none. The colours are written out, line by line:
   no call to the count or the matcher as an oracle. Two readers' proofs, the reverse of the first and the cases beside them. */
import { describe, expect, it } from 'vitest'
import { friday, intime, said } from '../test-support/waiting-doors'
import { arrow, press } from '../test-support/waiting-kit'
import { dragT, issue, mark, returnsThrough, times, useMarksWorld, wave } from '../test-support/marks-kit'
import { copyPlan, FRI, go, load, pend, plans, pub, redo, settle, txt, undo, unpub, ver } from '../test-support/ground-load-kit'
import { daySnapOf, SCHED } from '../engine/publish'
import { setPage, VWORK } from '../state/view'
import { boardHTML, waveMenu } from './board'
import { routeFocusOut } from './textedit'
import { dayHTML, dayPreviewHTML, itMarks, viewDayHTML, withDaySnap } from './html'

useMarksWorld(true)

const cs = 'ff:4.0.0.cs'
const alId = (n: number) => String(SCHED.als.find((a: any) => +a.di === FRI && +a.seq === n).id)
const name = (v: string) => txt(cs, v)
const list = async (...lines: string[]) => { for (const [i, v] of lines.entries()) await intime(i, v) }
const inTimes = () => said().filter(x => x.where.includes('In-time')).length
/** the colours on the look back at an issued version */
const back = (n: number) => withDaySnap(FRI, alId(n), () => itMarks(FRI, 0, daySnapOf(FRI, alId(n)).d.waves[0]).lines.map(mark))
const addLine = async (v: string) => { press({ gline: '4.0' }); await settle(); await txt(`ff:4.0.${wave().formations.length - 1}.cs`, v) }

describe('a callsign changed after the amendment', () => {
  for (const [what, second, colours] of [
    ['an untouched line gains no colour', 'VL HOT 07:10', [1, 1, 0]],
    ['a line in the amendment keeps its colour', 'RU HOT 07:10', [1, 1, 1]],
  ] as const) it(what, async () => {
    await list('IN TIME 06:00', 'VL 07:00'); await pub(FRI)
    await list('IN TIME 06:00 WX', second, 'IN TIME 06:00'); await issue(1)
    await returnsThrough(1, () => name('RU'), () => expect(times()).toEqual(colours), (seq, stage) => {
      expect(pend(FRI), stage).toBe(seq < 0 ? 1 : 0)
      expect.soft(times(), stage).toEqual(colours)
    })
  }, 60000)

  it('a formation added, then deleted', async () => {
    await list('IN TIME 06:00', 'VL 07:00'); await pub(FRI)
    await list('IN TIME 06:00 WX', 'VL HOT 07:10', 'IN TIME 06:00'); await issue(1)
    await addLine('HOT')
    expect.soft(times(), 'added').toEqual([1, 1, 0])
    await issue(2)
    expect.soft(times(), 'added, out').toEqual([1, 1, 0])
    press({ ldel: '4.0.0.0' }); await settle()
    expect(wave().formations.map((f: { cs: string }) => f.cs)).toEqual(['HOT'])
    expect.soft(times(), 'VL deleted').toEqual([1, 1, 0])
    await issue(3)
    expect.soft(times(), 'VL deleted, out').toEqual([1, 1, 0])
  })

  it('several amendments on, some of them leaving the in-times alone, looked back at too', async () => {
    await list('IN TIME 05:50', 'VL 07:00'); await pub(FRI)
    await intime(0, 'IN TIME 06:00'); await issue(1)
    await txt('wl:4.0', 'WAVE 2'); await issue(2)
    await list('IN TIME 06:00 WX', 'VL HOT 07:10', 'IN TIME 06:00'); await issue(3)
    expect(times()).toEqual([3, 3, 1])
    await txt('wl:4.0', 'WAVE 4'); await issue(4)
    expect(times()).toEqual([3, 3, 1])
    await name('RU')
    expect.soft(times(), 'renamed').toEqual([3, 3, 1])
    await issue(5)
    expect.soft(times(), 'renamed, out').toEqual([3, 3, 1])
    for (const n of [3, 4, 5]) expect.soft(back(n), 'look back at AL' + n).toEqual([3, 3, 1])
    expect.soft(back(1), 'look back at AL1').toEqual([1, 0])
    await intime(1, 'RU HOT 07:20')
    expect.soft(times(), 'another line re-timed').toEqual([3, -6, 1])
    await issue(6)
    expect.soft(times(), 'and out').toEqual([3, 6, 1])
    await unpub(FRI)
    expect.soft(times(), 'AL6 withdrawn').toEqual([3, -6, 1])
    await go(7); await go(FRI)
    expect.soft(times(), 'another week and back').toEqual([3, -6, 1])
  })

  // Each amendment is read with its own day's callsigns, never with those of a later one that left the list alone.
  it('two formations exchange callsigns, then a third line changes, twice', async () => {
    await addLine('RU'); await list('IN TIME 06:00', 'VL 07:00', 'RU 08:00', 'TANKER 09:00'); await pub(FRI)
    await list('IN TIME 06:00 WX', 'VL HOT 07:10', 'IN TIME 06:00', 'RU 08:00', 'TANKER 09:00')
    expect(wave().intimes).toEqual(['IN TIME 06:00 WX', 'VL HOT 07:10', 'IN TIME 06:00', 'RU 08:00', 'TANKER 09:00'])
    await issue(1); const was = times(), is = (...c: number[]) => expect.soft(times(), wave().formations.map((f: { cs: string }) => f.cs).join())
    expect(was).toEqual([1, 1, 0, 0, 0])
    await name('RU'); is().toEqual([1, 1, 0, 0, 0])
    await txt('ff:4.0.1.cs', 'VL'); is().toEqual([1, 1, 0, 0, 0])
    await issue(2); is().toEqual([1, 1, 0, 0, 0])
    await intime(4, 'TANKER 09:10'); is().toEqual([1, 1, 0, 0, -3])
    await issue(3); is().toEqual([1, 1, 0, 0, 3])
    await name('HAWK'); await issue(4); await intime(3, 'RU 08:10'); await issue(5)
    is().toEqual([1, 1, 0, 5, 3])
    expect.soft([1, 2, 3, 4, 5].map(n => back(n))).toEqual([[1, 1, 0, 0, 0], [1, 1, 0, 0, 0], [1, 1, 0, 0, 3], [1, 1, 0, 0, 3], [1, 1, 0, 5, 3]])
  }, 60000)

  // The earlier colour stays on its own line while a later one is traced past it.
  it('an older colour on a neighbour', async () => {
    await list('IN TIME 06:00', 'VL 07:00', 'TANKER 08:00'); await pub(FRI)
    await intime(2, 'TANKER 08:10'); await issue(1)
    await intime(1, 'VL 07:10'); await issue(2)
    expect(times()).toEqual([0, 2, 1])
    await name('TANKER')
    expect.soft(times(), 'renamed to a word of the list').toEqual([0, 2, 1])
    await issue(3)
    expect.soft(times(), 'out').toEqual([0, 2, 1])
    await load(FRI, alId(1))
    expect.soft(times(), 'AL1 loaded').toEqual([0, -4, 1])
    await undo(); expect.soft(times(), 'undone').toEqual([0, 2, 1])
    await redo(); expect.soft(times(), 'redone').toEqual([0, -4, 1])
  })

  for (const [was, is] of [['VL', 'RU'], ['VIPER 1', 'VIPER 2'], ['VIPER 11', 'VIPER'], ['VL', 'VL 21'], ['VL 600', 'RU'], ['VL', 'VL 600']] as const)
    it(`${was} to ${is}: one line coloured, its neighbours plain`, async () => {
      await name(was); await list(was + ' IN TIME 09:00', 'HELO 07:00', 'TANKER 07:10'); await pub(FRI)
      await intime(0, was + ' IN TIME 09:30'); await issue(1)
      expect(times()).toEqual([1, 0, 0])
      await name(is); expect.soft(times(), 'renamed').toEqual([1, 0, 0])
      await intime(2, 'TANKER 07:20'); expect.soft(times(), 'another re-timed').toEqual([1, 0, -2])
      await issue(2); expect.soft(times(), 'out').toEqual([1, 0, 2])
      await unpub(FRI); expect.soft(times(), 'withdrawn').toEqual([1, 0, -2])
    })
})

describe('a callsign holding figures that could be a clock', () => {
  it('a line re-timed after its callsign is gone, and its old words typed below it', async () => {
    await name('VIPER 101'); await list('VIPER 101 06:00', 'HELO 07:00'); await pub(FRI)
    await name('RU'); await intime(0, 'VIPER 101 06:10'); await intime(2, 'VIPER 101 06:00')
    expect(wave().intimes).toEqual(['VIPER 01:01 06:10', 'HELO 07:00', 'VIPER 01:01 06:00'])
    expect(inTimes()).toBe(2)   // the one changed, the other added
    expect.soft(times()).toEqual([-1, 0, -1])
    await issue(1); expect.soft(times()).toEqual([1, 0, 1])
    await name('VIPER 101'); expect.soft(times()).toEqual([1, 0, 1])
  })

  it('VIPER 101 renamed, its line re-timed and typed back: its neighbour is never marked', async () => {
    await name('VIPER 101'); await list('VIPER 101 06:00', 'IN TIME 07:00'); await pub(FRI)
    await name('RU'); await intime(0, 'VIPER 101 06:10'); await intime(0, 'VIPER 101 06:00')
    expect(wave().intimes[0]).toBe('VIPER 01:01 06:00')   // the box no longer knows the callsign, so these are other words
    expect(inTimes()).toBe(1)
    expect.soft(times(), 'waiting').toEqual([-1, 0])
    await issue(1); expect.soft(times(), 'out').toEqual([1, 0])
    await name('VIPER 101'); expect.soft(times(), 'its name given back').toEqual([1, 0])
  })

  it('VL 600 shortened to VL after the amendment', async () => {
    await name('VL 600'); await list('VL 600', 'HELO 07:00', 'RU 07:10'); await pub(FRI)
    await intime(0, 'VL 06:00'); expect(times()).toEqual([-1, 0, 0])
    await issue(1); expect(times()).toEqual([1, 0, 0])
    await name('VL')
    expect(said().map(x => x.what)).toEqual(['VL 600 → VL'])
    expect.soft(times(), 'shortened').toEqual([1, 0, 0])
    await intime(2, 'RU 07:20'); expect.soft(times(), 'RU re-timed').toEqual([1, 0, -2])
    await issue(2); expect.soft(times(), 'out').toEqual([1, 0, 2])
    expect.soft(back(1), 'look back at AL1').toEqual([1, 0, 0])
  })

  it('VL 600 shortened before its line is edited', async () => {
    await name('VL 600'); await list('VL 600', 'HELO 07:00'); await pub(FRI)
    await name('VL'); await intime(0, 'VL 06:10'); await intime(0, 'VL 06:00')
    expect(inTimes()).toBe(1)
    expect.soft(times(), 'waiting').toEqual([-1, 0])
    await issue(1); expect.soft(times(), 'out').toEqual([1, 0])
  })

  it('a line typed before its formation had the callsign', async () => {
    await list('VIPER 101 06:00', 'IN TIME 07:00'); await pub(FRI)
    expect(wave().intimes[0]).toBe('VIPER 01:01 06:00')
    await name('VIPER 101'); expect.soft(times(), 'named').toEqual([0, 0])
    await intime(0, 'VIPER 101 06:10'); await intime(0, 'VIPER 101 06:00')
    const waits = inTimes()
    expect.soft(times(), 'typed again').toEqual([waits ? -1 : 0, 0])
    await issue(1); await name('RU')
    expect.soft(times(), 'out, and renamed').toEqual([waits ? 1 : 0, 0])
  })

  it('a four-digit name and a clock look alike after a rename, even beside another copy', async () => {
    await name('VIPER 1010')
    await list('VIPER 1010', 'VIPER 10:10', 'HELO 07:00')
    await pub(FRI)
    await intime(2, 'HELO 07:10'); await issue(1)
    await name('RU')
    await intime(0, 'VIPER 10:20'); await intime(0, 'VIPER 10:10')
    expect(wave().intimes).toEqual(['VIPER 10:10', 'VIPER 10:10', 'HELO 07:10'])
    expect(inTimes()).toBe(1)
    expect.soft(times()).toEqual([-2, 0, 1])
    await issue(2)
    expect.soft(times()).toEqual([2, 0, 1])
    await name('VIPER 1010')
    expect.soft(times()).toEqual([2, 0, 1])
  })
})

// What must stay: a line taken off or moved, and nothing else, marks the whole list; so it does beside a new callsign.
describe('a line taken off or moved alone still marks the whole list', () => {
  for (const [what, act, n] of [
    ['taken off', () => intime(0, null), 2], ['moved', () => dragT(0, 2), 3],
  ] as const) it(what, async () => {
    await list('IN TIME 06:00', 'VL 07:00', 'TANKER 08:00'); await pub(FRI)
    await act(); expect(times()).toEqual(Array(n).fill(-1))
    await name('RU'); expect.soft(times(), 'renamed beside it').toEqual(Array(n).fill(-1))
    await issue(1); expect.soft(times(), 'out').toEqual(Array(n).fill(1))
    await name('HAWK'); expect.soft(times(), 'renamed after').toEqual(Array(n).fill(1))
    await issue(2); expect.soft(times(), 'that out').toEqual(Array(n).fill(1))
    expect(ver(FRI)).toBe(alId(2))
  })
})

// D2618, D2970, D2971. Check the underline as well as the number on the actual line, on both kinds of week and the board.
function colours(html: string) {
  const root = document.createElement('div')
  root.innerHTML = html
  return [...root.querySelectorAll<HTMLElement>('.intimes > span:not(.reporting-feedback), .intimes .itline')].map(e => {
    const { aln, alc, alo } = e.dataset
    return aln ? 'waiting ' + aln : alc ? (alo ? 'older ' : 'solid ') + alc : 'plain'
  })
}

it('the working copy, newest issue and earlier line colours each have different callsigns', async () => {
  await list('IN TIME 05:50', 'VL 07:00'); await pub(FRI)
  const orig = ver(FRI)
  await intime(0, 'IN TIME 06:00'); await issue(1)
  await txt('wl:4.0', 'WAVE 2'); await issue(2)
  await list('IN TIME 06:00 WX', 'VL HOT 07:10', 'IN TIME 06:00'); await issue(3)
  await name('RU'); await issue(4)
  await intime(3, 'HELO 08:00'); await issue(5)
  const b = await copyPlan(FRI), a = plans(FRI).find(id => id !== b)!
  await name('HOT'); await intime(0, ''); await intime(2, 'HELO 08:10')
  const live = ['older 3', 'older 1', 'waiting 6']
  const faces = [
    ['plain', 'plain'], ['solid 1', 'plain'], ['older 1', 'plain'],
    ['solid 3', 'solid 3', 'older 1'], ['older 3', 'older 3', 'older 1'],
    ['older 3', 'older 3', 'older 1', 'solid 5'],
  ]
  const frozen = JSON.stringify([SCHED.orig, SCHED.als, SCHED.drafts, SCHED.pending, SCHED.changes])
  const waiting = said()
  expect.soft(colours(boardHTML(FRI)), 'board').toEqual(live)
  expect.soft(colours(dayHTML(FRI, true)), 'edit week').toEqual(live)
  setPage('viewsched')
  try {
    expect.soft(colours(viewDayHTML(FRI)), 'issued week').toEqual(faces[5])
    VWORK.add(FRI)
    expect.soft(colours(viewDayHTML(FRI)), 'working copy').toEqual(live)
  } finally { VWORK.clear(); setPage('editsched') }
  for (const [n, expected] of faces.entries()) {
    const id = n ? alId(n) : orig
    expect.soft(colours(dayPreviewHTML(FRI, id, false)), 'week ' + n).toEqual(expected)
    expect.soft(colours(withDaySnap(FRI, id, () => boardHTML(FRI, true))), 'board ' + n).toEqual(expected)
  }
  const plan = 'd:' + a
  expect.soft(colours(dayPreviewHTML(FRI, plan, false)), 'saved plan').toEqual(Array(4).fill('plain'))
  expect.soft(colours(withDaySnap(FRI, plan, () => boardHTML(FRI, true))), 'plan on board').toEqual(Array(4).fill('plain'))
  expect(said()).toEqual(waiting)
  expect(JSON.stringify([SCHED.orig, SCHED.als, SCHED.drafts, SCHED.pending, SCHED.changes])).toBe(frozen)
  expect.soft(times(), 'back to live').toEqual([3, 1, -6])
}, 60000)

it('a callsign taken from a different formation, shared, then changed again to a word of the line', async () => {
  await addLine('RU')
  await list('IN TIME 06:00', 'VL 07:00'); await pub(FRI)
  await txt('ff:4.0.1.cs', 'ST'); await name('RU')
  await list('IN TIME 06:00 WX', 'RU HOT 07:10', 'IN TIME 06:00')
  expect(times()).toEqual([-1, -1, 0])
  await issue(1)
  await name('ST')
  expect(wave().formations.map((f: { cs: string }) => f.cs)).toEqual(['ST', 'ST'])
  expect.soft(times()).toEqual([1, 1, 0])
  await issue(2)
  await name('HOT')
  expect.soft(times()).toEqual([1, 1, 0])
  await issue(3)
  expect.soft(times()).toEqual([1, 1, 0])
  expect.soft(back(2)).toEqual([1, 1, 0])
})

it('withdraw and replace an amendment under the same number, then clear and retype the last line', async () => {
  await list('IN TIME 06:00', 'VL 07:00'); await pub(FRI)
  await list('IN TIME 06:00 WX', 'VL HOT 07:10', 'IN TIME 06:00'); await issue(1)
  const first = alId(1)
  expect(times()).toEqual([1, 1, 0])
  expect(await unpub(FRI)).toBe(true)
  expect(times()).toEqual([-1, -1, 0])
  await name('RU')
  expect(times()).toEqual([-1, -1, -1])
  await issue(1)
  expect(alId(1)).toBe(first)
  expect(times()).toEqual([1, 1, 1])
  await name('VL')
  expect.soft(times()).toEqual([1, 1, 1])
  await issue(2)
  for (const i of [2, 1, 0]) await intime(i, '')
  expect(colours(boardHTML(FRI))).toEqual([])
  expect(times()).toEqual([])
  await list('IN TIME 06:00 WX', 'VL HOT 07:10', 'IN TIME 06:00')
  expect(pend(FRI)).toBe(0)
  expect.soft(times()).toEqual([1, 1, 1])
  await intime(2, ''); await intime(1, ''); await intime(0, ''); await issue(3)
  await intime(0, 'IN TIME 06:00')
  expect(times()).toEqual([-4])
  await issue(4)
  expect(times()).toEqual([4])
})

it('a new wave at the old position, then moved, removed and brought back', async () => {
  const each = () => friday().waves.map((w: unknown, i: number) => itMarks(FRI, i, w).lines.map(mark))
  const move = async () => { arrow('mv:w.4.0', 'mv:w.4.1'); await settle() }
  await list('IN TIME 06:00', 'VL 07:00'); await pub(FRI)
  await list('IN TIME 06:00 WX', 'VL HOT 07:10', 'IN TIME 06:00'); await issue(1)
  const open = document.createElement('button')
  document.body.append(open); waveMenu(open, FRI)
  document.querySelector<HTMLElement>('.wavemenu [data-wmkind=""]')!.click()
  open.remove(); await settle()
  await move()
  expect(wave().rid).not.toBe('w1')
  await list('IN TIME 06:00 WX', 'VL HOT 07:10', 'IN TIME 06:00')
  expect(each()).toEqual([[-2, -2, -2], [1, 1, 0]])
  await issue(2)
  expect(each()).toEqual([[2, 2, 2], [1, 1, 0]])
  await move()
  await name('RU'); await issue(3)
  expect.soft(each()).toEqual([[1, 1, 0], [2, 2, 2]])
  await intime(0, 'IN TIME 06:10 WX'); await issue(4)
  expect.soft(each()).toEqual([[4, 1, 0], [2, 2, 2]])
  press({ gdel: '4.0' }); await settle(); await issue(5)
  expect(each()).toEqual([[2, 2, 2]])
  await load(FRI, alId(4))
  expect(wave().rid).toBe('w1')
  expect(each()).toEqual([[-6, -6, -6], [2, 2, 2]])
  await issue(6)
  expect(each()).toEqual([[6, 6, 6], [2, 2, 2]])
  expect.soft(back(4)).toEqual([4, 1, 0])
})

it('D4425, D4461: a standby title hides the list, and flying again restores its earlier colours', async () => {
  const title = async (v: string) => {
    const box = document.createElement('span')
    box.dataset.txt = 'wl:4.0'; box.textContent = v; box.setAttribute('contenteditable', 'true')
    document.body.append(box)
    try { routeFocusOut({ target: box } as unknown as FocusEvent) } finally { box.remove() }
    await settle()
  }
  await list('IN TIME 06:00', 'VL 07:00'); await pub(FRI)
  const kept = ['IN TIME 06:00 WX', 'VL HOT 07:10', 'IN TIME 06:00']
  await list(...kept); await issue(1)
  await name('RU')
  for (const kind of ['SC', 'AVALON', 'BB']) {
    await title(kind)
    expect(wave().standalone).toBe(true)
    expect(wave().intimes).toEqual(kept)
    expect(colours(boardHTML(FRI))).toEqual([])
    expect(colours(dayHTML(FRI, true))).toEqual([])
  }
  await issue(2)
  await title('WAVE 1')
  expect.soft(colours(boardHTML(FRI))).toEqual(['older 1', 'older 1', 'plain'])
  expect.soft(colours(dayHTML(FRI, true))).toEqual(['older 1', 'older 1', 'plain'])
  expect(colours(dayPreviewHTML(FRI, alId(2), false))).toEqual([])
  await issue(3)
  expect.soft(times()).toEqual([1, 1, 0])
})

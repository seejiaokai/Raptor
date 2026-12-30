/* [TRK-EVENTS-LIST-UNCHECKED] A chart's event list made at random from a fixed seed, sound until broken, then broken
   at random in every way a typed list, a hand-made file or an old stored chart can be wrong. Shared by the rule's own
   test (tracker/trk-chart-sound.test.ts) and the three doors' (tracker/trk-events-list.test.ts). */
import { rng } from './undo-rng'
export const ODD_CODES = ['A', 'B', 'C', 'D', 'E', '101', 'ST-01', 'A B', 'A\rB', 'A\nB', '', 'constructor', 'toString', '__proto__', 'valueOf', 'hasOwnProperty']
export const ODD_VALUES: any[] = [null, undefined, true, false, 0, 7, 1.5, '', 'word', [], ['A'], [7], [null], {}, { a: 1 }, { toString: null }, { toString: null, valueOf: null }]
const plain = (e: any) => !!e && typeof e === 'object' && !Array.isArray(e)
export function randomList(r: ReturnType<typeof rng>, breakIt: boolean): any[] {
  const n = 1 + r.n(6), codes = ['A', 'B', 'C', 'D', 'E', '101', 'ST-01'].slice(0, n), list: any[] = []
  codes.forEach((id, i) => {
    /* prerequisites only from earlier events: sound until broken */
    const e: any = { id, type: r.of(['sim', 'flight', 'acad', 'test', 'device']), seq: i, prereqs: codes.slice(0, i).filter(() => r.n(3) === 0) }
    if (r.n(4) === 0) e.label = 'L' + i
    if (r.n(5) === 0) e.num = String(i)
    if (r.n(6) === 0) e.prereqs.push('NOT-HERE')
    list.push(e)
  })
  if (breakIt) for (let k = 1 + r.n(3); k > 0; k--) {
    const i = r.n(list.length), how = r.n(9)
    if (!plain(list[i])) break
    if (how === 0) list[i] = r.of(ODD_VALUES)
    else if (how === 1) list[i].id = r.of([...ODD_CODES, ...ODD_VALUES])
    else if (how === 2) list[i].prereqs = r.of([...ODD_CODES, ...ODD_VALUES])
    else if (how === 3) list[i].prereqs = [r.of([...ODD_CODES, ...ODD_VALUES]), r.of(ODD_CODES)]
    else if (how === 4) list[i][r.of(['label', 'type', 'num', 'seq', 'phase', 'color', '_b'])] = r.of(ODD_VALUES)
    else if (how === 5) list.push({ ...list[i] })
    else if (how === 6) { if (Array.isArray(list[i].prereqs)) list[i].prereqs.push(list[i].id) }
    else if (how === 7) { const j = r.n(list.length); if (plain(list[j]) && Array.isArray(list[i].prereqs) && Array.isArray(list[j].prereqs)) { list[i].prereqs.push(list[j].id); list[j].prereqs.push(list[i].id) } }
    else delete list[i].prereqs
  }
  /* as a store or a file would hold it: nothing undefined */
  return JSON.parse(JSON.stringify(list, (_k, v) => v === undefined ? null : v))
}

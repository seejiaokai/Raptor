/* [DRAFT-COUNT-HANDOVER] step 1: every worked case of the matching design
   (docs/superpowers/briefs/2026-12-22-draft-count-step1-matching-design-chosen.md and the one it stands on), both ways.
   EACH LINE IS COMPARED WHOLE, its item, kind, boxes, jump and keys in one string, and only whole lines are sorted: an
   earlier check sorted them apart from each other, and two lines with their jumps exchanged passed it.
   (27 Dec 26, as the count joined the two-squadron work: in 15 of the lines the places a tap tries have one more in front, the cell
   the person who left stood in, or the first person standing where a new order left the first cell empty: D733. Nothing else of a line moved.) */
import { expect, it } from 'vitest'
import { canonicalDiff } from './canonical'
import { trCounts } from './lineup'
import { clocklessWords, lineWords } from './reporting'
import type { Day } from './schema'
import { unitsOf } from './units'

/* ids from people.ts: bane = Ranger, slash = Blade, pike = Pike */
const R = 'bane', B = 'slash', K = 'pike', ALL = 'all', AA = 'allavail'
const day = (o: any = {}): any => ({ dow: 'Wed', dt: 'Jul 15', wc: '', simnotes: '', notes: [], allhands: [], ground: [],
  dutywaves: [], sims: { amt: [], oft: [] }, waves: [], ...o })
const P = (rid: string, ...who: string[]) => ({ rid, prog: rid, str: '08:00', end: '09:00', who, rmks: '' })
const prog = (...rows: any[]) => day({ allhands: rows })
const one = (...who: string[]) => prog(P('a', ...who))
const notes = (...x: string[]) => day({ notes: x.map(s => { const [rid, t] = s.split(':'); return { rid, t } }) })
const wave = (intimes: string[], traffic: string[] = []) =>
  day({ waves: [{ rid: 'w', label: 'AM', night: false, intimes, traffic, formations: [] }] })
const G = (rid: string, str: string, o: any = {}) => ({ rid, prog: 'g', str, end: '12:00', who: K, more: [], rmks: '', ...o })
const ground = (rows: any[], o: any = {}) => day({ ground: rows, ...o })
/* one input's row, Ranger and Blade on it; `swap` is the same two in the other order */
const I = (o: any = {}) => ground([G('g', '08:00', { src: 's', who: R, more: [B], ...o })])
const swap = { who: B, more: [R] }
const beside = (o: any, ...rest: any[]) => ground([G('g', '08:00', { src: 's', who: R, more: [B], ...o }), ...rest])
/* the first Ground row without its hidden id */
const bare = (d: any) => { delete d.ground[0].rid; return d }
const S = (rid: string, o: any) => ({ rid, label: 'S', str: '', end: '', more: [], rmks: '', ...o })
const sim = (o: any) => day({ sims: { amt: [S('s', o)], oft: [] } })
const sims = (...x: [string, string][]) => day({ sims: { amt: x.map(([rid, p]) => S(rid, { p, w: '' })), oft: [] } })
const desks = (...x: [string, string, ...string[]][]) => ({ dutywaves: [{ rid: 'b', label: 'D',
  rows: x.map(([rid, id, ...more]) => ({ rid, role: 'S', str: '', end: '', id, more, rmks: '' })) }] })
const desk = (id: string, ...more: string[]) => day(desks(['d', id, ...more]))
const jets = (front: string, rear: string) => {
  const jet = (rid: string, p: string, w: string) => ({ rid, p, w, rmks: '', opts: {} })
  return day({ waves: [{ rid: 'w', label: 'AM', night: false, intimes: [], traffic: [], formations: [{ rid: 'f', cs: 'VL', msn: 'BFM',
    to: '08:00', ld: '', br: '', rl: '', area: '', atime: '', aircraft: [jet('j1', front, ''), jet('j2', '', rear)] }] }] })
}

/* a line as one string: aspect, a person's kind, item | each box | jump | keys. `*` a cell of the earlier day, `∅` nothing there. */
const text = ({ item, aspect, kind, boxes, jump, keys, ...rest }: ReturnType<typeof unitsOf>[number]) => {
  expect(rest).toEqual({})
  const cells = boxes.map(({ addr, from, to, was, ...more }) => {
    expect(more).toEqual({})
    return `${addr}${was ? '*' : ''} ${from ?? '∅'}>${to ?? '∅'}`
  })
  return [`${aspect}${kind ? '/' + kind : ''} ${item}`, cells.join(' + '), jump.join(' '), keys.join(' ')].join(' | ')
}
const lines = (a: Day, b: Day) => {
  const units = unitsOf(a, b, 2)
  expect(units.length > 0, 'something said exactly when something is stored').toBe(canonicalDiff(a, b, 2).length > 0)
  return units.map(text).sort()
}
/* a programme row added or removed: one line with everything on it, at its place on the day that has it */
const whole = (aspect: 'add' | 'remove', rid: string, at: number, ...who: string[]) => {
  const cells: [string, string][] = [['ap .prog', rid + '␟0␟␟0␟0'], ['ap .sub', ''], ['ap .str', '08:00'], ['ap .end', '09:00'],
    ['ap .rmks', ''], ...who.map((w, i): [string, string] => ['a .' + i, w])]
  const name = (cell: string, row: string | number) => cell.replace(' ', ':2.' + row)
  return [`${aspect} ap:2.${rid}.prog`,
    cells.map(([c, w]) => name(c, at) + (aspect === 'add' ? ` ∅>${w}` : `* ${w}>∅`)).join(' + '),
    aspect === 'add' ? name('ap .prog', at) : '', cells.map(([c]) => name(c, rid)).join(' ')].join(' | ')
}

/* Backwards is the same number and the same lines turned round. X1 is the one exception: the stored comparison is itself
   one-sided where rows are split between two kinds of sim, and it wins. L4 and N8 are readings told to him: a line or a
   note with other words has no name of its own, so one that also moved reads as one removed and one added. */
const cases: [string, Day, Day, string[], string[]][] = [
  ['D4165 D4166 P1 list reordered, ALL twice', one(ALL, AA, ALL, R), one(B, R, ALL, AA),
  [
    'order a:2.a.L | a:2.0.L ["all","allavail","all","bane"]>["slash","bane","all","allavail"] | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
    'who/replace ap:2.a.prog | a:2.0.0 all>slash | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
  ], [
    'order a:2.a.L | a:2.0.L ["slash","bane","all","allavail"]>["all","allavail","all","bane"] | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
    'who/replace ap:2.a.prog | a:2.0.0 slash>all | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
  ]],
  ['D4165 D4166 P2 first ALL off, two swapped', one(ALL, R, ALL, B), one('', B, ALL, R),
  [
    'order a:2.a.L | a:2.0.L ["all","bane","all","slash"]>["","slash","all","bane"] | a:2.0.1 a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
    'who/out ap:2.a.prog | a:2.0.0* all> | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
  ], [
    'order a:2.a.L | a:2.0.L ["","slash","all","bane"]>["all","bane","all","slash"] | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
    'who/in ap:2.a.prog | a:2.0.0 >all | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
  ]],
  ['D4165 D4166 P3 the same with ALL AVAIL', one(AA, R, AA, B), one('', B, AA, R),
  [
    'order a:2.a.L | a:2.0.L ["allavail","bane","allavail","slash"]>["","slash","allavail","bane"] | a:2.0.1 a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
    'who/out ap:2.a.prog | a:2.0.0* allavail> | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
  ], [
    'order a:2.a.L | a:2.0.L ["","slash","allavail","bane"]>["allavail","bane","allavail","slash"] | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
    'who/in ap:2.a.prog | a:2.0.0 >allavail | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
  ]],
  ['D4165 D4166 P4 Blade takes the first ALL, Ranger dragged to the end', one(ALL, R, ALL), one(B, '', ALL, R),
  [
    'who/replace ap:2.a.prog | a:2.0.0 all>slash | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
  ], [
    'who/replace ap:2.a.prog | a:2.0.0 slash>all | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
  ]],
  ['D4165 D4166 P5 reordered and a second ALL', one(B, ALL, K), one(K, ALL, B, ALL),
  [
    'order a:2.a.L | a:2.0.L ["slash","all","pike"]>["pike","all","slash","all"] | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
    'who/in ap:2.a.prog | a:2.0.3 >all | a:2.0.3 a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
  ], [
    'order a:2.a.L | a:2.0.L ["pike","all","slash","all"]>["slash","all","pike"] | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
    'who/out ap:2.a.prog | a:2.0.3* all> | a:2.0.3 a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
  ]],
  ['D4165 D4166 P6 two more ALLs, no new order', one(B, ALL), one(ALL, ALL, B, ALL),
  [
    'who/in ap:2.a.prog | a:2.0.0 >all | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
    'who/in ap:2.a.prog | a:2.0.3 >all | a:2.0.3 a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
  ], [
    'who/out ap:2.a.prog | a:2.0.0* all> | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
    'who/out ap:2.a.prog | a:2.0.3* all> | a:2.0.3 a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
  ]],
  ['D4165 D4166 P7 closing up over an ALL that reads the same', one(K, ALL, R, ALL), one(R, ALL),
  [
    'who/out ap:2.a.prog | a:2.0.0* pike> | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
    'who/out ap:2.a.prog | a:2.0.3* all> | a:2.0.3 a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
  ], [
    'who/in ap:2.a.prog | a:2.0.0 >pike | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
    'who/in ap:2.a.prog | a:2.0.3 >all | a:2.0.3 a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.a.3',
  ]],
  ['D4165 D4166 P8 only an empty box differs', one(R, '', B), one(R, B),
  [
    'order a:2.a.L | a:2.0.L ["bane","","slash"]>["bane","slash"] | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2',
  ], [
    'order a:2.a.L | a:2.0.L ["bane","slash"]>["bane","","slash"] | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2',
  ]],
  ['D4166 P9 out of one box, in at another', one(R, B), one('', B, K),
  [
    'who/replace ap:2.a.prog | a:2.0.0* bane> + a:2.0.2 >pike | a:2.0.2 a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2',
  ], [
    'who/replace ap:2.a.prog | a:2.0.2* pike> + a:2.0.0 >bane | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2',
  ]],
  ['D4165 D4166 P10 two swapped', one(R, B), one(B, R),
  [
    'order a:2.a.L | a:2.0.L ["bane","slash"]>["slash","bane"] | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1',
  ], [
    'order a:2.a.L | a:2.0.L ["slash","bane"]>["bane","slash"] | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1',
  ]],
  ['D4165 D4166 P11 a list swapped on a row that also moved', prog(P('a', R, B), P('b', K)), prog(P('b', K), P('a', B, R)),
  [
    'order a:2.a.L | a:2.1.L ["bane","slash"]>["slash","bane"] | a:2.1.0 ap:2.1.prog | a:2.a.0 a:2.a.1',
    'order mov:2.programme | mov:2.programme ["a","b"]>["b","a"] |  | ',
  ], [
    'order a:2.a.L | a:2.0.L ["slash","bane"]>["bane","slash"] | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1',
    'order mov:2.programme | mov:2.programme ["b","a"]>["a","b"] |  | ',
  ]],
  ['D4308 S1 seat to a different seat', jets(R, ''), jets('', K),
  [
    'who/in ff:2.w.f.cs | 2.0.0.1.w >pike | 2.0.0.1.w | 2.w.f.j2.w',
    'who/out ff:2.w.f.cs | 2.0.0.0.p bane> | 2.0.0.0.p | 2.w.f.j1.p',
  ], [
    'who/in ff:2.w.f.cs | 2.0.0.0.p >bane | 2.0.0.0.p | 2.w.f.j1.p',
    'who/out ff:2.w.f.cs | 2.0.0.1.w pike> | 2.0.0.1.w | 2.w.f.j2.w',
  ]],
  ['D4308 S2 holder off, another on the extras', desk(R, B), desk('', B, K),
  [
    'who/in dr:2.b.d.role | d:2.0.0.x1 >pike | d:2.0.0.x1 d:2.0.0.x0 d:2.0.0 dr:2.0.0.role | d:2.b.d.x0 d:2.b.d.x1',
    'who/out dr:2.b.d.role | d:2.0.0 bane> | d:2.0.0 dr:2.0.0.role | d:2.b.d',
  ], [
    'who/in dr:2.b.d.role | d:2.0.0 >bane | d:2.0.0 dr:2.0.0.role | d:2.b.d',
    'who/out dr:2.b.d.role | d:2.0.0.x1* pike> | d:2.0.0.x1 d:2.0.0.x0 d:2.0.0 dr:2.0.0.role | d:2.b.d.x0 d:2.b.d.x1',
  ]],
  ['D4166 S3 sim seats become a passenger list', sim({ p: R, w: '' }), sim({ pax: [B] }),
  [
    'order s:2.amt.s.w | s:2.amt.0.w [""]>[] | s:2.amt.0.w sr:2.amt.0.label | s:2.amt.s.w',
    'who/in sr:2.amt.s.label | s:2.amt.0.pax.0 >slash | s:2.amt.0.pax.0 sr:2.amt.0.label | s:2.amt.s.pax.0',
    'who/out sr:2.amt.s.label | s:2.amt.0.p* bane> | s:2.amt.0.p sr:2.amt.0.label | s:2.amt.s.p',
  ], [
    'order s:2.amt.s.w | s:2.amt.0.w []>[""] | s:2.amt.0.w sr:2.amt.0.label | s:2.amt.s.w',
    'who/in sr:2.amt.s.label | s:2.amt.0.p >bane | s:2.amt.0.p sr:2.amt.0.label | s:2.amt.s.p',
    'who/out sr:2.amt.s.label | s:2.amt.0.pax.0* slash> | s:2.amt.0.pax.0 sr:2.amt.0.label | s:2.amt.s.pax.0',
  ]],
  ['D4166 I1 input row with no id', bare(ground([G('g', '08:00', { who: R, more: [B], src: 's' })])), bare(ground([G('g', '08:00', { who: B, more: [K], src: 's' })])),
  [
    'who/replace gr:2.0.prog | g:2.0* bane> + g:2.0.x0 >pike | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0 g:2.0.x0',
  ], [
    'who/replace gr:2.0.prog | g:2.0.x0* pike> + g:2.0 >bane | g:2.0 g:2.0.x0 gr:2.0.prog | g:2.0 g:2.0.x0',
  ]],
  ['D4166 I2 the same with an id', ground([G('g', '08:00', { who: R, more: [B], src: 's' })]), ground([G('g', '08:00', { who: B, more: [K], src: 's' })]),
  [
    'who/replace gr:2.g.prog | g:2.0* bane> + g:2.0.x0 >pike | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g g:2.g.x0',
  ], [
    'who/replace gr:2.g.prog | g:2.0.x0* pike> + g:2.0 >bane | g:2.0 g:2.0.x0 gr:2.0.prog | g:2.g g:2.g.x0',
  ]],
  ['D109 D4166 M1 equal moves, D changes too', prog(P('a', R), P('b', B), P('c', ALL), P('d', R)), prog(P('a', ALL), P('b', ALL), P('c'), P('d')),
  [
    'who/move ap:2.b.prog | a:2.2.0* all> + a:2.1.0 >all | a:2.1.0 ap:2.1.prog | a:2.c.0 a:2.b.0',
    'who/out ap:2.b.prog | a:2.1.0* slash> | a:2.1.0 ap:2.1.prog | a:2.b.0',
    'who/out ap:2.d.prog | a:2.3.0* bane> | a:2.3.0 ap:2.3.prog | a:2.d.0',
    'who/replace ap:2.a.prog | a:2.0.0 bane>all | a:2.0.0 ap:2.0.prog | a:2.a.0',
  ], [
    'who/in ap:2.a.prog | a:2.0.0 >bane | a:2.0.0 ap:2.0.prog | a:2.a.0',
    'who/in ap:2.d.prog | a:2.3.0 >bane | a:2.3.0 ap:2.3.prog | a:2.d.0',
    'who/move ap:2.c.prog | a:2.0.0* all> + a:2.2.0 >all | a:2.2.0 ap:2.2.prog | a:2.a.0 a:2.c.0',
    'who/replace ap:2.b.prog | a:2.1.0 all>slash | a:2.1.0 ap:2.1.prog | a:2.b.0',
  ]],
  ['D109 D4166 M2 the same, D unchanged', prog(P('a', R), P('b', B), P('c', ALL), P('d', R)), prog(P('a', ALL), P('b', ALL), P('c'), P('d', R)),
  [
    'who/move ap:2.a.prog | a:2.2.0* all> + a:2.0.0 >all | a:2.0.0 ap:2.0.prog | a:2.c.0 a:2.a.0',
    'who/out ap:2.a.prog | a:2.0.0* bane> | a:2.0.0 ap:2.0.prog | a:2.a.0',
    'who/replace ap:2.b.prog | a:2.1.0 slash>all | a:2.1.0 ap:2.1.prog | a:2.b.0',
  ], [
    'who/in ap:2.a.prog | a:2.0.0 >bane | a:2.0.0 ap:2.0.prog | a:2.a.0',
    'who/move ap:2.c.prog | a:2.0.0* all> + a:2.2.0 >all | a:2.2.0 ap:2.2.prog | a:2.a.0 a:2.c.0',
    'who/replace ap:2.b.prog | a:2.1.0 all>slash | a:2.1.0 ap:2.1.prog | a:2.b.0',
  ]],
  ['D109 D4166 M3 two placeholders compete', prog(P('a', ALL), P('b', AA), P('c', AA, ALL), P('d')), prog(P('a', R), P('b', B), P('c', K), P('d', ALL, AA)),
  [
    'who/in ap:2.b.prog | a:2.1.0 >slash | a:2.1.0 ap:2.1.prog | a:2.b.0',
    'who/move ap:2.d.prog | a:2.1.0* allavail> + a:2.3.1 >allavail | a:2.3.1 a:2.3.0 ap:2.3.prog | a:2.b.0 a:2.d.0 a:2.d.1',
    'who/move ap:2.d.prog | a:2.2.1* all> + a:2.3.0 >all | a:2.3.0 ap:2.3.prog | a:2.c.0 a:2.c.1 a:2.d.0 a:2.d.1',
    'who/replace ap:2.a.prog | a:2.0.0 all>bane | a:2.0.0 ap:2.0.prog | a:2.a.0',
    'who/replace ap:2.c.prog | a:2.2.0 allavail>pike | a:2.2.0 ap:2.2.prog | a:2.c.0 a:2.c.1',
  ], [
    'who/move ap:2.a.prog | a:2.3.0* all> + a:2.0.0 >all | a:2.0.0 ap:2.0.prog | a:2.d.0 a:2.d.1 a:2.a.0',
    'who/move ap:2.c.prog | a:2.3.1* allavail> + a:2.2.0 >allavail | a:2.2.0 ap:2.2.prog | a:2.d.0 a:2.d.1 a:2.c.0 a:2.c.1',
    'who/out ap:2.a.prog | a:2.0.0* bane> | a:2.0.0 ap:2.0.prog | a:2.a.0',
    'who/replace ap:2.b.prog | a:2.1.0 slash>allavail | a:2.1.0 ap:2.1.prog | a:2.b.0',
    'who/replace ap:2.c.prog | a:2.2.0* pike> + a:2.2.1 >all | a:2.2.1 a:2.2.0 ap:2.2.prog | a:2.c.0 a:2.c.1',
  ]],
  ['D109 D4166 M4 arrivals in the later order', prog(P('x', ALL), P('y', R), P('z', B)), prog(P('z', B, ALL), P('y', R, ALL), P('x')),
  [
    'order mov:2.programme | mov:2.programme ["x","y","z"]>["z","y","x"] |  | ',
    'who/in ap:2.y.prog | a:2.1.1 >all | a:2.1.1 a:2.1.0 ap:2.1.prog | a:2.y.0 a:2.y.1',
    'who/move ap:2.z.prog | a:2.0.0* all> + a:2.0.1 >all | a:2.0.1 a:2.0.0 ap:2.0.prog | a:2.x.0 a:2.z.0 a:2.z.1',
  ], [
    'order mov:2.programme | mov:2.programme ["z","y","x"]>["x","y","z"] |  | ',
    'who/move ap:2.x.prog | a:2.0.1* all> + a:2.0.0 >all | a:2.0.0 ap:2.0.prog | a:2.z.0 a:2.z.1 a:2.x.0',
    'who/out ap:2.y.prog | a:2.1.1* all> | a:2.1.1 a:2.1.0 ap:2.1.prog | a:2.y.0 a:2.y.1',
  ]],
  ['D109 D4166 M5 copies beside an added row', prog(P('b', ALL, '', ALL), P('c', '', ALL, R)), prog(P('b', ALL, B, AA), P('a', '', ALL, B)),
  [
    whole('add', 'a', 1, '', 'all', 'slash'),
    whole('remove', 'c', 1, '', 'all', 'bane'),
    'who/in ap:2.b.prog | a:2.0.1 >slash | a:2.0.1 a:2.0.0 ap:2.0.prog | a:2.b.0 a:2.b.1 a:2.b.2',
    'who/in ap:2.b.prog | a:2.0.2 >allavail | a:2.0.2 a:2.0.0 ap:2.0.prog | a:2.b.0 a:2.b.1 a:2.b.2',
    'who/move ap:2.a.prog | a:2.0.2* all> + a:2.1.1 >all | a:2.1.1 a:2.1.0 ap:2.1.prog | a:2.b.0 a:2.b.1 a:2.b.2 a:2.a.0 a:2.a.1 a:2.a.2',
  ], [
    whole('add', 'c', 1, '', 'all', 'bane'),
    whole('remove', 'a', 1, '', 'all', 'slash'),
    'who/move ap:2.b.prog | a:2.1.1* all> + a:2.0.2 >all | a:2.0.2 a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2 a:2.b.0 a:2.b.1 a:2.b.2',
    'who/out ap:2.b.prog | a:2.0.1* slash> | a:2.0.1 a:2.0.0 ap:2.0.prog | a:2.b.0 a:2.b.1 a:2.b.2',
    'who/out ap:2.b.prog | a:2.0.2* allavail> | a:2.0.2 a:2.0.0 ap:2.0.prog | a:2.b.0 a:2.b.1 a:2.b.2',
  ]],
  ['D109 D4166 M6 several stay per placeholder', prog(P('a', ALL), P('b', AA, B, ALL), P('c', B), P('d', AA, B), P('e', AA, R)), prog(P('b', ALL), P('c', '', AA), P('d', R, ALL), P('e', '', '', ALL), P('a', R, ALL)),
  [
    'order mov:2.programme | mov:2.programme ["a","b","c","d","e"]>["b","c","d","e","a"] |  | ',
    'who/move ap:2.a.prog | a:2.4.1* bane> + a:2.4.0 >bane | a:2.4.0 ap:2.4.prog | a:2.e.0 a:2.e.1 a:2.e.2 a:2.a.0 a:2.a.1',
    'who/move ap:2.c.prog | a:2.1.0* allavail> + a:2.1.1 >allavail | a:2.1.1 a:2.1.0 ap:2.1.prog | a:2.b.0 a:2.b.1 a:2.b.2 a:2.c.0 a:2.c.1',
    'who/out ap:2.b.prog | a:2.1.1* slash> | a:2.0.1 a:2.0.0 ap:2.0.prog | a:2.b.0 a:2.b.1 a:2.b.2',
    'who/out ap:2.c.prog | a:2.2.0* slash> | a:2.1.0 ap:2.1.prog | a:2.c.0 a:2.c.1',
    'who/replace ap:2.d.prog | a:2.2.0 allavail>bane | a:2.2.0 ap:2.2.prog | a:2.d.0 a:2.d.1',
    'who/replace ap:2.d.prog | a:2.2.1 slash>all | a:2.2.1 a:2.2.0 ap:2.2.prog | a:2.d.0 a:2.d.1',
    'who/replace ap:2.e.prog | a:2.4.0* allavail> + a:2.3.2 >all | a:2.3.2 a:2.3.0 ap:2.3.prog | a:2.e.0 a:2.e.1 a:2.e.2',
  ], [
    'order mov:2.programme | mov:2.programme ["b","c","d","e","a"]>["a","b","c","d","e"] |  | ',
    'who/in ap:2.b.prog | a:2.1.1 >slash | a:2.1.1 a:2.1.0 ap:2.1.prog | a:2.b.0 a:2.b.1 a:2.b.2',
    'who/in ap:2.c.prog | a:2.2.0 >slash | a:2.2.0 ap:2.2.prog | a:2.c.0 a:2.c.1',
    'who/move ap:2.b.prog | a:2.1.1* allavail> + a:2.1.0 >allavail | a:2.1.0 ap:2.1.prog | a:2.c.0 a:2.c.1 a:2.b.0 a:2.b.1 a:2.b.2',
    'who/move ap:2.e.prog | a:2.4.0* bane> + a:2.4.1 >bane | a:2.4.1 a:2.4.0 ap:2.4.prog | a:2.a.0 a:2.a.1 a:2.e.0 a:2.e.1 a:2.e.2',
    'who/replace ap:2.d.prog | a:2.3.0 bane>allavail | a:2.3.0 ap:2.3.prog | a:2.d.0 a:2.d.1',
    'who/replace ap:2.d.prog | a:2.3.1 all>slash | a:2.3.1 a:2.3.0 ap:2.3.prog | a:2.d.0 a:2.d.1',
    'who/replace ap:2.e.prog | a:2.3.2* all> + a:2.4.0 >allavail | a:2.4.0 ap:2.4.prog | a:2.e.0 a:2.e.1 a:2.e.2',
  ]],
  ['D109 D4166 M7 two boxes with one address', prog(P('x'), P('y', K), P('a', '')), prog(P('x'), P('a', K)),
  [
    whole('remove', 'y', 1, 'pike'),
    'who/move ap:2.a.prog | a:2.1.0* pike> + a:2.1.0 >pike | a:2.1.0 ap:2.1.prog | a:2.y.0 a:2.a.0',
  ], [
    whole('add', 'y', 1, 'pike'),
    'who/move ap:2.y.prog | a:2.1.0* pike> + a:2.1.0 >pike | a:2.1.0 ap:2.1.prog | a:2.a.0 a:2.y.0',
  ]],
  ['D109 D4166 M8 from a removed row into a cell just left', prog(P('x', K), P('a', R)), prog(P('a', K)),
  [
    whole('remove', 'x', 0, 'pike'),
    'who/move ap:2.a.prog | a:2.0.0* pike> + a:2.0.0 >pike | a:2.0.0 ap:2.0.prog | a:2.x.0 a:2.a.0',
    'who/out ap:2.a.prog | a:2.1.0* bane> | a:2.0.0 ap:2.0.prog | a:2.a.0',
  ], [
    whole('add', 'x', 0, 'pike'),
    'who/in ap:2.a.prog | a:2.1.0 >bane | a:2.1.0 ap:2.1.prog | a:2.a.0',
    'who/move ap:2.x.prog | a:2.0.0* pike> + a:2.0.0 >pike | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.x.0',
  ]],
  ['D109 D4166 M9 two of three arrivals stay', prog(P('a', R), P('b', B), P('c', K), P('d', ALL)), prog(P('a', ALL), P('b', ALL), P('c', ALL, K), P('d')),
  [
    'who/move ap:2.c.prog | a:2.3.0* all> + a:2.2.0 >all | a:2.2.0 ap:2.2.prog | a:2.d.0 a:2.c.0 a:2.c.1',
    'who/replace ap:2.a.prog | a:2.0.0 bane>all | a:2.0.0 ap:2.0.prog | a:2.a.0',
    'who/replace ap:2.b.prog | a:2.1.0 slash>all | a:2.1.0 ap:2.1.prog | a:2.b.0',
  ], [
    'who/move ap:2.d.prog | a:2.2.0* all> + a:2.3.0 >all | a:2.3.0 ap:2.3.prog | a:2.c.0 a:2.c.1 a:2.d.0',
    'who/replace ap:2.a.prog | a:2.0.0 all>bane | a:2.0.0 ap:2.0.prog | a:2.a.0',
    'who/replace ap:2.b.prog | a:2.1.0 all>slash | a:2.1.0 ap:2.1.prog | a:2.b.0',
  ]],
  ['D109 D4166 M10 kept rows before an added and a removed one', prog(P('old', ALL), P('f', ALL), P('g')), prog(P('new', ALL), P('f'), P('g', ALL)),
  [
    whole('add', 'new', 0, 'all'),
    whole('remove', 'old', 0, 'all'),
    'who/move ap:2.g.prog | a:2.1.0* all> + a:2.2.0 >all | a:2.2.0 ap:2.2.prog | a:2.f.0 a:2.g.0',
  ], [
    whole('add', 'old', 0, 'all'),
    whole('remove', 'new', 0, 'all'),
    'who/move ap:2.f.prog | a:2.2.0* all> + a:2.1.0 >all | a:2.1.0 ap:2.1.prog | a:2.g.0 a:2.f.0',
  ]],
  ['D4166 Q1 sim seat replaced, its row moved', sims(['s', R], ['t', B]), sims(['t', B], ['s', K]),
  [
    'order mov:2.sim.amt | mov:2.sim ["s","t"]>["t","s"] |  | ',
    'who/replace sr:2.amt.s.label | s:2.amt.1.p bane>pike | s:2.amt.1.p sr:2.amt.1.label | s:2.amt.s.p',
  ], [
    'order mov:2.sim.amt | mov:2.sim ["t","s"]>["s","t"] |  | ',
    'who/replace sr:2.amt.s.label | s:2.amt.0.p pike>bane | s:2.amt.0.p sr:2.amt.0.label | s:2.amt.s.p',
  ]],
  ['D109 Q2 a move from a desk to a sim, both rows moved', { ...sims(['s', ''], ['t', B]), ...desks(['d', R], ['e', K]) }, { ...sims(['t', B], ['s', R]), ...desks(['e', K], ['d', '']) },
  [
    'order mov:2.duty.b | mov:2.duty ["d","e"]>["e","d"] |  | ',
    'order mov:2.sim.amt | mov:2.sim ["s","t"]>["t","s"] |  | ',
    'who/move sr:2.amt.s.label | d:2.0.1 bane> + s:2.amt.1.p >bane | s:2.amt.1.p sr:2.amt.1.label | d:2.b.d s:2.amt.s.p',
  ], [
    'order mov:2.duty.b | mov:2.duty ["e","d"]>["d","e"] |  | ',
    'order mov:2.sim.amt | mov:2.sim ["t","s"]>["s","t"] |  | ',
    'who/move dr:2.b.d.role | s:2.amt.0.p bane> + d:2.0.0 >bane | d:2.0.0 dr:2.0.0.role | s:2.amt.s.p d:2.b.d',
  ]],
  ['D4210 L1 one line becomes its neighbour', wave(['08:10', '08:20']), wave(['08:20', '08:20']),
  [
    'line wl:2.w | it:2.0 08:10>08:20 | it:2.0 | it:2.w',
  ], [
    'line wl:2.w | it:2.0 08:20>08:10 | it:2.0 | it:2.w',
  ]],
  ['D4309 L2 his D4309 example', wave(['V', 'RU 07:00', 'S']), wave(['S', 'V', 'RU 06:50']),
  [
    'line wl:2.w | it:2.0 RU 07:00>RU 06:50 | it:2.0 | it:2.w',
    'order it:2.w | it:2.0 ["V","RU 07:00","S"]>["S","V","RU 06:50"] | it:2.0 | it:2.w',
  ], [
    'line wl:2.w | it:2.0 RU 06:50>RU 07:00 | it:2.0 | it:2.w',
    'order it:2.w | it:2.0 ["S","V","RU 06:50"]>["V","RU 07:00","S"] | it:2.0 | it:2.w',
  ]],
  ['D4309 L3 A,C,B to B,C,X', wave(['A', 'C', 'B']), wave(['B', 'C', 'X']),
  [
    'line wl:2.w | it:2.0 A>X | it:2.0 | it:2.w',
    'order it:2.w | it:2.0 ["A","C","B"]>["B","C","X"] | it:2.0 | it:2.w',
  ], [
    'line wl:2.w | it:2.0 X>A | it:2.0 | it:2.w',
    'order it:2.w | it:2.0 ["B","C","X"]>["A","C","B"] | it:2.0 | it:2.w',
  ]],
  ['D4210 L4 A,B to B,C', wave(['A', 'B']), wave(['B', 'C']),
  [
    'line wl:2.w | it:2.0 A>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>C | it:2.0 | it:2.w',
  ], [
    'line wl:2.w | it:2.0 C>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>A | it:2.0 | it:2.w',
  ]],
  ['D4309 D4313 L5 two lines: dragged and retimed', wave(['V', 'RU 07:00']), wave(['RU 06:50', 'V']),
  [
    'line wl:2.w | it:2.0 RU 07:00>RU 06:50 | it:2.0 | it:2.w',
    'order it:2.w | it:2.0 ["V","RU 07:00"]>["RU 06:50","V"] | it:2.0 | it:2.w',
  ], [
    'line wl:2.w | it:2.0 RU 06:50>RU 07:00 | it:2.0 | it:2.w',
    'order it:2.w | it:2.0 ["RU 06:50","V"]>["V","RU 07:00"] | it:2.0 | it:2.w',
  ]],
  ['D4210 L6 longest first, then fewest', wave(['A', 'A', 'A', 'B', 'A', 'A']), wave(['A', 'A', 'B', 'A', 'B', 'A', 'B']),
  [
    'line wl:2.w | it:2.0 A>B | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>B | it:2.0 | it:2.w',
  ], [
    'line wl:2.w | it:2.0 B>A | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 B>∅ | it:2.0 | it:2.w',
  ]],
  ['D4210 L7 seven to nine lines', wave(['A', 'B', 'A', 'B', 'A', 'B', 'A']), wave(['B', 'A', 'B', 'B', 'A', 'B', 'B', 'B', 'B']),
  [
    'line wl:2.w | it:2.0 A>B | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 A>B | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>B | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>B | it:2.0 | it:2.w',
  ], [
    'line wl:2.w | it:2.0 B>A | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 B>A | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 B>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 B>∅ | it:2.0 | it:2.w',
  ]],
  ['D4210 L8 A,B,B,C,A to B,B,D,B', wave(['A', 'B', 'B', 'C', 'A']), wave(['B', 'B', 'D', 'B']),
  [
    'line wl:2.w | it:2.0 A>B | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 A>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 C>D | it:2.0 | it:2.w',
  ], [
    'line wl:2.w | it:2.0 B>A | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 D>C | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>A | it:2.0 | it:2.w',
  ]],
  ['D4210 L9 B,C,C,D,C to A,B,C,A', wave(['B', 'C', 'C', 'D', 'C']), wave(['A', 'B', 'C', 'A']),
  [
    'line wl:2.w | it:2.0 C>A | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 C>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 D>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>A | it:2.0 | it:2.w',
  ], [
    'line wl:2.w | it:2.0 A>C | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 A>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>C | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>D | it:2.0 | it:2.w',
  ]],
  ['D4210 L11 longest first though more lines', wave(['P', 'Q', 'K']), wave(['K', 'X', 'Y']),
  [
    'line wl:2.w | it:2.0 P>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 Q>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>X | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>Y | it:2.0 | it:2.w',
  ], [
    'line wl:2.w | it:2.0 X>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 Y>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>P | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>Q | it:2.0 | it:2.w',
  ]],
  ['D4293 L10 in-times and traffic both reordered', wave(['A', 'B'], ['X', 'Y']), wave(['B', 'A'], ['Y', 'X']),
  [
    'order it:2.w | it:2.0 ["A","B"]>["B","A"] | it:2.0 | it:2.w',
    'order tr:2.w | tr:2.0 ["X","Y"]>["Y","X"] | tr:2.0 | tr:2.w',
  ], [
    'order it:2.w | it:2.0 ["B","A"]>["A","B"] | it:2.0 | it:2.w',
    'order tr:2.w | tr:2.0 ["Y","X"]>["X","Y"] | tr:2.0 | tr:2.w',
  ]],
  ['D4165 N1 one removed, its twin retyped', notes('x:First', 'y:Last', 'z:First'), notes('y:Last', 'n:First'),
  [
    'remove note:x | dn:2.0* First>∅ |  | ',
  ], [
    'add note:x | dn:2.0 ∅>First | dn:2.0 | dn:2.0',
  ]],
  ['D4165 N2 swapped, one retyped', notes('x:First', 'y:Last'), notes('y:Last', 't:First'),
  [
    'order dn:2 | dn:2 ["First","Last"]>["Last","First"] |  | dn:2.0 dn:2.1',
  ], [
    'order dn:2 | dn:2 ["Last","First"]>["First","Last"] |  | dn:2.0 dn:2.1',
  ]],
  ['D4165 N3 swapped, then one retyped to match', notes('n:A', 'm:A2'), notes('m:A', 'n:A'),
  [
    'what note:n | dn:2.1 A2>A | dn:2.1 | dn:2.1',
  ], [
    'what note:m | dn:2.1 A>A2 | dn:2.1 | dn:2.1',
  ]],
  ['D4165 N4 words exchanged by typing', notes('n:A', 'm:B'), notes('n:B', 'm:A'),
  [
    'order dn:2 | dn:2 ["A","B"]>["B","A"] |  | dn:2.0 dn:2.1',
  ], [
    'order dn:2 | dn:2 ["B","A"]>["A","B"] |  | dn:2.0 dn:2.1',
  ]],
  ['D4165 N5 the first removed, or the last removed and the first retyped', notes('n0:B', 'n1:A'), notes('n0:A'),
  [
    'remove note:n0 | dn:2.0* B>∅ |  | ',
  ], [
    'add note:n0 | dn:2.0 ∅>B | dn:2.0 | dn:2.0',
  ]],
  ['D4165 N6 C,C to A,C', notes('n0:C', 'n1:C'), notes('n1:A', 'n0:C'),
  [
    'what note:n1 | dn:2.0 C>A | dn:2.0 | dn:2.0',
  ], [
    'what note:n0 | dn:2.0 A>C | dn:2.0 | dn:2.0',
  ]],
  ['D4165 N7 A,B to B,B', notes('n0:A', 'n1:B'), notes('n1:B', 'n0:B'),
  [
    'what note:n1 | dn:2.0 A>B | dn:2.0 | dn:2.0',
  ], [
    'what note:n0 | dn:2.0 B>A | dn:2.0 | dn:2.0',
  ]],
  ['D4165 N8 one note deleted, another typed in its place', notes('n:First'), notes('m:Other'),
  [
    'what note:m | dn:2.0 First>Other | dn:2.0 | dn:2.0',
  ], [
    'what note:n | dn:2.0 Other>First | dn:2.0 | dn:2.0',
  ]],
  ['D4165 N9 the first deleted, the second reworded', notes('x:Drop', 'n:Old'), notes('n:New'),
  [
    'remove note:x | dn:2.0* Drop>∅ |  | ',
    'what note:n | dn:2.0 Old>New | dn:2.0 | dn:2.0',
  ], [
    'add note:x | dn:2.0 ∅>Drop | dn:2.0 | dn:2.0',
    'what note:n | dn:2.1 New>Old | dn:2.1 | dn:2.1',
  ]],
  ['D4165 N10 closing up over a note that reads the same', notes('p:P', 'x:X', 'q:Q', 'y:X'), notes('q:Q', 'y:X'),
  [
    'remove note:p | dn:2.0* P>∅ |  | ',
    'remove note:y | dn:2.3* X>∅ |  | ',
  ], [
    'add note:p | dn:2.0 ∅>P | dn:2.0 | dn:2.0',
    'add note:y | dn:2.3 ∅>X | dn:2.3 | dn:2.3',
  ]],
  ['D4165 N11 two blank notes, one gone, one retyped', notes('x:', 'n:B', 'y:'), notes('n:B', 'z:'),
  [
    'remove note:x | dn:2.0* >∅ |  | ',
  ], [
    'add note:x | dn:2.0 ∅> | dn:2.0 | dn:2.0',
  ]],
  ['D4165 G1 tied, swapped, both retimed alike', ground([G('a', '08:00'), G('b', '08:00')]), ground([G('b', '09:00'), G('a', '09:00')]),
  [
    'order mov:2.ground | mov:2.ground ["a","b"]>["b","a"] |  | ',
    'when gr:2.a.prog | gr:2.1.str 08:00>09:00 | gr:2.1.str | gr:2.a.str',
    'when gr:2.b.prog | gr:2.0.str 08:00>09:00 | gr:2.0.str | gr:2.b.str',
  ], [
    'order mov:2.ground | mov:2.ground ["b","a"]>["a","b"] |  | ',
    'when gr:2.a.prog | gr:2.0.str 09:00>08:00 | gr:2.0.str | gr:2.a.str',
    'when gr:2.b.prog | gr:2.1.str 09:00>08:00 | gr:2.1.str | gr:2.b.str',
  ]],
  ['D4165 G2 retimed past its neighbour', ground([G('g', '08:00'), G('h', '10:00')]), ground([G('g', '11:00'), G('h', '10:00')]),
  [
    'when gr:2.g.prog | gr:2.0.str 08:00>11:00 | gr:2.0.str | gr:2.g.str',
  ], [
    'when gr:2.g.prog | gr:2.0.str 11:00>08:00 | gr:2.0.str | gr:2.g.str',
  ]],
  ['D4165 G3 retimed to a tie, dragged below, Sort pressed', ground([G('g', '08:00'), G('h', '09:00')]), ground([G('h', '09:00'), G('g', '09:00')]),
  [
    'when gr:2.g.prog | gr:2.1.str 08:00>09:00 | gr:2.1.str | gr:2.g.str',
  ], [
    'when gr:2.g.prog | gr:2.0.str 09:00>08:00 | gr:2.0.str | gr:2.g.str',
  ]],
  ['D4165 G4 the same before Sort (by hand)', ground([G('g', '08:00'), G('h', '09:00')]), ground([G('h', '09:00'), G('g', '09:00')]),
  [
    'when gr:2.g.prog | gr:2.1.str 08:00>09:00 | gr:2.1.str | gr:2.g.str',
  ], [
    'when gr:2.g.prog | gr:2.0.str 09:00>08:00 | gr:2.0.str | gr:2.g.str',
  ]],
  ['D4165 G5 tied, dragged, Sort, unchanged times', ground([G('g', '08:00'), G('h', '08:00')]), ground([G('h', '08:00'), G('g', '08:00')]),
  [
    'order mov:2.ground | mov:2.ground ["g","h"]>["h","g"] |  | ',
  ], [
    'order mov:2.ground | mov:2.ground ["h","g"]>["g","h"] |  | ',
  ]],
  ['D4165 G6 by hand before, retimed, sorted', ground([G('g', '08:00'), G('h', '09:00')]), ground([G('g', '10:00'), G('h', '09:00')]),
  [
    'when gr:2.g.prog | gr:2.0.str 08:00>10:00 | gr:2.0.str | gr:2.g.str',
  ], [
    'when gr:2.g.prog | gr:2.0.str 10:00>08:00 | gr:2.0.str | gr:2.g.str',
  ]],
  ['D4165 G7 tied, swapped, one END changed', ground([G('g', '08:00'), G('h', '08:00')]), ground([G('h', '08:00', { end: '13:00' }), G('g', '08:00')]),
  [
    'order mov:2.ground | mov:2.ground ["g","h"]>["h","g"] |  | ',
    'when gr:2.h.prog | gr:2.0.end 12:00>13:00 | gr:2.0.end | gr:2.h.end',
  ], [
    'order mov:2.ground | mov:2.ground ["h","g"]>["g","h"] |  | ',
    'when gr:2.h.prog | gr:2.1.end 13:00>12:00 | gr:2.1.end | gr:2.h.end',
  ]],
  ['D4165 G8 a row removed above the retimed one', ground([G('x', '07:00'), G('g', '08:00'), G('h', '09:00')]), ground([G('g', '10:00'), G('h', '09:00')]),
  [
    'remove gr:2.x.prog | gr:2.0.prog* g␟0␟0␟0␟␟>∅ + gr:2.0.str* 07:00>∅ + gr:2.0.end* 12:00>∅ + gr:2.0.rmks* >∅ + g:2.0* pike>∅ |  | gr:2.x.prog gr:2.x.str gr:2.x.end gr:2.x.rmks g:2.x',
    'when gr:2.g.prog | gr:2.0.str 08:00>10:00 | gr:2.0.str | gr:2.g.str',
  ], [
    'add gr:2.x.prog | gr:2.0.prog ∅>g␟0␟0␟0␟␟ + gr:2.0.str ∅>07:00 + gr:2.0.end ∅>12:00 + gr:2.0.rmks ∅> + g:2.0 ∅>pike | gr:2.0.prog | gr:2.x.prog gr:2.x.str gr:2.x.end gr:2.x.rmks g:2.x',
    'when gr:2.g.prog | gr:2.1.str 10:00>08:00 | gr:2.1.str | gr:2.g.str',
  ]],
  ['D4165 G9 retimed past a neighbour, programme reordered', { ...ground([G('g', '08:00'), G('h', '10:00')]), allhands: [P('a', R), P('b', B)] }, { ...ground([G('g', '11:00'), G('h', '10:00')]), allhands: [P('b', B), P('a', R)] },
  [
    'order mov:2.programme | mov:2.programme ["a","b"]>["b","a"] |  | ',
    'when gr:2.g.prog | gr:2.0.str 08:00>11:00 | gr:2.0.str | gr:2.g.str',
  ], [
    'order mov:2.programme | mov:2.programme ["b","a"]>["a","b"] |  | ',
    'when gr:2.g.prog | gr:2.0.str 11:00>08:00 | gr:2.0.str | gr:2.g.str',
  ]],
  ['D4165 G10 an input row becomes ALL AVAIL (three rows)', ground([G('g', '08:00', { src: 's' }), G('h', '09:00'), G('k', '10:00')]), ground([G('g', '08:00', { src: 's', who: AA }), G('h', '09:00'), G('k', '10:00')]),
  [
    'who/replace gr:2.g.prog | g:2.0 pike>allavail | g:2.0 g:2.0.x0 gr:2.0.prog | g:2.g',
  ], [
    'who/replace gr:2.g.prog | g:2.0 allavail>pike | g:2.0 g:2.0.x0 gr:2.0.prog | g:2.g',
  ]],
  ['D4165 G11 the same with two rows', ground([G('g', '08:00', { src: 's' }), G('h', '09:00')]), ground([G('g', '08:00', { src: 's', who: AA }), G('h', '09:00')]),
  [
    'who/replace gr:2.g.prog | g:2.0 pike>allavail | g:2.0 g:2.0.x0 gr:2.0.prog | g:2.g',
  ], [
    'who/replace gr:2.g.prog | g:2.0 allavail>pike | g:2.0 g:2.0.x0 gr:2.0.prog | g:2.g',
  ]],
  ['D4165 G12 the same and retimed', ground([G('g', '08:00', { src: 's' }), G('h', '09:00')]), ground([G('g', '10:00', { src: 's', who: AA }), G('h', '09:00')]),
  [
    'when gr:2.g.prog | gr:2.0.str 08:00>10:00 | gr:2.0.str | gr:2.g.str',
    'who/replace gr:2.g.prog | g:2.0 pike>allavail | g:2.0 g:2.0.x0 gr:2.0.prog | g:2.g',
  ], [
    'when gr:2.g.prog | gr:2.0.str 10:00>08:00 | gr:2.0.str | gr:2.g.str',
    'who/replace gr:2.g.prog | g:2.0 allavail>pike | g:2.0 g:2.0.x0 gr:2.0.prog | g:2.g',
  ]],
  ['D4165 G14 ALL AVAIL row beside a hand swap', ground([G('g', '08:00', { src: 's' }), G('h', '09:00'), G('k', '09:00')]), ground([G('g', '08:00', { src: 's', who: AA }), G('k', '09:00'), G('h', '09:00')]),
  [
    'order mov:2.ground | mov:2.ground ["h","k"]>["k","h"] |  | ',
    'who/replace gr:2.g.prog | g:2.0 pike>allavail | g:2.0 g:2.0.x0 gr:2.0.prog | g:2.g',
  ], [
    'order mov:2.ground | mov:2.ground ["k","h"]>["h","k"] |  | ',
    'who/replace gr:2.g.prog | g:2.0 allavail>pike | g:2.0 g:2.0.x0 gr:2.0.prog | g:2.g',
  ]],
  ['D4165 G13 no start on either, swapped', ground([G('g', ''), G('h', '')]), ground([G('h', ''), G('g', '')]),
  [
    'order mov:2.ground | mov:2.ground ["g","h"]>["h","g"] |  | ',
  ], [
    'order mov:2.ground | mov:2.ground ["h","g"]>["g","h"] |  | ',
  ]],
  ['D4207 X1 two sim rows split between kinds', day({ sims: { amt: [{ rid: 's1' }, { rid: 's2' }], oft: [] } }), day({ sims: { amt: [{ rid: 's1' }], oft: [{ rid: 's2' }] } }),
  [], [
    'order mov:2.sim.amt | mov:2.sim ["s1"]>["s1","s2"] |  | ',
  ]],
  ['D109 D4166 M11 the plain rules give one more', prog(P('a', ALL, R), P('b', K), P('c'), P('d', ALL), P('e', R, AA)), prog(P('a', K), P('b'), P('c', ALL, R), P('d', K, K), P('e')),
  [
    'who/move ap:2.c.prog | a:2.0.0* all> + a:2.2.0 >all | a:2.2.0 ap:2.2.prog | a:2.a.0 a:2.a.1 a:2.c.0 a:2.c.1',
    'who/move ap:2.c.prog | a:2.4.0* bane> + a:2.2.1 >bane | a:2.2.1 a:2.2.0 ap:2.2.prog | a:2.e.0 a:2.e.1 a:2.c.0 a:2.c.1',
    'who/move ap:2.d.prog | a:2.1.0* pike> + a:2.3.0 >pike | a:2.3.0 ap:2.3.prog | a:2.b.0 a:2.d.0 a:2.d.1',
    'who/out ap:2.e.prog | a:2.4.1* allavail> | a:2.4.1 a:2.4.0 ap:2.4.prog | a:2.e.0 a:2.e.1',
    'who/replace ap:2.a.prog | a:2.0.1* bane> + a:2.0.0 >pike | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1',
    'who/replace ap:2.d.prog | a:2.3.0* all> + a:2.3.1 >pike | a:2.3.1 a:2.3.0 ap:2.3.prog | a:2.d.0 a:2.d.1',
  ], [
    'who/in ap:2.e.prog | a:2.4.1 >allavail | a:2.4.1 a:2.4.0 ap:2.4.prog | a:2.e.0 a:2.e.1',
    'who/move ap:2.a.prog | a:2.2.0* all> + a:2.0.0 >all | a:2.0.0 ap:2.0.prog | a:2.c.0 a:2.c.1 a:2.a.0 a:2.a.1',
    'who/move ap:2.b.prog | a:2.3.0* pike> + a:2.1.0 >pike | a:2.1.0 ap:2.1.prog | a:2.d.0 a:2.d.1 a:2.b.0',
    'who/move ap:2.e.prog | a:2.2.1* bane> + a:2.4.0 >bane | a:2.4.0 ap:2.4.prog | a:2.c.0 a:2.c.1 a:2.e.0 a:2.e.1',
    'who/replace ap:2.a.prog | a:2.0.0* pike> + a:2.0.1 >bane | a:2.0.1 a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1',
    'who/replace ap:2.d.prog | a:2.3.1* pike> + a:2.3.0 >all | a:2.3.0 ap:2.3.prog | a:2.d.0 a:2.d.1',
  ]],
  ['D4166 C1 longest run first, crew', one(R, B, K), one(K, ALL, AA),
  [
    'who/replace ap:2.a.prog | a:2.0.0* bane> + a:2.0.2 >allavail | a:2.0.2 a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2',
    'who/replace ap:2.a.prog | a:2.0.1 slash>all | a:2.0.1 a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2',
  ], [
    'who/replace ap:2.a.prog | a:2.0.1 all>slash | a:2.0.1 a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2',
    'who/replace ap:2.a.prog | a:2.0.2* allavail> + a:2.0.0 >bane | a:2.0.0 ap:2.0.prog | a:2.a.0 a:2.a.1 a:2.a.2',
  ]],
  ['D109 D4308 C2 a row deleted, a row added, replaced between', prog(P('mass', R), P('sodb', R)), prog(P('sodb', K), P('safety', R)),
  [
    whole('add', 'safety', 1, 'bane'),
    whole('remove', 'mass', 0, 'bane'),
    'who/in ap:2.sodb.prog | a:2.0.0 >pike | a:2.0.0 ap:2.0.prog | a:2.sodb.0',
    'who/move ap:2.safety.prog | a:2.1.0* bane> + a:2.1.0 >bane | a:2.1.0 ap:2.1.prog | a:2.sodb.0 a:2.safety.0',
  ], [
    whole('add', 'mass', 0, 'bane'),
    whole('remove', 'safety', 1, 'bane'),
    'who/move ap:2.sodb.prog | a:2.1.0* bane> + a:2.1.0 >bane | a:2.1.0 ap:2.1.prog | a:2.safety.0 a:2.sodb.0',
    'who/out ap:2.sodb.prog | a:2.0.0* pike> | a:2.1.0 ap:2.1.prog | a:2.sodb.0',
  ]],
  ['D109 D4308 C3 the same with placeholders', prog(P('mass', ALL), P('sodb', ALL)), prog(P('sodb', AA), P('safety', ALL)),
  [
    whole('add', 'safety', 1, 'all'),
    whole('remove', 'mass', 0, 'all'),
    'who/in ap:2.sodb.prog | a:2.0.0 >allavail | a:2.0.0 ap:2.0.prog | a:2.sodb.0',
    'who/move ap:2.safety.prog | a:2.1.0* all> + a:2.1.0 >all | a:2.1.0 ap:2.1.prog | a:2.sodb.0 a:2.safety.0',
  ], [
    whole('add', 'mass', 0, 'all'),
    whole('remove', 'safety', 1, 'all'),
    'who/move ap:2.sodb.prog | a:2.1.0* all> + a:2.1.0 >all | a:2.1.0 ap:2.1.prog | a:2.safety.0 a:2.sodb.0',
    'who/out ap:2.sodb.prog | a:2.0.0* allavail> | a:2.1.0 ap:2.1.prog | a:2.sodb.0',
  ]],
  ['D109 D4308 C4 the same, nobody put in', prog(P('mass', R), P('sodb', R)), prog(P('sodb'), P('safety', R)),
  [
    whole('add', 'safety', 1, 'bane'),
    whole('remove', 'mass', 0, 'bane'),
    'who/move ap:2.safety.prog | a:2.1.0* bane> + a:2.1.0 >bane | a:2.1.0 ap:2.1.prog | a:2.sodb.0 a:2.safety.0',
  ], [
    whole('add', 'mass', 0, 'bane'),
    whole('remove', 'safety', 1, 'bane'),
    'who/move ap:2.sodb.prog | a:2.1.0* bane> + a:2.1.0 >bane | a:2.1.0 ap:2.1.prog | a:2.safety.0 a:2.sodb.0',
  ]],
  ['D4210 T1 two deleted at the top, two typed at the foot', wave(['VL', 'RU', 'SP']), wave(['SP', 'BM', 'HK']),
  [
    'line wl:2.w | it:2.0 RU>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 VL>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>BM | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>HK | it:2.0 | it:2.w',
  ], [
    'line wl:2.w | it:2.0 BM>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 HK>∅ | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>RU | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 ∅>VL | it:2.0 | it:2.w',
  ]],
  ['D4309 D4313 T2 last dragged to the top, both others retimed', wave(['VL 0600', 'RU 0700', 'ST 0800']), wave(['ST 0800', 'VL 0610', 'RU 0650']),
  [
    'line wl:2.w | it:2.0 RU 0700>RU 0650 | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 VL 0600>VL 0610 | it:2.0 | it:2.w',
    'order it:2.w | it:2.0 ["VL 0600","RU 0700","ST 0800"]>["ST 0800","VL 0610","RU 0650"] | it:2.0 | it:2.w',
  ], [
    'line wl:2.w | it:2.0 RU 0650>RU 0700 | it:2.0 | it:2.w',
    'line wl:2.w | it:2.0 VL 0610>VL 0600 | it:2.0 | it:2.w',
    'order it:2.w | it:2.0 ["ST 0800","VL 0610","RU 0650"]>["VL 0600","RU 0700","ST 0800"] | it:2.0 | it:2.w',
  ]],
  ['D3283 T3 HELO removed, TANKER retimed', wave([], ['HELO 0800', 'TANKER 0900']), wave([], ['TANKER 0910']),
  [
    'line wl:2.w | tr:2.0 HELO 0800>∅ | tr:2.0 | tr:2.w',
    'line wl:2.w | tr:2.0 TANKER 0900>TANKER 0910 | tr:2.0 | tr:2.w',
  ], [
    'line wl:2.w | tr:2.0 TANKER 0910>TANKER 0900 | tr:2.0 | tr:2.w',
    'line wl:2.w | tr:2.0 ∅>HELO 0800 | tr:2.0 | tr:2.w',
  ]],
  ['D4210 T4 two off the top, two at the foot, traffic', wave([], ['HELO', 'TANKER', 'TRAINER', 'JET']), wave([], ['TRAINER', 'JET', 'RESCUE', 'VIP']),
  [
    'line wl:2.w | tr:2.0 HELO>∅ | tr:2.0 | tr:2.w',
    'line wl:2.w | tr:2.0 TANKER>∅ | tr:2.0 | tr:2.w',
    'line wl:2.w | tr:2.0 ∅>RESCUE | tr:2.0 | tr:2.w',
    'line wl:2.w | tr:2.0 ∅>VIP | tr:2.0 | tr:2.w',
  ], [
    'line wl:2.w | tr:2.0 RESCUE>∅ | tr:2.0 | tr:2.w',
    'line wl:2.w | tr:2.0 VIP>∅ | tr:2.0 | tr:2.w',
    'line wl:2.w | tr:2.0 ∅>HELO | tr:2.0 | tr:2.w',
    'line wl:2.w | tr:2.0 ∅>TANKER | tr:2.0 | tr:2.w',
  ]],
  // Either TANKER could be the one that stood. The marks keep their dot where the HELO was, so the count says the same.
  // Backwards the TANKER known by its words is the one retimed (D4313), so the HELO is the line that came.
  ['D3336 D4313 T5 HELO removed, the first of two equal TANKERs retimed',
    wave([], ['HELO 1000', 'TANKER 1100', 'TANKER 1100']), wave([], ['TANKER 1130', 'TANKER 1100']),
  [
    'line wl:2.w | tr:2.0 HELO 1000>∅ | tr:2.0 | tr:2.w',
    'line wl:2.w | tr:2.0 TANKER 1100>TANKER 1130 | tr:2.0 | tr:2.w',
  ], [
    'line wl:2.w | tr:2.0 TANKER 1130>TANKER 1100 | tr:2.0 | tr:2.w',
    'line wl:2.w | tr:2.0 ∅>HELO 1000 | tr:2.0 | tr:2.w',
  ]],
  // Which of two equal copies stood is the lineup's to say. Backwards a line added at the foot is read before one added
  // above another, so there it is TANKER LOW that became the HELO.
  ['D3283 D3336 T6 HELO removed, the first of two equal TANKERs reworded', wave([], ['HELO', 'TANKER', 'TANKER']), wave([], ['TANKER LOW', 'TANKER']),
  [
    'line wl:2.w | tr:2.0 HELO>∅ | tr:2.0 | tr:2.w',
    'line wl:2.w | tr:2.0 TANKER>TANKER LOW | tr:2.0 | tr:2.w',
  ], [
    'line wl:2.w | tr:2.0 TANKER LOW>HELO | tr:2.0 | tr:2.w',
    'line wl:2.w | tr:2.0 ∅>TANKER | tr:2.0 | tr:2.w',
  ]],
  ['D4165 W1 Low cloud deleted, Crew bus reworded', notes('a:Low cloud', 'b:Crew bus 0700'), notes('b:Crew bus 0710'),
  [
    'remove note:a | dn:2.0* Low cloud>∅ |  | ',
    'what note:b | dn:2.0 Crew bus 0700>Crew bus 0710 | dn:2.0 | dn:2.0',
  ], [
    'add note:a | dn:2.0 ∅>Low cloud | dn:2.0 | dn:2.0',
    'what note:b | dn:2.1 Crew bus 0710>Crew bus 0700 | dn:2.1 | dn:2.1',
  ]],
  ['D3283 W2 the same, Crew bus deleted and typed again', notes('a:Low cloud', 'b:Crew bus 0700'), notes('c:Crew bus 0710'),
  [
    'remove note:a | dn:2.0* Low cloud>∅ |  | ',
    'what note:c | dn:2.0 Crew bus 0700>Crew bus 0710 | dn:2.0 | dn:2.0',
  ], [
    'add note:a | dn:2.0 ∅>Low cloud | dn:2.0 | dn:2.0',
    'what note:b | dn:2.1 Crew bus 0710>Crew bus 0700 | dn:2.1 | dn:2.1',
  ]],
  ['D4165 W3 the same id before the most alike', notes('a:Crew bus 0700', 'b:Low cloud'), notes('b:Crew bus 0710'),
  [
    'remove note:a | dn:2.0* Crew bus 0700>∅ |  | ',
    'what note:b | dn:2.0 Low cloud>Crew bus 0710 | dn:2.0 | dn:2.0',
  ], [
    'add note:a | dn:2.0 ∅>Crew bus 0700 | dn:2.0 | dn:2.0',
    'what note:b | dn:2.1 Crew bus 0710>Low cloud | dn:2.1 | dn:2.1',
  ]],
  ['D4165 W4 A,B,C to C,D,E', notes('a:A', 'b:B', 'c:C'), notes('c:C', 'd:D', 'e:E'),
  [
    'add note:d | dn:2.1 ∅>D | dn:2.1 | dn:2.1',
    'add note:e | dn:2.2 ∅>E | dn:2.2 | dn:2.2',
    'remove note:a | dn:2.0* A>∅ |  | ',
    'remove note:b | dn:2.1* B>∅ |  | ',
  ], [
    'add note:a | dn:2.0 ∅>A | dn:2.0 | dn:2.0',
    'add note:b | dn:2.1 ∅>B | dn:2.1 | dn:2.1',
    'remove note:d | dn:2.1* D>∅ |  | ',
    'remove note:e | dn:2.2* E>∅ |  | ',
  ]],
  ['D4165 E1 against its own times, then level', ground([G('h', '09:00'), G('g', '08:00')]), ground([G('g', '09:00'), G('h', '09:00')]),
  [
    'order mov:2.ground | mov:2.ground ["h","g"]>["g","h"] |  | ',
    'when gr:2.g.prog | gr:2.0.str 08:00>09:00 | gr:2.0.str | gr:2.g.str',
  ], [
    'order mov:2.ground | mov:2.ground ["g","h"]>["h","g"] |  | ',
    'when gr:2.g.prog | gr:2.1.str 09:00>08:00 | gr:2.1.str | gr:2.g.str',
  ]],
  ['D109 E2 retimed past, dragged away and put back', ground([G('g', '08:00'), G('h', '09:00')]), ground([G('h', '09:00'), G('g', '10:00')]),
  [
    'when gr:2.g.prog | gr:2.1.str 08:00>10:00 | gr:2.1.str | gr:2.g.str',
  ], [
    'when gr:2.g.prog | gr:2.0.str 10:00>08:00 | gr:2.0.str | gr:2.g.str',
  ]],
  ['D109 E3 dragged away and put back, nothing else', ground([G('g', '08:00'), G('h', '09:00')]), ground([G('g', '08:00'), G('h', '09:00')]),
  [], []],
  ['D4165 E4 dragged against its times', ground([G('g', '08:00'), G('h', '09:00')]), ground([G('h', '09:00'), G('g', '08:00')]),
  [
    'order mov:2.ground | mov:2.ground ["g","h"]>["h","g"] |  | ',
  ], [
    'order mov:2.ground | mov:2.ground ["h","g"]>["g","h"] |  | ',
  ]],
  ['D4165 E5 0800 is 08:00', ground([G('g', '08:00'), G('h', '0800')]), ground([G('h', '08:00'), G('g', '0800')]),
  [
    'order mov:2.ground | mov:2.ground ["g","h"]>["h","g"] |  | ',
  ], [
    'order mov:2.ground | mov:2.ground ["h","g"]>["g","h"] |  | ',
  ]],
  ['D4165 E6 a start taken off sinks the row', ground([G('g', '08:00'), G('h', '09:00')]), ground([G('g', ''), G('h', '09:00')]),
  [
    'when gr:2.g.prog | gr:2.0.str 08:00> | gr:2.0.str | gr:2.g.str',
  ], [
    'when gr:2.g.prog | gr:2.0.str >08:00 | gr:2.0.str | gr:2.g.str',
  ]],
  // An input's row, on either day. Its people are drawn A to Z, so their order is said only where nobody left or came and
  // the row has no line of its own. F2 is one because gaining or losing the input it came from is itself such a line.
  ['D4165 F1 the row becomes kept, Pike joins', I(), I({ who: B, more: [R, K], kept: true }),
  [
    'who/in gr:2.g.prog | g:2.0.x1 >pike | g:2.0.x1 g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g g:2.g.x0 g:2.g.x1',
  ], [
    'who/out gr:2.g.prog | g:2.0.x1* pike> | g:2.0.x1 g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g g:2.g.x0 g:2.g.x1',
  ]],
  ['D4165 F1n the row becomes kept, Pike joins, no id', bare(I()), bare(I({ who: B, more: [R, K], kept: true })),
  [
    'who/in gr:2.0.prog | g:2.0.x1 >pike | g:2.0.x1 g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0 g:2.0.x0 g:2.0.x1',
  ], [
    'who/out gr:2.0.prog | g:2.0.x1* pike> | g:2.0.x1 g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0 g:2.0.x0 g:2.0.x1',
  ]],
  ['D4165 F2 the row gains its source, reordered', I({ src: undefined }), I(swap),
  [
    'what gr:2.g.prog | gr:2.0.prog g␟0␟0␟0␟␟>g␟0␟0␟0␟␟s | gr:2.0.prog | gr:2.g.prog',
  ], [
    'what gr:2.g.prog | gr:2.0.prog g␟0␟0␟0␟␟s>g␟0␟0␟0␟␟ | gr:2.0.prog | gr:2.g.prog',
  ]],
  ['D4165 F2n the row gains its source, reordered, no id', bare(I({ src: undefined })), bare(I(swap)),
  [
    'what gr:2.0.prog | gr:2.0.prog g␟0␟0␟0␟␟>g␟0␟0␟0␟␟s | gr:2.0.prog | gr:2.0.prog',
  ], [
    'what gr:2.0.prog | gr:2.0.prog g␟0␟0␟0␟␟s>g␟0␟0␟0␟␟ | gr:2.0.prog | gr:2.0.prog',
  ]],
  ['D4165 F3 reordered and retimed', I(), I({ ...swap, str: '09:00' }),
  [
    'when gr:2.g.prog | gr:2.0.str 08:00>09:00 | gr:2.0.str | gr:2.g.str',
  ], [
    'when gr:2.g.prog | gr:2.0.str 09:00>08:00 | gr:2.0.str | gr:2.g.str',
  ]],
  ['D4165 F3n reordered and retimed, no id', bare(I()), bare(I({ ...swap, str: '09:00' })),
  [
    'when gr:2.0.prog | gr:2.0.str 08:00>09:00 | gr:2.0.str | gr:2.0.str',
  ], [
    'when gr:2.0.prog | gr:2.0.str 09:00>08:00 | gr:2.0.str | gr:2.0.str',
  ]],
  ['D4165 F4 reordered and a new end', I(), I({ ...swap, end: '13:00' }),
  [
    'when gr:2.g.prog | gr:2.0.end 12:00>13:00 | gr:2.0.end | gr:2.g.end',
  ], [
    'when gr:2.g.prog | gr:2.0.end 13:00>12:00 | gr:2.0.end | gr:2.g.end',
  ]],
  ['D4165 F4n reordered and a new end, no id', bare(I()), bare(I({ ...swap, end: '13:00' })),
  [
    'when gr:2.0.prog | gr:2.0.end 12:00>13:00 | gr:2.0.end | gr:2.0.end',
  ], [
    'when gr:2.0.prog | gr:2.0.end 13:00>12:00 | gr:2.0.end | gr:2.0.end',
  ]],
  ['D4165 F5 reordered and a new remark', I(), I({ ...swap, rmks: 'Hall' }),
  [
    'what gr:2.g.prog | gr:2.0.rmks >Hall | gr:2.0.rmks | gr:2.g.rmks',
  ], [
    'what gr:2.g.prog | gr:2.0.rmks Hall> | gr:2.0.rmks | gr:2.g.rmks',
  ]],
  ['D4165 F5n reordered and a new remark, no id', bare(I()), bare(I({ ...swap, rmks: 'Hall' })),
  [
    'what gr:2.0.prog | gr:2.0.rmks >Hall | gr:2.0.rmks | gr:2.0.rmks',
  ], [
    'what gr:2.0.prog | gr:2.0.rmks Hall> | gr:2.0.rmks | gr:2.0.rmks',
  ]],
  ['D4165 F6 reordered and nothing else', I(), I(swap),
  [
    'order g:2.g.L | g:2.0.L ["bane","slash"]>["slash","bane"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g g:2.g.x0',
  ], [
    'order g:2.g.L | g:2.0.L ["slash","bane"]>["bane","slash"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g g:2.g.x0',
  ]],
  ['D4165 F6n reordered and nothing else, no id', bare(I()), bare(I(swap)),
  [
    'order g:2.0.L | g:2.0.L ["bane","slash"]>["slash","bane"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0 g:2.0.x0',
  ], [
    'order g:2.0.L | g:2.0.L ["slash","bane"]>["bane","slash"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0 g:2.0.x0',
  ]],
  ['D4165 F7 reordered, and the row becomes kept', I(), I({ ...swap, kept: true }),
  [
    'order g:2.g.L | g:2.0.L ["bane","slash"]>["slash","bane"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g g:2.g.x0',
  ], [
    'order g:2.g.L | g:2.0.L ["slash","bane"]>["bane","slash"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g g:2.g.x0',
  ]],
  ['D4165 F7n reordered, and the row becomes kept, no id', bare(I()), bare(I({ ...swap, kept: true })),
  [
    'order g:2.0.L | g:2.0.L ["bane","slash"]>["slash","bane"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0 g:2.0.x0',
  ], [
    'order g:2.0.L | g:2.0.L ["slash","bane"]>["bane","slash"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0 g:2.0.x0',
  ]],
  ['D4165 F8 off, back, and one more', I(), I({ who: B, more: [R, K] }),
  [
    'who/in gr:2.g.prog | g:2.0.x1 >pike | g:2.0.x1 g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g g:2.g.x0 g:2.g.x1',
  ], [
    'who/out gr:2.g.prog | g:2.0.x1* pike> | g:2.0.x1 g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g g:2.g.x0 g:2.g.x1',
  ]],
  ['D4165 F8n off, back, and one more, no id', bare(I()), bare(I({ who: B, more: [R, K] })),
  [
    'who/in gr:2.0.prog | g:2.0.x1 >pike | g:2.0.x1 g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0 g:2.0.x0 g:2.0.x1',
  ], [
    'who/out gr:2.0.prog | g:2.0.x1* pike> | g:2.0.x1 g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0 g:2.0.x0 g:2.0.x1',
  ]],
  ['D4165 F9 reordered beside two other rows dragged', beside({}, G('h', '09:00'), G('k', '09:00')), beside(swap, G('k', '09:00'), G('h', '09:00')),
  [
    'order g:2.g.L | g:2.0.L ["bane","slash"]>["slash","bane"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g g:2.g.x0',
    'order mov:2.ground | mov:2.ground ["g","h","k"]>["g","k","h"] |  | ',
  ], [
    'order g:2.g.L | g:2.0.L ["slash","bane"]>["bane","slash"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g g:2.g.x0',
    'order mov:2.ground | mov:2.ground ["g","k","h"]>["g","h","k"] |  | ',
  ]],
  ['D4165 F9n reordered beside two other rows dragged, no id', bare(beside({}, G('h', '09:00'), G('k', '09:00'))), bare(beside(swap, G('k', '09:00'), G('h', '09:00'))),
  [
    'order g:2.0.L | g:2.0.L ["bane","slash"]>["slash","bane"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0 g:2.0.x0',
    'order mov:2.ground | mov:2.ground ["h","k"]>["k","h"] |  | ',
  ], [
    'order g:2.0.L | g:2.0.L ["slash","bane"]>["bane","slash"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0 g:2.0.x0',
    'order mov:2.ground | mov:2.ground ["k","h"]>["h","k"] |  | ',
  ]],
  ['D4165 F10 reordered beside a row retimed past its neighbour', beside({}, G('h', '09:00'), G('k', '10:00')), beside(swap, G('h', '11:00'), G('k', '10:00')),
  [
    'order g:2.g.L | g:2.0.L ["bane","slash"]>["slash","bane"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g g:2.g.x0',
    'when gr:2.h.prog | gr:2.1.str 09:00>11:00 | gr:2.1.str | gr:2.h.str',
  ], [
    'order g:2.g.L | g:2.0.L ["slash","bane"]>["bane","slash"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g g:2.g.x0',
    'when gr:2.h.prog | gr:2.1.str 11:00>09:00 | gr:2.1.str | gr:2.h.str',
  ]],
  ['D4165 F10n reordered beside a row retimed past its neighbour, no id', bare(beside({}, G('h', '09:00'), G('k', '10:00'))), bare(beside(swap, G('h', '11:00'), G('k', '10:00'))),
  [
    'order g:2.0.L | g:2.0.L ["bane","slash"]>["slash","bane"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0 g:2.0.x0',
    'when gr:2.h.prog | gr:2.1.str 09:00>11:00 | gr:2.1.str | gr:2.h.str',
  ], [
    'order g:2.0.L | g:2.0.L ["slash","bane"]>["bane","slash"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0 g:2.0.x0',
    'when gr:2.h.prog | gr:2.1.str 11:00>09:00 | gr:2.1.str | gr:2.h.str',
  ]],
  ['D4165 F11 not an input: extras reordered and retimed', I({ src: undefined, more: [B, K] }), I({ src: undefined, more: [K, B], str: '09:00' }),
  [
    'order g:2.g.L | g:2.0.L ["slash","pike"]>["pike","slash"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g.x0 g:2.g.x1',
    'when gr:2.g.prog | gr:2.0.str 08:00>09:00 | gr:2.0.str | gr:2.g.str',
  ], [
    'order g:2.g.L | g:2.0.L ["pike","slash"]>["slash","pike"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g.x0 g:2.g.x1',
    'when gr:2.g.prog | gr:2.0.str 09:00>08:00 | gr:2.0.str | gr:2.g.str',
  ]],
  ['D4165 F11n not an input: extras reordered and retimed, no id', bare(I({ src: undefined, more: [B, K] })), bare(I({ src: undefined, more: [K, B], str: '09:00' })),
  [
    'order g:2.0.L | g:2.0.L ["slash","pike"]>["pike","slash"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0.x0 g:2.0.x1',
    'when gr:2.0.prog | gr:2.0.str 08:00>09:00 | gr:2.0.str | gr:2.0.str',
  ], [
    'order g:2.0.L | g:2.0.L ["pike","slash"]>["slash","pike"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0.x0 g:2.0.x1',
    'when gr:2.0.prog | gr:2.0.str 09:00>08:00 | gr:2.0.str | gr:2.0.str',
  ]],
  ['D4165 F12 kept on both days: extras reordered and retimed', I({ kept: true, more: [B, K] }), I({ kept: true, more: [K, B], str: '09:00' }),
  [
    'order g:2.g.L | g:2.0.L ["slash","pike"]>["pike","slash"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g.x0 g:2.g.x1',
    'when gr:2.g.prog | gr:2.0.str 08:00>09:00 | gr:2.0.str | gr:2.g.str',
  ], [
    'order g:2.g.L | g:2.0.L ["pike","slash"]>["slash","pike"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.g.x0 g:2.g.x1',
    'when gr:2.g.prog | gr:2.0.str 09:00>08:00 | gr:2.0.str | gr:2.g.str',
  ]],
  ['D4165 F12n kept on both days: extras reordered and retimed, no id', bare(I({ kept: true, more: [B, K] })), bare(I({ kept: true, more: [K, B], str: '09:00' })),
  [
    'order g:2.0.L | g:2.0.L ["slash","pike"]>["pike","slash"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0.x0 g:2.0.x1',
    'when gr:2.0.prog | gr:2.0.str 08:00>09:00 | gr:2.0.str | gr:2.0.str',
  ], [
    'order g:2.0.L | g:2.0.L ["pike","slash"]>["slash","pike"] | g:2.0.x0 g:2.0 gr:2.0.prog | g:2.0.x0 g:2.0.x1',
    'when gr:2.0.prog | gr:2.0.str 09:00>08:00 | gr:2.0.str | gr:2.0.str',
  ]],
]

it.each(cases)('%s', (_name, a, b, forward, back) => {
  expect(lines(a, b)).toEqual([...forward].sort())
  expect(lines(b, a), 'backwards').toEqual([...back].sort())
})

it('D109 D4166 D4308 a person line says which it is: a move, a replacement, one in or one out', () => {
  const kinds = (a: Day, b: Day) => unitsOf(a, b, 2).map(u => [u.aspect, u.kind])
  // One name in two places, whether both rows stay or one is new.
  expect(kinds(prog(P('a', R), P('b')), prog(P('a'), P('b', R)))).toEqual([['who', 'move']])
  expect(kinds(prog(P('a', R)), prog(P('a'), P('b', R)))).toEqual([['add', undefined], ['who', 'move']])
  // Two names in one place, in one cell or in two.
  expect(kinds(one(R), one(K))).toEqual([['who', 'replace']])
  expect(kinds(one(R, B), one('', B, K))).toEqual([['who', 'replace']])
  // Two names in two places are one out and one in, never a replacement.
  expect(kinds(jets(R, ''), jets('', K)).sort()).toEqual([['who', 'in'], ['who', 'out']])
  expect(kinds(one(R), one())).toEqual([['who', 'out']])
  expect(kinds(one(), one(R))).toEqual([['who', 'in']])
  // Only a person line has one.
  expect(kinds(one(R, B), one(B, R))).toEqual([['order', undefined]])
})

it('D4199 a whole wave added or removed names every history key of it, each once', () => {
  const keys = ['wl:2.w', 'it:2.w', 'tr:2.w',
    'ff:2.w.f.cs', 'ff:2.w.f.msn', 'ff:2.w.f.to', 'ff:2.w.f.ld', 'ff:2.w.f.br', 'ff:2.w.f.rl', 'ar:2.w.f', 'at:2.w.f',
    ...['j1', 'j2'].flatMap(j => [`fr:2.w.f.${j}`, `2.w.f.${j}.p`, `2.w.f.${j}.w`, `st:2.w.f.${j}`])]
  for (const [aspect, a, b] of [['add', day(), jets(R, K)], ['remove', jets(R, K), day()]] as [string, Day, Day][]) {
    const [unit, ...more] = unitsOf(a, b, 2)
    expect(more).toEqual([])
    expect(unit.aspect).toBe(aspect)
    expect([...unit.keys].sort()).toEqual([...keys].sort())
  }
})

/* Every list below shares its address with another one, so only the item says which list a line is about. */
it('D4167 lists of one kind put in a new order together: each line carries its own list', () => {
  const jet = (rid: string) => ({ rid, p: '', w: '', rmks: '', opts: {} })
  const go = (rid: string) => ({ rid, cs: rid.toUpperCase(), msn: 'BFM', to: '08:00', ld: '', br: '', rl: '', area: '', atime: '',
    aircraft: [jet(rid + 'a'), jet(rid + 'b')] })
  const go2 = (rid: string) => ({ rid, label: rid, night: false, intimes: [], traffic: [], formations: [go(rid + 'f'), go(rid + 'g')] })
  const block = (rid: string) => ({ rid, label: 'D', rows: ['m', 'n'].map(r => ({ rid: rid + r, role: 'S', str: '', end: '', id: '', more: [], rmks: '' })) })
  const a = day({ waves: [go2('v'), go2('w')], dutywaves: [block('b'), block('c')],
    sims: { amt: [S('s', {}), S('t', {})], oft: [S('p', {}), S('q', {})] } })
  const b = structuredClone(a)
  for (const list of [b.sims.amt, b.sims.oft, ...b.dutywaves.map((x: any) => x.rows), ...b.waves.map((x: any) => x.formations),
    ...b.waves[0].formations.map((x: any) => x.aircraft)]) list.reverse()
  const said = [['aircraft', 'v.vf', 'vfa', 'vfb'], ['aircraft', 'v.vg', 'vga', 'vgb'], ['duty', 'b', 'bm', 'bn'], ['duty', 'c', 'cm', 'cn'],
    ['formation', 'v', 'vf', 'vg'], ['formation', 'w', 'wf', 'wg'], ['sim', 'amt', 's', 't'], ['sim', 'oft', 'p', 'q']]
  const order = (kind: string, list: string, x: string, y: string) => `order mov:2.${kind}.${list} | mov:2.${kind} ["${x}","${y}"]>["${y}","${x}"] |  | `
  expect(lines(a, b)).toEqual(said.map(([kind, list, x, y]) => order(kind, list, x, y)).sort())
  expect(lines(b, a), 'backwards').toEqual(said.map(([kind, list, x, y]) => order(kind, list, y, x)).sort())
})

it('D4165 six Ground rows, each with new remarks: each line leads to its own row', () => {
  // The list turned round by hand: one new order beside them (D4882). Each row stands elsewhere on the two days.
  const rows = [0, 1, 2, 3, 4, 5].map(i => G('g' + i, `0${i + 1}:00`))
  const a = ground(rows), b = ground(rows.map((r, i) => ({ ...r, rmks: 'Hall ' + i })).reverse())
  const said = (at: (i: number) => number, box: (i: number) => string) =>
    rows.map((_, i) => `what gr:2.g${i}.prog | gr:2.${at(i)}.rmks ${box(i)} | gr:2.${at(i)}.rmks | gr:2.g${i}.rmks`)
  const ids = rows.map(r => r.rid), turned = (p: string[], q: string[]) => `order mov:2.ground | mov:2.ground ${JSON.stringify(p)}>${JSON.stringify(q)} |  | `
  expect(lines(a, b)).toEqual([turned(ids, [...ids].reverse()), ...said(i => 5 - i, i => `>Hall ${i}`)])
  expect(lines(b, a), 'backwards').toEqual([turned([...ids].reverse(), ids), ...said(i => i, i => `Hall ${i}>`)])
})

it('D4197 a wave moved and its lines retimed: each line leads to the place the wave has on the later day', () => {
  const two = (rid: string, ...lists: string[]) => ({ rid, label: rid, night: false, intimes: [lists[0]], traffic: [lists[1]], formations: [] })
  const a = day({ waves: [two('w', 'VL 0600', 'TANKER 0900'), two('x', 'RU 0700', 'HELO 1000')] })
  const b = day({ waves: [two('x', 'RU 0710', 'HELO 1010'), two('w', 'VL 0610', 'TANKER 0910')] })
  const said = (id: string, at: number, key: string, box: string) => `line wl:2.${id} | ${key}:2.${at} ${box} | ${key}:2.${at} | ${key}:2.${id}`
  expect(lines(a, b)).toEqual([said('w', 1, 'it', 'VL 0600>VL 0610'), said('w', 1, 'tr', 'TANKER 0900>TANKER 0910'),
    said('x', 0, 'it', 'RU 0700>RU 0710'), said('x', 0, 'tr', 'HELO 1000>HELO 1010'), 'order mov:2.wave | mov:2.wave ["w","x"]>["x","w"] |  | '])
  expect(lines(b, a), 'backwards').toEqual([said('w', 0, 'it', 'VL 0610>VL 0600'), said('w', 0, 'tr', 'TANKER 0910>TANKER 0900'),
    said('x', 1, 'it', 'RU 0710>RU 0700'), said('x', 1, 'tr', 'HELO 1010>HELO 1000'), 'order mov:2.wave | mov:2.wave ["x","w"]>["w","x"] |  | '])
})

/* D4313: a wave's line is known again wherever it now sits. The wave has its formations here, since an in-time is also
   known by the ones it names. Each case is its two lists, whether a new order is said, and each changed, added (null
   first) or removed line (null last); every line is still compared whole, and backwards is the same turned round. */
const row = (rid: string, cs: string) => ({ rid, cs, msn: 'BFM', to: '10:00', ld: '', br: '', rl: '', area: '', atime: '', aircraft: [] })
const crewed = (field: 'intimes' | 'traffic', list: string[], formations = [row('v', 'VL'), row('r', 'RU'), row('s', 'ST')]) =>
  day({ waves: [{ rid: 'w', label: 'AM', night: false, intimes: [], traffic: [], formations, [field]: list }] })
type Changed = [string | null, string | null]
const waveText = (key: 'it' | 'tr', a: string[], b: string[], order: boolean, changed: Changed[]) => [
  ...changed.map(([from, to]) => `line wl:2.w | ${key}:2.0 ${from ?? '∅'}>${to ?? '∅'} | ${key}:2.0 | ${key}:2.w`),
  ...(order ? [`order ${key}:2.w | ${key}:2.0 ${JSON.stringify(a)}>${JSON.stringify(b)} | ${key}:2.0 | ${key}:2.w`] : []),
].sort()
const turned = (changed: Changed[]) => changed.map(([from, to]): Changed => [to, from])

const VL = '0600H: FIRST WAVE VL IN TIME + WX/NOTAMS', RU = '0700H: FIRST WAVE RU IN TIME + WX/NOTAMS',
  ST = '0800H: FIRST WAVE ST IN TIME + WX/NOTAMS'
const at = (clock: string, line: string) => clock + line.slice(4)
const TRANSPORT = '1 X TRANSPORT / WEST HIGH / FL240 / 1300H - 1715H'

const known: [string, 'intimes' | 'traffic', string[], string[], boolean, Changed[]][] = [
  ['his Q6: the last dragged to the top, both others retimed: 3', 'intimes',
    ['VL 06:00', 'RU 07:00', 'ST 08:00'], ['ST 08:00', 'VL 06:10', 'RU 06:50'], true, [['VL 06:00', 'VL 06:10'], ['RU 07:00', 'RU 06:50']]],
  ['his Q6 in the words the app writes', 'intimes',
    [VL, RU, ST], [ST, at('06:10', VL), at('06:50', RU)], true, [[VL, at('06:10', VL)], [RU, at('06:50', RU)]]],
  ['his Q6 the other way: two deleted, two others typed under ST: 4', 'intimes',
    ['VL 06:00', 'RU 07:00', 'ST 08:00'], ['ST 08:00', 'BM 06:10', 'HK 06:50'], false,
    [['VL 06:00', null], ['RU 07:00', null], [null, 'BM 06:10'], [null, 'HK 06:50']]],
  ['the same in the words the app writes', 'intimes',
    [VL, RU, ST], [ST, at('0610', VL).replace('VL', 'BM'), at('0650', RU).replace('RU', 'HK')], false,
    [[VL, null], [RU, null], [null, at('0610', VL).replace('VL', 'BM')], [null, at('0650', RU).replace('RU', 'HK')]]],
  ['D4309 his own case stays 2', 'intimes', [VL, RU, ST], [ST, VL, at('0650', RU)], true, [[RU, at('0650', RU)]]],
  ['one retimed past the other: 2', 'intimes', ['VL 06:00', 'RU 07:00'], ['RU 07:00', 'VL 07:30'], true, [['VL 06:00', 'VL 07:30']]],
  ['moved, retimed and its remark shortened, the only line for that formation', 'intimes',
    [VL, RU], [RU, '0630H: VL IN TIME'], true, [[VL, '0630H: VL IN TIME']]],
  ['a callsign typed small still names its formation', 'intimes',
    ['VL 06:00 WX', 'RU 07:00'], ['RU 07:00', 'vl 06:10'], true, [['VL 06:00 WX', 'vl 06:10']]],
  ['two lines for one formation, both retimed in place: 2', 'intimes',
    ['VL 06:00', 'VL 07:00'], ['VL 06:10', 'VL 07:10'], false, [['VL 06:00', 'VL 06:10'], ['VL 07:00', 'VL 07:10']]],
  ['two lines for one formation, only swapped: 1', 'intimes', ['VL 06:00', 'VL 07:00'], ['VL 07:00', 'VL 06:00'], true, []],
  ['two lines with the same words, both moved and retimed: 3, copies counted', 'intimes',
    ['VL 06:00', 'VL 07:00', 'RU 08:00'], ['RU 08:00', 'VL 06:10', 'VL 07:10'], true,
    [['VL 06:00', 'VL 06:10'], ['VL 07:00', 'VL 07:10']]],
  ['two lines for one formation, both moved and reworded: nothing says which is which', 'intimes',
    ['VL 06:00 WX', 'VL 07:00 STEP', 'RU 08:00'], ['RU 08:00', 'VL 06:10 BRIEF', 'VL 07:10 WALK'], false,
    [['VL 06:00 WX', null], ['VL 07:00 STEP', null], [null, 'VL 06:10 BRIEF'], [null, 'VL 07:10 WALK']]],
  ['two for one formation, told apart by their words', 'intimes',
    ['VL 06:00 WX', 'VL 07:00 STEP', 'RU 08:00'], ['RU 08:00', 'VL 06:10 WX', 'VL 07:10 STEP'], true,
    [['VL 06:00 WX', 'VL 06:10 WX'], ['VL 07:00 STEP', 'VL 07:10 STEP']]],
  ['two for one formation, one known by its words, which leaves the other alone', 'intimes',
    ['VL 06:00 WX', 'VL 07:00 STEP', 'RU 08:00'], ['RU 08:00', 'VL 06:10 WX', 'VL 07:10 WALK'], true,
    [['VL 06:00 WX', 'VL 06:10 WX'], ['VL 07:00 STEP', 'VL 07:10 WALK']]],
  ['the line that reads the same is taken first, which leaves the other alone', 'intimes',
    ['VL 06:00', 'VL 07:00', 'RU 08:00'], ['VL 06:00', 'RU 08:00', 'VL 07:10'], true, [['VL 07:00', 'VL 07:10']]],
  ['a line for two formations, moved, retimed and reworded', 'intimes',
    ['VL + RU 06:00 WX', 'ST 08:00'], ['ST 08:00', 'RU/VL 06:10'], true, [['VL + RU 06:00 WX', 'RU/VL 06:10']]],
  ['a line for two formations is not the line of one of them', 'intimes',
    ['VL + RU 06:00', 'ST 08:00'], ['ST 08:00', 'VL 06:10'], false, [['VL + RU 06:00', null], [null, 'VL 06:10']]],
  ['a line naming none, moved and retimed', 'intimes',
    ['ALL CREW 06:00', 'VL 07:00'], ['VL 07:00', 'ALL CREW 06:10'], true, [['ALL CREW 06:00', 'ALL CREW 06:10']]],
  ['a line naming none, moved and reworded, is not known by naming none', 'intimes',
    ['ALL CREW 06:00', 'VL 07:00'], ['VL 07:00', 'EVERYONE 06:10'], false, [['ALL CREW 06:00', null], [null, 'EVERYONE 06:10']]],
  ['reworded from one formation to another in place: 1', 'intimes',
    ['VL 06:00', 'RU 07:00'], ['BM 06:00', 'RU 07:00'], false, [['VL 06:00', 'BM 06:00']]],
  ['a line that is only a clock', 'intimes', ['06:00', 'VL 07:00'], ['VL 07:00', '0610H'], true, [['06:00', '0610H']]],
  // Nobody moved a line here, so a new order may not be said: an empty line has no words to be known by.
  ['a line that is only a clock deleted, an empty line added at the foot', 'intimes',
    ['06:00', 'VL 07:00'], ['VL 07:00', ''], false, [['06:00', null], [null, '']]],
  ['a time typed onto a line that had none, and moved', 'intimes',
    ['ALL CREW', 'VL 07:00'], ['VL 07:00', '06:10 ALL CREW'], true, [['ALL CREW', '06:10 ALL CREW']]],
  ['deleted and typed again in place: 0', 'intimes', [VL, RU], [VL, RU], false, []],
  ['deleted and typed again elsewhere: 1', 'intimes', [VL, RU, ST], [RU, ST, VL], true, []],
  // Of two copies, the one that was retimed is the one that leaves the list in its order.
  ['the first of two copies retimed', 'intimes',
    ['VL 06:00', 'RU 07:00', 'VL 06:00'], ['VL 06:10', 'RU 07:00', 'VL 06:00'], false, [['VL 06:00', 'VL 06:10']]],
  ['the last of two copies retimed', 'intimes',
    ['VL 06:00', 'RU 07:00', 'VL 06:00'], ['VL 06:00', 'RU 07:00', 'VL 06:10'], false, [['VL 06:00', 'VL 06:10']]],
  ['a copy retimed and the list in a new order', 'intimes',
    ['VL 06:00', 'RU 07:00', 'VL 06:00'], ['RU 07:00', 'VL 06:00', 'VL 06:10'], true, [['VL 06:00', 'VL 06:10']]],
  ['what lies above a line known again and what lies below it are two places', 'intimes',
    ['VL 06:00', 'RU 07:00'], ['RU 07:30', 'BM 08:00'], false, [['VL 06:00', null], ['RU 07:00', 'RU 07:30'], [null, 'BM 08:00']]],
  ['traffic retimed and moved above another: every clock in it is a time', 'traffic',
    ['TANKER 0900', TRANSPORT], [TRANSPORT.replace('1300H - 1715H', '1310H - 1800H'), 'TANKER 0900'], true,
    [[TRANSPORT, TRANSPORT.replace('1300H - 1715H', '1310H - 1800H')]]],
  ['traffic: FL240 is no clock, so another level is other words', 'traffic',
    ['TANKER 0900', TRANSPORT], [TRANSPORT.replace('FL240', 'FL250'), 'TANKER 0900'], false,
    [[TRANSPORT, null], [null, TRANSPORT.replace('FL240', 'FL250')]]],
  ['traffic is never known by a formation it names', 'traffic',
    ['VL 06:00 OVERHEAD', 'RU 07:00'], ['RU 07:00', 'VL 06:10 LOW'], false, [['VL 06:00 OVERHEAD', null], [null, 'VL 06:10 LOW']]],
  ['traffic: HELO deleted, TANKER retimed: 2, as before', 'traffic',
    ['HELO', 'TANKER 0900'], ['TANKER 0910'], false, [['HELO', null], ['TANKER 0900', 'TANKER 0910']]],
  ['only the last dragged and one retimed: 2', 'intimes',
    ['VL 0600', 'RU 0700', 'ST 0800'], ['ST 0800', 'VL 0600', 'RU 0650'], true, [['RU 0700', 'RU 0650']]],
  ['two of one wording, both moved and retimed, traffic: 3', 'traffic',
    ['TANKER 0900', 'TANKER 1000', 'HELO 1100'], ['HELO 1100', 'TANKER 0910', 'TANKER 1010'], true,
    [['TANKER 0900', 'TANKER 0910'], ['TANKER 1000', 'TANKER 1010']]],
  ['the same two in-times: 3', 'intimes',
    ['TANKER 0900', 'TANKER 1000', 'HELO 1100'], ['HELO 1100', 'TANKER 0910', 'TANKER 1010'], true,
    [['TANKER 0900', 'TANKER 0910'], ['TANKER 1000', 'TANKER 1010']]],
  // A frequency and an altitude (D4314) are not times, so another one is other words: two removed and two added.
  ['a frequency is no clock: 4', 'traffic',
    ['HELO 123.450 MHz 0900', 'JET 124.500 MHz 1000', 'ST'], ['ST', 'HELO 125.400 MHz 0900', 'JET 125.550 MHz 1000'], false,
    [['HELO 123.450 MHz 0900', null], ['JET 124.500 MHz 1000', null], [null, 'HELO 125.400 MHz 0900'], [null, 'JET 125.550 MHz 1000']]],
  ['a level after FL is no clock: 4', 'traffic',
    ['HELO FL 240 0900', 'JET FL 250 1000', 'ST'], ['ST', 'HELO FL 250 0900', 'JET FL 240 1000'], false,
    [['HELO FL 240 0900', null], ['JET FL 250 1000', null], [null, 'HELO FL 250 0900'], [null, 'JET FL 240 1000']]],
  ['nor is one typed against it: 4', 'traffic',
    ['HELO FL240 0900', 'JET FL250 1000', 'ST'], ['ST', 'HELO FL250 0900', 'JET FL240 1000'], false,
    [['HELO FL240 0900', null], ['JET FL250 1000', null], [null, 'HELO FL250 0900'], [null, 'JET FL240 1000']]],
  ['a height in feet is no clock: 4', 'traffic',
    ['HELO 500 FT 0900H', 'JET 1500 FT 1000H', 'ST'], ['ST', 'HELO 600 FT 0900H', 'JET 1200 FT 1000H'], false,
    [['HELO 500 FT 0900H', null], ['JET 1500 FT 1000H', null], [null, 'HELO 600 FT 0900H'], [null, 'JET 1200 FT 1000H']]],
  ['the same heights, only retimed and moved: 3', 'traffic',
    ['HELO 500 FT 0900H', 'JET 1500 FT 1000H', 'ST'], ['ST', 'HELO 500 FT 0910H', 'JET 1500 FT 1010H'], true,
    [['HELO 500 FT 0900H', 'HELO 500 FT 0910H'], ['JET 1500 FT 1000H', 'JET 1500 FT 1010H']]],
  ['nor is either number of a range of levels: 4', 'traffic',
    ['HELO FL100-250 0900H', 'HELO FL150-300 0900H', 'ST'], ['ST', 'HELO FL100-240 0900H', 'HELO FL150-350 0900H'], false,
    [['HELO FL100-250 0900H', null], ['HELO FL150-300 0900H', null], [null, 'HELO FL100-240 0900H'], [null, 'HELO FL150-350 0900H']]],
  ['nor of one typed with an A: 4', 'traffic',
    ['HELO A100-250 0900H', 'HELO A150-300 0900H', 'ST'], ['ST', 'HELO A100-240 0900H', 'HELO A150-350 0900H'], false,
    [['HELO A100-250 0900H', null], ['HELO A150-300 0900H', null], [null, 'HELO A100-240 0900H'], [null, 'HELO A150-350 0900H']]],
  ['nor of a range of heights: 4', 'traffic',
    ['HELO 500-1000 FT 0900H', 'HELO 700-1500 FT 0900H', 'ST'], ['ST', 'HELO 600-1000 FT 0900H', 'HELO 700-1200 FT 0900H'], false,
    [['HELO 500-1000 FT 0900H', null], ['HELO 700-1500 FT 0900H', null], [null, 'HELO 600-1000 FT 0900H'], [null, 'HELO 700-1200 FT 0900H']]],
  ['the same ranges, only retimed and moved: 3', 'traffic',
    ['HELO FL100-250 0900H', 'HELO 500-1000 FT 1000H', 'ST'], ['ST', 'HELO FL100-250 0910H', 'HELO 500-1000 FT 1010H'], true,
    [['HELO FL100-250 0900H', 'HELO FL100-250 0910H'], ['HELO 500-1000 FT 1000H', 'HELO 500-1000 FT 1010H']]],
  ['the same frequency and level, only retimed and moved: 3', 'traffic',
    ['HELO 123.450 MHz 0900', 'JET FL 240 1000', 'ST'], ['ST', 'HELO 123.450 MHz 0910', 'JET FL 240 1010'], true,
    [['HELO 123.450 MHz 0900', 'HELO 123.450 MHz 0910'], ['JET FL 240 1000', 'JET FL 240 1010']]],
  ['another frequency in place: 2', 'traffic',
    ['HELO', 'TOWER 121.500 MHz'], ['TOWER 123.450 MHz', 'TANKER'], false,
    [['HELO', 'TOWER 123.450 MHz'], ['TOWER 121.500 MHz', 'TANKER']]],
  ['25:90 is no clock either: 4', 'traffic',
    ['HELO 25:90', 'JET 26:90', 'ST'], ['ST', 'HELO 25:91', 'JET 26:91'], false,
    [['HELO 25:90', null], ['JET 26:90', null], [null, 'HELO 25:91'], [null, 'JET 26:91']]],
  // Copies: as many are known again as the day with fewer has, and which ones is chosen to keep the list in its order.
  ['the copy below the line that stood is the one retimed: 2, no order', 'intimes',
    ['VL 06:00', 'RU 07:00', 'VL 08:00'], ['RU 07:00', 'VL 08:10'], false, [['VL 06:00', null], ['VL 08:00', 'VL 08:10']]],
  ['two copies side by side, the first retimed: 1', 'intimes',
    ['VL 06:00', 'VL 06:00'], ['VL 06:10', 'VL 06:00'], false, [['VL 06:00', 'VL 06:10']]],
  ['two copies side by side, the last retimed: 1', 'intimes',
    ['VL 06:00', 'VL 06:00'], ['VL 06:00', 'VL 06:10'], false, [['VL 06:00', 'VL 06:10']]],
  ['three of a wording to two, one of them stood: 2', 'traffic',
    ['T 0900', 'T 1000', 'T 1100'], ['T 0900', 'T 1010'], false, [['T 1000', 'T 1010'], ['T 1100', null]]],
  ['two of a wording to three: 2', 'traffic',
    ['T 0900', 'T 1000'], ['T 0900', 'T 1010', 'T 1200'], false, [['T 1000', 'T 1010'], [null, 'T 1200']]],
  ['two of a wording to one, past a line that stood: 3', 'traffic',
    ['T 0900', 'T 1000', 'HELO'], ['HELO', 'T 0910'], true, [['T 0900', 'T 0910'], ['T 1000', null]]],
  ['one of a wording to two, around a line that stood: 2, no order', 'traffic',
    ['T 0900', 'HELO'], ['T 0910', 'HELO', 'T 1000'], false, [['T 0900', 'T 0910'], [null, 'T 1000']]],
  ['one copy stood, its twin moved and retimed: 2', 'traffic',
    ['T 0900', 'T 0900', 'HELO'], ['T 0900', 'HELO', 'T 0910'], true, [['T 0900', 'T 0910']]],
  ['never a new order because it would read fewer lines: 6', 'traffic',
    ['W 0900', 'x', 'y', 'S'], ['W 0910', 'S', 'p', 'q', 'W 1000'], false,
    [['W 0900', 'W 0910'], ['x', null], ['y', null], [null, 'p'], [null, 'q'], [null, 'W 1000']]],
  ['of the copies that keep the order, the one leaving the fewest lines: 3', 'traffic',
    ['W 0900', 'x', 'W 1000'], ['W 1100', 'y'], false, [['W 0900', 'W 1100'], ['x', 'y'], ['W 1000', null]]],
  ['one retimed, one removed below it, one added above it: 3', 'traffic',
    ['HELO 0810', 'TANKER 0900'], ['JET 1000', 'HELO 0800'], false,
    [['HELO 0810', 'HELO 0800'], ['TANKER 0900', null], [null, 'JET 1000']]],
  ['HELO deleted, the first of two equal TANKERs reworded, beside a line known again: 3', 'traffic',
    ['HELO', 'TANKER', 'TANKER', 'JET 0900'], ['TANKER LOW', 'TANKER', 'JET 0910'], false,
    [['HELO', null], ['TANKER', 'TANKER LOW'], ['JET 0900', 'JET 0910']]],
  // Which of several copies is meant changes no number, but it says which line is named. The one taken is the one whose changed
  // lines are the most alike, as the marks beside them settle it (D3283, D3336).
  ['one of two equal TANKERs retimed, the other reworded: the HELO is the line that left: 3', 'traffic',
    ['HELO', 'TANKER 0900', 'TANKER 0900'], ['TANKER LOW', 'TANKER 0910'], false,
    [['HELO', null], ['TANKER 0900', 'TANKER 0910'], ['TANKER 0900', 'TANKER LOW']]],
  ['of two of a wording, the one more like the later line was retimed: 2', 'traffic',
    ['TANKER 0900', 'TANKER 1000'], ['TANKER 1010'], false, [['TANKER 1000', 'TANKER 1010'], ['TANKER 0900', null]]],
  ['the same in a new order: 3', 'traffic',
    ['TANKER 0900', 'TANKER 1000', 'ST'], ['ST', 'TANKER 1010'], true, [['TANKER 1000', 'TANKER 1010'], ['TANKER 0900', null]]],
  ['three of a wording to two, the middle one gone: 3', 'traffic',
    ['T 0900', 'T 1000', 'T 1100'], ['T 0905', 'T 1105'], false, [['T 0900', 'T 0905'], ['T 1100', 'T 1105'], ['T 1000', null]]],
  // However alike they are, what lies above a line known again never pairs with what lies below it.
  ['HELO LOW stands below the JET that was retimed, the HELO above it: 3', 'traffic',
    ['HELO', 'JET 0900', 'JET 0900', 'VIP'], ['JET 0910', 'HELO LOW', 'VIP'], false,
    [['HELO', null], ['JET 0900', 'JET 0910'], ['JET 0900', 'HELO LOW']]],
  ['two lines for one formation, so neither is known: the more alike is the one changed: 2', 'intimes',
    ['VL 0600 WX', 'VL 0700 WX', 'RU 0800'], ['VL 0710 STEP', 'RU 0800'], false, [['VL 0700 WX', 'VL 0710 STEP'], ['VL 0600 WX', null]]],
  // The two ranks. A line that stood outweighs one that was retimed: were they worth the same, both TANKERs could be the
  // retimed ones, and a new order would be said that nobody made. One that was retimed outweighs a line left over: were it
  // worth as little, the first TANKER of the next case could be it, and the number would be 5.
  ['one of two stood between two others of its wording: 2, no order', 'traffic',
    ['TANKER 0900', 'TANKER 0900'], ['TANKER 1000', 'TANKER 0900', 'TANKER 1000'], false,
    [['TANKER 0900', 'TANKER 1000'], [null, 'TANKER 1000']]],
  ['the last of two retimed, below two lines typed: 4', 'traffic',
    ['TANKER 0900', 'TANKER 0900', 'HELO'], ['VIP', 'VIP', 'TANKER 1000'], false,
    [['TANKER 0900', 'TANKER 1000'], ['TANKER 0900', 'VIP'], ['HELO', null], [null, 'VIP']]],
  // A line of spaces has no words, as an empty one has none. Nobody moved a line here.
  ['a line that is only a clock deleted, a line of spaces added at the foot: 2', 'intimes',
    ['06:00', 'VL 07:00'], ['VL 07:00', '  '], false, [['06:00', null], [null, '  ']]],
  ['a line of spaces at the top deleted, another added at the foot: 2', 'traffic',
    ['  ', 'TANKER 0900'], ['TANKER 0900', ' '], false, [['  ', null], [null, ' ']]],
  ['24:30 and 10:60 are no clocks either: 4', 'traffic',
    ['HELO 24:30', 'JET 10:60', 'ST'], ['ST', 'HELO 24:40', 'JET 11:60'], false,
    [['HELO 24:30', null], ['JET 10:60', null], [null, 'HELO 24:40'], [null, 'JET 11:60']]],
  // An altitude in every spelling (D4314). On a line that moved another altitude is another line, and the same one is the
  // same line retimed.
  ...([['FL100-250', 'FL100-240'], ['FL100\u2013250', 'FL100\u2013240'], ['FL100 TO 250', 'FL100 TO 240'], ['A100\u2013250', 'A100\u2013240'],
    ['500\u20131000 FT', '600\u20131000 FT'], ['500-1,000 FT', '600-1,000 FT'], ['1,500-2,000 FT', '1,300-2,000 FT'],
    ['500/1000 FT', '600/1000 FT']] as [string, string][]).flatMap(([x, y]): typeof known => [
    ['D4314 another altitude on a line that moved is another line: 2: ' + x, 'traffic',
      [`HELO ${x} 0900H`, 'ST'], ['ST', `HELO ${y} 0900H`], false, [[`HELO ${x} 0900H`, null], [null, `HELO ${y} 0900H`]]],
    ['D4314 the same altitude, only moved and retimed: 2: ' + x, 'traffic',
      [`HELO ${x} 0800H`, 'ST'], ['ST', `HELO ${x} 0810H`], true, [[`HELO ${x} 0800H`, `HELO ${x} 0810H`]]],
  ]),
  // A time can stand beside a height, joined to it as the other number of a range would be. The app itself parts a line
  // with " / ".
  ...['HELO 0900 - 500 FT', 'HELO 0900 / 500 FT', 'HELO 0900/500 FT', 'JET 1000 - 1500 FT', 'JET 1300-500 FT', '1.0900H TANKER']
    .map((line): typeof known[number] => {
      const later = line.replace(/00(?=H| -|-| ?\/)/, '10')
      return ['D4314 a time beside a height or a number of its own, moved and retimed: 2: ' + line, 'traffic',
        [line, 'ST'], ['ST', later], true, [[line, later]]]
    }),
  ['D4314 four figures typed tight before a height are the foot of a range: 2', 'traffic',
    ['JET 1000-1500 FT', 'ST'], ['ST', 'JET 1200-1500 FT'], false, [['JET 1000-1500 FT', null], [null, 'JET 1200-1500 FT']]],
  ['two numbered lines, moved and retimed: 3', 'traffic',
    ['1.0900H TANKER', '2.1000H HELO', 'ST'], ['ST', '1.0910H TANKER', '2.1010H HELO'], true,
    [['1.0900H TANKER', '1.0910H TANKER'], ['2.1000H HELO', '2.1010H HELO']]],
]
it.each(known)('D4313 %s', (_name, field, a, b, order, changed) => {
  const key = field === 'intimes' ? 'it' : 'tr'
  expect(lines(crewed(field, a), crewed(field, b))).toEqual(waveText(key, a, b, order, changed))
  expect(lines(crewed(field, b), crewed(field, a)), 'backwards').toEqual(waveText(key, b, a, order, turned(changed)))
})

it('D4313 a formation renamed on its own row is the same formation, so its line is the same line', () => {
  const a = ['VL 06:00 WX', 'RU 07:00'], b = ['RU 07:00', 'BM 06:10']
  const was = crewed('intimes', a, [row('v', 'VL'), row('r', 'RU')]), is = crewed('intimes', b, [row('v', 'BM'), row('r', 'RU')])
  const renamed = (from: string, to: string) => `what ff:2.w.v.cs | ff:2.0.0.cs ${from}␟0␟␟>${to}␟0␟␟ | ff:2.0.0.cs | ff:2.w.v.cs`
  expect(lines(was, is)).toEqual([...waveText('it', a, b, true, [['VL 06:00 WX', 'BM 06:10']]), renamed('VL', 'BM')].sort())
  expect(lines(is, was)).toEqual([...waveText('it', b, a, true, [['BM 06:10', 'VL 06:00 WX']]), renamed('BM', 'VL')].sort())
})

it('D4313 a formation is found by its row after the wave moved, and by its callsign where the row was typed again', () => {
  const a = ['VL 06:00 WX', 'RU 07:00'], b = ['RU 07:00', 'VL 06:10']
  const only = (x: Day, y: Day) => lines(x, y).filter(t => / it:2/.test(t))
  const other = { rid: 'x', label: 'PM', night: false, intimes: [], traffic: [], formations: [row('n', 'HK')] }
  const said = (x: string[], y: string[], was: number, is: number, changed: Changed) => [
    `line wl:2.w | it:2.${is} ${changed.join('>')} | it:2.${is} | it:2.w`,
    `order it:2.w | it:2.${is} ${JSON.stringify(x)}>${JSON.stringify(y)} | it:2.${is} | it:2.w`]
  // The wave stands second on the later day, behind one without a VL.
  const first = crewed('intimes', a), later = crewed('intimes', b)
  first.waves.push(other)
  later.waves.unshift(other)
  expect(only(first, later)).toEqual(said(a, b, 0, 1, ['VL 06:00 WX', 'VL 06:10']))
  expect(only(later, first)).toEqual(said(b, a, 1, 0, ['VL 06:10', 'VL 06:00 WX']))
  // VL's row deleted and a new one typed, in small letters: nobody can see that it is another row.
  const typed = crewed('intimes', b, [row('r', 'RU'), row('s', 'ST'), row('new', 'vl')])
  expect(only(crewed('intimes', a), typed)).toEqual(said(a, b, 0, 0, ['VL 06:00 WX', 'VL 06:10']))
  expect(only(typed, crewed('intimes', a))).toEqual(said(b, a, 0, 0, ['VL 06:10', 'VL 06:00 WX']))
})

it('D4313 is for the lines of a wave only: a note moved and retimed is one removed and one added', () => {
  const [forward, back] = [lines(notes('a:Crew bus 0700', 'b:Last'), notes('b:Last', 'a:Crew bus 0710')),
    lines(notes('b:Last', 'a:Crew bus 0710'), notes('a:Crew bus 0700', 'b:Last'))]
  expect(forward).toEqual(['add note:a | dn:2.1 ∅>Crew bus 0710 | dn:2.1 | dn:2.1', 'remove note:a | dn:2.0* Crew bus 0700>∅ |  | '])
  expect(back).toEqual(['add note:a | dn:2.0 ∅>Crew bus 0700 | dn:2.0 | dn:2.0', 'remove note:a | dn:2.1* Crew bus 0710>∅ |  | '])
})

/* Two formations of a wave may share a callsign, in either letter case, and a line that names it names both. So a line is
   the same line only where the same rows are behind it on both days, each row that is new or gone counted by itself. Each
   case is the lines and formations of the two days, whether a new order is said, the lines changed, and how many in all:
   those, the order, and each formation added, removed or renamed. */
const formationLines = (was: ReturnType<typeof row>[], is: ReturnType<typeof row>[]) => {
  const fields = ['cs', 'msn', 'to', 'ld', 'br', 'rl']
  const whole = (aspect: 'add' | 'remove', { rid, cs }: ReturnType<typeof row>, i: number) => {
    const cells = [...[cs + '␟0␟␟', 'BFM', '10:00', '', '', ''].map((v, k) => [`ff:2.0.${i}.${fields[k]}`, v]),
      [`fa:2.0.${i}`, '""'], [`ft:2.0.${i}`, '""']]
    return [`${aspect} ff:2.w.${rid}.cs`, cells.map(([addr, v]) => aspect === 'add' ? `${addr} ∅>${v}` : `${addr}* ${v}>∅`).join(' + '),
      aspect === 'add' ? `ff:2.0.${i}.cs` : '', [...fields.map(f => `ff:2.w.${rid}.${f}`), `ar:2.w.${rid}`, `at:2.w.${rid}`].join(' ')].join(' | ')
  }
  return [
    ...was.flatMap((x, i) => is.some(y => y.rid === x.rid) ? [] : [whole('remove', x, i)]),
    ...is.flatMap((y, i) => {
      const x = was.find(z => z.rid === y.rid)
      if (!x) return [whole('add', y, i)]
      return x.cs === y.cs ? [] : [`what ff:2.w.${y.rid}.cs | ff:2.0.${i}.cs ${x.cs}␟0␟␟>${y.cs}␟0␟␟ | ff:2.0.${i}.cs | ff:2.w.${y.rid}.cs`]
    }),
  ]
}
type Flights = [rid: string, cs: string][]
const moved: Changed[] = [['VL 0700 WX', 'VL 0710 WALK']], another: Changed[] = [['VL 0700 WX', null], [null, 'VL 0710 WALK']]
const alone = ['VL 0700 WX', 'RU 0800'], after = ['RU 0800', 'VL 0710 WALK']
const namesakes: [string, string[], Flights, string[], Flights, boolean, Changed[], number][] = [
  ['no namesake: known by its formation', alone, [['v', 'VL'], ['r', 'RU']], after, [['v', 'VL'], ['r', 'RU']], true, moved, 2],
  ['the namesake stays too: known', alone, [['v', 'VL'], ['r', 'RU'], ['u', 'vl']], after, [['v', 'VL'], ['r', 'RU'], ['u', 'vl']], true, moved, 2],
  // The line named two formations and now names one. Were only the first row of a callsign seen, or only the last, one of
  // these two would read as the same line, and the number would be 3 all the same.
  ['the second of the two removed: no longer the same line', alone, [['v', 'VL'], ['r', 'RU'], ['u', 'vl']], after, [['v', 'VL'], ['r', 'RU']],
    false, another, 3],
  ['the first of the two removed: no longer the same line', alone, [['u', 'vl'], ['v', 'VL'], ['r', 'RU']], after, [['v', 'VL'], ['r', 'RU']],
    false, another, 3],
  ['the second renamed on its row, beside lines nobody can place', ['VL 06:00 WX', 'FERRY', 'RU 07:00'], [['v', 'VL'], ['u', 'vl'], ['r', 'RU']],
    ['RU 07:00', 'VL 06:10 LOW', 'CREW'], [['v', 'VL'], ['u', 'HK'], ['r', 'RU']], false,
    [['VL 06:00 WX', null], ['FERRY', null], [null, 'VL 06:10 LOW'], [null, 'CREW']], 5],
  ['the second renamed on its row', alone, [['v', 'VL'], ['u', 'VL'], ['r', 'RU']], after, [['v', 'VL'], ['u', 'BM'], ['r', 'RU']], false, another, 3],
  ['both removed and one typed again: two formations, then one', alone, [['v', 'VL'], ['u', 'vl'], ['r', 'RU']], after, [['r', 'RU'], ['n', 'VL']],
    false, another, 5],
  ['one removed and typed again while the other stays: two on both days', alone, [['v', 'VL'], ['u', 'vl'], ['r', 'RU']],
    after, [['v', 'VL'], ['r', 'RU'], ['n', 'Vl']], true, moved, 4],
  ['one removed, one line of its callsign retimed and one reworded past RU', ['VL 0600', 'RU 0800', 'VL 0700', 'HELO'],
    [['v', 'VL'], ['r', 'RU'], ['u', 'vl']], ['VL 0610', 'VL 0710 WALK', 'OTHER', 'RU 0800'], [['v', 'VL'], ['r', 'RU']], false,
    [['VL 0600', 'VL 0610'], ['VL 0700', null], ['HELO', null], [null, 'VL 0710 WALK'], [null, 'OTHER']], 6],
  ['the same with the reworded line below RU', ['VL 05:30 WX', 'VL 06:00 WX', 'FERRY', 'RU 07:00'], [['v', 'VL'], ['u', 'vl'], ['r', 'RU']],
    ['VL 05:40 WX', 'RU 07:00', 'VL 06:10 LOW', 'CREW'], [['v', 'VL'], ['r', 'RU']], false,
    [['VL 05:30 WX', 'VL 05:40 WX'], ['VL 06:00 WX', null], ['FERRY', null], [null, 'VL 06:10 LOW'], [null, 'CREW']], 6],
  // A space typed after a callsign is not seen, so the line still names that formation.
  ['a callsign with a space typed after it, renamed on its row', ['VL 06:00 WX', 'RU 07:00'], [['v', 'VL '], ['r', 'RU']],
    ['RU 07:00', 'BM 06:10'], [['v', 'BM'], ['r', 'RU']], true, [['VL 06:00 WX', 'BM 06:10']], 3],
  // CHANGED 24 Dec 26. A callsign's own number used to read as a clock, so the lines of VIPER 101 and VIPER 102 had one wording
  // and named different formations, and this expected "VIPER 102 07:00 removed" and "VIPER 102 07:10 LOW added", no new order. A
  // figure that stands in one of the wave's own callsigns is no clock time now, so they are two wordings. It now expects VIPER
  // 102's line known again by its formation, the one line left for it on each day, and the new order: still 3. Allowed by
  // D4530: in-times go by formation where one line a day is left for it, and "the same for 1 X VIPER 1 and 1 X VIPER 2".
  ...([['the last', ['VIPER 101 06:00', 'VIPER 102 07:00']], ['the first', ['VIPER 102 07:00', 'VIPER 101 06:00']]] as [string, string[]][])
    .map(([which, two]): typeof namesakes[number] => ['VIPER 101 and VIPER 102 are two wordings, ' + which + ' reworded and moved',
      [...two, 'RU 08:00'], [['x', 'VIPER 101'], ['y', 'VIPER 102'], ['r', 'RU']],
      ['VIPER 101 06:10', 'RU 08:00', 'VIPER 102 07:10 LOW'], [['x', 'VIPER 101'], ['y', 'VIPER 102'], ['r', 'RU']], true,
      [['VIPER 101 06:00', 'VIPER 101 06:10'], ['VIPER 102 07:00', 'VIPER 102 07:10 LOW']], 3]),
]
it.each(namesakes)('D4313 formations by their rows: %s', (_name, a, before, b, now, order, changed, number) => {
  const flights = (list: Flights) => list.map(([rid, cs]) => row(rid, cs)), x = flights(before), y = flights(now)
  const forward = [...waveText('it', a, b, order, changed), ...formationLines(x, y)]
  expect(forward).toHaveLength(number)
  expect(lines(crewed('intimes', a, x), crewed('intimes', b, y))).toEqual(forward.sort())
  expect(lines(crewed('intimes', b, y), crewed('intimes', a, x)), 'backwards')
    .toEqual([...waveText('it', b, a, order, turned(changed)), ...formationLines(y, x)].sort())
})

/* A likeness is the slow part, so how often one is worked out is what is held here, never a time on a clock. */
it('D3283 D4313 D4531 100 lines a list: no pair of lines has its likeness worked out twice, few in a new order, and none where there is no choice', () => {
  const asked = (a: string[], b: string[]) => {
    const before = trCounts.alike, units = unitsOf(crewed('traffic', a), crewed('traffic', b), 2)
    return { said: units.length, asked: trCounts.alike - before }
  }
  const hhmm = (k: number) => String(Math.floor(k / 60)).padStart(2, '0') + String(k % 60).padStart(2, '0')
  const all = Array.from({ length: 99 }, (_, i) => i)
  // 99 of one wording, all retimed and shuffled, and the last line dragged to the top.
  const one = [...all.map(i => 'TANKER ' + hhmm(i * 10)), 'ST'], other = ['ST', ...all.map(i => 'TANKER ' + hhmm((i * 37 % 99) * 10 + 5))]
  // CHANGED 24 Dec 26. It used to expect no likeness at all (0), since the lines were taken in their own order. It now
  // expects fewer than 200 (1,000 until the mend) for the 9,801 pairs. Allowed by D4530 (his Q3): the nearest time says which became which, so two
  // lines may cross, and which of the changed lines is said to have moved is then asked by the lineup beside it.
  for (const both of [asked(one, other), asked(other, one)]) {
    expect(both.said).toBe(100)
    expect(both.asked).toBeLessThan(200)
  }
  // As many lines, no two of a wording, and all of them retimed: each has one line to be.
  const own = [...all.map(i => `JET ${i} LOW ${hhmm(i * 10)}`), 'ST'], retimed = ['ST', ...all.map(i => `JET ${i} LOW ${hhmm(i * 10 + 5)}`)]
  expect(asked(own, retimed)).toEqual({ said: 100, asked: 0 })
  // Two readings beside two: the count and the pairing of what is left ask of the same four pairs.
  expect(asked(['HELO', 'TANKER 0900', 'TANKER 0900'], ['TANKER LOW', 'TANKER 0910']).asked).toBeLessThanOrEqual(4)
})

/* What is left of a line once its clock times are out (D4313). A number is no clock where what stands against it says so: a
   decimal point joining it to another digit, or the FL, FT or A of an altitude, both numbers of a range (D4314). The last
   five are read as clocks on purpose, as the app's one reader reads them: each would need a list of words nobody sees. */
it.each([
  ['HELO 123.450 MHz 0900', 'HELO 123.450 MHz'],
  ['TOWER 121.500 MHz', 'TOWER 121.500 MHz'],
  ['TOWER 121.5', 'TOWER 121.5'],
  ['HELO FL 240 0900', 'HELO FL 240'],
  ['HELO FL240 0900', 'HELO FL240'],
  ['HELO fl 100', 'HELO fl 100'],
  ['HELO FL  240', 'HELO FL 240'],
  ['HELO 500 FT', 'HELO 500 FT'],
  ['HELO 500 FT 0900H', 'HELO 500 FT'],
  ['HELO 1500  ft', 'HELO 1500 ft'],
  ['HELO 500FT 0900', 'HELO 500FT'],
  ['HELO 1000 FTR', 'HELO FTR'],
  ...['FL240', 'FL100-250', 'FL 100-250', 'FL100 - 250', 'FL100-FL250', 'FL100/250',
    'A200', 'A100-250', 'a100-250', 'A100-A250', 'A100/250', '500-1000 FT', '500 - 1000FT', '500FT-1000FT', '220-250FT',
    'A22', 'FL22', 'Fl22', 'fl 22', 'A22-25', 'FL22-250', 'A22-A250']
    .map((altitude): [string, string] => [altitude, altitude]),
  ['R2501 0900-1100 FL100-250', 'R2501 - FL100-250'],
  ['FL100-250 0900-1100', 'FL100-250 -'],
  ['500-1000 FT 0900H - 1000H', '500-1000 FT -'],
  ['0900-1000 500 FT', '- 500 FT'],
  ['HELO Fl22 0900H', 'HELO Fl22'],
  ['PLAN A 0900H', 'PLAN A'],
  ['WAVE A 0900-1000', 'WAVE A -'],
  ['WAVE A 100-250', 'WAVE A -'],
  ['RWY A200 0900H', 'RWY A200'],
  ['FL240 - 1300', 'FL240 -'],
  ['FL240 / 930', 'FL240 /'],
  ['FL240/930H', 'FL240/'],
  ['HELO 09:00 FT', 'HELO FT'],
  ['HELO 0900H FT', 'HELO FT'],
  ['HELO 25:90 0900', 'HELO 25:90'],
  ['HELO 2590', 'HELO 2590'],
  ['VL 06:00', 'VL'],
  [VL, ': FIRST WAVE VL IN TIME + WX/NOTAMS'],
  ['VL 0600 L', 'VL'],
  [TRANSPORT, '1 X TRANSPORT / WEST HIGH / FL240 / -'],
  ['LAND 0900. T/O 1000', 'LAND . T/O'],
  ['TANKER 0900,1000', 'TANKER ,'],
  ['06:00', ''],
  ['0610H', ''],
  // Every kind of dash a phone or a paste puts in, TO, and a comma for the thousands.
  ...['FL100\u2010250', 'FL100\u2011250', 'FL100\u2013250', 'FL100\u2014250', 'FL100\u2212250', 'FL100 \u2013 250', 'A100\u2013250', '500\u20131000 FT',
    'FL100 TO 250', 'FL100 to 250', '500 TO 1000 FT', 'A100 TO A250', '500-1,000 FT', '1,500-2,000 FT', '1,500 FT', '1,500FT-2,000FT',
    '10,000 FT', '500/1000 FT', '1000-1500 FT', '1000/1500 FT', '1,000 - 1,500 FT', '500 \u2013 1000 FT', '930 - 1500 FT', '10,000-1000 FT']
    .map((altitude): [string, string] => [`HELO ${altitude} 0900H`, 'HELO ' + altitude]),
  ['HELO 500-1000  FT', 'HELO 500-1000 FT'],
  ['FL100 - 930', 'FL100 - 930'],
  // A time, then a height.
  ['HELO 0900 - 500 FT', 'HELO - 500 FT'],
  ['HELO 0900-500 FT', 'HELO -500 FT'],
  ['HELO 0900 / 500 FT', 'HELO / 500 FT'],
  ['HELO 0900/500 FT', 'HELO /500 FT'],
  ['HELO 0900-1000 FT', 'HELO -1000 FT'],
  ['HELO 930 / 1500 FT', 'HELO / 1500 FT'],
  ['JET 1000 - 1500 FT', 'JET - 1500 FT'],
  ['JET 1000 TO 1500 FT', 'JET TO 1500 FT'],
  ['JET 1300-500 FT', 'JET -500 FT'],
  ['HELO 1500-500 FT', 'HELO -500 FT'],
  ['HELO 0900H - 500 FT', 'HELO - 500 FT'],
  ['HELO 930H-1500 FT', 'HELO -1500 FT'],
  ['HELO 09:00 - 1500 FT', 'HELO - 1500 FT'],
  // A time against the words IN TIME (D4317, D4319), or after a wave's label (D4407), is one, and the label's number is not.
  ['VL IN TIME0900 WX', 'VL IN TIME WX'],
  ['09:00IN TIME VL', 'IN TIME VL'],
  ['WAVE 1:0900 VL', 'WAVE 1: VL'],
  ['WAVE 1: 09:00 VL', 'WAVE 1: VL'],
  ['W1:09:00 VL', 'W1: VL'],
  // An H typed on a pair of times leaves the same words.
  ['HELO 0900-1000 WX', 'HELO - WX'],
  ['HELO 0900H-1000H WX', 'HELO - WX'],
  // A numbered line, and a point that ends a word. A point makes a decimal where it joins the number to a digit behind it, or
  // to three figures or more before it.
  ['1.0900H TANKER', '1. TANKER'],
  ['2.1000H HELO', '2. HELO'],
  ['1. 0900 TANKER', '1. TANKER'],
  ['1.09:00 TANKER', '1. TANKER'],
  // CHANGED 23 Dec 26. It used to expect '1.0900 TANKER': any figure and a point before a number made it a decimal, so a
  // numbered line typed without its H kept its time among its words. It now expects the 0900 to be a time, as he
  // ruled (D4471, 23 Dec 26): a number that opens the line numbers it.
  ['1.0900 TANKER', '1. TANKER'],
  ['T/O.0900', 'T/O.'],
  ['HELO 0900 .5 HRS', 'HELO .5 HRS'],
  ['TOWER 121.500 0900H', 'TOWER 121.500'],
  // Straight after FL the number is a level, unless it is typed with a colon.
  ['FL 0600H', 'FL 0600H'],
  ['FL 240 L TURN', 'FL 240 L TURN'],
  // CHANGED 23 Dec 26. It used to expect 'HELO FL 13:00': the number straight after FL was a level even with a colon. It now
  // expects a time. Allowed by D4317: a formation may be called FL, and the In-time box writes the colon.
  ['HELO FL 13:00 0900', 'HELO FL'],
  ['HELO FL 240 - 1300H', 'HELO FL 240 -'],
  ['HELO FL240-930H', 'HELO FL240-'],
  // An A inside a word is no altitude's, nor is a comma without FT behind it.
  ['XA100-900', 'XA100-'],
  ['TANKER 930,945', 'TANKER ,'],
  ['HELO 2,000 LBS', 'HELO 2, LBS'],
  ['HELO 1500\' 0900', 'HELO \''],
  ['HELO 1500 M', 'HELO M'],
  ['HELO 24:30', 'HELO 24:30'],
  ['HELO 2430', 'HELO 2430'],
  ['HELO 10:60', 'HELO 10:60'],
  ['HELO 1060', 'HELO 1060'],
  ['BLOCK 150-200', 'BLOCK -'],
  ['HDG 240', 'HDG'],
  ['SQUAWK 1234', 'SQUAWK'],
  ['VIPER 101 0600', 'VIPER'],
  ['RAFL 240', 'RAFL'],
])('D4313 D4314 the words of a line without its clock times: %s', (line, words) => expect(clocklessWords(line)).toBe(words))

it('D4313 two formations whose callsigns differ only in capitals are both named, each once', () => {
  // VL and vl on the earlier day, VL twice on the later: the line names the same two rows on both.
  const a = ['VL 06:00 WX', 'RU 07:00'], b = ['RU 07:00', 'VL 06:10']
  const was = crewed('intimes', a, [row('v', 'VL'), row('u', 'vl'), row('r', 'RU')])
  const is = crewed('intimes', b, [row('v', 'VL'), row('u', 'VL'), row('r', 'RU')])
  const renamed = (from: string, to: string) => `what ff:2.w.u.cs | ff:2.0.1.cs ${from}␟0␟␟>${to}␟0␟␟ | ff:2.0.1.cs | ff:2.w.u.cs`
  expect(lines(was, is)).toEqual([...waveText('it', a, b, true, [['VL 06:00 WX', 'VL 06:10']]), renamed('vl', 'VL')].sort())
  expect(lines(is, was)).toEqual([...waveText('it', b, a, true, [['VL 06:10', 'VL 06:00 WX']]), renamed('VL', 'vl')].sort())
})

/* The stored comparison finds a row by its hidden id and, where the other day's rows have none at all, by its place. It says
   the wave three times then: removed, added, and its list changed. The count reads the same two waves and says the same. */
it.each([['no formations', []], ['two formations', [row('v', 'VL'), row('r', 'RU')]]])(
  'D4313 a wave on a day whose rows have no hidden ids is the one in the same place: %s', (_name, formations) => {
    const nameless = (d: any) => {
      for (const w of d.waves) for (const r of [w, ...w.formations]) delete r.rid
      return d
    }
    type Named = { wave: string, flights: string[] }
    const byPlace: Named = { wave: '0', flights: formations.map((_, i) => '0.' + i) }
    const byId: Named = { wave: 'w', flights: formations.map(f => 'w.' + f.rid) }
    /* everything on the wave, added or removed with it, under the names that day has for its rows */
    const whole = (aspect: 'add' | 'remove', { wave, flights }: Named, list: string[], key: string) => {
      const cells = [['wl:2.0', 'AM␟0␟␟0␟0'], ['it:2.0', JSON.stringify(key === 'it' ? list : [])], ['tr:2.0', JSON.stringify(key === 'tr' ? list : [])],
        ...formations.flatMap(({ cs }, i) => [['cs', cs + '␟0␟␟'], ['msn', 'BFM'], ['to', '10:00'], ['ld', ''], ['br', ''], ['rl', '']]
          .map(([cell, v]) => [`ff:2.0.${i}.${cell}`, v])),
        ...formations.flatMap((_, i) => [[`fa:2.0.${i}`, '""'], [`ft:2.0.${i}`, '""']])]
      const keys = [...['wl', 'it', 'tr'].map(k => `${k}:2.${wave}`),
        ...flights.flatMap(f => ['cs', 'msn', 'to', 'ld', 'br', 'rl'].map(cell => `ff:2.${f}.${cell}`)),
        ...flights.flatMap(f => [`ar:2.${f}`, `at:2.${f}`])]
      return [`${aspect} wl:2.${wave}`, cells.map(([addr, v]) => aspect === 'add' ? `${addr} ∅>${v}` : `${addr}* ${v}>∅`).join(' + '),
        aspect === 'add' ? 'wl:2.0' : '', keys.join(' ')].join(' | ')
    }
    const both = (field: 'intimes' | 'traffic', a: string[], b: string[], order: boolean, changed: Changed[]) => {
      const key = field === 'intimes' ? 'it' : 'tr'
      const was = nameless(crewed(field, a, structuredClone(formations))), is = crewed(field, b, formations)
      const bare = (texts: string[]) => texts.map(t => t.replaceAll('2.w', '2.0'))
      expect(lines(was, is)).toEqual([whole('add', byId, b, key), ...waveText(key, a, b, order, changed), whole('remove', byPlace, a, key)].sort())
      expect(lines(is, was), 'backwards').toEqual([whole('add', byPlace, a, key),
        ...bare(waveText(key, b, a, order, turned(changed))), whole('remove', byId, b, key)].sort())
    }
    both('intimes', ['VL 0600'], ['VL 0630'], false, [['VL 0600', 'VL 0630']])
    both('traffic', ['TANKER 0900', 'HELO 1000'], ['HELO 1000', 'TANKER 0910'], true, [['TANKER 0900', 'TANKER 0910']])
    // Known by the formation it names, which goes by its callsign here, as no row is known by its id on both days.
    if (formations.length) both('intimes', ['VL 0600 WX', 'RU 0700'], ['RU 0700', 'VL 0610'], true, [['VL 0600 WX', 'VL 0610']])
    else both('intimes', ['VL 0600 WX', 'RU 0700'], ['RU 0700', 'VL 0610'], false, [['VL 0600 WX', null], [null, 'VL 0610']])
  })

/* In a new order the nearest time says which look-alike line became which, and which goes without where one day has more
   of them (D4531); where the times cannot tell, first goes with first. Taking the most alike pair first crossed two lines
   nobody had swapped. Each holds the LINES, not the number: the number was always right. */
const inNewOrder: typeof known = [
  ['look-alike lines under a line dragged above them are still the first and the second: 3', 'traffic',
    ['TANKER 0600H', 'TANKER 0610H', 'ST'], ['ST', 'TANKER 0710H', 'TANKER 0730H'], true,
    [['TANKER 0600H', 'TANKER 0710H'], ['TANKER 0610H', 'TANKER 0730H']]],
  // CHANGED 24 Dec 26. It used to expect 0600H to become 0910H and 0900H to become 0610H, each retimed in its place. It now
  // expects 0600H to become 0610H and 0900H to become 0910H, still 3. Allowed by D4530 (his Q3): where look-alike lines are
  // retimed in a list put in a new order, the nearest time says which became which.
  ['D4531 two look-alike lines swapped and retimed under a line dragged above them, by the nearest time: 3', 'traffic',
    ['TANKER 0600H', 'TANKER 0900H', 'ST'], ['ST', 'TANKER 0910H', 'TANKER 0610H'], true,
    [['TANKER 0600H', 'TANKER 0610H'], ['TANKER 0900H', 'TANKER 0910H']]],
  ['and the same two lines with nothing dragged, as they always did: 2', 'traffic',
    ['TANKER 0600H', 'TANKER 0900H'], ['TANKER 0910H', 'TANKER 0610H'], false,
    [['TANKER 0600H', 'TANKER 0910H'], ['TANKER 0900H', 'TANKER 0610H']]],
  // CHANGED 24 Dec 26. It used to expect 06:00 to become 07:30 and 07:00 to become 06:10. It now expects 06:00 to become 06:10
  // and 07:00 to become 07:30, still 3. Allowed by D4530 (his Q3), as for the TANKERs above.
  ['D4531 the same for in-times: 3', 'intimes',
    ['VL 06:00', 'VL 07:00', 'RU 08:00'], ['RU 08:00', 'VL 07:30', 'VL 06:10'], true,
    [['VL 06:00', 'VL 06:10'], ['VL 07:00', 'VL 07:30']]],
  ['three of a wording to two in a new order: the nearest times, and the first goes: 4', 'traffic',
    ['T 0600', 'T 0610', 'T 0900', 'S'], ['S', 'T 0710', 'T 0910'], true,
    [['T 0610', 'T 0710'], ['T 0900', 'T 0910'], ['T 0600', null]]],
  // Held today, with no test: the wording is asked before the formation, so the line the wording leaves is the one its
  // formation knows. Asked the other way round, VL 09:00 WX would be said to have become VL 06:30 STEP.
  ['in a new order the line its wording leaves over is the one known by its formation: 3', 'intimes',
    ['VL 09:00 WX', 'VL 06:00 WX', 'RU 08:00'], ['RU 08:00', 'VL 09:10 WX', 'VL 06:30 STEP'], true,
    [['VL 09:00 WX', 'VL 09:10 WX'], ['VL 06:00 WX', 'VL 06:30 STEP']]],
  /* A sign behind a height changes nothing but itself. */
  ['D4314 a colon behind a block of levels, another top on a line that moved: 4', 'traffic',
    ['TANKER FL200-250: 0900', 'JET FL100-150: 1000', 'ST'], ['ST', 'TANKER FL200-240: 0900', 'JET FL100-140: 1000'], false,
    [['TANKER FL200-250: 0900', null], ['JET FL100-150: 1000', null], [null, 'TANKER FL200-240: 0900'], [null, 'JET FL100-140: 1000']]],
  ['D4314 the same block, moved and retimed: 2', 'traffic',
    ['TANKER FL200-250: 0900', 'ST'], ['ST', 'TANKER FL200-250: 0910'], true, [['TANKER FL200-250: 0900', 'TANKER FL200-250: 0910']]],
  /* A numbered line with no H. */
  ['two numbered lines with no H, moved and retimed: 3', 'traffic',
    ['1.0900 TANKER', '2.1000 HELO', 'ST'], ['ST', '1.0910 TANKER', '2.1010 HELO'], true,
    [['1.0900 TANKER', '1.0910 TANKER'], ['2.1000 HELO', '2.1010 HELO']]],
  ['a frequency is still part of the words: 2', 'traffic',
    ['TOWER 123.450 0900', 'ST'], ['ST', 'TOWER 123.475 0900'], false, [['TOWER 123.450 0900', null], [null, 'TOWER 123.475 0900']]],
  /* Held today, with no test until now. */
  ['a word starting with H or L behind a block is no H or L of a time: 4', 'traffic',
    ['HELO FL100-250 HOLD', 'JET FL150-240 LOW', 'ST'], ['ST', 'HELO FL100-230 HOLD', 'JET FL150-210 LOW'], false,
    [['HELO FL100-250 HOLD', null], ['JET FL150-240 LOW', null], [null, 'HELO FL100-230 HOLD'], [null, 'JET FL150-210 LOW']]],
  ['D4314 a space before the dash only: a time, then a height: 2', 'traffic',
    ['JET 1000 -1500 FT', 'ST'], ['ST', 'JET 1010 -1500 FT'], true, [['JET 1000 -1500 FT', 'JET 1010 -1500 FT']]],
  ['D4314 a space behind the dash only: a time, then a height: 2', 'traffic',
    ['JET 1000- 1500 FT', 'ST'], ['ST', 'JET 1010- 1500 FT'], true, [['JET 1000- 1500 FT', 'JET 1010- 1500 FT']]],
  ['D4314 Fl 240 L TURN in small letters is a level and a word: 2', 'traffic',
    ['HELO Fl 240 L TURN', 'ST'], ['ST', 'HELO Fl 250 L TURN'], false, [['HELO Fl 240 L TURN', null], [null, 'HELO Fl 250 L TURN']]],
]
it.each(inNewOrder)('D4313 %s', (_name, field, a, b, order, changed) => {
  const key = field === 'intimes' ? 'it' : 'tr'
  expect(lines(crewed(field, a), crewed(field, b))).toEqual(waveText(key, a, b, order, changed))
  expect(lines(crewed(field, b), crewed(field, a)), 'backwards').toEqual(waveText(key, b, a, order, turned(changed)))
})

/* The reader: a sign behind a height; a time with its colon straight after FL; a numbered line. */
it.each([
  ['TANKER FL200-250: 0900', 'TANKER FL200-250:'],
  ['TANKER FL200-250: ORBIT 0900', 'TANKER FL200-250: ORBIT'],
  ['TANKER FL200-250:0900', 'TANKER FL200-250:'],
  ['TANKER A200\u2013250: 0900', 'TANKER A200\u2013250:'],
  ['HELO FL100 TO 250: 0900H', 'HELO FL100 TO 250:'],
  ...[';', ')', '.', ',', '!', '?', ']', '"', "'"].map((sign): [string, string] => [`HELO FL100-250${sign} 0900`, `HELO FL100-250${sign}`]),
  ...[':', ';', ')', '.', ','].map((sign): [string, string] => [`HELO 500-1000 FT${sign} 0900`, `HELO 500-1000 FT${sign}`]),
  ['HELO FL240: 0900', 'HELO FL240:'],
  ['HELO A200: 0900', 'HELO A200:'],
  // A time typed as one behind a block is still a time: the clock reader says so, not the sign behind the number.
  ['HELO FL100-12:30', 'HELO FL100-'],
  ['HELO FL100-930H', 'HELO FL100-'],
  ['HELO FL100-250 L', 'HELO FL100-'],
  ['HELO FL100-250 LOW', 'HELO FL100-250 LOW'],
  // Held today, with no test: four figures before a comma are no thousands, so a time typed tight before a height is a time.
  ['HELO 0900,500 FT', 'HELO ,500 FT'],
  // A formation may be called FL (D4317), and no level is typed with a colon.
  ['FL 06:00', 'FL'],
  ['FL 06:10H WX', 'FL WX'],
  ['06:00 FL IN TIME', 'FL IN TIME'],
  ['Fl 240 L TURN', 'Fl 240 L TURN'],
  ['fl 0600h', 'fl 0600h'],
  // One or two figures and a point number the line; three or more before the point are a frequency.
  ['12.0900 TANKER', '12. TANKER'],
  ['1.900 TANKER', '1. TANKER'],
  ['TOWER 123.0900', 'TOWER 123.0900'],
  ['GND 0900.5', 'GND 0900.5'],
  ['1.0900 FT', '1.0900 FT'],
])('D4313 D4314 D4317 the words of a line without its clock times, fourth round: %s', (line, words) => expect(clocklessWords(line)).toBe(words))

it('D4317 two in-times of a formation called FL, both moved and retimed, are the same two lines: 3', () => {
  const a = ['FL 06:00', 'FL 07:00', 'RU 08:00'], b = ['RU 08:00', 'FL 06:10', 'FL 07:10']
  const rows = [row('f', 'FL'), row('r', 'RU')], changed: Changed[] = [['FL 06:00', 'FL 06:10'], ['FL 07:00', 'FL 07:10']]
  expect(lines(crewed('intimes', a, rows), crewed('intimes', b, rows))).toEqual(waveText('it', a, b, true, changed))
  expect(lines(crewed('intimes', b, rows), crewed('intimes', a, rows))).toEqual(waveText('it', b, a, true, turned(changed)))
})

/* "Exactly one line left for it" is asked of the lines. VIPER 101 0600 and VIPER 102 0700 are one wording, as
   the reader takes both numbers for times, so that wording stands for both formations and VIPER 101 has two lines left. */
it('D4313 a wording whose lines name different formations counts against "exactly one" for each of them: 4', () => {
  const viper = (n: string) => [row('a', `VIPER ${n}1`), row('b', `VIPER ${n}2`)]
  for (const n of ['10', '']) {
    const a = [`VIPER ${n}1 STEP 0500`, 'X', `VIPER ${n}1 0600`, `VIPER ${n}2 0700`], b = ['Y', `VIPER ${n}1 BRIEF 0510`]
    const changed: Changed[] = [[a[0], 'Y'], [a[2], b[1]], ['X', null], [a[3], null]]
    expect(lines(crewed('intimes', a, viper(n)), crewed('intimes', b, viper(n))), 'VIPER ' + n + '1').toEqual(waveText('it', a, b, false, changed))
    expect(lines(crewed('intimes', b, viper(n)), crewed('intimes', a, viper(n))), 'backwards').toEqual(waveText('it', b, a, false, turned(changed)))
  }
})

/* Held today, with no test until now: a formation that is gone or new goes by its CALLSIGN, so VL (gone) and BM (new)
   are never the same formation. With the callsign left out of that name both would be "a formation with no row", and
   VL 0600 would be known again as BM 0610: 5. */
it('D4313 a gone formation and a new one are not the same formation: 6', () => {
  const a = ['VL 0600', 'FERRY', 'RU 0800'], b = ['RU 0800', 'BM 0610', 'CREW']
  const was = crewed('intimes', a, [row('v', 'VL'), row('r', 'RU')]), is = crewed('intimes', b, [row('r', 'RU'), row('b', 'BM')])
  const only = (x: Day, y: Day) => lines(x, y).filter(t => / it:2/.test(t))
  expect(only(was, is)).toEqual(waveText('it', a, b, false, [['VL 0600', null], ['FERRY', null], [null, 'BM 0610'], [null, 'CREW']]))
  expect(lines(was, is)).toHaveLength(6)
  expect(lines(is, was)).toHaveLength(6)
})

/* Hand-made data: a callsign, a line or a list that is no text. The count never throws, says the same number
   both ways, and never nothing beside a stored change. */
it('D4313 a callsign, a line or a list that is no text never stops the count', () => {
  const odd = (formations: any[], intimes: any, traffic: any = []): any =>
    day({ waves: [{ rid: 'w', label: 'AM', night: false, intimes, traffic, formations }] })
  const number = (rid: string, cs: any) => ({ ...row(rid, 'X'), cs })
  const pairs: [any, any, number][] = [
    [odd([number('v', 101)], ['VL 0600']), odd([number('v', 101)], ['VL 0610']), 1],
    [odd([number('v', null), number('r', { a: 1 })], ['VL 0600']), odd([number('v', true), number('r', 6.5)], ['VL 0610']), 3],
    [odd([row('v', 'VL')], [null, 'VL 0600', 900]), odd([row('v', 'VL')], ['VL 0610', 900]), 2],
    [odd([row('v', 'VL')], [null, 'VL 0600']), odd([row('v', 'VL')], ['', 'VL 0600']), 1],
    [odd([row('v', 'VL')], 'VL 0600'), odd([row('v', 'VL')], ['VL 0610']), 1],
    [odd([row('v', 'VL')], [], [{ t: 1 }, 'TANKER 0900']), odd([row('v', 'VL')], [], ['TANKER 0910', ['HELO']]), 3],
  ]
  for (const [a, b, n] of pairs) {
    expect(lines(a, b), JSON.stringify([a.waves[0], b.waves[0]])).toHaveLength(n)
    expect(lines(b, a), 'backwards').toHaveLength(n)
  }
})

/* 100 lines a list, in a new order: the times say which line became which, and which goes without where one day has fewer
   (D4531), so few likenesses are asked. */
it('D3283 D4313 D4531 100 look-alike lines in a new order, or one fewer on one day: the times say which, so few likenesses are asked', () => {
  const asked = (a: string[], b: string[]) => {
    const before = trCounts.alike, units = unitsOf(crewed('traffic', a), crewed('traffic', b), 2)
    return { said: units.length, asked: trCounts.alike - before }
  }
  const hhmm = (k: number) => String(Math.floor(k / 60)).padStart(2, '0') + String(k % 60).padStart(2, '0')
  const all = Array.from({ length: 99 }, (_, i) => i)
  const one = [...all.map(i => 'TANKER ' + hhmm(i * 10)), 'ST'], other = ['ST', ...all.map(i => 'TANKER ' + hhmm((i * 37 % 99) * 10 + 5))]
  // CHANGED 24 Dec 26. It used to expect none asked (0); it now expects fewer than 200 (fewer than 1,000 until the mend, a bound
  // far too wide: 126 is the most seen). Allowed by D4530 (his Q3).
  for (const both of [asked(one, other), asked(other, one)]) {
    expect(both.said).toBe(100)
    expect(both.asked).toBeLessThan(200)
  }
  const fewer = other.filter((_, i) => i !== 50)
  for (const both of [asked(one, fewer), asked(fewer, one)]) {
    expect(both.said).toBe(100)
    // CHANGED 24 Dec 26. It used to expect 9,702 to 9,801 asked, each pair once, as likeness said which line went without. It
    // now expects fewer than 200 (1,000 until the mend). Allowed by D4530 (his Q3): the nearest time says it.
    expect(both.asked).toBeLessThan(200)
  }
})

/* D4531 (24 Dec 26, which restates his answers of 23 Dec 26 whole) and D4471: which line is which. Q1 is the list that kept its
   order and only had words added to lines, lines typed over that are like nothing on the other day, and lines typed, or only the
   reverse (its new cases stand in the last table of this file), Q2 the slip by exactly the gap, Q3 the nearest time in a new
   order, and D4471 the number that opens a line. Each both ways: the number, whether a new order is said, and every line by
   name. '∅' is no line. */
const vipers = [row('a', 'VIPER 101'), row('b', 'VIPER 102')]
/* a wave with a formation for every callsign in the lines */
const crews = ['VL', 'RU', 'ST', 'BM', 'HK', 'AX', 'CY', 'VIPER 1', 'VIPER 2'].map(cs => row('of ' + cs, cs))
it.each([
  // Q1 (D4531): where a list only had words added to lines and lines typed, or only words taken off and lines deleted, each
  // reworded line is still that line. More of it in the two tables at the foot of this file
  ['Q1 words added to an in-time and another typed at the foot is two changes, no new order: 2', 'intimes', 'VL 06:00 | RU 07:00', 'VL 06:00 WX | RU 07:00 | VL 07:30', 'VL 06:00 > VL 06:00 WX | ∅ > VL 07:30'],
  ['Q1 the same in the traffic lines: 2', 'traffic', 'TANKER 0900H | HELO 1000H', 'TANKER 0900H HOLD | HELO 1000H | TANKER 1100H', 'TANKER 0900H > TANKER 0900H HOLD | ∅ > TANKER 1100H'],
  // CHANGED 24 Dec 26 (the narrow rule). It used to expect 2: "VL 06:00 WX became VL 06:00" and "VL 07:30 WX added". It now expects 3:
  // the WX line moved to 07:30, a new line at 06:00, and a new order. D4530: the rule holds where a list only had words added and
  // lines typed, or only words taken off and lines deleted. Words taken off and a line typed is neither, so the two tests decide.
  ['Q1 words taken off an in-time and another typed at the foot is neither of the two, so the tests decide: 3', 'intimes', 'VL 06:00 WX | RU 07:00', 'VL 06:00 | RU 07:00 | VL 07:30 WX', 'VL 06:00 WX > VL 07:30 WX | ∅ > VL 06:00 | ORDER'],
  ['Q1 words added to two in-times at once, and two more typed: 4', 'intimes', 'VL 06:00 | RU 07:00 | ST 08:00', 'VL 06:00 WX | RU 07:00 WX | ST 08:00 | VL 07:30 | RU 08:30',
    'VL 06:00 > VL 06:00 WX | RU 07:00 > RU 07:00 WX | ∅ > VL 07:30 | ∅ > RU 08:30'],
  // CHANGED 24 Dec 26 (the mend). It used to expect 2, "JET FL100-250: 0600 became JET FL100-240: 0600" and "JET FL100-250:
  // 0800H added". It now expects 3: the FL100-250 line moved to 0800H, a new line at FL100-240, and a new order. His Q1
  // was put to him as words ADDED to a line. The agents had built "or changed" as well, and it made any two lines with a word in
  // common one line. Allowed by D4530 (24 Dec 26): only words ADDED, where new lines are the list's only other change.
  ['Q1 another altitude typed over a line where it stood, and the old line typed again at the foot: 3', 'traffic', 'JET FL100-250: 0600 | HELO 500FT 0730', 'JET FL100-240: 0600 | HELO 500FT 0730 | JET FL100-250: 0800H', 'JET FL100-250: 0600 > JET FL100-250: 0800H | ∅ > JET FL100-240: 0600 | ORDER'],
  // CHANGED 24 Dec 26 (D4531, his 1B). It used to expect 5: under the narrow rule (D4530) two lines typed over put the rule out,
  // so TANKER 0900 was known again at 1200, HELO and JET removed and two lines added. It now expects 3, each line changed where it
  // stands: HELO 1000 and JET 1100 are like nothing on the later day, so each is one line typed over, and TANKER 0900 is the line given WX.
  ['Q1 three lines changed in their places, one by a word added and two typed over (1B): 3', 'traffic', 'TANKER 0900 | HELO 1000 | JET 1100', 'TANKER 0900 WX | BUS 1000 | TANKER 1200', 'TANKER 0900 > TANKER 0900 WX | HELO 1000 > BUS 1000 | JET 1100 > TANKER 1200'],
  ['Q1 a line reworded and retimed is not the line that stood there: 3', 'intimes', 'VL 06:00 | RU 07:00', 'VL 06:10 WX | RU 07:00 | VL 07:30', 'VL 06:00 > VL 07:30 | ∅ > VL 06:10 WX | ORDER'],
  ['Q1 a line with none of its words left is another line, though at the same time: 3', 'traffic', 'TANKER 0900 | HELO 1000', 'BUS 0900 | HELO 1000 | TANKER 1100', 'TANKER 0900 > TANKER 1100 | ∅ > BUS 0900 | ORDER'],
  ['Q1 a dash both lines have is no word kept: 3', 'traffic', 'TANKER - 0900 | HELO 1000', 'BUS - 0900 | HELO 1000 | TANKER - 1100', 'TANKER - 0900 > TANKER - 1100 | ∅ > BUS - 0900 | ORDER'],
  // CHANGED 24 Dec 26 (the narrow rule). It used to expect 3: VIP became VIP 1100, VIP WX added, and a new order nobody made. It
  // now expects 2: the list only had a word added and a line typed, so the line given the word is still that line.
  // D4531, his ruling (3A): a line that has no clock time is still that line when given words. Ask him before changing.
  ['Q1 a line with no time given a word, and a look-alike typed below: 2', 'traffic', 'VIP | HELO 1000', 'VIP WX | HELO 1000 | VIP 1100', 'VIP > VIP WX | ∅ > VIP 1100'],
  // CHANGED 24 Dec 26 (the narrow rule). It used to expect "VL 06:00 became VL 06:10" and "VL 06:00 WX added". It now expects the
  // line given the word to be the old line, still 2. D4530: the rule need not make fewer changes to hold.
  ['Q1 the line given a word is that line, though it makes no fewer: 2', 'intimes', 'VL 06:00 | RU 07:00', 'VL 06:00 WX | VL 06:10 | RU 07:00', 'VL 06:00 > VL 06:00 WX | ∅ > VL 06:10'],
  ['Q1 out: a line deleted beside the one given a word is neither of the two, so the tests decide: 3', 'intimes', 'VL 06:00 | BUS | RU 07:00', 'VL 06:00 WX | RU 07:00 | VL 07:30', 'VL 06:00 > VL 07:30 | BUS > VL 06:00 WX | ORDER'],
  ['Q1 never says one look-alike line removed and another added: 4', 'traffic', 'TANKER 0710 | TANKER 0720 | HELO 0610H | HELO 0710H', 'HELO 0710 | TANKER 0720 | HELO 0610H HOLD | VIP HOLD',
    'HELO 0710H > HELO 0710 | TANKER 0710 > HELO 0610H HOLD | HELO 0610H > VIP HOLD | ORDER'],
  ['Q1 lines of the same words are matched before lines of the same formation: 4', 'intimes', 'VL 06:00 | VL 06:00 | VL HOLD 23:50', 'VL HOLD 06:00 | VL STEP 23:50 | VL 06:10',
    'VL 06:00 > VL 06:10 | VL 06:00 > VL STEP 23:50 | VL HOLD 23:50 > VL HOLD 06:00 | ORDER'],
  // CHANGED 24 Dec 26 (the narrow rule). It used to expect 5, two lines given RU where they stand. It now expects 6: no line of
  // the later day reads VL 06:00 WX with words only added, so the rule stays out (D4530) and the two tests decide: the same words
  // first, then the one line left for VL on each day, two lines added, and the new order.
  ['Q1 out, the same words come before the same formation: 6', 'intimes', 'VL 06:00 | VL 06:30 | VL 06:00 WX', 'VL 06:20 WX | VL RU 06:00 | VL RU 06:30 | VL 06:30 WX | VL 06:50',
    'VL 06:00 > VL 06:30 WX | VL 06:00 WX > VL 06:20 WX | VL 06:30 > VL 06:50 | ∅ > VL RU 06:00 | ∅ > VL RU 06:30 | ORDER'],
  ['Q1 a line that reads the same on both days is never said to be changed, though that would make fewer: 5', 'traffic', 'HELO 0600 | HELO WX | HELO 0600 STEP | HELO 0610', 'HELO 0600 HOLD | HELO 0620 WX | HELO 0600 | HELO 0600 WX',
    'HELO WX > HELO 0600 WX | HELO 0600 STEP > ∅ | HELO 0610 > ∅ | ∅ > HELO 0600 HOLD | ∅ > HELO 0620 WX'],
  // CHANGED 24 Dec 26 (the narrow rule). It used to expect 4 and no new order. It now expects 5: a word added to one line while
  // lines were deleted is neither "words added and lines typed" nor its mirror (D4530), so the two tests decide, and their lines cross.
  ['Q1 a word added to one line while others are deleted is neither of the two, so the tests decide: 5', 'traffic', 'HELO 0620 | HELO | HELO 0610 WX | HELO 0600 WX', 'HELO 0620 WX | HELO 0610',
    'HELO 0620 > HELO 0610 | HELO 0610 WX > HELO 0620 WX | HELO > ∅ | HELO 0600 WX > ∅ | ORDER'],
  ['Q1 one in-time left for a formation on each day stays one changed line: 3', 'intimes', 'RU 06:40 | VL 06:40 WX', 'VL 06:40 | BM 06:30 HOLD', 'RU 06:40 > ∅ | VL 06:40 WX > VL 06:40 | ∅ > BM 06:30 HOLD'],
  // Q1, on days a reader of the design worked out by hand
  // CHANGED 24 Dec 26 (D4531, his 1B). It used to expect 3: under the narrow rule (D4530) RU's line typed over put the rule out, so
  // VL 07:00 was known again at 08:30, RU's line removed and the HOLD line added. It now expects 2: no line of the later day reads
  // like RU 07:00 HOLD, has its words, or names RU, so it is one line typed over where it stands, and VL 07:00 is the line given HOLD.
  ['Q1 words of the in-time below typed on the one above, and the one below typed over (1B): 2', 'intimes', 'VL 07:00 | RU 07:00 HOLD', 'VL 07:00 HOLD | VL 08:30', 'VL 07:00 > VL 07:00 HOLD | RU 07:00 HOLD > VL 08:30'],
  // CHANGED 24 Dec 26 (D4531, his 1B). It used to expect 4 with a new order: the tests took TANKER 0900 for TANKER 1300 and JET 1100 LOW
  // for JET 1100 HOLD, dragged. It now expects 3 and no new order: JET 1100 LOW is like nothing on the later day (JET 1100 HOLD has
  // other words: a word was changed, none added), so the list reads as nothing moved: TANKER 0900 given WX, JET 1100 LOW typed over
  // where it stood, JET 1100 HOLD typed new. A line dragged AND reworded cannot be told from this: the design's limits say so.
  ['Q1 one line given a word in its place, another reworded and dragged past it reads as one typed over and one typed (1B): 3', 'traffic', 'TANKER 0900 | HELO 1000 | JET 1100 LOW', 'JET 1100 HOLD | TANKER 0900 WX | HELO 1000 | TANKER 1300',
    'TANKER 0900 > TANKER 0900 WX | JET 1100 LOW > TANKER 1300 | ∅ > JET 1100 HOLD'],
  ['Q1 one of two equal lines reworded, and another typed at the foot: 2', 'traffic', 'TANKER 0900 | TANKER 0900 | HELO', 'TANKER 0900 WX | TANKER 0900 | HELO | TANKER 0930', 'TANKER 0900 > TANKER 0900 WX | ∅ > TANKER 0930'],
  ['Q1 a word kept in small letters is a word kept: 2', 'traffic', 'TANKER 0900 | HELO 1000', 'tanker 0900 HOLD | HELO 1000 | TANKER 1100', 'TANKER 0900 > tanker 0900 HOLD | ∅ > TANKER 1100'],
  // Q1, in the app's own wording. Every in-time says IN TIME and many traffic lines share a word, so a word two lines have in
  // common says nothing. Only words added to a line, or taken off it, leave it that line.
  ['Q1 VL and RU change times, as the app words an in-time: 3', 'intimes', 'VL IN TIME 06:00 | RU IN TIME 07:00', 'RU IN TIME 06:00 | VL IN TIME 07:00', 'VL IN TIME 06:00 > VL IN TIME 07:00 | RU IN TIME 07:00 > RU IN TIME 06:00 | ORDER'],
  ['Q1 the same in the full wording: 3', 'intimes', '0600H: FIRST WAVE VL IN TIME + WX/NOTAMS | 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS', '0600H: FIRST WAVE RU IN TIME + WX/NOTAMS | 0700H: FIRST WAVE VL IN TIME + WX/NOTAMS',
    '0600H: FIRST WAVE VL IN TIME + WX/NOTAMS > 0700H: FIRST WAVE VL IN TIME + WX/NOTAMS | 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS > 0600H: FIRST WAVE RU IN TIME + WX/NOTAMS | ORDER'],
  ['Q1 VIPER 1 and VIPER 2 change times: a number in a callsign tells them apart: 3', 'crews', 'VIPER 1 06:00 | VIPER 2 07:00', 'VIPER 2 06:00 | VIPER 1 07:00', 'VIPER 1 06:00 > VIPER 1 07:00 | VIPER 2 07:00 > VIPER 2 06:00 | ORDER'],
  ['Q1 one in-time cancelled, two moved up and a new one at the foot: 4', 'crews', 'VL IN TIME 06:00 | RU IN TIME 07:00 | ST IN TIME 08:00', 'RU IN TIME 06:00 | ST IN TIME 07:00 | BM IN TIME 08:00',
    'VL IN TIME 06:00 > ∅ | RU IN TIME 07:00 > RU IN TIME 06:00 | ST IN TIME 08:00 > ST IN TIME 07:00 | ∅ > BM IN TIME 08:00'],
  ['Q1 BM typed over VL, and VL typed again at the foot at a later time: 3', 'crews', 'VL IN TIME 06:00 | RU IN TIME 07:00', 'BM IN TIME 06:00 | RU IN TIME 07:00 | VL IN TIME 08:00', 'VL IN TIME 06:00 > VL IN TIME 08:00 | ∅ > BM IN TIME 06:00 | ORDER'],
  // It was 3 before Q1 was built. D4531 (24 Dec 26): two lines that exchange times and so change places are 3.
  ['Q1 two tankers change times: 3', 'traffic', 'TANKER TEXACO 0900 | TANKER SHELL 1000', 'TANKER SHELL 0900 | TANKER TEXACO 1000', 'TANKER TEXACO 0900 > TANKER TEXACO 1000 | TANKER SHELL 1000 > TANKER SHELL 0900 | ORDER'],
  ['Q1 D4314 two lines change times, each with its height and a space before FT: 3', 'traffic', 'HELO 500 FT 0900H | TANKER 5000 FT 1000H', 'TANKER 5000 FT 0900H | HELO 500 FT 1000H', 'HELO 500 FT 0900H > HELO 500 FT 1000H | TANKER 5000 FT 1000H > TANKER 5000 FT 0900H | ORDER'],
  ['Q1 D4314 the same with no space before FT: 3', 'traffic', 'HELO 500FT 0900H | TANKER 5000FT 1000H', 'TANKER 5000FT 0900H | HELO 500FT 1000H', 'HELO 500FT 0900H > HELO 500FT 1000H | TANKER 5000FT 1000H > TANKER 5000FT 0900H | ORDER'],
  ['Q1 two lines written with 1 X and slashes change times: 3', 'traffic', '1 X G550 / D15HOH / FL240 / 1300H - 1715H | 2 X F16 / D12 / FL300 / 1400H - 1500H', '2 X F16 / D12 / FL300 / 1300H - 1715H | 1 X G550 / D15HOH / FL240 / 1400H - 1500H',
    '1 X G550 / D15HOH / FL240 / 1300H - 1715H > 1 X G550 / D15HOH / FL240 / 1400H - 1500H | 2 X F16 / D12 / FL300 / 1400H - 1500H > 2 X F16 / D12 / FL300 / 1300H - 1715H | ORDER'],
  ['Q1 his own example as the app words an in-time: 2', 'intimes', 'VL IN TIME 0600 | RU IN TIME 0700', 'VL IN TIME 0600 WX | RU IN TIME 0700 | VL IN TIME 0730', 'VL IN TIME 0600 > VL IN TIME 0600 WX | ∅ > VL IN TIME 0730'],
  ['Q1 his own example in the full wording: 2', 'intimes', '0600H: FIRST WAVE VL IN TIME + WX/NOTAMS | 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS', '0600H: FIRST WAVE VL IN TIME + WX/NOTAMS HOLD | 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS | 0730H: FIRST WAVE VL IN TIME + WX/NOTAMS',
    '0600H: FIRST WAVE VL IN TIME + WX/NOTAMS > 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS HOLD | ∅ > 0730H: FIRST WAVE VL IN TIME + WX/NOTAMS'],
  ['Q1 an in-time that is only a time is given a word, and another is typed at the foot: 2', 'intimes', '06:00 | RU 07:00', '06:00 WX | RU 07:00 | 07:30', '06:00 > 06:00 WX | ∅ > 07:30'],
  // However many lines are given a word, each is still that line.
  ['Q1 seven in-times each given a word, and one of them typed again at the foot: 8', 'crews', 'VL 06:00 | RU 06:10 | ST 06:20 | HK 06:30 | BM 07:00 | AX 07:10 | CY 07:20', 'VL 06:00 WX | RU 06:10 WX | ST 06:20 WX | HK 06:30 WX | BM 07:00 WX | AX 07:10 WX | CY 07:20 WX | VL 09:00',
    'VL 06:00 > VL 06:00 WX | RU 06:10 > RU 06:10 WX | ST 06:20 > ST 06:20 WX | HK 06:30 > HK 06:30 WX | BM 07:00 > BM 07:00 WX | AX 07:10 > AX 07:10 WX | CY 07:20 > CY 07:20 WX | ∅ > VL 09:00'],
  // CHANGED 24 Dec 26 (the narrow rule). It used to expect 8: CY 1000 became CY 1000 WX and CY 1200 was added. It now expects 9:
  // six other lines were retimed, so the rule stays out and the two tests decide: CY 1000 became CY 1200, CY 1000 WX added, and
  // the new order. D4531, the cost told to him: "with RU also retimed in the VL example it says 4 where 3 is right".
  ['Q1 six in-times slip half an hour, and a seventh is given a word and typed again: the cost told to him: 9', 'crews',
    'VL IN TIME 0600 | RU IN TIME 0630 | ST IN TIME 0700 | BM IN TIME 0730 | HK IN TIME 0800 | AX IN TIME 0830 | CY IN TIME 1000 | VIPER 1 IN TIME 1100',
    'VL IN TIME 0630 | RU IN TIME 0700 | ST IN TIME 0730 | BM IN TIME 0800 | HK IN TIME 0830 | AX IN TIME 0900 | CY IN TIME 1000 WX | VIPER 1 IN TIME 1100 | CY IN TIME 1200',
    'VL IN TIME 0600 > VL IN TIME 0630 | RU IN TIME 0630 > RU IN TIME 0700 | ST IN TIME 0700 > ST IN TIME 0730 | BM IN TIME 0730 > BM IN TIME 0800 | HK IN TIME 0800 > HK IN TIME 0830 | AX IN TIME 0830 > AX IN TIME 0900 | CY IN TIME 1000 > CY IN TIME 1200 | ∅ > CY IN TIME 1000 WX | ORDER'],
  // Q2 (D4531): no new order where only look-alike lines passed each other and the number is the same without one
  ['Q2 of three look-alike lines only the one that was passed is said to be removed: 3', 'traffic', 'HELO 0600 | HELO 0650 WX | HELO 0620 WX', 'HELO 0650 | HELO 0620 WX | HELO WX', 'HELO 0600 > HELO 0650 | HELO 0650 WX > ∅ | ∅ > HELO WX'],
  ['Q2 a look-alike line that passed nothing stays a retimed line, though a line less could be said: 4', 'traffic', 'T 0610 | T 0600 | T 0620 HOLD', 'T 0620 | T 0610 | T HOLD | T 0620 WX', 'T 0600 > ∅ | T 0620 HOLD > T HOLD | ∅ > T 0620 | ∅ > T 0620 WX'],
  ['Q2 an in-time known by its formation that was dragged past another is a new order: 3', 'intimes', 'VL 06:00 | VL 06:10 | VL 06:00', 'VL 06:10 | VL 06:20 WX | VL 06:20', 'VL 06:00 > VL 06:20 | VL 06:00 > VL 06:20 WX | ORDER'],
  ['Q2 look-alike lines that slip by exactly the gap between them are no new order: 2', 'traffic', 'TANKER 0900 | TANKER 1000 | TANKER 1100', 'TANKER 1000 | TANKER 1100 | TANKER 1200', 'TANKER 0900 > ∅ | ∅ > TANKER 1200'],
  ['Q2 the same for in-times, one removed and one added: 2', 'intimes', 'VL 06:00 | VL 07:00 | VL 08:00', 'VL 07:00 | VL 08:00 | VL 09:00', 'VL 06:00 > ∅ | ∅ > VL 09:00'],
  ['Q2 a slip of two gaps is a new order, the shorter way: 3', 'traffic', 'TANKER 0900 | TANKER 1000 | TANKER 1100', 'TANKER 1100 | TANKER 1200 | TANKER 1300', 'TANKER 0900 > TANKER 1200 | TANKER 1000 > TANKER 1300 | ORDER'],
  ['Q2 a line retimed and dragged past one not like it is a new order: 2', 'traffic', 'HELO 0900 | TANKER 1000', 'TANKER 1000 | HELO 1100', 'HELO 0900 > HELO 1100 | ORDER'],
  ['Q2 a look-alike dragged as it was is a new order: 1', 'traffic', 'TANKER 0900 | TANKER 1000', 'TANKER 1000 | TANKER 0900', 'ORDER'],
  ['Q2 two wordings slip, each past its own look-alikes: 3', 'traffic', 'TANKER 0900 | TANKER 1000 | HELO 0900 | HELO 1000', 'TANKER 1000 | TANKER 1100 | HELO 1000 | HELO 1100', 'TANKER 0900 > ∅ | HELO 0900 > TANKER 1100 | ∅ > HELO 1100'],
  ['Q2 where the number is not the same without it, the new order is said: 3', 'traffic', 'TANKER 0900 | TANKER 1000 | VIP', 'BUS | TANKER 1000 | TANKER 1100', 'TANKER 0900 > TANKER 1100 | VIP > BUS | ORDER'],
  // The first TANKER 0900 stood, below a HELO, and the second is let go, as it passed only TANKER 1100. Were the second the one
  // that stood, the first would have had to pass the HELO, no look-alike of it: 3 would be a story the ruling does not allow.
  ['Q2 of two equal lines the one that stood is not chosen again once the slip is settled: 4', 'traffic', 'TANKER 0900 | HELO 1000 | TANKER 0900 | TANKER 1100 | BUS 1200', 'JET 0900 | HELO 1000 | TANKER 0900 | HELO 1000 | TANKER 1100 | TANKER 1000',
    'TANKER 0900 > ∅ | BUS 1200 > TANKER 1000 | ∅ > JET 0900 | ∅ > HELO 1000'],
  ['Q2 a look-alike line slips past the one above and another is typed at the foot, no new order: 3', 'intimes', 'VL 10:00 | VL 08:00 | RU 07:00', 'VL 12:00 | VL 10:00 | RU 07:00 | VL 11:30', 'VL 08:00 > ∅ | ∅ > VL 12:00 | ∅ > VL 11:30'],
  // Q3 (D4531): in a new order the nearest time says which look-alike line became which
  ['Q3 three TANKERs ten minutes later and one of them dragged up: each its own ten minutes: 4', 'traffic', 'TANKER 0600 | TANKER 0700 | TANKER 0800 | HELO', 'HELO | TANKER 0810 | TANKER 0610 | TANKER 0710', 'TANKER 0600 > TANKER 0610 | TANKER 0700 > TANKER 0710 | TANKER 0800 > TANKER 0810 | ORDER'],
  ['Q3 a whole number kept comes before the nearest time: 3', 'traffic', 'SQ 321 0900 | SQ 322 1000 | ST', 'ST | SQ 322 1010 | SQ 355 1100', 'SQ 322 1000 > SQ 322 1010 | SQ 321 0900 > SQ 355 1100 | ORDER'],
  ['Q3 the short way round midnight: 3', 'traffic', 'T 2350 | T 2300 | S', 'S | T 2320 | T 0010', 'T 2350 > T 0010 | T 2300 > T 2320 | ORDER'],
  ['Q3 the times cannot tell: first with first: 3', 'traffic', 'TANKER 0600H | TANKER 0610H | ST', 'ST | TANKER 0710H | TANKER 0730H', 'TANKER 0600H > TANKER 0710H | TANKER 0610H > TANKER 0730H | ORDER'],
  ['Q3 the same beside a third TANKER that reads the same on both days: 3', 'traffic', 'TANKER 0600H | TANKER 0610H | TANKER 0600H | ST', 'ST | TANKER 0710H | TANKER 0730H | TANKER 0600H', 'TANKER 0600H > TANKER 0710H | TANKER 0610H > TANKER 0730H | ORDER'],
  ['Q3 the same for in-times, each ten minutes later: 3', 'intimes', 'VL 06:00 | VL 07:00 | VL 06:00 | RU 08:00', 'RU 08:00 | VL 06:10 | VL 07:10 | VL 06:00', 'VL 06:00 > VL 06:10 | VL 07:00 > VL 07:10 | ORDER'],
  ['Q3 a line retimed to the very time of another below it: 3', 'traffic', 'T 0600 | T 0700 | T 0800 | S', 'S | T 0800 | T 0710 | T 0800', 'T 0600 > T 0800 | T 0700 > T 0710 | ORDER'],
  ['Q3 a line that lost its time is the last to be matched: 4', 'traffic', 'HELO 0700 WX | HELO 0700', 'HELO | HELO 0630 | HELO 0710 WX', 'HELO 0700 WX > HELO 0710 WX | HELO 0700 > HELO 0630 | ∅ > HELO | ORDER'],
  ['Q3 a line that reads the same on both days is never said to be changed, whatever number another keeps: 3', 'traffic', 'SQ 321 0900 | SQ 321 0900 | ST', 'ST | SQ 321 0900 | SQ 321 1000 | SQ 322 0900', 'SQ 321 0900 > SQ 322 0900 | ∅ > SQ 321 1000 | ORDER'],
  ['Q3 of two equal lines the one in its place is the one that stood: 3', 'traffic', 'T 0600 | T 0620 | T 0610 | T 0600 | ST', 'ST | T 0600 | T | T 0620', 'T 0610 > T | T 0600 > ∅ | ORDER'],
  ['Q3 first with first among the lines that did not stand, where the times cannot tell: 3', 'traffic', 'TANKER 0900 | TANKER 1000 | TANKER 0800 | HELO', 'HELO | TANKER 0800 | TANKER 0930', 'TANKER 0900 > TANKER 0930 | TANKER 1000 > ∅ | ORDER'],
  ['Q3 a line with no time is further from TANKER 0900 than one three hours later: 3', 'traffic', 'TANKER 0900 | ST', 'ST | TANKER | TANKER 1200', 'TANKER 0900 > TANKER 1200 | ∅ > TANKER | ORDER'],
  ['D3283 in a new order too, of the lines left over the most alike pair: 3', 'traffic', 'HELO LOW | TANKER | VIP | ST', 'ST | VIP | TANKER WX', 'TANKER > TANKER WX | HELO LOW > ∅ | ORDER'],
  // D4471: figures and a point are a line's number only where they open it
  ['D4471 figures and a point inside a line are a frequency, no time: 4', 'traffic', 'HELO 5.540 MHZ | JET 6.630 MHZ | ST', 'ST | HELO 5.550 MHZ | JET 6.640 MHZ', 'HELO 5.540 MHZ > ∅ | JET 6.630 MHZ > ∅ | ∅ > HELO 5.550 MHZ | ∅ > JET 6.640 MHZ'],
  ['D4314 a time typed with its H is a time, whatever number stands before it: 3', 'traffic', '123.0900H TANKER | 124.1000H HELO | ST', 'ST | 123.0910H TANKER | 124.1010H HELO', '123.0900H TANKER > 123.0910H TANKER | 124.1000H HELO > 124.1010H HELO | ORDER'],
  // "exactly one" is asked of the lines left once the others are matched
  ['one in-time left for a formation is that in-time, though another of its lines reads the same on both days: 3', 'vipers', 'VIPER 101 STEP 0500 | VIPER 101 0600 | VIPER 102 0700', 'VIPER 101 0600 | VIPER 101 BRIEF 0510', 'VIPER 101 STEP 0500 > VIPER 101 BRIEF 0510 | VIPER 102 0700 > ∅ | ORDER'],
  ['the same with nothing dragged: 3', 'vipers', 'VIPER 101 0600 | VIPER 101 STEP 0500 | VIPER 102 0700', 'VIPER 101 0600 | BUS | VIPER 101 BRIEF 0510', 'VIPER 101 STEP 0500 > VIPER 101 BRIEF 0510 | VIPER 102 0700 > ∅ | ∅ > BUS'],
  ['D4531 one row for two formations saved as two rows: 2', 'intimes', 'VL 0600 RU 0700 | ST 08:00', 'VL 06:00 | RU 07:00 | ST 08:00', 'VL 0600 RU 0700 > VL 06:00 | ∅ > RU 07:00'],
] as [string, string, string, string, string][])('D4531 D4471 %s', (_name, field, was, is, asked) => {
  const at = (x: string) => {
    const list = x.split(' | '), traffic = field === 'traffic'
    return day({ waves: [{ rid: 'w', label: 'AM', night: false, intimes: traffic ? [] : list, traffic: traffic ? list : [], formations: field === 'vipers' ? vipers : field === 'crews' ? crews : [row('v', 'VL'), row('r', 'RU'), row('s', 'ST')] }] })
  }
  const told = (a: Day, b: Day, turn: boolean) => unitsOf(a, b, 2).map(({ aspect, boxes: [x] }) => aspect === 'order' ? 'ORDER'
    : (turn ? [x.to, x.from] : [x.from, x.to]).map(w => w ?? '∅').join(' > ')).sort()
  const want = asked.split(' | ').sort()
  expect(told(at(was), at(is), false)).toEqual(want)
  expect(told(at(is), at(was), true), 'backwards').toEqual(want)
})

it('D4531 an empty day note and a line with no text of its own never stop the count', () => {
  const odd = (notes: any[], traffic: any[]): any => day({ notes, waves: [{ rid: 'w', label: 'AM', night: false, intimes: [], traffic, formations: [] }] })
  const pairs: [any, any, number][] = [
    [odd([null], []), odd([{ t: 'A' }], []), 1],
    [odd([], [{ toString: 1 }, 'TANKER 0900']), odd([], ['TANKER 0910', { toString: 1 }]), 2],
    // A line that is nothing reads as a blank line, so a blank line in its place is one change, as it is stored.
    [odd([], [null, 'TANKER 0900']), odd([], ['', 'TANKER 0900']), 1],
    [odd([], [null, 'TANKER 0900']), odd([], ['', 'TANKER 0910']), 1],
  ]
  for (const [a, b, n] of pairs) {
    expect(unitsOf(a, b, 2), JSON.stringify([a, b])).toHaveLength(n)
    expect(unitsOf(b, a, 2), 'backwards').toHaveLength(n)
  }
})

it.each([
  ['HELO 5.540 MHZ', 'HELO 5.540 MHZ'], ['HELO ALT 1.500', 'HELO ALT 1.500'], ['TANKER 1.0900', 'TANKER 1.0900'], ['123.450 TOWER', '123.450 TOWER'],
  ['1.0900 TANKER', '1. TANKER'], ['  12.0900 TANKER', '12. TANKER'], ['123.0900H TANKER', '123. TANKER'], ['HELO 5.0900H', 'HELO 5.'], ['1.0900 HELO 5.540 MHZ', '1. HELO 5.540 MHZ'],
])('D4471 the words of %s', (line, words) => { expect(clocklessWords(line)).toBe(words) })

it('D4531 a list far longer than any day never runs out of room', () => {
  const at = (k: number) => 'TANKER ' + String(Math.floor(k / 60)).padStart(2, '0') + String(k % 60).padStart(2, '0')
  const was = [...Array.from({ length: 500 }, (_, i) => at(i * 2)), 'ST'], is = ['ST', ...Array.from({ length: 500 }, (_, i) => at(i * 2 + 1))]
  expect(unitsOf(crewed('traffic', was), crewed('traffic', is), 2)).toHaveLength(501)
})

it('D4531 Q1 lines each given a word in their places, with a look-alike of each typed below, are still those lines, however many', () => {
  const seq = (k: number, f: (i: number) => string) => Array.from({ length: k }, (_, i) => f(i))
  // k lines have words added, and a look-alike of each is typed at the foot
  const said = (k: number) => {
    const was = [...seq(k, i => `K${i} 0600`), 'ST'], is = [...seq(k, i => `K${i} 0600 WX`), 'ST', ...seq(k, i => `K${i} 2200`)]
    const there = unitsOf(crewed('traffic', was), crewed('traffic', is), 2), back = unitsOf(crewed('traffic', is), crewed('traffic', was), 2)
    expect(back).toHaveLength(there.length)
    return [there.length, there.some(u => u.aspect === 'order')]
  }
  expect(said(6)).toEqual([12, false])
  // CHANGED 24 Dec 26 (the mend). It used to expect [15, true]: at most six wordings were asked about, so of seven the retimed
  // lines and a new order were said. It now expects 14 and no new order. Allowed by D4530 (his Q1), which knows no limit.
  expect(said(7)).toEqual([14, false])
  expect(said(11)).toEqual([22, false])
  // CHANGED 24 Dec 26 (the narrow rule). It used to expect [25, true] for twelve: the work was limited, so of twelve the retimed
  // lines and a new order were said. It now expects 24 and no new order, and the same of forty: D4530's rule is asked of the whole
  // list in one table and has no limit.
  expect(said(12)).toEqual([24, false])
  expect(said(40)).toEqual([80, false])
  // a wording counts only where lines of it are left on both days: every line reworded and one look-alike typed is one wording
  const was = [...seq(8, i => `K${i} 0600`), 'ST'], is = [...seq(8, i => `K${i} 0600 WX`), 'ST', 'K0 2200']
  expect(unitsOf(crewed('traffic', was), crewed('traffic', is), 2).map(u => u.aspect)).toEqual(Array(9).fill('line'))
})

/* Each line also names a formation, and the one typed again names the first line's. The rule (Q1, D4531) is asked before the
   formations are, so the first line is still the line given a word. */
it('D4531 Q1 twelve in-times each given a word, and one of them typed again at the foot, are thirteen changes and no new order', () => {
  const names = [...'ABCDEFGHIJKL'].map(x => x + 'Q'), rows = names.map(cs => row('of ' + cs, cs))
  const at = (i: number) => String(5 + Math.floor(i / 6)).padStart(2, '0') + (i % 6) + '0'
  const was = names.map((cs, i) => `${cs} IN TIME ${at(i)}`), is = [...was.map(x => x + ' WX'), 'AQ IN TIME 2300']
  const changed: Changed[] = [...was.map((x): Changed => [x, x + ' WX']), [null, 'AQ IN TIME 2300']]
  expect(lines(crewed('intimes', was, rows), crewed('intimes', is, rows))).toEqual(waveText('it', was, is, false, changed))
  expect(lines(crewed('intimes', is, rows), crewed('intimes', was, rows)), 'backwards').toEqual(waveText('it', is, was, false, turned(changed)))
})

/* Twelve wordings of five lines each, every line given a word, and one of each wording typed again. The rule (Q1, D4531)
   is one table with no limit: a few milliseconds a count. */
it('D4531 a long list with every line given a word is counted in a third of a second at most, both ways: 61 and 72 lines', () => {
  const clock = (t: number) => String(Math.floor(t / 60)).padStart(2, '0') + String(t % 60).padStart(2, '0')
  const old = Array.from({ length: 60 }, (_, i) => ({ name: 'SQ' + 'ABCDEFGHIJKL'[Math.floor(i / 5)], time: 300 + 2 * i }))
  const was = [...old.map(x => `${x.name} ${clock(x.time)}`), 'BUS 2359']
  const is = [...old.map(x => `${x.name} ${clock(x.time)} WX`), 'BUS 2359', ...old.filter((_, i) => i % 5 === 0).map(x => `${x.name} ${clock(x.time + 700)}`)]
  const [a, b] = [crewed('traffic', was), crewed('traffic', is)]
  for (const [x, y] of [[a, b], [b, a]]) {
    const from = performance.now(), said = unitsOf(x, y, 2)
    // CHANGED 24 Dec 26 (the narrow rule). It used to allow 1,000 ms and expect 73 lines, which held a new order nobody made: the
    // limit's answer. It now expects 72 (60 lines given a word, 12 typed, no new order) and allows 300 ms. D4530: the rule is one
    // table and has no limit.
    expect(performance.now() - from).toBeLessThan(300)
    expect(said).toHaveLength(72)
    expect(said.some(u => u.aspect === 'order')).toBe(false)
  }
})

/* D4531 (24 Dec 26): WORDS ADDED. A list that only had words added to lines and lines typed, or only words taken off and
   lines deleted, is read where it stands: each line given words is still that line. Anything else in the list moved, retimed
   or swapped, and the two tests decide for the whole list. Lines typed over (1B) and typed again (2A) are in the table after
   this one. Each row: the day before, the day after, and every line said,
   read both ways round. The number at the end of a title is worked out from the row of D4531 by hand. */
it.each([
  // his own second example ("A"): words added to more than one line at once
  ['Q1 words added to two lines at once, and one line typed: 3', 'intimes', 'VL 06:00 | RU 07:00', 'VL 06:00 WX | RU 07:00 WX | VL 07:30',
    'RU 07:00 > RU 07:00 WX | VL 06:00 > VL 06:00 WX | ∅ > VL 07:30'],
  ['Q1 the mirror: words taken off a line and another line deleted: 2', 'intimes', 'VL 06:00 WX | RU 07:00 | VL 07:30', 'VL 06:00 | RU 07:00',
    'VL 06:00 WX > VL 06:00 | VL 07:30 > ∅'],
  ['Q1 nothing stands between the line given a word and the one typed: 2', 'intimes', 'VL 06:00', 'VL 06:00 WX | VL 07:30',
    'VL 06:00 > VL 06:00 WX | ∅ > VL 07:30'],
  // the row's own examples of what the rule is not
  ['Q1 out: a whole-wave line moved to the top, VL and RU each taking the next time: 4', 'intimes', 'VL 06:00 | RU 06:30 | 07:00', '06:00 | VL 06:30 | RU 07:00',
    '07:00 > 06:00 | RU 06:30 > RU 07:00 | VL 06:00 > VL 06:30 | ORDER'],
  ['Q1 out: the same in the full wording: 4', 'intimes', '0600H: FIRST WAVE VL IN TIME + WX/NOTAMS | 0630H: FIRST WAVE RU IN TIME + WX/NOTAMS | 0700H: FIRST WAVE IN TIME + WX/NOTAMS', '0600H: FIRST WAVE IN TIME + WX/NOTAMS | 0630H: FIRST WAVE VL IN TIME + WX/NOTAMS | 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS',
    '0600H: FIRST WAVE VL IN TIME + WX/NOTAMS > 0630H: FIRST WAVE VL IN TIME + WX/NOTAMS | 0630H: FIRST WAVE RU IN TIME + WX/NOTAMS > 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS | 0700H: FIRST WAVE IN TIME + WX/NOTAMS > 0600H: FIRST WAVE IN TIME + WX/NOTAMS | ORDER'],
  // the two costs told to him
  ['Q1 out: with RU also retimed the two tests decide, the cost told to him: 4', 'intimes', 'VL 06:00 | RU 07:00', 'VL 06:00 WX | RU 07:10 | VL 07:30',
    'RU 07:00 > RU 07:10 | VL 06:00 > VL 07:30 | ∅ > VL 06:00 WX | ORDER'],
  ['Q1 out: a remark moved between three in-times of one formation, the cost told to him: 4', 'intimes', 'VL 06:00 WX | VL 07:00 | VL 08:00 | ST 09:00', 'VL 06:00 | VL 07:00 WX | VL 08:00 WX | ST 09:00',
    'VL 06:00 WX > VL 07:00 WX | VL 07:00 > VL 06:00 | VL 08:00 > VL 08:00 WX | ORDER'],
  // CHANGED 24 Dec 26 (D4531, his 2A). It used to expect "VL 06:00 WX added" and a new order: the line typed again exactly was the
  // old line, moved past RU. It now expects the line given WX and one line added, and no new order: his 2A.
  ['Q1 a line given words and typed again exactly below another line is the line given words and one added (2A): 2', 'intimes', 'VL 06:00 | RU 07:00', 'VL 06:00 WX | RU 07:00 | VL 06:00',
    'VL 06:00 > VL 06:00 WX | ∅ > VL 06:00'],
  ['Q1 out: where it would part two lines that read the same, the two tests decide: 2', 'intimes', 'VL 06:00 | VL 06:00 WX', 'VL 06:00 WX | VL 06:00 WX HOLD',
    'VL 06:00 > VL 06:00 WX HOLD | ORDER'],
  // words only added: a word standing twice counts twice, and the words keep their order
  ['Q1 out: a word the line already says, typed over another word, is a word changed: 3', 'intimes', '0830H: FIRST WAVE RU IN TIME + WX/NOTAMS HOLD | 0900H: FIRST WAVE VL IN TIME + WX/NOTAMS', '0830H: FIRST WAVE RU IN TIME + WX/NOTAMS WX | 0900H: FIRST WAVE VL IN TIME + WX/NOTAMS | 0930H: FIRST WAVE RU IN TIME + WX/NOTAMS HOLD',
    '0830H: FIRST WAVE RU IN TIME + WX/NOTAMS HOLD > 0930H: FIRST WAVE RU IN TIME + WX/NOTAMS HOLD | ∅ > 0830H: FIRST WAVE RU IN TIME + WX/NOTAMS WX | ORDER'],
  ['Q1 out: 1 X VIPER 1 and 1 X VIPER 2 exchange times, the 1 standing twice: 3', 'traffic', '1 X VIPER 1 / FL240 / 1300H - 1400H | 1 X VIPER 2 / FL240 / 1400H - 1500H', '1 X VIPER 2 / FL240 / 1300H - 1400H | 1 X VIPER 1 / FL240 / 1400H - 1500H',
    '1 X VIPER 1 / FL240 / 1300H - 1400H > 1 X VIPER 1 / FL240 / 1400H - 1500H | 1 X VIPER 2 / FL240 / 1400H - 1500H > 1 X VIPER 2 / FL240 / 1300H - 1400H | ORDER'],
  ['Q1 out: a word standing twice counts twice: the second 1 typed over, and the old line typed again: 3', 'traffic', '1 X VIPER 1 0900 | HELO 1000', '1 X VIPER HOLD 0900 | HELO 1000 | 1 X VIPER 1 1100',
    '1 X VIPER 1 0900 > 1 X VIPER 1 1100 | ∅ > 1 X VIPER HOLD 0900 | ORDER'],
  ['Q1 out: the same words in another order are not words added: 3', 'traffic', '1 X F16 / 2 X G550 0900H | 2 X F16 / 1 X G550 1000H', '2 X F16 / 1 X G550 0900H | 1 X F16 / 2 X G550 1000H',
    '1 X F16 / 2 X G550 0900H > 1 X F16 / 2 X G550 1000H | 2 X F16 / 1 X G550 1000H > 2 X F16 / 1 X G550 0900H | ORDER'],
  ['Q1 out: an end time typed on a line is a time changed, so the two tests decide: 3', 'traffic', 'HELO 0900H | TANKER 1000H', 'HELO 0900H - 0930H | TANKER 1000H | HELO 1100H',
    'HELO 0900H > HELO 1100H | ∅ > HELO 0900H - 0930H | ORDER'],
  // which line is the old one, where there is a choice
  ['Q1 two lines at its time, each with all its words: the more alike is the old line: 2', 'intimes', 'VL 06:00 | RU 07:00', 'VL 06:00 HOLD FOR TANKER | VL 06:00 WX | RU 07:00',
    'VL 06:00 > VL 06:00 WX | ∅ > VL 06:00 HOLD FOR TANKER'],
  ['Q1 two as alike: the earlier is the old line: 2', 'intimes', 'VL 06:00 | RU 07:00', 'VL 06:00 WX | VL 06:00 OK | RU 07:00',
    'VL 06:00 > VL 06:00 WX | ∅ > VL 06:00 OK'],
  ['Q1 a look-alike typed right under the line given a long remark is the new line: 2', 'intimes', '0600H: FIRST WAVE VL IN TIME + WX/NOTAMS | 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS', '0600H: FIRST WAVE VL IN TIME + WX/NOTAMS HOLD FOR TANKER | 0730H: FIRST WAVE VL IN TIME + WX/NOTAMS | 0700H: FIRST WAVE RU IN TIME + WX/NOTAMS',
    '0600H: FIRST WAVE VL IN TIME + WX/NOTAMS > 0600H: FIRST WAVE VL IN TIME + WX/NOTAMS HOLD FOR TANKER | ∅ > 0730H: FIRST WAVE VL IN TIME + WX/NOTAMS'],
  ['Q1 only a mark changed where the line stands, and a look-alike typed below: 2', 'traffic', 'TANKER / 0900 | HELO 1000', 'TANKER 0900 | HELO 1000 | TANKER / 1100',
    'TANKER / 0900 > TANKER 0900 | ∅ > TANKER / 1100'],
  // a figure in one of the wave's own callsigns is no clock time
  ['VIPER 101 and VIPER 102 exchange times: 3', 'vipers', 'VIPER 101 0600 | VIPER 102 0700', 'VIPER 102 0600 | VIPER 101 0700',
    'VIPER 101 0600 > VIPER 101 0700 | VIPER 102 0700 > VIPER 102 0600 | ORDER'],
  ['the same as the In-time box saves them, a colon in the callsign: 3', 'vipers', 'VIPER 01:01 06:00 | VIPER 01:02 07:00', 'VIPER 01:02 06:00 | VIPER 01:01 07:00',
    'VIPER 01:01 06:00 > VIPER 01:01 07:00 | VIPER 01:02 07:00 > VIPER 01:02 06:00 | ORDER'],
  ['the same in the full wording: 3', 'vipers', '0600H: FIRST WAVE VIPER 101 IN TIME + WX/NOTAMS | 0700H: FIRST WAVE VIPER 102 IN TIME + WX/NOTAMS', '0600H: FIRST WAVE VIPER 102 IN TIME + WX/NOTAMS | 0700H: FIRST WAVE VIPER 101 IN TIME + WX/NOTAMS',
    '0600H: FIRST WAVE VIPER 101 IN TIME + WX/NOTAMS > 0700H: FIRST WAVE VIPER 101 IN TIME + WX/NOTAMS | 0700H: FIRST WAVE VIPER 102 IN TIME + WX/NOTAMS > 0600H: FIRST WAVE VIPER 102 IN TIME + WX/NOTAMS | ORDER'],
  ['the same typed in small letters: 3', 'vipers', 'viper 101 0600 | viper 102 0700', 'viper 102 0600 | viper 101 0700',
    'viper 101 0600 > viper 101 0700 | viper 102 0700 > viper 102 0600 | ORDER'],
  ['the wave\'s own callsign in a traffic line: 3', 'viper traffic', 'VIPER 101 0900 | VIPER 102 1000', 'VIPER 102 0900 | VIPER 101 1000',
    'VIPER 101 0900 > VIPER 101 1000 | VIPER 102 1000 > VIPER 102 0900 | ORDER'],
  // A LIMIT, held so that it is seen when it moves: a number that is no callsign of the wave is still read as a clock time.
  // A person says 3 (two lines exchanged their times); 321 and 322 read as 03:21 and 03:22, so the two lines are look-alikes
  // that kept their order and changed their times.
  ['a limit: SQ 321 and SQ 322, no callsigns of the wave, exchange times: 2', 'traffic', 'SQ 321 0900 | SQ 322 1000', 'SQ 322 0900 | SQ 321 1000',
    'SQ 321 0900 > SQ 322 0900 | SQ 322 1000 > SQ 321 1000'],
] as [string, string, string, string, string][])('D4531 %s', (name, field, was, is, asked) => {
  const at = (x: string) => {
    const list = x.split(' | '), traffic = field.endsWith('traffic')
    return day({ waves: [{ rid: 'w', label: 'AM', night: false, intimes: traffic ? [] : list, traffic: traffic ? list : [], formations: field.startsWith('viper') ? vipers : [row('v', 'VL'), row('r', 'RU'), row('s', 'ST')] }] })
  }
  const told = (a: Day, b: Day, turn: boolean) => unitsOf(a, b, 2).map(({ aspect, boxes: [x] }) => aspect === 'order' ? 'ORDER'
    : (turn ? [x.to, x.from] : [x.from, x.to]).map(w => w ?? '∅').join(' > ')).sort()
  const want = asked.split(' | ').sort()
  expect(want).toHaveLength(+name.slice(name.lastIndexOf(' ') + 1))
  expect(told(at(was), at(is), false)).toEqual(want)
  expect(told(at(is), at(was), true), 'backwards').toEqual(want)
})

it('D4531 a figure in one of the wave\'s own callsigns is no clock time, for this matching only', () => {
  const names = ['VIPER 101', 'VIPER 01:01', 'VL']
  expect(lineWords('VIPER 101 0600', names)).toEqual({ words: 'VIPER 101', times: [360] })
  expect(lineWords('VIPER 01:01 06:00', names)).toEqual({ words: 'VIPER 01:01', times: [360] })
  expect(lineWords('0600H: FIRST WAVE viper 101 IN TIME + WX/NOTAMS', names).times).toEqual([360])
  // only where the callsign stands whole: VIPER 1010 is another name, and its figures are a clock time as before
  expect(lineWords('VIPER 1010 0600', names).times).toEqual([610, 360])
  expect(lineWords('HOTEL 1030 0600', ['EL 1030']).times).toEqual([630, 360])
  // without the wave's callsigns the line reads as it always did
  expect(lineWords('VIPER 101 0600').times).toEqual([61, 360])
  expect(lineWords('VIPER 101 0600', [])).toEqual(lineWords('VIPER 101 0600'))
})

it('D4531 a callsign is known from either day: the formations renamed, the in-times still exchange their times: 3 both ways', () => {
  const at = (list: string[], formations: unknown[]) => day({ waves: [{ rid: 'w', label: 'AM', night: false, intimes: list, traffic: [], formations }] })
  const a = at(['VIPER 101 0600', 'VIPER 102 0700'], vipers), b = at(['VIPER 102 0600', 'VIPER 101 0700'], [row('a', 'COBRA 1'), row('b', 'COBRA 2')])
  // the in-time box's own changes: two lines retimed and the new order
  const ofLines = (x: Day, y: Day) => unitsOf(x, y, 2).filter(u => u.boxes[0].addr.startsWith('it:')).length
  expect(ofLines(a, b)).toBe(3)
  expect(ofLines(b, a)).toBe(3)
})

it('D4531 Q1 has no limit: a hundred lines each given a word and the first typed again are 101 changes and no new order, both ways', () => {
  const clock = (t: number) => String(Math.floor(t / 60)).padStart(2, '0') + String(t % 60).padStart(2, '0')
  const was = Array.from({ length: 100 }, (_, i) => `K${i} ${clock(300 + 2 * i)}`), is = [...was.map(x => x + ' WX'), 'K0 2300']
  const [a, b] = [crewed('traffic', was), crewed('traffic', is)]
  for (const [x, y] of [[a, b], [b, a]]) {
    const from = performance.now(), said = unitsOf(x, y, 2)
    expect(performance.now() - from).toBeLessThan(300)
    expect(said).toHaveLength(101)
    expect(said.some(u => u.aspect === 'order')).toBe(false)
  }
})

/* Q2 asks its walk with no limit of its own (D4531). The most it can be asked: every line a look-alike of one wording,
   all retimed, as many again typed, and one line that stood dragged up past some of them. */
it('D4531 Q2 has no limit: fifty look-alikes retimed, fifty more typed and one line dragged are counted in a third of a second at most', () => {
  const clock = (t: number) => String(Math.floor(t / 60)).padStart(2, '0') + String(t % 60).padStart(2, '0')
  const tanker = (i: number, add = 0) => `TANKER ${clock(300 + 3 * i + add)}`, seq = (k: number, f: (i: number) => string) => Array.from({ length: k }, (_, i) => f(i))
  const was = [...seq(25, i => tanker(i)), 'ST', ...seq(25, i => tanker(25 + i))], is = [...seq(12, i => tanker(i, 1)), 'ST', ...seq(88, i => tanker(25 + i, 1))]
  const [a, b] = [crewed('traffic', was), crewed('traffic', is)]
  for (const [x, y] of [[a, b], [b, a]]) {
    const from = performance.now(), said = unitsOf(x, y, 2)
    expect(performance.now() - from).toBeLessThan(300)
    // the longer day has 101 lines, of which only ST stood: 100 lines retimed or typed, and the new order
    expect(said).toHaveLength(101)
  }
})

/* D4531 (his 1B, 2A and 3A, 24 Dec 26). Each number is worked from the ruling's row by hand, both ways round: the earlier
   day on the left. Q1 is asked first of the whole list: it kept its order and nothing was done to it but words added to
   lines, lines typed over where they stand that are like nothing on the other day (1B), and lines typed; a line given
   words may leave its old words to a line typed below it (2A). Where it does not hold, the two tests decide as before. */
const mixed = ['VL', 'RU', 'ST', 'VIPER 101', 'VIPER 102', 'VIPER 1'].map(cs => row('of ' + cs, cs))
const KC = '1 X KC135 / D15HOH / FL240 / 0900H - 1000H', AH = '2 X AH64 / D12 / 500 FT / 1000H - 1100H', G5 = '1 X G550 / D15HOH / FL240 / 1300H - 1715H'
const WAVE = '06:00H: IN TIME + WX/NOTAMS', FULL = (clock: string, cs: string) => `${clock}H: FIRST WAVE ${cs} IN TIME + WX/NOTAMS`
it.each([
  // 1B: a line typed over where it stands, with nothing like it on the other day, is one changed line and leaves Q1 on
  ['1B his example: a word on one line, two typed over where they stand, one typed: 4', 'traffic', 'TANKER 0900 | HELO 500 FT 1000 | JET FL240 1100',
    'TANKER 0900 WX | HELO 600 FT 1000 | JET FL250 1100 | TANKER 1200', 'TANKER 0900 > TANKER 0900 WX | HELO 500 FT 1000 > HELO 600 FT 1000 | JET FL240 1100 > JET FL250 1100 | ∅ > TANKER 1200'],
  ['1B the same as the app words traffic: 4', 'traffic', `${KC} | ${AH} | ${G5}`,
    `${KC} / WX | 2 X AH64 / D12 / 600 FT / 1000H - 1100H | 1 X G550 / D15HOH / FL250 / 1300H - 1715H | 1 X KC135 / D15HOH / FL240 / 1200H - 1300H`,
    `${KC} > ${KC} / WX | ${AH} > 2 X AH64 / D12 / 600 FT / 1000H - 1100H | ${G5} > 1 X G550 / D15HOH / FL250 / 1300H - 1715H | ∅ > 1 X KC135 / D15HOH / FL240 / 1200H - 1300H`],
  ['1B told to him: typed over by a look-alike of another line, it is still one changed line: 2', 'traffic', 'TANKER 0900 | JET 1100', 'TANKER 0900 WX | TANKER 1200', 'TANKER 0900 > TANKER 0900 WX | JET 1100 > TANKER 1200'],
  ['1B an in-time typed over in the full wording, a word on another, one typed: 3', 'crews', `${FULL('06:00', 'VL')} | ${FULL('07:00', 'RU')} | ${FULL('08:00', 'ST')}`,
    `${FULL('06:00', 'VL')} HOLD | ${FULL('07:10', 'BM')} | ${FULL('08:00', 'ST')} | ${FULL('08:30', 'VL')}`,
    `${FULL('06:00', 'VL')} > ${FULL('06:00', 'VL')} HOLD | ${FULL('07:00', 'RU')} > ${FULL('07:10', 'BM')} | ∅ > ${FULL('08:30', 'VL')}`],
  ['1B a line with no clock time typed over, and an empty line filled: 3', 'traffic', 'VIP | TANKER 0900 | ', 'BUS LATE | TANKER 0900 WX | HELO 1000', 'VIP > BUS LATE | TANKER 0900 > TANKER 0900 WX |  > HELO 1000'],
  // 1B stays out: the line typed over is like a line of the other day, so the two tests decide, as they did
  ['1B out: a line only retimed where it stands is that line: 4', 'traffic', 'TANKER 0900 | HELO 1000', 'TANKER 0900 WX | HELO 1010 | TANKER 1200', 'HELO 1000 > HELO 1010 | TANKER 0900 > TANKER 1200 | ∅ > TANKER 0900 WX | ORDER'],
  ['1B out: the line typed over has a look-alike on the other day: 4', 'traffic', 'TANKER 0900 | TANKER 1000 | HELO 1100', 'TANKER 0900 WX | JET 1000 | HELO 1100 | TANKER 1200',
    'TANKER 0900 > TANKER 0900 WX | TANKER 1000 > TANKER 1200 | ∅ > JET 1000 | ORDER'],
  ['1B out: an in-time typed over while another line names its formation: 3', 'crews', 'VL STEP 06:00 | RU 07:00', 'BM BRIEF 06:10 | RU 07:00 | VL BRIEF 07:30', 'VL STEP 06:00 > VL BRIEF 07:30 | ∅ > BM BRIEF 06:10 | ORDER'],
  ['1B out: two in-times exchanged and reworded are known by their formations: 3', 'intimes', 'VL 06:00 | RU 07:00', 'RU BRIEF 06:00 | VL BRIEF 07:00', 'VL 06:00 > VL BRIEF 07:00 | RU 07:00 > RU BRIEF 06:00 | ORDER'],
  // 2A: a line given words, its old words typed again exactly below it, is the line given words and one line added
  ['2A the "+ In-time" button after a remark on the whole-wave line, RU between: 2, no new order', 'intimes', `${WAVE} | ${FULL('07:00', 'RU')}`, `${WAVE} HOLD FOR TANKER | ${FULL('07:00', 'RU')} | ${WAVE}`,
    `${WAVE} > ${WAVE} HOLD FOR TANKER | ∅ > ${WAVE}`],
  ['2A nothing between: the old line stood and the new one is above it, the fewest changes: 1', 'traffic', 'TANKER 0900', 'TANKER 0900 WX | TANKER 0900', '∅ > TANKER 0900 WX'],
  ['2A three lines given TBC, the first typed again: 4', 'traffic', 'TANKER 0900 | HELO 1000 | JET 1100', 'TANKER 0900 TBC | HELO 1000 TBC | JET 1100 TBC | TANKER 0900',
    'TANKER 0900 > TANKER 0900 TBC | HELO 1000 > HELO 1000 TBC | JET 1100 > JET 1100 TBC | ∅ > TANKER 0900'],
  ['2A three given TBC, the first two typed again: 5, where the two tests alone would say 4', 'traffic', 'TANKER 0900 | HELO 1000 | JET 1100', 'TANKER 0900 TBC | HELO 1000 TBC | JET 1100 TBC | TANKER 0900 | HELO 1000',
    'TANKER 0900 > TANKER 0900 TBC | HELO 1000 > HELO 1000 TBC | JET 1100 > JET 1100 TBC | ∅ > TANKER 0900 | ∅ > HELO 1000'],
  // 2A is asked only where a line was typed again below the line given words: lines that read the same are otherwise the same line
  ['2A not asked: a line deleted above, two lines typed with words below their look-alikes: 3', 'traffic', 'BUS 0800 | TANKER 0900 | HELO 1000', 'TANKER 0900 | HELO 1000 | TANKER 0900 WX | HELO 1000 WX',
    'BUS 0800 > ∅ | ∅ > TANKER 0900 WX | ∅ > HELO 1000 WX'],
  ['2A not asked: the copy stands above the line that would be given words: 2', 'intimes', 'VL 06:00 | VL 06:00 WX', 'VL 06:00 WX | VL 06:00 WX HOLD', 'VL 06:00 > VL 06:00 WX HOLD | ORDER'],
  ['2A not asked: the line that reads the same stands above, so it is the old line dragged up and a line typed at the foot: 2', 'intimes', 'RU 07:00 | VL 06:00', 'VL 06:00 | RU 07:00 | VL 06:00 WX', '∅ > VL 06:00 WX | ORDER'],
  ['2A not asked: a line given the very words the line above left, nobody typed them again: 2', 'traffic', 'TANKER 0900 WX | TANKER 0900', 'TANKER 0900 WX HOLD | TANKER 0900 WX | BUS', 'TANKER 0900 > BUS | ∅ > TANKER 0900 WX HOLD'],
  ['2A not asked: a clock typed another way is no word added, so the line typed again below is the old line: 2', 'traffic', 'TANKER 0900 | HELO 1000', 'TANKER 09:00 | HELO 1000 | TANKER 0900', '∅ > TANKER 09:00 | ORDER'],
  ['a line given a word may read like another where the later day has one to spare: 2', 'traffic', 'TANKER 0900 WX | TANKER 0900', 'TANKER 0900 WX | TANKER 0900 WX | TANKER 1000', 'TANKER 0900 > TANKER 0900 WX | ∅ > TANKER 1000'],
  // 1B and 2A on one list
  ['1B and 2A never meet on a copy: ST 0600 WX typed above ST 0600 and SQ 322 gone, the line that reads the same stood: 2', 'intimes', 'ST 0600 | SQ 322 0930', 'ST 0600 WX | ST 0600', 'SQ 322 0930 > ∅ | ∅ > ST 0600 WX'],
  ['the same with two of each: old words never count as typed over a line, so the tests decide: 3', 'traffic', 'TANKER 0900 WX | BUS | TANKER 0900 WX | BUS', 'TANKER 0900 WX HOLD | TANKER 0900 WX | TANKER 0900 WX HOLD | TANKER 0900 WX',
    'BUS > TANKER 0900 WX HOLD | BUS > ∅ | ∅ > TANKER 0900 WX HOLD'],
  ['two lines given a word into the words a third line left: nobody typed them again, so the tests decide: 3', 'traffic', 'TANKER 0900 | TANKER 0900 WX | TANKER 0900', 'TANKER 0900 WX | TANKER 0900 WX HOLD | TANKER 0900 WX | BUS',
    'TANKER 0900 > BUS | TANKER 0900 > TANKER 0900 WX | ∅ > TANKER 0900 WX HOLD'],
  ['1B beside equal copies: JET typed over by a second TANKER 0650, TANKER given WX: 2', 'traffic', 'JET 0640 | TANKER 0650 | TANKER', 'TANKER 0650 | TANKER 0650 | TANKER WX', 'JET 0640 > TANKER 0650 | TANKER > TANKER WX'],
  ['1B and 2A: the replan with the first line typed again as it was: 4', 'traffic', 'TANKER 0900 | HELO 500 FT 1000 | JET FL240 1100', 'TANKER 0900 WX | HELO 600 FT 1000 | JET FL250 1100 | TANKER 0900',
    'TANKER 0900 > TANKER 0900 WX | HELO 500 FT 1000 > HELO 600 FT 1000 | JET FL240 1100 > JET FL250 1100 | ∅ > TANKER 0900'],
  ['1B and 2A: TBC on three, BUS typed over by CAR, the first typed again: 5', 'traffic', 'TANKER 0900 | HELO 1000 | JET 1100 | BUS 1200', 'TANKER 0900 TBC | HELO 1000 TBC | JET 1100 TBC | CAR 1200 | TANKER 0900',
    'TANKER 0900 > TANKER 0900 TBC | HELO 1000 > HELO 1000 TBC | JET 1100 > JET 1100 TBC | BUS 1200 > CAR 1200 | ∅ > TANKER 0900'],
  // a callsign's figures are no clock time, however the app keeps them
  ['a letter after a callsign is not its clock\'s: VIPER 101 L and VIPER 102 L exchange their times: 3', 'vipers traffic', 'VIPER 101 L 0900 | VIPER 102 L 1000', 'VIPER 102 L 0900 | VIPER 101 L 1000',
    'VIPER 101 L 0900 > VIPER 101 L 1000 | VIPER 102 L 1000 > VIPER 102 L 0900 | ORDER'],
  ['the same with H/O: 3', 'vipers traffic', 'VIPER 101 H/O 0900 | VIPER 102 H/O 1000', 'VIPER 102 H/O 0900 | VIPER 101 H/O 1000', 'VIPER 101 H/O 0900 > VIPER 101 H/O 1000 | VIPER 102 H/O 1000 > VIPER 102 H/O 0900 | ORDER'],
  ['the same as the In-time box saves it: 3', 'vipers', 'VIPER 01:01 H/O 09:00 | VIPER 01:02 H/O 10:00', 'VIPER 01:02 H/O 09:00 | VIPER 01:01 H/O 10:00',
    'VIPER 01:01 H/O 09:00 > VIPER 01:01 H/O 10:00 | VIPER 01:02 H/O 10:00 > VIPER 01:02 H/O 09:00 | ORDER'],
  ['saved callsigns name their formations: two in-times change places, a word added to each: 3', 'vipers', `${FULL('06:00', 'VIPER 01:01')} | ${FULL('07:00', 'VIPER 01:02')}`,
    `${FULL('06:10', 'VIPER 01:02')} + KIT | ${FULL('07:10', 'VIPER 01:01')} + KIT`,
    `${FULL('06:00', 'VIPER 01:01')} > ${FULL('07:10', 'VIPER 01:01')} + KIT | ${FULL('07:00', 'VIPER 01:02')} > ${FULL('06:10', 'VIPER 01:02')} + KIT | ORDER`],
  ['saved VIPERs retimed and given a word under a dragged RU: 3', 'mixed', 'VIPER 01:01 06:00 | VIPER 01:02 07:00 | RU 08:00', 'RU 08:00 | VIPER 01:01 06:10 LATE | VIPER 01:02 07:10 LATE',
    'VIPER 01:01 06:00 > VIPER 01:01 06:10 LATE | VIPER 01:02 07:00 > VIPER 01:02 07:10 LATE | ORDER'],
  ['the times are read with the callsigns: a callsign typed on the whole-wave line is words added: 2', 'mixed', '06:00 | RU 07:00', 'VIPER 101 06:00 | RU 07:00 | 06:30', '06:00 > VIPER 101 06:00 | ∅ > 06:30'],
  ['the same as the box saves it: 2', 'mixed', '06:00 | RU 07:00', 'VIPER 01:01 06:00 | RU 07:00 | 06:30', '06:00 > VIPER 01:01 06:00 | ∅ > 06:30'],
  // a number with a comma or a point in it, or a range, is one word
  ['500 FT made 1,500 FT is a number changed, no word added, and the old line typed below at another time is the old line: 3', 'traffic', 'HELO 500 FT 0900H | TANKER 1000H', 'HELO 1,500 FT 0900H | TANKER 1000H | HELO 500 FT 1100H',
    'HELO 500 FT 0900H > HELO 500 FT 1100H | ∅ > HELO 1,500 FT 0900H | ORDER'],
  ['5 MHZ made 5.5 MHZ: 3', 'traffic', 'HELO 5 MHZ 0900H | TANKER 1000H', 'HELO 5.5 MHZ 0900H | TANKER 1000H | HELO 5 MHZ 1100H', 'HELO 5 MHZ 0900H > HELO 5 MHZ 1100H | ∅ > HELO 5.5 MHZ 0900H | ORDER'],
  ['FL240 made FL240-260: 3', 'traffic', 'JET FL240 0900H | TANKER 1000H', 'JET FL240-260 0900H | TANKER 1000H | JET FL240 1100H', 'JET FL240 0900H > JET FL240 1100H | ∅ > JET FL240-260 0900H | ORDER'],
  ['FL240 made FL240 - 260, typed with spaces: 3', 'traffic', 'JET FL240 0900H | TANKER 1000H', 'JET FL240 - 260 0900H | TANKER 1000H | JET FL240 1100H', 'JET FL240 0900H > JET FL240 1100H | ∅ > JET FL240 - 260 0900H | ORDER'],
  ['500 FT made 500-1000 FT: 3', 'traffic', 'HELO 500 FT 0900H | TANKER 1000H', 'HELO 500-1000 FT 0900H | TANKER 1000H | HELO 500 FT 1100H', 'HELO 500 FT 0900H > HELO 500 FT 1100H | ∅ > HELO 500-1000 FT 0900H | ORDER'],
  ['a number changed where the line stands, nothing like it elsewhere, is one changed line (1B): 3', 'traffic', 'HELO 500 FT 0900H | TANKER 1000H', 'HELO 1,500 FT 0900H | TANKER 1000H WX | TANKER 1100H',
    'HELO 500 FT 0900H > HELO 1,500 FT 0900H | TANKER 1000H > TANKER 1000H WX | ∅ > TANKER 1100H'],
  ['a word added after a number with a comma is a word added: 2', 'traffic', 'HELO 1,500 FT 0900H | TANKER 1000H', 'HELO 1,500 FT 0900H WX | TANKER 1000H | HELO 1,500 FT 1100H',
    'HELO 1,500 FT 0900H > HELO 1,500 FT 0900H WX | ∅ > HELO 1,500 FT 1100H'],
  // Q1 on two lists of equal length
  ['Q1 on two lists of equal length: each line given a word where it stands: 2', 'intimes', 'VL 06:00 | VL 07:00 WX', 'VL 06:00 WX | VL 07:00 WX HOLD', 'VL 06:00 > VL 06:00 WX | VL 07:00 WX > VL 07:00 WX HOLD'],
] as [string, string, string, string, string][])('D4531 %s', (_name, field, was, is, asked) => {
  const at = (x: string) => {
    const list = x.split(' | '), traffic = field.endsWith('traffic')
    const formations = field.startsWith('vipers') ? vipers : field === 'crews' ? crews : field === 'mixed' ? mixed : [row('v', 'VL'), row('r', 'RU'), row('s', 'ST')]
    return day({ waves: [{ rid: 'w', label: 'AM', night: false, intimes: traffic ? [] : list, traffic: traffic ? list : [], formations }] })
  }
  const told = (a: Day, b: Day, turn: boolean) => unitsOf(a, b, 2).map(({ aspect, boxes: [x] }) => aspect === 'order' ? 'ORDER'
    : (turn ? [x.to, x.from] : [x.from, x.to]).map(w => w ?? '∅').join(' > ')).sort()
  const want = asked.split(' | ').sort()
  expect(told(at(was), at(is), false)).toEqual(want)
  expect(told(at(is), at(was), true), 'backwards').toEqual(want)
})

/* D4532 (24 Dec 26, "finish and freeze"): the two faults the last readers of the mend found, and the ranges no row held. Each
   number is worked from the row of D4531 by hand, both ways round, the earlier day on the left.
     - A NUMBER TYPED AFTER A LINE'S TIMES is a word of its own, not the end of a range begun before them: the clock times go
       out of the words, and the dash typed between two of them was joining the figures on either side (C130 - 20).
     - A LINE TYPED OVER WHERE IT STANDS became the line in its place, not a copy of another line typed below it: the number was
       right and the lines were named wrongly ("HELO became TANKER 1000H, BUS added"). The copy typed new is the one at the
       foot, where the app adds a line (D3336). */
it.each([
  // a number typed after a line's times: words added, so the line typed again below is a line added (2A)
  ['20 PAX typed after a C130\'s two times, a C130 typed below: 2', 'traffic', '1 X C130 0900H - 1000H | TANKER 1000H', '1 X C130 0900H - 1000H 20 PAX | TANKER 1000H | 1 X C130 1400H - 1500H',
    '1 X C130 0900H - 1000H > 1 X C130 0900H - 1000H 20 PAX | ∅ > 1 X C130 1400H - 1500H'],
  ['4 PAX after a KC135\'s times: 2', 'traffic', '1 X KC135 0900H - 1000H | HELO 500 FT 1100H', '1 X KC135 0900H - 1000H 4 PAX | HELO 500 FT 1100H | 1 X KC135 1200H - 1300H',
    '1 X KC135 0900H - 1000H > 1 X KC135 0900H - 1000H 4 PAX | ∅ > 1 X KC135 1200H - 1300H'],
  ['2 SHIPS after FL240 and its times: 2', 'traffic', 'JET FL240 0900H - 1000H | TANKER 1000H', 'JET FL240 0900H - 1000H 2 SHIPS | TANKER 1000H | JET FL240 1100H - 1200H',
    'JET FL240 0900H - 1000H > JET FL240 0900H - 1000H 2 SHIPS | ∅ > JET FL240 1100H - 1200H'],
  ['an in-time, a height typed after VIPER 1\'s window: 2', 'crews', 'VIPER 1 0900H-1000H | RU 07:00', 'VIPER 1 0900H-1000H 500 FT | RU 07:00 | VIPER 1 1100H-1200H',
    'VIPER 1 0900H-1000H > VIPER 1 0900H-1000H 500 FT | ∅ > VIPER 1 1100H-1200H'],
  ['the window typed with TO, behind a name that ends in a figure: 2', 'traffic', 'TANKER TEXACO 1 0900 TO 1000 | HELO 1100', 'TANKER TEXACO 1 0900 TO 1000 2 SHIPS | HELO 1100 | TANKER TEXACO 1 1300 TO 1400',
    'TANKER TEXACO 1 0900 TO 1000 > TANKER TEXACO 1 0900 TO 1000 2 SHIPS | ∅ > TANKER TEXACO 1 1300 TO 1400'],
  ['the window typed tight: 2', 'traffic', 'TANKER TEXACO 1 0900-1000 | HELO 1100', 'TANKER TEXACO 1 0900-1000 2 SHIPS | HELO 1100 | TANKER TEXACO 1 1300-1400',
    'TANKER TEXACO 1 0900-1000 > TANKER TEXACO 1 0900-1000 2 SHIPS | ∅ > TANKER TEXACO 1 1300-1400'],
  ['a dash typed by hand after one time: 2', 'traffic', '2 X F16 0900H | TANKER 1000H', '2 X F16 0900H - 2 CHICKS | TANKER 1000H | 2 X F16 1100H', '2 X F16 0900H > 2 X F16 0900H - 2 CHICKS | ∅ > 2 X F16 1100H'],
  ['fuel between the two times and passengers after them: 2', 'traffic', '2 X F16 0900H - 1000H | TANKER 1000H', '2 X F16 0900H 10 KLBS - 1000H 4 PAX | TANKER 1000H | 2 X F16 1100H - 1200H',
    '2 X F16 0900H - 1000H > 2 X F16 0900H 10 KLBS - 1000H 4 PAX | ∅ > 2 X F16 1100H - 1200H'],
  ['three lines given passengers, one typed: 4', 'traffic', '1 X G550 1300H - 1715H | 1 X C130 1500H - 1600H | HELO 500 FT 0900H',
    '1 X G550 1300H - 1715H 2 PAX | 1 X C130 1500H - 1600H 30 PAX | HELO 500 FT 0900H 2 PAX | 1 X G550 1800H - 1900H',
    '1 X G550 1300H - 1715H > 1 X G550 1300H - 1715H 2 PAX | 1 X C130 1500H - 1600H > 1 X C130 1500H - 1600H 30 PAX | HELO 500 FT 0900H > HELO 500 FT 0900H 2 PAX | ∅ > 1 X G550 1800H - 1900H'],
  // The number may go UP by it, to what the row asks: as "three given TBC, the first two typed again: 5" above. It used to say 4
  // here and name them wrongly (JET removed, three lines added), only because the words were typed after the lines' times.
  ['three lines given words after their times, the first two typed again: 5, as with TBC', 'traffic', '1 X C130 0900H - 1000H | 1 X KC135 1100H - 1200H | JET 1300H',
    '1 X C130 0900H - 1000H 20 PAX | 1 X KC135 1100H - 1200H 4 PAX | JET 1300H WX | 1 X C130 0900H - 1000H | 1 X KC135 1100H - 1200H',
    '1 X C130 0900H - 1000H > 1 X C130 0900H - 1000H 20 PAX | 1 X KC135 1100H - 1200H > 1 X KC135 1100H - 1200H 4 PAX | JET 1300H > JET 1300H WX | ∅ > 1 X C130 0900H - 1000H | ∅ > 1 X KC135 1100H - 1200H'],
  // a range is one word however it is joined, where both its numbers stand in one stretch: a number changed, no word added
  ['FL240 made FL240/260: 3', 'traffic', 'JET FL240 0900H | TANKER 1000H', 'JET FL240/260 0900H | TANKER 1000H | JET FL240 1100H', 'JET FL240 0900H > JET FL240 1100H | ∅ > JET FL240/260 0900H | ORDER'],
  ['FL240 made FL240 TO 260: 3', 'traffic', 'JET FL240 0900H | TANKER 1000H', 'JET FL240 TO 260 0900H | TANKER 1000H | JET FL240 1100H', 'JET FL240 0900H > JET FL240 1100H | ∅ > JET FL240 TO 260 0900H | ORDER'],
  ['FL240 made FL240\u2013260, a long dash: 3', 'traffic', 'JET FL240 0900H | TANKER 1000H', 'JET FL240\u2013260 0900H | TANKER 1000H | JET FL240 1100H',
    'JET FL240 0900H > JET FL240 1100H | ∅ > JET FL240\u2013260 0900H | ORDER'],
  // a line typed over where it stands, and a copy of another line typed at the foot
  ['HELO typed over by BUS, a TANKER typed again: BUS is in HELO\'s place, the TANKER at the foot is new: 2', 'traffic', 'HELO 0900H | TANKER 1000H', 'BUS 0930H | TANKER 1000H | TANKER 1000H',
    'HELO 0900H > BUS 0930H | ∅ > TANKER 1000H'],
  ['the same as the app words traffic: 2', 'traffic', `${AH} | ${KC}`, `${G5} | ${KC} | ${KC}`, `${AH} > ${G5} | ∅ > ${KC}`],
  ['the same for in-times, the whole-wave line added again by the button: 2', 'crews', `${FULL('06:00', 'VL')} | 05:00H: IN TIME + WX/NOTAMS`,
    'BM STEP 05:30 | 05:00H: IN TIME + WX/NOTAMS | 05:00H: IN TIME + WX/NOTAMS', `${FULL('06:00', 'VL')} > BM STEP 05:30 | ∅ > 05:00H: IN TIME + WX/NOTAMS`],
  ['with another line given words: 3', 'traffic', 'JET 1100H | HELO 1200H | 1 X G550 1200H', 'JET 1100H WX | 1 X G550 FL240 0900H | 1 X G550 1200H | 1 X G550 1200H',
    'JET 1100H > JET 1100H WX | HELO 1200H > 1 X G550 FL240 0900H | ∅ > 1 X G550 1200H'],
  ['with 2A on the same list: 4', 'traffic', 'JET 1100 | HELO 0900H | TANKER 1000H', 'JET 1100 TBC | BUS 0930H | TANKER 1000H | TANKER 1000H | JET 1100',
    'JET 1100 > JET 1100 TBC | HELO 0900H > BUS 0930H | ∅ > TANKER 1000H | ∅ > JET 1100'],
  ['two lines typed over, a copy of each standing line typed again: 4', 'traffic', 'HELO 0900H | TANKER 1000H | VAN 1100H | JET 1200H', 'BUS 0930H | TANKER 1000H | CAR 1130H | JET 1200H | TANKER 1000H | JET 1200H',
    'HELO 0900H > BUS 0930H | VAN 1100H > CAR 1130H | ∅ > TANKER 1000H | ∅ > JET 1200H'],
  // as before, the most alike (D3283): the line typed over has only a copy in its place, or only a look-alike to become
  ['a line typed over by a copy of the line above it, a new line typed at the foot: 2', 'traffic', 'TANKER TEXACO 1 07:10-08:10 | VIPER 101 1300H',
    'TANKER TEXACO 1 07:10-08:10 | TANKER TEXACO 1 07:10-08:10 | 2 X F16 0900H HOLD FOR TANKER', 'VIPER 101 1300H > TANKER TEXACO 1 07:10-08:10 | ∅ > 2 X F16 0900H HOLD FOR TANKER'],
  ['JET typed over by a second TANKER 0650, the last TANKER given WX: 2', 'traffic', 'JET 0640 | TANKER 0650 | TANKER', 'TANKER 0650 | TANKER 0650 | TANKER WX', 'JET 0640 > TANKER 0650 | TANKER > TANKER WX'],
  // only a line typed over: a line given words still goes to the most alike, a copy of another line too, a new line above it or not
  ['a line given a word is the copy of the line above it, though a line was typed new at the top: 3', 'traffic', 'TANKER 0900 WX | TANKER 0900', 'BUS 0800 | TANKER 0900 WX | TANKER 0900 WX | TANKER 0900 HOLD',
    'TANKER 0900 > TANKER 0900 WX | ∅ > BUS 0800 | ∅ > TANKER 0900 HOLD'],
] as [string, string, string, string, string][])('D4532 D4531 %s', (_name, field, was, is, asked) => {
  const at = (x: string) => {
    const list = x.split(' | '), traffic = field === 'traffic'
    return day({ waves: [{ rid: 'w', label: 'AM', night: false, intimes: traffic ? [] : list, traffic: traffic ? list : [], formations: crews }] })
  }
  const told = (a: Day, b: Day, turn: boolean) => unitsOf(a, b, 2).map(({ aspect, boxes: [x] }) => aspect === 'order' ? 'ORDER'
    : (turn ? [x.to, x.from] : [x.from, x.to]).map(w => w ?? '∅').join(' > ')).sort()
  const want = asked.split(' | ').sort()
  expect(told(at(was), at(is), false)).toEqual(want)
  expect(told(at(is), at(was), true), 'backwards').toEqual(want)
})

it('D4531 D4309 Q2 has no limit: a line given a word above forty look-alikes that slipped by one is three changes and no new order', () => {
  const clock = (k: number) => String(5 + Math.floor(k / 6)).padStart(2, '0') + (k % 6) + '0'
  const tankers = (from: number) => Array.from({ length: 40 }, (_x, k) => 'TANKER ' + clock(from + k))
  const was = ['HELO 0400', ...tankers(0)], is = ['HELO 0400 WX', ...tankers(1)]
  const changed: Changed[] = [['HELO 0400', 'HELO 0400 WX'], ['TANKER 0500', null], [null, 'TANKER 1140']]
  expect(lines(crewed('traffic', was), crewed('traffic', is))).toEqual(waveText('tr', was, is, false, changed))
  expect(lines(crewed('traffic', is), crewed('traffic', was)), 'backwards').toEqual(waveText('tr', is, was, false, turned(changed)))
})

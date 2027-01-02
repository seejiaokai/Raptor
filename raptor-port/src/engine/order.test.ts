/* The Ground Programme stands as it is stored (owner, D4882); the rule Auto sort and an arriving input go by; the sections' display order. */
import { describe, expect, it } from 'vitest'
import { drawnGround, fitInputs, ruledPlace, ruleOrder, secOrder, moveSectionModel, SECTIONS, timesAstray } from './order'

const ROWS = [{ prog: 'C', str: '1000' }, { prog: 'A', str: '0800' }, { prog: 'B', str: '0900' }]
const names = (l: any[]) => l.map(x => x.prog).join('')

describe('drawnGround (D4882)', () => {
  it('gives the rows as they are stored, each with its place, whatever their starts', () => {
    expect(drawnGround({ ground: ROWS }).map(x => [x.row.prog, x.ri])).toEqual([['C', 0], ['A', 1], ['B', 2]])
  })
  it('less an input for ALL AVAIL, which stands on the Common Programme (D955); the others keep their places', () => {
    expect(drawnGround({ ground: [ROWS[0], { prog: 'S', str: '0900', src: 'i', who: 'allavail' }, ROWS[1]] }).map(x => [x.row.prog, x.ri])).toEqual([['C', 0], ['A', 2]])
  })
  it('survives an empty or missing list', () => {
    expect(drawnGround({ ground: [] })).toEqual([]); expect(drawnGround({})).toEqual([]); expect(drawnGround(undefined)).toEqual([])
  })
})

describe('fitInputs: a template\'s lines and the day\'s inputs, each in its own order, fitted together by time (D5001)', () => {
  const rand = (seed: number) => { let s = seed * 2654435761 % 4294967296; return (n: number) => { s = (s * 1664525 + 1013904223) % 4294967296; return Math.floor(s / 4294967296 * n) } }
  const TIMES = ['0700', '0800', '0900', '1000', '1000', '1200', '1400', '', '']
  const some = (r: (n: number) => number, src: boolean): any[] => Array.from({ length: r(7) }, (_, i) => ({ prog: (src ? 'i' : 't') + i, str: TIMES[r(TIMES.length)]!, ...(src && { src: 'in' + i, who: 'pike' }) }))
  const ruled = (l: any[]) => l.map((x, i) => ({ x, i })).sort((p, q) => ruleOrder(p.x, q.x) || p.i - q.i).map(p => p.x)
  /* the timed lines in time order, those with no time left where they were */
  const inTime = (l: any[]) => { const timed = l.filter(x => x.str).sort((p, q) => (p.str < q.str ? -1 : p.str > q.str ? 1 : 0)); let k = 0; return l.map(x => (x.str ? timed[k++]! : x)) }
  it('2,000 pairs: neither order is ever changed; two in Auto sort\'s order give Auto sort\'s; two in time order are never put out of it', () => {
    for (let seed = 1; seed <= 2000; seed++) {
      const r = rand(seed), T = some(r, false), I = some(r, true), out = fitInputs(T, I), W = `seed ${seed}`
      expect(out, W).toHaveLength(T.length + I.length); expect(out.filter(x => !x.src), W).toEqual(T); expect(out.filter(x => x.src), W).toEqual(I)
      expect(names(fitInputs(ruled(T), ruled(I))), W).toBe(names(ruled([...ruled(T), ...ruled(I)])))
      const a = inTime(T), b = inTime(I); expect(timesAstray({ ground: a }) || timesAstray({ ground: b })).toBe(false); expect(timesAstray({ ground: fitInputs(a, b) }), W).toBe(false)
    }
  })
  it('a line with no time goes in with the next timed line under it in its own list; with none under it, at the foot', () => {
    const t = (prog: string, str = '') => ({ prog, str }), i = (prog: string, str = '') => ({ prog, str, src: prog, who: 'pike' })
    expect(names(fitInputs([t('S'), t('B', '1000'), t('T')], [i('r', '0900'), i('l', '1200'), i('a')]))).toBe('rSBlTa')
    expect(names(fitInputs([t('B', '1000'), t('D', '1400')], [i('a'), i('l', '1200')]))).toBe('BalD')
  })
  it('the inputs on the Common Programme are not fitted in: at the foot, as they were, none dropped', () => {
    const all = (prog: string, str: string) => ({ prog, str, src: prog, who: 'allavail' })
    expect(names(fitInputs([{ prog: 'B', str: '1000' }], [all('y', '1100'), { prog: 'l', str: '0900', src: 'l', who: 'pike' }, all('x', '0700')]))).toBe('lByx')
  })
})

describe('ruleOrder: by start, none last; at one start typed items as typed, then inputs as filed (D4882)', () => {
  const id = (p: string, n: number) => p + 'mrl97q8' + n + '000' + n + 'aaaaaa'
  const sorted = (l: any[]) => names([...l].sort(ruleOrder))
  it('by start, a row with none last', () => { expect(sorted([{ prog: 'X' }, ...ROWS])).toBe('ABCX') })
  it('at one start: typed first, by when each was typed; then inputs, by when each was filed; wherever they are stored', () => {
    const l = [{ prog: '4', str: '0900', src: id('i', 2), rid: id('r', 0) }, { prog: '2', str: '0900', rid: id('r', 9) }, { prog: '3', str: '0900', src: id('i', 1), rid: id('r', 5) }, { prog: '1', str: '0900', rid: id('r', 3) }]
    expect(sorted(l)).toBe('1234'); expect(sorted([...l].reverse())).toBe('1234')
  })
  it('two whose ids do not say when they were made stay as they stand', () => { expect(ruleOrder({ str: '0800', rid: 'a' }, { str: '0800', rid: 'b' })).toBe(0) })
})

describe('ruledPlace: where an arriving row goes', () => {
  it('in a list in order, its own place; with no time, the foot', () => {
    const l = [ROWS[1], ROWS[2], ROWS[0]]
    expect([ruledPlace(l, { str: '0830' }), ruledPlace(l, { str: '0900', src: 'i' }), ruledPlace(l, { str: '' })]).toEqual([1, 2, 3])
  })
  it('in one out of order, where the fewest rows stand against it; of places as good, the lowest', () => {
    expect(ruledPlace([{ str: '1000' }, { str: '0800' }], { str: '0900', src: 'i' })).toBe(2)
  })
})

describe('secOrder / moveSectionModel (the section display order)', () => {
  it('an un-arranged day reads the plain canonical order', () => {
    expect(secOrder({})).toEqual(SECTIONS)
    expect(secOrder({ secOrder: undefined })).toEqual(SECTIONS)
    expect(SECTIONS).toEqual(['notes', 'prog', 'waves', 'duty', 'sims', 'ground', 'inputs', 'avail', 'sans', 'unav'])
  })

  it('a stored order stands, with any missing canonical section appended and unknowns dropped', () => {
    /* the owner put ground first, dropped nothing → the rest follow in default order */
    expect(secOrder({ secOrder: ['ground'] })).toEqual(['ground', 'notes', 'prog', 'waves', 'duty', 'sims', 'inputs', 'avail', 'sans', 'unav'])
    /* a hand-edited file with junk keys: junk is ignored, the real ones honoured */
    expect(secOrder({ secOrder: ['sims', 'nope', 'prog'] })).toEqual(['sims', 'prog', 'notes', 'waves', 'duty', 'ground', 'inputs', 'avail', 'sans', 'unav'])
    /* a duplicate cannot double a section */
    expect(secOrder({ secOrder: ['waves', 'waves'] })).toEqual(['waves', 'notes', 'prog', 'duty', 'sims', 'ground', 'inputs', 'avail', 'sans', 'unav'])
  })

  it('moveSectionModel nudges a section and materialises a full, sanitised order', () => {
    const d: any = {}
    expect(moveSectionModel(d, 'duty', -1)).toBe(true)       // duty up one
    expect(d.secOrder).toEqual(['notes', 'prog', 'duty', 'waves', 'sims', 'ground', 'inputs', 'avail', 'sans', 'unav'])
    expect(moveSectionModel(d, 'prog', 1)).toBe(true)        // prog down one
    expect(d.secOrder).toEqual(['notes', 'duty', 'prog', 'waves', 'sims', 'ground', 'inputs', 'avail', 'sans', 'unav'])
  })

  it('is a no-op at the ends and for an unknown key (returns false, order untouched)', () => {
    const d: any = { secOrder: ['notes', 'prog', 'waves', 'duty', 'sims', 'ground', 'inputs', 'avail', 'sans', 'unav'] }
    expect(moveSectionModel(d, 'notes', -1)).toBe(false)     // already first
    expect(moveSectionModel(d, 'unav', 1)).toBe(false)       // already last
    expect(moveSectionModel(d, 'nope', -1)).toBe(false)      // not a section
    expect(d.secOrder).toEqual(['notes', 'prog', 'waves', 'duty', 'sims', 'ground', 'inputs', 'avail', 'sans', 'unav'])
    expect(moveSectionModel(null, 'prog', 1)).toBe(false)    // no day
  })
})

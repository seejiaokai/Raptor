/* The Ground Programme stands as it is stored (owner, D4880); the rule Auto sort and an arriving input go by; the sections' display order. */
import { describe, expect, it } from 'vitest'
import { drawnGround, ruledPlace, ruleOrder, secOrder, moveSectionModel, SECTIONS } from './order'

const ROWS = [{ prog: 'C', str: '1000' }, { prog: 'A', str: '0800' }, { prog: 'B', str: '0900' }]
const names = (l: any[]) => l.map(x => x.prog).join('')

describe('drawnGround (D4880)', () => {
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

describe('ruleOrder: by start, none last; at one start typed items as typed, then inputs as filed (D4880)', () => {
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

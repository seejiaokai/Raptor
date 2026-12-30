/* THE GRID STAYS WHERE IT LANDED (chat 648, 29 Dec 26), held without a browser. One cause, met on many roads: the grid kept
   its place as the scroll came out, not as the day asked for, and read itself (the lit month, the months in view, the rows,
   the names' copy) at moments that were not the landing. Each test is one road a person takes.
   jsdom lays nothing out and sends no scroll event for a written place. So the layout is stated: the pinned pair, a
   placeholder a side, the days, WIDER WHILE ONE MAN'S ROW IS DRAWN (his codes widen them, as a real row's do); and the scroll
   is held inside the year as a browser holds it, moved in by itself when the year gets shorter. `moved()` is the scroll event
   the browser would send, sent only where the road needs it. */
import { Profiler } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.setConfig({ testTimeout: 60000 })
import { ruleHave, setMemberTodayForTests } from '../engine'
import { createWar, focusDay, getState, initStore, openDates, saveManningRule, selectWar, setCell, setPostIn, setPostOut, setRole, setViewer } from '../state/store'
import { memoryBackend } from '../state/storage'
import { setLwOnScreen } from '../state/screen'
import { LeaveWarPage } from '../LeaveWarPage'
import { ringCell } from './cellring'
import { landingWindow } from './reanchor'
import { setApprMode } from './lwnav'
import { setFlyDays } from '../../state/flyplan'

const WHO = 100, BAL = 40
let WIDE = 402
/* the man whose row makes every day wider while it is drawn */
let wideMan = ''
/* …by so much more while the Manning rows are drawn; by so much more once something on a day widened it (`bump`); and each group folded takes a sliver
   off every day (`shave`), far under a pixel, as a real one's codes do */
let manW = 0, bump = 0, shave = 0
/* how many times the grid's sideways place was written: his own scroll writes none of them */
let writes = 0
const place = new WeakMap<Element, number>()
const real = {
  rect: Element.prototype.getBoundingClientRect,
  scrollTo: window.scrollTo,
  sl: Object.getOwnPropertyDescriptor(Element.prototype, 'scrollLeft')!,
  sw: Object.getOwnPropertyDescriptor(Element.prototype, 'scrollWidth')!,
  cw: Object.getOwnPropertyDescriptor(Element.prototype, 'clientWidth')!,
}
const box = (left: number, width: number) => ({ left, top: 0, x: left, y: 0, width, right: left + width, height: 20, bottom: 20, toJSON: () => '' }) as unknown as DOMRect
const isWrap = (el: Element) => el.classList.contains('mx-wrap')
/* the desktop's bottom bar: up only while the grid runs past the window's foot (`TALL`); its room is its own spacer's */
let TALL = false
const isBar = (el: Element) => el.classList.contains('mx-hbar')
const barW = (el: Element) => parseFloat((el.firstElementChild as HTMLElement | null)?.style.width ?? '0') || 0
const hiddenNow = (el: Element) => !!el.closest('[hidden]')
const zoomOf = (wrap: Element) => Number(wrap.querySelector<HTMLElement>(':scope > table.mx')?.style.zoom) || 1
/* (read thousands of times a redraw: the date row once a change of its cells, his row among the table's rows, never a search of the whole grid) */
let heads: { row: Element | null; n: number; first: Element | null; list: HTMLElement[]; at: Map<Element, number> } = { row: null, n: 0, first: null, list: [], at: new Map() }
const dateRow = (wrap: Element) => (wrap.querySelector(':scope > table.mx > tbody.mxhead') as HTMLTableSectionElement).rows
const headsNow = (wrap: Element) => {
  const rows = dateRow(wrap), row = rows[rows.length - 1]!, first = [...row.children].slice(0, 5).find(e => (e as HTMLElement).dataset.testid?.startsWith('head-')) ?? null
  if (heads.row !== row || heads.n !== row.children.length || heads.first !== first) {
    const list = [...row.children].filter(e => (e as HTMLElement).dataset.testid?.startsWith('head-')) as HTMLElement[]
    heads = { row, n: row.children.length, first, list, at: new Map(list.map((e, i) => [e, i])) }
  }
  return heads
}
const headsOf = (wrap: Element) => headsNow(wrap).list
const hisRow = (wrap: Element) => [...(wrap.querySelector(':scope > table.mx') as HTMLTableElement).rows].some(r => r.dataset.testid === `row-${wideMan}`)
const foldedNow = (wrap: Element) => [...(wrap.querySelector(':scope > table.mx') as HTMLTableElement).rows].filter(r => r.classList.contains('grp') && r.classList.contains('folded')).length
const manningNow = (wrap: Element) => !!wrap.querySelector(':scope > table.mx > tbody.counts')
const dayW = (wrap: Element) => ((wideMan && hisRow(wrap) ? 32 : 30) + bump + (manW && manningNow(wrap) ? manW : 0) - (shave ? shave * foldedNow(wrap) : 0)) * zoomOf(wrap)
const ph = (wrap: Element, side: 'l' | 'r') => {
  const el = [...headsNow(wrap).row!.children].find((e, i, all) => (i < 4 || i > all.length - 3) && e.classList.contains(`lwph-${side}`)) as HTMLElement | undefined
  return (parseFloat(el?.style.width ?? '0') || 0) * zoomOf(wrap)
}
const yearW = (wrap: Element) => WHO + BAL + ph(wrap, 'l') + headsOf(wrap).length * dayW(wrap) + ph(wrap, 'r')
const endOf = (wrap: Element) => Math.max(0, yearW(wrap) - WIDE)

beforeEach(() => {
  initStore(memoryBackend())
  setRole('admin')
  setApprMode('off')
  wideMan = ''; manW = 0; bump = 0; shave = 0
  TALL = false
  Element.prototype.getBoundingClientRect = function (this: Element) {
    if (this === document.documentElement) return box(0, WIDE)
    const wrap = this.closest('.mx-wrap')
    if (!wrap) return real.rect.call(this)
    if (hiddenNow(this)) return box(0, 0)
    if (this === wrap) return TALL ? { ...box(0, WIDE), height: 5000, bottom: 5000 } : box(0, WIDE)
    if (this.classList.contains('who')) return box(0, WHO)
    if (this.classList.contains('bal')) return box(WHO, BAL)
    if (this instanceof HTMLElement && (this.dataset.testid ?? '').startsWith('head-') && this.closest('.mxhead')) {
      const w = dayW(wrap)
      return box(WHO + BAL + ph(wrap, 'l') + headsNow(wrap).at.get(this)! * w - wrap.scrollLeft, w)
    }
    return real.rect.call(this)
  }
  Object.defineProperty(Element.prototype, 'scrollWidth', { configurable: true, get(this: Element) { return isBar(this) ? barW(this) : isWrap(this) ? (hiddenNow(this) ? 0 : Math.max(yearW(this), WIDE)) : real.sw.get!.call(this) } })
  Object.defineProperty(Element.prototype, 'clientWidth', { configurable: true, get(this: Element) { return isBar(this) ? WIDE : isWrap(this) ? (hiddenNow(this) ? 0 : WIDE) : real.cw.get!.call(this) } })
  Object.defineProperty(Element.prototype, 'scrollLeft', {
    configurable: true,
    get(this: Element) {
      if (!isWrap(this)) return real.sl.get!.call(this)
      if (hiddenNow(this)) return 0
      const v = Math.min(place.get(this) ?? 0, endOf(this))   // the browser's own clamp, for good
      place.set(this, v)
      return v
    },
    set(this: Element, v: number) { if (isWrap(this)) { writes++; if (!hiddenNow(this)) place.set(this, Math.max(0, Math.min(v, endOf(this)))) } else real.sl.set!.call(this, v) },
  })
  window.scrollTo = (() => {}) as typeof window.scrollTo
})
afterEach(() => {
  Element.prototype.getBoundingClientRect = real.rect
  Object.defineProperty(Element.prototype, 'scrollLeft', real.sl)
  Object.defineProperty(Element.prototype, 'scrollWidth', real.sw)
  Object.defineProperty(Element.prototype, 'clientWidth', real.cw)
  window.scrollTo = real.scrollTo
  delete (window as { matchMedia?: unknown }).matchMedia
  vi.restoreAllMocks()
  setLwOnScreen(false)
  setMemberTodayForTests(null)
})

const screenOf = (kind: 'phone' | 'desktop', wide: number) => {
  WIDE = wide
  window.matchMedia = ((media: string) => ({ matches: kind === 'phone' && /max-width|coarse/.test(media), media, onchange: null, addEventListener() {}, removeEventListener() {},
    addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia
}
const wrap = () => document.querySelector<HTMLElement>('.mx-wrap')!
const months = () => [...new Set(headsOf(wrap()).map(e => e.dataset.testid!.slice(5, 12)))]
const edge = WHO + BAL
/* the first day clear of the pinned pair, and the last wholly on screen */
const firstDay = () => headsOf(wrap()).find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= edge - 1 && r.right <= WIDE + 1 })?.dataset.testid!.slice(5) ?? 'none'
const lastDay = () => [...headsOf(wrap())].reverse().find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= edge - 1 && r.right <= WIDE + 1 })?.dataset.testid!.slice(5) ?? 'none'
/* how far a day stands from the names, px */
const offNames = (day: string) => Math.abs(wrap().querySelector(`[data-testid="head-${day}"]`)!.getBoundingClientRect().left - edge)
const ringed = () => [...wrap().querySelectorAll<HTMLElement>('.mxhead th.day.focus')].map(e => e.dataset.testid!.slice(5))
const lit = () => document.querySelector<HTMLElement>('.mjump.on')?.dataset.testid ?? 'none'
const drawn = (id: string) => !!wrap().querySelector(`[data-testid="row-${id}"]`)
const moved = () => fireEvent.scroll(wrap())
const beats = (ms: number) => act(async () => { await new Promise(r => setTimeout(r, ms)) })
/* the drawing come to its own end */
const rest = async () => {
  let was = ''
  for (let i = 0; i < 40 && was !== `${months().join()}|${wrap().scrollLeft}`; i++) { was = `${months().join()}|${wrap().scrollLeft}`; await beats(400) }
}
/* HIS PLACE: the first whole day, and how far it stands from the names; and is that day still there? Within half a pixel: one screen dot at 100% */
const offOf = (day: string) => wrap().querySelector(`[data-testid="head-${day}"]`)!.getBoundingClientRect().left - edge
const placeNow = () => { const day = firstDay(); return { day, off: offOf(day) } }
const stillAt = (p: { day: string; off: number }, say: string) => expect(Math.abs(offOf(p.day) - p.off), `${say}: px ${p.day} has moved from where he put it`).toBeLessThanOrEqual(0.51)
/* something on a day widens it: a bid, by somebody whose row is drawn all along */
let bids = 0
const widenByABid = async (say = '') => {
  const id = getState().people.find(p => p.id !== wideMan && p.from === null && p.to === null && !p.past && drawn(p.id))!.id
  await act(async () => { bump += 0.4; expect(setCell(id, `2029-02-${String(5 + bids++ % 20).padStart(2, '0')}`, 'LL'), say).toBe(true) })
}
/* a finger's tap: down, up, then the click */
const at = (x: number, y: number) => [{ identifier: 1, clientX: x, clientY: y }] as unknown as Touch[]
const tapOn = (el: Element) => act(async () => { fireEvent.touchStart(el, { touches: at(200, 300) }); fireEvent.touchEnd(el, { touches: [] }); fireEvent.click(el) })
/* the event comes once the landing is made, as a browser's does (the next frame) */
const press = async (id: string, event = true) => { await act(async () => { fireEvent.click(screen.getByTestId(id)) }); if (event) await act(async () => { moved() }) }
/* a man with nothing on any period: his row is his dates alone (`spans`: what the war shows of a man stretches his row) */
const plainMan = (): string => {
  const now = getState().period.id, held = new Set<string>()
  for (const w of getState().wars) { selectWar(w.period.id); for (const id of getState().spans.keys()) held.add(id) }
  selectWar(now)
  return getState().people.find(p => p.from === null && p.to === null && !p.past && !held.has(p.id))!.id
}
const leaves = (day: string) => { const id = plainMan(); expect(setPostOut(id, day)).toBe(true); return id }
const open = async () => { render(<LeaveWarPage active={true} />); await waitFor(() => expect(months().length).toBeGreaterThan(1), { timeout: 8000 }); await act(async () => { moved() }); await rest() }

describe('a landing at the year\'s end', () => {
  /* A PERIOD OF FOUR MONTHS on a desktop: drawn whole, as the desktop's year is once it has filled, and cheap to redraw.
     Its last month cannot reach the left edge on a wide screen, as December cannot. */
  const four = async () => {
    setMemberTodayForTests('2026-12-28')
    screenOf('desktop', 1400)
    expect(createWar('FOUR', '2029-01-01', '2029-04-30')).toBe('created')
    selectWar(getState().wars.find(w => w.period.name === 'FOUR')!.period.id)
    wideMan = leaves('2029-02-01')
    render(<LeaveWarPage active={true} />)
    await waitFor(() => expect(months()).toHaveLength(4), { timeout: 8000 })
    await press('month-JAN'); await rest()
    expect(firstDay()).toBe('2029-01-01')
    expect(drawn(wideMan), 'he is there in January').toBe(true)
  }

  it('the first month, then the last: it stays at the right to its last day, its button lit, when a row that widened the days goes', async () => {
    await four()
    await press('month-APR')
    expect(lastDay()).toBe('2029-04-30')
    await rest()
    expect(drawn(wideMan), 'and gone from April').toBe(false)
    expect(lastDay()).toBe('2029-04-30')
    expect(lit()).toBe('month-APR')
  })

  it('his own scroll to the end is not slid back when a row goes', async () => {
    await four()
    await act(async () => { wrap().scrollLeft = 1e6; moved() })
    expect(lastDay()).toBe('2029-04-30')
    await rest()
    expect(drawn(wideMan)).toBe(false)
    expect(lastDay()).toBe('2029-04-30')
  })

  it('…and his scroll off a landing keeps his first day through the redraw, never the landing', async () => {
    await four()
    await act(async () => { wrap().scrollLeft += 32 * 60; moved() })   // early March, off January
    const at = firstDay()
    expect(at).toBe('2029-03-02')
    await rest()
    expect(drawn(wideMan), 'his row went').toBe(false)
    expect(firstDay()).toBe(at)
    expect(lit(), 'the readout says the month').toBe('month-MAR')
  })

  it('a phone opened on 28 December: it opens on today, and stays there', async () => {
    setMemberTodayForTests('2026-12-28')
    wideMan = leaves('2026-02-01')
    screenOf('phone', 402)
    render(<LeaveWarPage active={true} />)
    await waitFor(() => expect(lastDay()).toBe('2026-12-31'), { timeout: 8000 })
    await act(async () => { moved() }); await rest()
    expect(drawn(wideMan)).toBe(false)
    expect(lastDay(), 'today still in view').toBe('2026-12-31')
  })
})

describe('the newest ask is the one that lands', () => {
  it('a phone, Approvals, a period picked away and back, then a February request\'s dates: February, never the period\'s own landing', async () => {
    setMemberTodayForTests('2026-12-28')
    screenOf('phone', 402)
    await open()
    await press('month-FEB'); await rest()
    await press('lw-tab-approvals', false)
    const man = getState().people[0]!.id
    await act(async () => { selectWar('y2027') }); await beats(300)
    await act(async () => { selectWar('y2026') })
    /* he reads the list: a hidden grid draws once the app has been idle for two seconds, a month a beat */
    await beats(3600); await rest()
    await act(async () => { setApprMode('bar'); ringCell(man, '2026-02-24', 76) })
    await act(async () => { moved() }); await rest()
    expect(firstDay()).toBe('2026-02-24')
  }, 30000)

  it('a hidden grid draws round the day he will come back to, not on toward the month he left', async () => {
    setMemberTodayForTests('2026-12-28')
    screenOf('phone', 402)
    await open()
    await press('month-SEP'); await rest()
    await press('lw-tab-approvals', false)
    await act(async () => { selectWar('y2027') })
    const seen = new Set<string>()
    const mo = new MutationObserver(() => months().forEach(m => seen.add(m)))
    mo.observe(wrap(), { childList: true, subtree: true })
    await beats(4500); await rest()
    mo.disconnect()
    expect(months()).toContain('2027-01')
    expect([...seen].filter(m => m > '2027-05'), 'months drawn that he will not land on').toEqual([])
  }, 30000)
})

describe('what goes by where the grid stands is read where it lands', () => {
  it('the other period picked: a man who leaves on 4 January is in January from the first', async () => {
    setMemberTodayForTests('2026-12-28')
    const man = leaves('2027-01-04')
    screenOf('phone', 402)
    await open()
    await press('month-FEB'); await rest()
    const gone: string[] = []
    const mo = new MutationObserver(() => { if (months()[0] === '2027-01' && !drawn(man)) gone.push(months().join()) })
    mo.observe(wrap(), { childList: true, subtree: true })
    await act(async () => { selectWar('y2027') })
    expect(firstDay()).toBe('2027-01-01')
    expect(drawn(man), 'his row, at once').toBe(true)
    await act(async () => { moved() }); await rest()
    mo.disconnect()
    expect(gone, 'January drawn without him').toEqual([])
  })

  it('a request\'s dates in a month already drawn: that month\'s people at once, not a moment after', async () => {
    setMemberTodayForTests('2026-12-28')
    const man = leaves('2026-02-01')
    screenOf('phone', 402)
    await open()
    await press('month-JAN'); await rest()
    expect([drawn(man), months().includes('2026-02')]).toEqual([true, true])
    act(() => { ringCell(getState().people[0]!.id, '2026-02-10') })
    expect([firstDay(), drawn(man)]).toEqual(['2026-02-10', false])
  })

  it('a month pressed and at once Approvals: back on the grid it stands with its own people', async () => {
    setMemberTodayForTests('2026-12-28')
    const man = leaves('2026-02-01')
    screenOf('phone', 402)
    await open()
    await press('month-FEB'); await rest()
    await press('month-JAN'); await rest()
    expect(drawn(man)).toBe(true)
    await press('month-FEB', false)
    await press('lw-tab-approvals', false)
    await beats(400)
    await press('lw-tab-grid', false); await rest()
    expect(firstDay()).toBe('2026-02-01')
    expect(drawn(man), 'he left on 31 January').toBe(false)
  })

  const band = () => document.querySelector<HTMLElement>('[data-testid="frozen-cols"]')!
  it.each(['on its landing', 'his own scroll'])('the names\' copy takes the taps after Rearrange, Done, with the grid scrolled (%s)', async how => {
    setMemberTodayForTests('2026-12-28')
    screenOf('phone', 402)
    vi.spyOn(HTMLTableSectionElement.prototype, 'getBoundingClientRect').mockReturnValue(box(0, 100))
    await open()
    await press('month-OCT'); await rest()
    expect(band().style.pointerEvents).toBe('auto')
    if (how === 'his own scroll') await act(async () => { wrap().scrollLeft += 60; moved() })
    await press('settings-open', false); await press('settings-rearrange', false)
    expect(band()).toBeNull()
    await press('roster-arrange', false)
    expect(band().style.pointerEvents, 'the copy drawn afresh').toBe('auto')
  })
  it.each([['NOV', '2026-11-01'], ['FEB', '2026-02-01']])('…and when a month lands with no scroll event heard: the year\'s start, %s (NOV to be drawn, FEB drawn), at once Approvals, Grid', async (m, day) => {
    setMemberTodayForTests('2026-12-28')
    screenOf('phone', 402)
    vi.spyOn(HTMLTableSectionElement.prototype, 'getBoundingClientRect').mockReturnValue(box(0, 100))
    await open()
    await press('month-JAN'); await rest()
    expect(band().style.pointerEvents, 'at the year\'s start the real names take them').toBe('none')
    act(() => { wrap().scrollLeft = 300; moved() })
    expect(band().style.pointerEvents, 'with his own scroll, at once').toBe('auto')
    act(() => { wrap().scrollLeft = 0; moved() })
    expect(band().style.pointerEvents).toBe('none')
    await press(`month-${m}`, false)
    await press('lw-tab-approvals', false); await beats(300)
    await press('lw-tab-grid', false); await beats(300)
    expect(firstDay()).toBe(day)
    expect(band().style.pointerEvents).toBe('auto')
  })

  it('an Undo\'s day near a month\'s end keeps its month lit while the grid stands there; his scroll hands it back to the readout', async () => {
    setMemberTodayForTests('2026-12-28')
    screenOf('phone', 402)
    await open()
    await press('month-FEB'); await rest()
    await act(async () => { focusDay('2026-11-28', { ifHidden: true }) }); await act(async () => { moved() }); await rest()
    expect([firstDay(), lit()], 'three days of November, the rest December').toEqual(['2026-11-28', 'month-NOV'])
    await act(async () => { wrap().scrollLeft += 30; moved() })
    expect(lit()).toBe('month-DEC')
  })

  it('a wide desktop still filling its year: DEC pressed before it is drawn keeps its light, however long the redraw takes', async () => {
    setMemberTodayForTests('2026-01-05')
    screenOf('desktop', 2560)
    render(<LeaveWarPage active={true} />)
    await waitFor(() => expect(months().length).toBeGreaterThan(1), { timeout: 8000 })
    expect(months(), 'December is not drawn yet').not.toContain('2026-12')
    const now = Date.now
    let late = 0
    vi.spyOn(Date, 'now').mockImplementation(() => now() + late)
    await act(async () => { fireEvent.click(screen.getByTestId('month-DEC')); late = 1500 })
    expect(months()).toContain('2026-12')
    expect(lit()).toBe('month-DEC')
  })

  it('a zoom while the months beside October are still drawing: October\'s days never go', async () => {
    setMemberTodayForTests('2026-12-28')
    screenOf('phone', 402)
    await open()
    await press('month-MAY'); await rest()
    wrap().style.overflowX = 'auto'
    await press('month-OCT')
    const outer = document.querySelector<HTMLElement>('.mx-outer')!
    const gone: string[] = []
    const mo = new MutationObserver(() => { if (!months().includes('2026-10')) gone.push(months().join(' ')) })
    mo.observe(wrap(), { childList: true, subtree: true })
    await act(async () => { for (let i = 0; i < 4; i++) outer.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, ctrlKey: true, bubbles: true, cancelable: true, clientX: 260, clientY: 5 })) })
    await beats(1500)
    mo.disconnect()
    expect(zoomOf(wrap()), 'zoomed in').toBeGreaterThan(1)
    expect(gone, 'October taken away').toEqual([])
    expect(firstDay().slice(0, 7)).toBe('2026-10')
  })
})

/* THE FRESH FABLE'S OWN (chat 648, 29 Dec 26, after the planner's): what the first design left. */
describe('a landing that stands is made again after every redraw that moves the days, not only a change of rows or months', () => {
  /* a period of four months on a desktop, a man there all through whose row widens the days, the grid landed on its last month */
  const atTheEnd = async (kind: 'phone' | 'desktop' = 'desktop') => {
    setMemberTodayForTests('2026-12-28')
    screenOf(kind, kind === 'phone' ? 402 : 1400)
    expect(createWar('FOUR', '2029-01-01', '2029-04-30')).toBe('created')
    selectWar(getState().wars.find(w => w.period.name === 'FOUR')!.period.id)
    wideMan = plainMan()
    render(<LeaveWarPage active={true} />)
    await waitFor(() => expect(months().length).toBeGreaterThan(1), { timeout: 8000 })
    if (kind === 'phone') { await press('month-MAR'); await rest(); expect([firstDay(), drawn(wideMan)]).toEqual(['2029-03-01', true]); return }
    await waitFor(() => expect(months()).toHaveLength(4), { timeout: 8000 })
    await press('month-APR'); await rest()
    expect(drawn(wideMan)).toBe(true)
    expect(lastDay()).toBe('2029-04-30')
  }
  /* his group's heading: pressed, it folds his row away; pressed again, it brings it back */
  const foldHim = async (want: boolean, by: (h: Element) => unknown = h => act(async () => { fireEvent.click(h) })) => {
    for (const h of [...wrap().querySelectorAll<HTMLElement>('td.grphd')]) {
      await by(h)
      if (drawn(wideMan) === want) return
      await by(h)
    }
    throw new Error('no heading folds his row')
  }

  it('the year\'s end: a group folded, then opened again (the year longer by its rows\' width): the last day stays in view, the month lit', async () => {
    await atTheEnd()
    await foldHim(false)
    expect(lastDay(), 'folded: the year is shorter, and the browser brings the grid in').toBe('2029-04-30')
    await foldHim(true)
    expect(lastDay(), 'opened again').toBe('2029-04-30')
    expect(lit()).toBe('month-APR')
  })

  /* (the walk of 29 Dec 26: the wheel turned on at the end of the year, the grid not moving, and the hold on December was gone (D1477)) */
  it('the year\'s end: a sideways wheel with nowhere to go moves nothing, and ends nothing; one the other way makes the grid his', async () => {
    await atTheEnd()
    const turn = (o: WheelEventInit) => act(async () => { wrap().dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, ...o })) })
    await turn({ deltaX: 300 }); await turn({ deltaY: 120, shiftKey: true })
    await foldHim(false); await foldHim(true)
    expect([lastDay(), lit()]).toEqual(['2029-04-30', 'month-APR'])
    /* TURNED ROUND (D4503; his D4792, 30 Dec 26). It asked that after his wheel a fold and an unfold put nothing back, and read it off 30 April no longer in
       view. A fold now keeps the place HE left: here 4 px short of the end, as a browser has moved it before the page hears of the scroll. What stays: the
       landing, 30 April whole in view, never comes back */
    await turn({ deltaX: -4 })
    wrap().scrollLeft -= 4
    const his = placeNow()
    await foldHim(false); await foldHim(true)
    expect(lastDay(), 'the wheel turned back: the landing is not put back after it').toBe('2029-04-29')
    stillAt(his, 'his place is')
    /* (the grid his already: the wheel has nothing to end, and measures nothing) */
    const width = vi.spyOn(wrap(), 'scrollWidth', 'get')
    await turn({ deltaX: 300 })
    expect(width, 'layout read under his wheel').not.toHaveBeenCalled()
  })

  it('the year\'s end: the window made narrower, then wider again: the month pressed is put back where it was asked for', async () => {
    await atTheEnd()
    const was = firstDay()
    expect(was < '2029-04-01', 'at 1400 wide April cannot reach the names: March days stand before it').toBe(true)
    await act(async () => { WIDE = 1000; fireEvent(window, new Event('resize')) })
    expect(firstDay(), 'at 1000 wide it can: its first day at the names (it stood on the same March day, 30 April out of view)').toBe('2029-04-01')
    expect(lit()).toBe('month-APR')
    await act(async () => { WIDE = 1400; fireEvent(window, new Event('resize')) })
    expect([firstDay(), lastDay()], 'and back at the year\'s end').toEqual([was, '2029-04-30'])
    /* (made wider, the browser brought the grid in to the shorter year by itself: nobody's scroll, so the landing still stands) */
    await act(async () => { WIDE = 1000; fireEvent(window, new Event('resize')) })
    expect(firstDay(), 'narrow once more').toBe('2029-04-01')
  })

  /* A PHONE: A TAP IS NOT A MOVE (the host's point, 29 Dec 26): any touch of the screen ended the landing, so on a phone a fold,
     Manning or a bid moved the days that a desktop keeps. */
  it('a phone: a month pressed, then a group folded and opened by a tap: the month stays at the names', async () => {
    await atTheEnd('phone')
    await foldHim(false, tapOn)
    expect(offNames('2029-03-01'), 'folded').toBeLessThanOrEqual(1)
    await foldHim(true, tapOn)
    expect(offNames('2029-03-01'), 'opened again').toBeLessThanOrEqual(1)
  })
  it('a phone: the page moved up by a finger in between, and come to rest: the same', async () => {
    await atTheEnd('phone')
    await act(async () => {
      fireEvent.touchStart(wrap(), { touches: at(200, 500) }); fireEvent.touchMove(wrap(), { touches: at(202, 300) })
      fireEvent.scroll(document); fireEvent.touchEnd(wrap(), { touches: [] }); fireEvent.scroll(document)
    })
    await beats(700)
    await foldHim(false, tapOn)
    expect(offNames('2029-03-01')).toBeLessThanOrEqual(1)
  })
  it('a phone: nothing is written while a finger is down, nor while the page still coasts from it; then the month is put back', async () => {
    await atTheEnd('phone')
    writes = 0
    await act(async () => { fireEvent.touchStart(wrap(), { touches: at(200, 500) }) })
    await foldHim(false)   // (a redraw under his finger, whatever brought it)
    expect([writes, offNames('2029-03-01') > 1], 'finger down: the days moved, nothing written').toEqual([0, true])
    await act(async () => { fireEvent.touchMove(wrap(), { touches: at(200, 300) }); fireEvent.scroll(document); fireEvent.touchEnd(wrap(), { touches: [] }) })
    await beats(250); await act(async () => { fireEvent.scroll(document) }); await beats(250)
    expect(writes, 'the page still coasts').toBe(0)
    await beats(500)
    expect(offNames('2029-03-01'), 'at rest').toBeLessThanOrEqual(1)
  })
  /* (the read of 29 Dec 26: the days had moved BEFORE this finger went down, so he aims at what he sees) */
  it('a phone: the month still owed from the touch before: a tap at once moves nothing under itself, and the month comes back a moment after', async () => {
    await atTheEnd('phone')
    await act(async () => { fireEvent.touchStart(wrap(), { touches: at(200, 500) }) })
    await foldHim(false)
    await act(async () => { fireEvent.touchMove(wrap(), { touches: at(200, 300) }); fireEvent.scroll(document); fireEvent.touchEnd(wrap(), { touches: [] }) })
    await beats(100)
    expect(offNames('2029-03-01'), 'owed').toBeGreaterThan(1)
    writes = 0
    for (const again of [1, 2]) {
      await act(async () => { fireEvent.touchStart(wrap(), { touches: at(200, 300) }); fireEvent.touchEnd(wrap(), { touches: [] }) })
      expect(writes, `before the click of tap ${again}`).toBe(0)
      await beats(100)
    }
    await beats(700)
    expect(offNames('2029-03-01'), 'at rest').toBeLessThanOrEqual(1)
    /* …and paid: the next tap gives the landing back as it lifts, as ever */
    await foldHim(true, tapOn)
    expect(offNames('2029-03-01'), 'nothing owed').toBeLessThanOrEqual(1)
  })
  it.each(['lifted', 'taken over'])('a phone: his finger on the row of a man who goes: the element is gone, its touch %s all the same', async how => {
    await atTheEnd('phone')
    const cell = wrap().querySelector(`[data-testid="row-${wideMan}"] td:last-of-type`)!
    await act(async () => { fireEvent.touchStart(cell, { touches: at(200, 300) }) })
    await foldHim(false)
    expect([cell.isConnected, offNames('2029-03-01') > 1]).toEqual([false, true])
    await act(async () => { (how === 'lifted' ? fireEvent.touchEnd : fireEvent.touchCancel)(cell, { touches: [] }) })
    if (how === 'lifted') { expect(offNames('2029-03-01'), 'given back at the lift').toBeLessThanOrEqual(1); return }
    /* TURNED ROUND (D4503; his D4792, 30 Dec 26). It asked that a fold then writes nothing; it now writes, to keep HIS place. What stays: 1 March never
       comes back to the names */
    const his = placeNow()
    await foldHim(true, tapOn); await foldHim(false, tapOn); await beats(700)
    stillAt(his, 'the browser took it: the grid is his, and stays at his place')
    expect(offNames('2029-03-01')).toBeGreaterThan(1)
  })
  it('…and a slide from it is known for his: the finger goes sideways on the gone row and lifts before any scroll is heard, and nothing is written', async () => {
    await atTheEnd('phone')
    const cell = wrap().querySelector(`[data-testid="row-${wideMan}"] td:last-of-type`)!
    await act(async () => { fireEvent.touchStart(cell, { touches: at(200, 300) }) })
    await foldHim(false)
    expect(cell.isConnected).toBe(false)
    writes = 0
    await act(async () => { fireEvent.touchMove(cell, { touches: at(188, 300) }); fireEvent.touchEnd(cell, { touches: [] }) })
    await beats(700)
    expect(writes).toBe(0)
  })
  it('every touch leaves nothing listening behind it: after its lift, its cancel, and the grid gone', async () => {
    await atTheEnd('phone')
    const button = document.body.appendChild(document.createElement('button')), live = new Set<string>()
    const add = button.addEventListener.bind(button), off = button.removeEventListener.bind(button)
    button.addEventListener = ((type: string, f: EventListener, o?: AddEventListenerOptions) => { live.add(type); add(type, o?.once ? e => { live.delete(type); f(e) } : f, o) }) as typeof button.addEventListener
    button.removeEventListener = ((type: string, f: EventListener, o?: EventListenerOptions) => { live.delete(type); off(type, f, o) }) as typeof button.removeEventListener
    for (const end of [fireEvent.touchEnd, fireEvent.touchCancel]) {
      await act(async () => { fireEvent.touchStart(button, { touches: at(200, 300) }) })
      expect(live.size, 'the premise: it listens while the finger is down').toBeGreaterThan(0)
      await act(async () => { end(button, { touches: [] }) })
      expect([...live]).toEqual([])
    }
    await act(async () => { fireEvent.touchStart(button, { touches: at(200, 300) }) })
    cleanup()
    expect([...live], 'the grid gone with a finger down').toEqual([])
    button.remove()
  })
  it('a phone: a finger that goes sideways, a touch the browser takes over, two fingers: the grid is his, and nothing is written after', async () => {
    const roads: [string, () => void][] = [
      ['sideways', () => { fireEvent.touchStart(wrap(), { touches: at(200, 300) }); fireEvent.touchMove(wrap(), { touches: at(188, 300) }); fireEvent.touchEnd(wrap(), { touches: [] }) }],
      ['taken over', () => { fireEvent.touchStart(wrap(), { touches: at(200, 300) }); fireEvent.touchCancel(wrap(), { touches: [] }) }],
      ['two fingers', () => { fireEvent.touchStart(wrap(), { touches: [...at(200, 300), ...at(260, 300)] }); fireEvent.touchEnd(wrap(), { touches: [] }) }],
    ]
    await atTheEnd('phone')
    for (const [name, road] of roads) {
      await press('month-MAR'); await rest()
      await act(async () => road())
      await beats(700)
      writes = 0
      /* TURNED ROUND (D4503; his D4792, 30 Dec 26). It asked this of a fold, which now writes, to keep HIS place. Asked as before of a redraw that is no
         fold: a bid that widens the days, after which a landing that stood would put 1 March back at the names */
      await widenByABid(name)
      expect([writes, offNames('2029-03-01') > 1], name).toEqual([0, true])
      const his = placeNow()
      await foldHim(false, tapOn); await foldHim(true, tapOn); await beats(700)
      stillAt(his, name); expect(offNames('2029-03-01'), name).toBeGreaterThan(1)
    }
  }, 40000)

  /* THE PAGE'S OWN SCROLL BAR (the host's point): it comes and goes with the page's height, and narrows the grid with no
     window-size event. jsdom has no ResizeObserver: the browser's word is sent by hand. */
  it('the year\'s end: the grid made narrower by the page\'s own scroll bar: the last day stays in view', async () => {
    let tell = () => {}
    vi.stubGlobal('ResizeObserver', class { cb: () => void; constructor(cb: () => void) { this.cb = cb } observe(el: Element) { if (el.classList.contains('mx-wrap')) tell = this.cb } unobserve() {} disconnect() {} })
    try {
      await atTheEnd()
      WIDE = 1385
      await act(async () => { tell() })
      expect(lastDay()).toBe('2029-04-30')
    } finally { vi.unstubAllGlobals() }
  })

  /* THE BOTTOM BAR IS BROUGHT IN BY THE BROWSER TOO, when the year gets shorter: its scroll event is no drag of his */
  it('the year\'s end: the bottom bar\'s own scroll, standing where the grid does, leaves the landing; his drag of it ends it', async () => {
    TALL = true
    await atTheEnd()
    await act(async () => { fireEvent(window, new Event('resize')) })
    const bar = document.querySelector<HTMLElement>('.mx-hbar')!
    expect(bar, 'the bar is up').toBeTruthy()
    await act(async () => { bar.scrollLeft = wrap().scrollLeft; fireEvent.scroll(bar); fireEvent.scroll(bar) })
    await foldHim(false); await foldHim(true)
    expect([lastDay(), lit()]).toEqual(['2029-04-30', 'month-APR'])
    await act(async () => { bar.scrollLeft = 0; fireEvent.scroll(bar) })
    expect(firstDay()).toBe('2029-01-01')
    await foldHim(false)
    expect(firstDay(), 'and there it stays').toBe('2029-01-01')
  })

  /* his rule of 19 Aug 26: a row stands while its man is there (the host's point) */
  it('a window made wider until the next month shows: a man posted in from that month has his row at once, and none when it is narrow again', async () => {
    setMemberTodayForTests('2026-12-28')
    screenOf('desktop', 800)
    expect(createWar('FOUR', '2029-01-01', '2029-04-30')).toBe('created')
    selectWar(getState().wars.find(w => w.period.name === 'FOUR')!.period.id)
    const man = plainMan()
    expect(setPostIn(man, '2029-02-01')).toBe(true)
    render(<LeaveWarPage active={true} />)
    await waitFor(() => expect(months()).toHaveLength(4), { timeout: 8000 })
    await press('month-JAN'); await rest()
    expect(drawn(man), 'January alone').toBe(false)
    await act(async () => { WIDE = 1400; fireEvent(window, new Event('resize')) })
    expect(lastDay().slice(0, 7), 'February in view').toBe('2029-02')
    expect(drawn(man)).toBe(true)
    await act(async () => { WIDE = 800; fireEvent(window, new Event('resize')) })
    expect(drawn(man)).toBe(false)
  })

  /* TURNED ROUND (D4503; his D4792, 30 Dec 26). It asked that the grid writes nothing of its own after his scroll. A fold now writes, to keep his days
     exactly where he put them; what stays is what that was for: his first day, through all three */
  it('…and never once the grid is his: after his own scroll a fold, an unfold and a narrower window all leave his first day where he put it', async () => {
    await atTheEnd()
    await act(async () => { wrap().scrollLeft -= 32 * 40; moved() })
    const his = placeNow()
    await foldHim(false); stillAt(his, 'folded')
    await foldHim(true); stillAt(his, 'opened again')
    await act(async () => { WIDE = 1000; fireEvent(window, new Event('resize')) })
    stillAt(his, 'the window made narrower')
    expect(firstDay()).toBe(his.day)
  })
})

/* HIS OWN PLACE THROUGH A FOLD AND THE MANNING ROWS (his D4792, 29 Dec 26: "after his own sideways scroll, folding or unfolding a group leaves the days
   exactly where he put them, however many groups he folds"; a phone and the Manning rows are held to the same here). Folding takes rows away, the days
   get narrower or wider, and the day he looked at slid from under his eye: a whole day and more for one group, a sliver for another, and the slivers added
   up. His place is one note, read before the first fold and kept until he moves the grid; every fold is worked out from it, never from the last one. */
describe('his own place: a fold or the Manning rows leave the days where he put them (D4792)', () => {
  /* a period of four months, everybody's rows drawn, landed on a month, then moved by him to the middle of March */
  const his = async (kind: 'phone' | 'desktop' = 'desktop') => {
    setMemberTodayForTests('2026-12-28')
    screenOf(kind, kind === 'phone' ? 402 : 1000)
    expect(createWar('FOUR', '2029-01-01', '2029-04-30')).toBe('created')
    selectWar(getState().wars.find(w => w.period.name === 'FOUR')!.period.id)
    wideMan = plainMan()
    render(<LeaveWarPage active={true} />)
    await waitFor(() => expect(months().length).toBeGreaterThan(1), { timeout: 8000 })
    await press('month-MAR'); await rest()
    expect(drawn(wideMan)).toBe(true)
    await act(async () => { wrap().scrollLeft += 157; moved() }); await rest()
    const p = placeNow()
    expect(p.day, 'the premise: a day in March, short of the names\' edge').toMatch(/^2029-03-0[68]$/)
    expect(p.off).toBeGreaterThan(1)
    return p
  }
  const heads = () => [...wrap().querySelectorAll<HTMLElement>('td.grphd')]
  const click = (el: Element) => act(async () => { fireEvent.click(el) })
  /* (a heading is drawn afresh as it folds: found again by its name) */
  const again = (h: Element) => heads().find(x => x.dataset.testid === (h as HTMLElement).dataset.testid)!
  const hisHead = async () => {
    for (const h of heads()) { await click(again(h)); const it = !drawn(wideMan); await click(again(h)); expect(drawn(wideMan)).toBe(true); if (it) return again(h) }
    throw new Error('no heading folds his row')
  }
  const manning = () => screen.getByTestId('counts-toggle')

  it.each(['desktop', 'phone'] as const)('a %s: a group whose rows widen every day by 2 px, folded and opened five times: his day stands still after every press', async kind => {
    const p = await his(kind), by = kind === 'phone' ? tapOn : click
    const h = await hisHead(); stillAt(p, 'finding it')
    for (let i = 0; i < 5; i++) {
      await by(again(h)); expect(drawn(wideMan)).toBe(false); stillAt(p, `fold ${i + 1}`)
      await by(again(h)); expect(drawn(wideMan)).toBe(true); stillAt(p, `opened ${i + 1}`)
    }
  })

  it('three groups, each off by under a pixel, folded, opened and folded in any order: the slivers never add up', async () => {
    shave = 0.0112
    const p = await his(), ids = heads().slice(0, 3)
    expect(ids).toHaveLength(3)
    const before = offOf(p.day)
    for (const [i, n] of [0, 1, 2, 1, 0, 1, 2, 0, 2, 1, 0, 2].entries()) { await click(again(ids[n]!)); stillAt(p, `press ${i + 1}`) }
    expect(offOf(p.day)).toBeCloseTo(before, 0)
  })

  it.each(['desktop', 'phone'] as const)('a %s: the Manning rows put away and brought back, by the button', async kind => {
    manW = 1.5
    const p = await his(kind), by = kind === 'phone' ? tapOn : click, was = manningNow(wrap())
    for (let i = 0; i < 3; i++) {
      await by(manning()); expect(manningNow(wrap())).toBe(!was); stillAt(p, `press ${2 * i + 1}`)
      await by(manning()); expect(manningNow(wrap())).toBe(was); stillAt(p, `press ${2 * i + 2}`)
    }
  })

  /* the rows come by other roads than their button, and each is the same change to the grid */
  it.each(['a bid that turns a row red opens them by itself', 'the person looking changes, and his own choice is open'])('a phone, the Manning rows folded: %s', async road => {
    manW = 1.5
    const p = await his('phone'), day = '2029-03-14', s = getState()
    if (manningNow(wrap())) await click(manning())
    expect(manningNow(wrap())).toBe(false); stillAt(p, 'folded')
    const other = s.people.find(x => x.id !== wideMan && x.from === null && x.to === null && !x.past && !s.spans.has(x.id) && drawn(x.id))!.id
    if (road.startsWith('a bid')) {
      const count = { kind: 'people' as const, filter: {} }, have = ruleHave(count, s.people, s.grid, s.states, day)
      await act(async () => { expect(saveManningRule({ id: 'test-red', label: 'Test crew', count, threshold: { amber: have, red: have } })).toBe(true) })
      await click(screen.getByTestId(`cell-${other}-${day}`))
      await click(screen.getByTestId('bid-LL'))
    } else {
      localStorage.setItem(`lw:manning:${other}`, 'open')
      await act(async () => { setViewer(other) })
    }
    expect(manningNow(wrap()), 'opened').toBe(true); stillAt(p, 'opened')
    await tapOn(manning()); expect(manningNow(wrap())).toBe(false); stillAt(p, 'put away by the button')
    localStorage.clear()
  })

  it('while his place stands, a bid that widens the days between two folds moves nothing either', async () => {
    const p = await his(), h = await hisHead()
    await click(again(h)); stillAt(p, 'folded')
    await widenByABid(); stillAt(p, 'a bid')
    await click(again(h)); stillAt(p, 'opened again')
  })

  it('he scrolls on after a fold: the newer place is his, and the older one never comes back', async () => {
    const p = await his(), h = await hisHead()
    await click(again(h))
    await act(async () => { wrap().scrollLeft += 200; moved() })
    const now = placeNow()
    expect(now.day).not.toBe(p.day)
    await click(again(h)); stillAt(now, 'opened again')
    await click(again(h)); stillAt(now, 'folded again')
  })

  /* the arrow keys, Tab: the grid has moved and the page has not heard */
  it('a scroll the page has not heard yet, then a fold: the place he sees, never the month he pressed', async () => {
    const h = await (async () => { await his(); return hisHead() })()
    await press('month-FEB'); await rest()
    expect(offNames('2029-02-01'), 'landed').toBeLessThanOrEqual(1)
    wrap().scrollLeft += 47
    const p = placeNow()
    await click(again(h)); stillAt(p, 'folded')
    await act(async () => { moved() })
    await click(again(h)); stillAt(p, 'opened again')
  })

  /* the row of a man who left on 1 March goes as the grid comes to rest: the older note of the first day in view waits for that redraw too */
  it('a fold in the moment before the grid comes to rest, and a row then goes: one correction, not two', async () => {
    await his(); const h = await hisHead()
    const goes = getState().people.find(x => x.id !== wideMan && x.from === null && x.to === null && !x.past && !getState().spans.has(x.id) && drawn(x.id))!.id
    await press('month-JAN'); await rest()
    await act(async () => { expect(setPostOut(goes, '2029-03-01')).toBe(true) }); await rest()
    await act(async () => { wrap().scrollLeft = 0; moved() })
    await act(async () => { wrap().scrollLeft = 59 * dayW(wrap()) + 157; moved() })
    const now = placeNow()
    expect([now.day.slice(0, 7), drawn(goes)], 'he looks at March; the man who left is still drawn').toEqual(['2029-03', true])
    /* (in one turn with the look above, so no timer of the rest can come between) */
    fireEvent.click(again(h)); stillAt(now, 'folded'); expect(drawn(goes), 'the premise: not at rest yet').toBe(true)
    bump += 0.7
    await beats(700)
    expect(drawn(goes), 'his row went at the rest').toBe(false)
    stillAt(now, 'and the days, changed again by it, stand')
  })

  /* the older note measures its correction from where the redraw began: made on top of his place's, the days went twice as far */
  it('…and where the row that goes is the one that makes the days wide', async () => {
    await his()
    const ids = heads(), other = await (async () => {
      for (const h of ids) { await click(again(h)); const stays = drawn(wideMan); await click(again(h)); if (stays) return again(h) }
      throw new Error('every heading folds his row')
    })()
    await press('month-JAN'); await rest()
    await act(async () => { expect(setPostOut(wideMan, '2029-03-01')).toBe(true) }); await rest()
    await act(async () => { wrap().scrollLeft = 0; moved() })
    await act(async () => { wrap().scrollLeft = 59 * dayW(wrap()) + 157; moved() })
    const now = placeNow()
    expect([now.day.slice(0, 7), drawn(wideMan)], 'he looks at March; the man who left is still drawn').toEqual(['2029-03', true])
    fireEvent.click(again(other)); stillAt(now, 'folded'); expect(drawn(wideMan), 'the premise: not at rest yet').toBe(true)
    await beats(700)
    expect(drawn(wideMan), 'his row went at the rest').toBe(false)
    stillAt(now, 'one correction, not two')
  })

  describe('under a finger', () => {
    const down = (x = 200, y = 500) => act(async () => { fireEvent.touchStart(wrap(), { touches: at(x, y) }) })
    const up = () => act(async () => { fireEvent.touchEnd(wrap(), { touches: [] }) })
    it('down, a fold, a figure row redrawn by itself, the lift: nothing written while it is down; then the day comes back', async () => {
      const p = await his('phone'), h = await hisHead()
      if (!manningNow(wrap())) await click(manning())
      stillAt(p, 'Manning open')
      await down(); writes = 0
      await click(again(h))
      await act(async () => { bump += 0.3; expect(setFlyDays([{ iso: '2029-03-07', p: 12 }])).toBeTruthy() })
      expect(writes, 'nothing under the finger').toBe(0)
      expect(Math.abs(offOf(p.day) - p.off), 'the premise: the days moved').toBeGreaterThan(1)
      await up(); await beats(700)
      stillAt(p, 'lifted')
    })
    it('down, folded and opened again and folded, the lift: worked out from his place, not from what the finger covered', async () => {
      const p = await his('phone'), h = await hisHead()
      await down(); writes = 0
      await click(again(h)); await click(again(h)); await click(again(h))
      expect(writes).toBe(0)
      await up(); await beats(700)
      stillAt(p, 'lifted')
      await click(again(h)); stillAt(p, 'opened again')
    })
    it('the browser takes the touch over for the page, and a fold comes while the page still coasts: nothing written until it rests, then his day', async () => {
      const p = await his('phone'), h = await hisHead()
      await down()
      await act(async () => { fireEvent.touchMove(wrap(), { touches: at(201, 400) }); fireEvent.touchCancel(wrap(), { touches: [] }); fireEvent.scroll(document) })
      writes = 0
      /* (the coast's next scroll in one turn with the fold: a redraw here takes longer than the coast's own lull) */
      fireEvent.click(again(h)); fireEvent.scroll(document)
      await beats(250); await act(async () => { fireEvent.scroll(document) }); await beats(250)
      expect(writes, 'the page still coasts').toBe(0)
      expect(Math.abs(offOf(p.day) - p.off)).toBeGreaterThan(1)
      await beats(500)
      stillAt(p, 'at rest')
    })
    it.each(['sideways', 'a second finger'])('a fold under it, then %s: the grid is his from there, and what was owed is not paid', async how => {
      const p = await his('phone'), h = await hisHead()
      await down()
      await click(again(h))
      writes = 0
      await act(async () => {
        if (how === 'sideways') fireEvent.touchMove(wrap(), { touches: at(180, 500) })
        else fireEvent.touchStart(wrap(), { touches: [...at(200, 500), ...at(260, 500)] })
        fireEvent.touchEnd(wrap(), { touches: [] })
      })
      await beats(700)
      expect(writes).toBe(0)
      expect(Math.abs(offOf(p.day) - p.off)).toBeGreaterThan(1)
    })
  })

  describe('at the ends', () => {
    it('the year\'s end: a fold brings the year in, and opening gives him his place back, a window made narrower and wider in between', async () => {
      await his(); const h = await hisHead()
      await act(async () => { wrap().scrollLeft = 1e6; moved() }); await rest()
      await act(async () => { wrap().scrollLeft -= 13; moved() })
      const p = placeNow()
      await click(again(h))
      expect(lastDay(), 'as near as the shorter year allows').toBe('2029-04-30')
      await act(async () => { WIDE = 700; fireEvent(window, new Event('resize')) })
      stillAt(p, 'narrower, it can stand where he put it')
      await act(async () => { WIDE = 1000; fireEvent(window, new Event('resize')) })
      expect(lastDay()).toBe('2029-04-30')
      await click(again(h)); stillAt(p, 'opened again')
    })
    it('the year\'s start: nothing moves', async () => {
      await his(); const h = await hisHead()
      await act(async () => { wrap().scrollLeft = 0; moved() }); await rest()
      for (let i = 0; i < 4; i++) { await click(again(h)); expect([wrap().scrollLeft, firstDay()]).toEqual([0, '2029-01-01']) }
    })
    it('a period that fits whole: nothing is written', async () => {
      setMemberTodayForTests('2026-12-28')
      screenOf('desktop', 2200)
      expect(createWar('ONE', '2029-01-01', '2029-01-31')).toBe('created')
      selectWar(getState().wars.find(w => w.period.name === 'ONE')!.period.id)
      wideMan = plainMan()
      render(<LeaveWarPage active={true} />)
      await waitFor(() => expect(months()).toHaveLength(1), { timeout: 8000 }); await rest()
      writes = 0
      for (const h of heads().slice(0, 3)) { await click(h); await click(again(h)) }
      expect([writes, wrap().scrollLeft, firstDay()]).toEqual([0, 0, '2029-01-01'])
    })
    /* THE WINDOW MADE SO WIDE THAT THE WHOLE PERIOD FITS (a reader's find, 30 Dec 26): the browser brings the grid to 0, the only place it can stand, and that
       is nobody's scroll. Read as "not laid out", it ended his note, and the month he had pressed. `heard`: when the page hears of the browser's own move */
    const FITS = 4600
    const wide = async (px: number, heard: 'first' | 'after' | 'never') => {
      const resize = () => act(async () => { fireEvent(window, new Event('resize')) }), scroll = () => act(async () => { moved() })
      WIDE = px
      if (heard === 'first') await scroll()
      await resize()
      if (heard === 'after') await scroll()
      await beats(300)
    }
    it.each(['first', 'after', 'never'] as const)('a group folded, the window widened until the whole period fits, then narrowed: his place comes back (the browser\'s scroll heard: %s)', async heard => {
      const p = await his(), h = await hisHead()
      await click(again(h)); stillAt(p, 'folded')
      await wide(FITS, heard)
      expect([wrap().scrollLeft, firstDay(), lastDay()], 'the premise: all of it in view').toEqual([0, '2029-01-01', '2029-04-30'])
      await wide(1000, heard); stillAt(p, 'narrow again')
      await click(again(h)); stillAt(p, 'opened again')
    })
    it('…the same through the Manning rows: put away while it is narrow, brought back while it all fits', async () => {
      manW = 1.5
      const p = await his(), was = manningNow(wrap())
      await click(manning()); expect(manningNow(wrap())).toBe(!was); stillAt(p, 'one press')
      await wide(FITS, 'after')
      await click(manning()); expect(manningNow(wrap())).toBe(was)
      expect(wrap().scrollLeft, 'the premise: it all fits').toBe(0)
      await wide(1000, 'after'); stillAt(p, 'narrow again')
      await click(manning()); expect(manningNow(wrap())).toBe(!was); stillAt(p, 'and once more')
    })
    it.each(['first', 'after', 'never'] as const)('…and a month he pressed is back at the names (his D1477; the browser\'s scroll heard: %s)', async heard => {
      await his(); const h = await hisHead()
      await press('month-MAR'); await rest()
      await wide(FITS, heard)
      expect(wrap().scrollLeft, 'the premise: it all fits').toBe(0)
      await wide(1000, heard)
      expect(offNames('2029-03-01'), 'narrow again').toBeLessThanOrEqual(1)
      expect(lit()).toBe('month-MAR')
      await click(again(h)); expect(offNames('2029-03-01'), 'folded').toBeLessThanOrEqual(1)
    })
    it('his own scroll back to the beginning of a period that does not fit is his: the older place never comes back', async () => {
      const p = await his(), h = await hisHead()
      await click(again(h)); stillAt(p, 'folded')
      await act(async () => { wrap().scrollLeft = 0; moved() })
      await wide(900, 'never'); await click(again(h)); await wide(1000, 'after')
      expect([wrap().scrollLeft, firstDay()]).toEqual([0, '2029-01-01'])
    })
  })

  it('a month pressed after a fold ends his place: the month stays at the names through the next folds', async () => {
    await his(); const h = await hisHead()
    await click(again(h))
    await press('month-FEB'); await rest()
    for (let i = 0; i < 3; i++) { await click(again(h)); expect(offNames('2029-02-01'), `press ${i + 1}`).toBeLessThanOrEqual(1) }
  })
  it('another page over the grid ends it too, and the grid comes back where it stood', async () => {
    await his('phone'); const h = await hisHead()
    await click(again(h))
    const now = placeNow()
    await press('lw-tab-approvals', false); await beats(300)
    await press('lw-tab-grid', false); await rest()
    stillAt(now, 'back on the grid')
    await click(again(h)); stillAt(now, 'opened again')
  }, 30000)
})

describe('his finger on the grid ends the jump\'s own time', () => {
  it.each(['put down and held', 'gone sideways'])('a phone: a month pressed, his finger %s before its rows are read: the redraw that takes a row away writes no scroll', async how => {
    setMemberTodayForTests('2026-12-28')
    wideMan = leaves('2026-02-01')
    screenOf('phone', 402)
    await open()
    await press('month-FEB'); await rest()
    await press('month-JAN'); await rest()
    expect(drawn(wideMan)).toBe(true)
    /* the clock held from the press on: the jump's own time (1.2 s) never runs out by itself, however slow the machine */
    const t = Date.now()
    vi.spyOn(Date, 'now').mockImplementation(() => t)
    await press('month-FEB')
    expect([firstDay(), drawn(wideMan)], 'landed, its rows not read yet').toEqual(['2026-02-01', true])
    writes = 0
    await act(async () => {
      fireEvent.touchStart(wrap(), { touches: at(200, 300) })
      if (how === 'gone sideways') { fireEvent.touchMove(wrap(), { touches: at(150, 300) }); fireEvent.touchEnd(wrap(), { touches: [] }) }
    })
    await rest()
    expect(drawn(wideMan), 'his row went at the scroll\'s rest').toBe(false)
    expect(writes, 'writes under his finger').toBe(0)
  })
})

/* A LANDING IS ITS PERIOD'S (the read of 29 Dec 26): it keeps the lit month by its number in the year, and a squadron's war loaded in another's place asks
   for no day. 142 on AUG, then 149, whose year begins in April: the eighth button, NOV, was lit over August */
describe('another squadron\'s war in place of this one', () => {
  const world = (unit: string, start: string, open = '') => {
    const b = memoryBackend()
    initStore(b, { unit }); setRole('admin')
    expect(createWar(unit, start, '2029-12-31')).toBe('created')
    selectWar(getState().wars.find(w => w.period.name === unit)!.period.id)
    if (open) expect(openDates(open, '2029-10-31')).toBe('set')
    return b
  }
  const load = (b: ReturnType<typeof world>, unit: string) => act(async () => { initStore(b, { unit, started: true, keepListeners: true }); setRole('admin') })
  it.each([
    ['its year from April: today', '2029-04-01', '', '2029-08-05', 'month-AUG'],
    ['its year from April, open from 10 September', '2029-04-01', '2029-09-10', '2029-09-10', 'month-SEP'],
    ['the same year: the grid stays where he was', '2029-01-01', '2029-09-10', '2029-08-01', 'month-AUG'],
  ])('a phone, AUG pressed, 149 picked, %s', async (_what, start, from, day, month) => {
    setMemberTodayForTests('2029-08-05')
    screenOf('phone', 402)
    const other = world('u149', start, from)
    world('u142', '2029-01-01')
    await open()
    await press('month-AUG'); await rest()
    expect([firstDay(), lit()]).toEqual(['2029-08-01', 'month-AUG'])
    await load(other, 'u149')
    expect([firstDay(), lit()], 'at once').toEqual([day, month])
    /* the mark its period opens with, as when the tab is opened or a period picked, though the view stays (D1177) */
    expect(ringed(), 'its landing day is ringed').toEqual([from || '2029-08-05'])
    await act(async () => { moved() }); await rest()
    expect([firstDay(), lit()], 'at rest').toEqual([day, month])
  }, 30000)
  /* (the read of 29 Dec 26) Undo brings back the other period with the changed day already in view: the landing asked for in the period left was dropped
     with it and none took its place, so the next squadron's war was never landed */
  it('…after an Undo that brought back the other period, its day in view: 149 still opens on its own day', async () => {
    setMemberTodayForTests('2029-08-05')
    screenOf('phone', 402)
    const other = world('u149', '2029-04-01', '2029-09-10')
    world('u142', '2029-01-01')
    expect(createWar('next', '2030-01-01', '2030-12-31')).toBe('created')
    const next = getState().wars.find(w => w.period.name === 'next')!.period.id
    await open()
    await press('month-JAN'); await rest()
    await act(async () => { selectWar(next); focusDay('2030-01-02', { ifHidden: true }) })
    await act(async () => { moved() }); await rest()
    await load(other, 'u149')
    expect([firstDay(), lit()], 'at once').toEqual(['2029-09-10', 'month-SEP'])
    await act(async () => { moved() }); await rest()
    expect([firstDay(), lit()], 'at rest').toEqual(['2029-09-10', 'month-SEP'])
  }, 30000)
  it('…and picked on Approvals: back on the grid, the same', async () => {
    setMemberTodayForTests('2029-08-05')
    screenOf('phone', 402)
    const other = world('u149', '2029-04-01', '2029-09-10')
    world('u142', '2029-01-01')
    await open()
    await press('month-FEB'); await rest()
    await press('lw-tab-approvals', false)
    await load(other, 'u149'); await beats(300)
    await press('lw-tab-grid', false); await rest()
    expect([firstDay(), lit()]).toEqual(['2029-09-10', 'month-SEP'])
  }, 30000)

  /* HIS PLACE IS ONE SQUADRON'S TOO (a reader's find, 30 Dec 26): two squadrons' periods of the same dates share an id, so his note through a fold (D4792) outlived
     the change, and the first redraw of 149's grid put 142's day and distance back in it. The days of the two are of different widths */
  describe('his place through a fold ends with his squadron, the dates the same', () => {
    const head = () => wrap().querySelector<HTMLElement>('td.grphd')!
    const fold = () => act(async () => { fireEvent.click(head()) })
    const lift = async () => { await act(async () => { fireEvent.touchEnd(wrap(), { touches: [] }) }); await beats(700) }
    const in142 = async () => {
      setMemberTodayForTests('2029-08-05')
      screenOf('phone', 402)
      const other = world('u149', '2029-01-01')
      const same = getState().period.id
      world('u142', '2029-01-01')
      expect(getState().period.id, 'the premise: one id for the two').toBe(same)
      await open()
      await press('month-MAY'); await rest()
      await act(async () => { wrap().scrollLeft += 157; moved() }); await rest()
      return { other, p: placeNow() }
    }
    /* 149 picked, its days wider: the grid stands where it stood, and nothing of 142's is written, then or at any redraw after */
    const pick149 = async (other: ReturnType<typeof world>) => {
      const stood = wrap().scrollLeft
      writes = 0; bump = 1.5
      await load(other, 'u149')
      return stood
    }
    it('a group folded in 142, 149 picked, then a bid there that widens its days: nothing is written, and his next fold keeps the place he sees in 149', async () => {
      const { other, p } = await in142()
      await fold(); stillAt(p, 'folded in 142')
      const stood = await pick149(other)
      await act(async () => { moved() }); await rest()
      await widenByABid('in 149')
      expect([writes, wrap().scrollLeft], 'the place written, and where it stands').toEqual([0, stood])
      const now = placeNow()
      await fold(); stillAt(now, 'a group folded in 149')
      await widenByABid('in 149'); stillAt(now, 'and it stands there')
    }, 30000)
    it('…the same where it is owed under a finger: 149 comes while the finger is down, and its lift pays nothing', async () => {
      const { other, p } = await in142()
      await act(async () => { fireEvent.touchStart(wrap(), { touches: at(200, 500) }) })
      await act(async () => { bump = 0.4 }); await fold()
      expect(Math.abs(offOf(p.day) - p.off), 'the premise: the days moved under it, and he is owed them').toBeGreaterThan(1)
      const stood = await pick149(other)
      await lift()
      expect([writes, wrap().scrollLeft], 'the place written, and where it stands').toEqual([0, stood])
    }, 30000)
  })
})

/* the second tap of a double tap is eaten as it lands, its touchstart with it; a finger trembles, and its touchmove was heard alone */
describe('a touch the page was never told of moves nothing (chat 648, 29 Dec 26)', () => {
  it('a phone: landed on February, an eaten finger moves by a pixel, and a row that widened the days goes: February stays at the names', async () => {
    setMemberTodayForTests('2026-12-28')
    wideMan = leaves('2026-02-01')
    screenOf('phone', 402)
    await open()
    await press('month-FEB'); await rest()
    await press('month-JAN'); await rest()
    await press('month-FEB')
    expect([firstDay(), drawn(wideMan)], 'landed, its rows not read yet').toEqual(['2026-02-01', true])
    /* (the jump's own time is over: only the landing holds the day now) */
    const later = Date.now() + 2000
    vi.spyOn(Date, 'now').mockImplementation(() => later)
    await act(async () => { fireEvent.touchMove(wrap(), { touches: at(201, 300) }) })
    await rest()
    expect(drawn(wideMan), 'he left on 31 January').toBe(false)
    expect(offNames('2026-02-01'), 'px between 1 February and the names').toBeLessThanOrEqual(1)
  })
})

describe('a landing\'s own scroll is not a scroll in motion', () => {
  /* The drawing takes its beat 16 ms on while the grid is scrolling (an idle moment never comes under a moving scroll) and at
     the browser's idle moments at rest (jsdom has none: 48 ms). The scroll a landing writes was counted as motion, so the
     desktop drew its year back to back, 16 ms apart, before the first sight of the grid: opening measured up to a second later. */
  it('after a month pressed and its scroll heard, the drawing\'s next beat is a resting one; after his own scroll, a moving one', async () => {
    setMemberTodayForTests('2026-12-28')
    screenOf('phone', 402)
    await open()
    await press('month-FEB'); await rest()
    const beat: number[] = []
    const timer = window.setTimeout
    vi.spyOn(window, 'setTimeout').mockImplementation(((fn: TimerHandler, ms?: number, ...more: unknown[]) => { if (ms === 16 || ms === 48) beat.push(ms); return timer(fn, ms, ...more) }) as typeof window.setTimeout)
    /* April is drawn already (the phone's months ahead of February): the press only scrolls, and its scroll wakes the drawing */
    await press('month-APR')
    expect(firstDay()).toBe('2026-04-01')
    expect(beat[0], 'the first beat asked for after the landing\'s own scroll').toBe(48)
    await rest()
    beat.length = 0
    await act(async () => { wrap().scrollLeft += 300; moved() })
    expect(beat[0], 'and after his').toBe(16)
  }, 40000)
})

describe('the grid made ahead of its first visit', () => {
  /* After sign-in the Leave War is made off screen, so its first visit is quick. It is laid out there though nobody sees it,
     its scroll at the year's start. Read as "the months in view", January took the place of the month the period opens on,
     and its rows; the first visit then drew December and its rows again before anything showed (0.7 s on a desktop, measured). */
  it('keeps the month the period will open on, and that month\'s rows, until it is shown; then it lands there', async () => {
    setMemberTodayForTests('2026-12-28')
    /* no period picked before the page is made (picking one asks for its day, and the app made ahead has asked for none):
       a man with nothing on this period, gone since January */
    expect(getState().focusDate, 'no day asked for yet, as after sign-in').toBeNull()
    const man = getState().people.find(p => p.from === null && p.to === null && !p.past && !getState().spans.has(p.id))!.id
    expect(setPostOut(man, '2026-02-01')).toBe(true)
    screenOf('phone', 402)
    const { rerender } = render(<LeaveWarPage active={false} />)
    await waitFor(() => expect(months().length).toBeGreaterThan(0), { timeout: 8000 })
    /* nobody touches anything: after two idle seconds the grid off screen draws on, a month a beat */
    await beats(4500); await rest()
    expect(months(), 'December, never January').toEqual(expect.arrayContaining(['2026-12']))
    expect(months()).not.toContain('2026-01')
    expect(drawn(man), 'a man gone since January is not in December').toBe(false)
    const seen: string[] = []
    const mo = new MutationObserver(() => { if (!months().includes('2026-12') || drawn(man)) seen.push(`${months().join()} ${drawn(man) ? 'with him' : ''}`) })
    mo.observe(wrap(), { childList: true, subtree: true })
    await act(async () => { rerender(<LeaveWarPage active={true} />) })
    expect(lastDay(), 'landed on 28 December: the year\'s last days').toBe('2026-12-31')
    await act(async () => { moved() }); await rest()
    mo.disconnect()
    expect(seen, 'December gone, or his row back, at any redraw').toEqual([])
    expect(lastDay()).toBe('2026-12-31')
  }, 60000)
})

describe('the rows of a landing are drawn with its first redraw', () => {
  it('landingWindow: the months a landing shows, the year\'s end pushed back', () => {
    expect(landingWindow('2026-06-25', '2026-01-01', '2026-12-31', 14)).toBe('2026-06|2026-07')
    expect(landingWindow('2026-06-05', '2026-01-01', '2026-12-31', 14)).toBe('2026-06|2026-06')
    expect(landingWindow('2026-12-28', '2026-01-01', '2026-12-31', 14), 'the last fourteen days').toBe('2026-12|2026-12')
    expect(landingWindow('2026-12-28', '2026-01-01', '2026-12-31', 45)).toBe('2026-11|2026-12')
    expect(landingWindow('2026-01-01', '2026-01-01', '2026-01-20', 45), 'a period shorter than the view').toBe('2026-01|2026-01')
    expect(landingWindow('2025-11-03', '2026-01-01', '2026-12-31', 14), 'a day before the period: its start').toBe('2026-01|2026-01')
  })

  it('the other period picked: no redraw of it holds a man who left this one in February', async () => {
    setMemberTodayForTests('2026-12-28')
    const man = leaves('2026-03-01')
    screenOf('phone', 402)
    const seen: string[] = []
    render(<Profiler id="war" onRender={() => { if (document.querySelector('.mx-wrap') && months()[0]?.startsWith('2027')) seen.push(`${months()[0]} ${drawn(man) ? 'with him' : 'without him'}`) }}><LeaveWarPage active={true} /></Profiler>)
    await waitFor(() => expect(months().length).toBeGreaterThan(1), { timeout: 8000 }); await act(async () => { moved() }); await rest()
    await press('month-FEB'); await rest()
    expect(drawn(man), 'there in February 2026').toBe(true)
    await act(async () => { selectWar('y2027') })
    expect(firstDay()).toBe('2027-01-01')
    expect(seen.length, 'the period was redrawn').toBeGreaterThan(0)
    expect(seen.filter(s => s.endsWith('with him')), 'redraws of 2027 with him in it').toEqual([])
  })
})

/* THE BUILDER'S OWN (chat 648, 29 Dec 26): what reading the change line by line found */
describe('a landing kept or standing, on the roads round it', () => {
  it('another period picked from a last month: that period\'s last month is never drawn first (the Required rows ask for a measure before the grid has its new months)', async () => {
    setMemberTodayForTests('2026-12-28')
    screenOf('desktop', 1400)   // (the Required rows show: a phone opens with Manning shut)
    for (const y of ['2029', '2030']) expect(createWar(y, `${y}-01-01`, `${y}-06-30`)).toBe('created')
    const id = (y: string) => getState().wars.find(w => w.period.name === y)!.period.id
    selectWar(id('2029'))
    const seen: string[] = []
    render(<Profiler id="war" onRender={() => { if (document.querySelector('.mx-wrap') && months()[0]?.startsWith('2030')) seen.push(months().join(' ')) }}><LeaveWarPage active={true} /></Profiler>)
    await waitFor(() => expect(months()).toHaveLength(6), { timeout: 20000 })
    await press('month-JUN'); await rest()
    expect(lastDay()).toBe('2029-06-30')
    act(() => { selectWar(id('2030')) })
    /* (this same moment only: at its idle beats a desktop goes on to draw the whole period) */
    const first = [...seen]
    expect(firstDay()).toBe('2030-01-01')
    expect(first.length, 'the period was redrawn').toBeGreaterThan(0)
    expect(first.filter(m => m.includes('2030-06')), 'redraws of the new period with its June').toEqual([])
  })

  it('a period picked on Approvals, another page, back: it stands on the period\'s day, though the browser moved the grid in meanwhile', async () => {
    setMemberTodayForTests('2026-12-28')
    screenOf('phone', 402)
    const { rerender } = render(<LeaveWarPage active={true} />)
    await waitFor(() => expect(months().length).toBeGreaterThan(1), { timeout: 8000 }); await act(async () => { moved() }); await rest()
    await press('month-SEP'); await rest()
    await press('lw-tab-approvals', false)
    await act(async () => { selectWar('y2027') })
    await act(async () => { rerender(<LeaveWarPage active={false} />) })
    expect(wrap().scrollLeft, 'the grid stands where September was, the landing still to come').toBeGreaterThan(0)
    await act(async () => { moved() })
    await act(async () => { rerender(<LeaveWarPage active={true} />) })
    await act(async () => { moved() }); await rest()
    expect(firstDay()).toBe('2027-01-01')
  }, 30000)

  it('a month pressed, Approvals, a redraw while the grid is hidden that moves its days: back on the grid the month stands at the names', async () => {
    setMemberTodayForTests('2026-12-28')
    screenOf('phone', 402)
    wideMan = plainMan()
    await open()
    await press('month-MAR'); await rest()
    expect([firstDay(), drawn(wideMan)]).toEqual(['2026-03-01', true])
    await press('lw-tab-approvals', false)
    await act(async () => { expect(setPostOut(wideMan, '2026-01-10')).toBe(true) }); await beats(300)
    expect(drawn(wideMan), 'his row went, and the days narrowed').toBe(false)
    await press('lw-tab-grid', false); await rest()
    expect(offNames('2026-03-01')).toBeLessThanOrEqual(1)
  }, 30000)

  it('a phone: a month pressed and at once Approvals, by finger; back by finger, the month stands at the names though a row went', async () => {
    setMemberTodayForTests('2026-12-28')
    wideMan = leaves('2026-02-01')
    screenOf('phone', 402)
    await open()
    await press('month-FEB'); await rest()
    await press('month-JAN'); await rest()
    expect(drawn(wideMan)).toBe(true)
    const tap = (id: string) => tapOn(screen.getByTestId(id))
    await tap('month-FEB')
    await tap('lw-tab-approvals')
    await beats(1500)   // he looks at the list: the jump's own time is long over
    await tap('lw-tab-grid'); await rest()
    expect(drawn(wideMan), 'he left on 31 January').toBe(false)
    expect(offNames('2026-02-01'), 'px between 1 February and the names').toBeLessThanOrEqual(1)
  })

  /* THE NEWEST ASK IS THE ONLY ONE, for the ring too (the host's point): the ring looks for its cell for up to four seconds, and
     found in a month pressed meanwhile it moved the page up or down to a man he had left. */
  it('a request\'s dates, then a month pressed while its cell is still looked for: the page is not moved to that man, nor his day ringed', async () => {
    setMemberTodayForTests('2026-12-28')
    screenOf('phone', 402)
    await open()
    const man = getState().people.find(p => p.from === null && p.to === null && !p.past)!.id
    /* a slow page: his cell has no place on the screen yet */
    let laid = false
    const rect = Element.prototype.getBoundingClientRect
    Element.prototype.getBoundingClientRect = function (this: Element) { return (this as HTMLElement).dataset?.testid === `cell-${man}-2026-02-24` ? box(200, laid ? 30 : 0) : rect.call(this) }
    const moves = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
    const ringed = () => document.querySelectorAll('.lw-ring').length
    await act(async () => { ringCell(man, '2026-02-24') }); await beats(80)
    await press('month-JAN')
    laid = true; await beats(300)
    expect([moves.mock.calls.length, ringed()]).toEqual([0, 0])
    /* …and with no newer ask it is found and ringed */
    await act(async () => { ringCell(man, '2026-02-24') }); await beats(300)
    expect(ringed()).toBe(1)
  }, 30000)
})

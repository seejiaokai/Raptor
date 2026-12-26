// @vitest-environment jsdom
/* [HIST-JUMP-EMPTY-SEAT] — A TAP ON A CHANGE WHOSE SEAT IS EMPTY NOW LANDS ON ITS ROW (the owner's find, 10 Oct 26, on
   his iPhone: "It says the detail is shown on the scheduler board. But when I go to the schedule board and click the
   same thing it says the detail is shown on the week, not on the board").

   A "moved in / moved out" line names ONE place: the seat on its row. A row that lists its people draws a seat only
   while someone is in it, so an emptied seat is drawn on neither page — and the tap, finding the row still standing,
   concluded the detail was on the OTHER page and said so. Each page sent him to the other.

   THE ROLL-CALL IS THE LOOP (docs/bug-check-order.md §8.1): every kind of seat a change line can name, emptied, on
   BOTH pages that edit — and the read-only page beside them. Driven through the changes window's own lines, by the
   engine's own writers (the drop's fillSlot, the tap-off's setSlotVal).

   What this file cannot prove: jsdom has no layout, so the scroll is a no-op here — that the landing is brought on
   screen, on a phone too, is measured in e2e/geometry.spec.ts. */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, setSession, notify } from '../state/store'
import { setSlotVal, slotVal, fillSlot, lastFilled, rowPlaces, txtSet } from '../engine/slots'
import { DAYS } from '../engine/data'
import { makeStandalone } from '../engine/waves'
import { PEOPLE } from '../engine/people'
import { ridKey, ensureRowIds } from '../engine/rowids'
import { elogClear, ELOG } from '../engine/editlog'
import { SCHED, signOf, setDayApproved } from '../engine/publish'
import { moveProgRow } from '../engine/reorder'
import { HOOKS } from '../engine/hooks'
import * as view from '../state/view'
import { openScheduler, closeScheduler } from './board'
import { hideHistBub, HIST_CELLS, histKeyOf, onlyOn, refreshHistDots } from './histbubble'
import { jumpToChange } from './interactions'
import { jumpOf } from './changesjump'
import { toggleOilMode, oilModeOn } from './oilmode'
import { INPUTS, leadOf } from '../engine/inputs'
import { acceptInput } from '../engine/slots'
import { rowTake } from './reqdoor'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const $ = (s: string) => document.querySelector(s) as HTMLElement
const $$ = (s: string) => [...document.querySelectorAll(s)] as HTMLElement[]
const click = async (el: Element | null | undefined) => {
  expect(el, 'click target exists').toBeTruthy()
  await act(async () => { (el as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true })) })
}
/* the jump acts on the repainted page one task later */
const settle = async () => act(async () => { await new Promise(r => setTimeout(r, 20)) })

type Surf = 'board' | 'week'
const SURFS: Surf[] = ['board', 'week']
const DI = 0
const day = (): any => (DAYS as any)[DI]
const goto = async (s: Surf) => act(async () => { if (s === 'board') openScheduler(DI); else closeScheduler(); notify() })
const rootOf = (s: Surf) => (s === 'board' ? $('.sb-boardwrap') : $(`#eWeek .day[data-day="${DI}"]`))
/* the one changes window, every change of the week — by the board's History button, or the admin's clock on the week */
const openList = async (s: Surf) => {
  if (!document.querySelector('.chgwin:not([hidden])')) await click($(s === 'board' ? '#sbHist' : '#histBtn'))
  await click($$('.chgwin .win-tab').find(b => /All changes/.test(b.textContent || '')))
  await click($$('.chgwin .cw-day').find(b => b.textContent === 'Week'))
}
const lineFor = (key: string) => $$('.chgwin button.cw-l').find(l => l.dataset.cwkey === String(ridKey(key, DAYS)))
/* tap a line (or hand the jump a place), and hear what the page said */
async function tapped(go: () => Promise<void> | void) {
  const said: string[] = []
  const real = HOOKS.toast
  HOOKS.toast = ((m: any) => { said.push(String(m)) }) as any
  try { await go(); await settle() } finally { HOOKS.toast = real }
  return { said: said.join(' | '), lit: document.querySelector('.chgflash') as HTMLElement | null }
}
const WRONG = /shown on the (scheduler board|week)|no longer on this day|not shown/

/* someone real, who is not on that row already (a man goes on a row once — D271) */
const men = () => Object.keys(PEOPLE).filter(k => !(PEOPLE as any)[k].special && !(PEOPLE as any)[k].pers && !(PEOPLE as any)[k].archived)
function addTo(base: string): { key: string; man: string } {
  for (const man of men()) { if (fillSlot(base + '.+', man) && lastFilled()) return { key: String(lastFilled()), man } }
  throw new Error('nobody could be added to ' + base)
}
function seat(key: string): { key: string; man: string } {
  const man = men().find(m => m !== slotVal(key))!
  setSlotVal(key, man)
  return { key, man }
}

/* EVERY KIND OF SEAT A CHANGE LINE CAN NAME, on Monday's own rows. `base` is the row; `put` puts a man on it the way a
   drop does and answers the place he took. Where a page draws the seat EMPTY (`emptyDrawn` — a flying seat's "+ FCP"
   on both, a sim's seats and passengers on the board), the tap lands on the seat itself and nothing is said. Where a
   page draws no people on the row at all (`nameOnly` — the board's AMT brief row), it lands on the row's name. */
type Kind = { name: string; base: () => string | null; put: (base: string) => { key: string; man: string }; emptyDrawn?: Surf[]; nameOnly?: Surf[] }
const first = (arr: any[] | undefined, ok: (r: any) => boolean = () => true) => { const i = (arr || []).findIndex(ok); return i < 0 ? null : i }
const briefRow = (r: any) => /^\s*BRIEF|DEBRIEF/i.test(r.label || '')
const simRow = (ok: (r: any, kind: string) => boolean) => { for (const k of ['oft', 'amt']) { const i = first(day().sims?.[k], r => ok(r, k)); if (i != null) return `s:${DI}.${k}.${i}` } return null }
const twoSeat = () => simRow(r => !Array.isArray(r.pax) && !briefRow(r))
const fillBoth = (b: string) => { if (!slotVal(b + '.p')) seat(b + '.p'); if (!slotVal(b + '.w')) seat(b + '.w') }
const KINDS: Kind[] = [
  { name: 'a Common Programme row', base: () => { const i = first(day().allhands); return i == null ? null : `a:${DI}.${i}` }, put: addTo },
  { name: 'a duty desk', base: () => (first(day().dutywaves?.[0]?.rows) == null ? null : `d:${DI}.0.0`), put: seat },
  { name: "a duty desk's extra people", base: () => (first(day().dutywaves?.[0]?.rows) == null ? null : `d:${DI}.0.0`), put: b => { if (!slotVal(b)) seat(b); return addTo(b) } },
  { name: "a sim's passengers", base: () => simRow(r => Array.isArray(r.pax)), put: b => addTo(b + '.pax'), emptyDrawn: ['board'] },
  { name: "a sim's seat", base: twoSeat, put: b => seat(b + '.p'), emptyDrawn: ['board'] },
  /* a sim row always shows one spare seat on the board, even when it is full (D50) */
  { name: "a sim's extra people", base: twoSeat, put: b => { fillBoth(b); return addTo(b) }, emptyDrawn: ['board'] },
  { name: 'an AMT brief row', base: () => simRow((r, k) => k === 'amt' && !Array.isArray(r.pax) && briefRow(r)), put: b => seat(b + '.p'), nameOnly: ['board'] },
  { name: 'a ground row', base: () => { const i = first(day().ground, r => !r.src); return i == null ? null : `g:${DI}.${i}` }, put: seat },
  { name: "a ground row's extra people", base: () => { const i = first(day().ground, r => !r.src); return i == null ? null : `g:${DI}.${i}` }, put: b => { if (!slotVal(b)) seat(b); return addTo(b) } },
  { name: 'a flying seat', base: () => `${DI}.0.0.0`, put: b => seat(b + '.p'), emptyDrawn: ['board', 'week'] },
]
/* the row a place sits on, as the people box of both pages names it — and its name box */
const rowOf = (key: string) => key.replace(/\.pax\.\d+$/, '').replace(/\.x\d+$/, '').replace(/^(a:\d+\.\d+)\.\d+$/, '$1').replace(/^(s:\d+\.\w+\.\d+)\.[pw]$/, '$1')
const nameOf = (row: string) => ({ a: 'ap', d: 'dr', s: 'sr', g: 'gr' } as any)[row[0]!] + row.slice(1) + '.' + ({ a: 'prog', d: 'role', s: 'label', g: 'prog' } as any)[row[0]!]

let host: HTMLDivElement
let root: Root
let DAYS0 = '', SCHED0 = ''
beforeAll(async () => {
  initStore()
  ensureRowIds(DAYS)
  DAYS0 = JSON.stringify(DAYS)
  SCHED0 = JSON.stringify(SCHED)
  HOOKS.isPhone = () => false
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
  await click($$('.nav a[data-page]').find(a => a.dataset.page === 'editsched'))
})
/* unmount before the file ends — a render task left queued would fire after jsdom is torn down (histlist.test.tsx) */
afterAll(async () => {
  await act(async () => { root.unmount() })
  host.remove()
})
beforeEach(async () => {
  JSON.parse(DAYS0).forEach((d: any, i: number) => { (DAYS as any)[i] = d })
  /* a test that published Monday, or looked at an older version of it, leaves neither behind */
  Object.assign(SCHED, JSON.parse(SCHED0)); view.DPREV.clear()
  elogClear(); hideHistBub()
  $$('.chgflash').forEach(e => e.classList.remove('chgflash'))
  await act(async () => { view.setChgWin(null); closeScheduler(); notify() })
})

describe('Monday carries every kind of row the roll-call names', () => {
  it.each(KINDS.map(k => [k.name, k] as const))('%s', (_n, k) => {
    expect(k.base(), 'the demo Monday has one').toBeTruthy()
  })
})

describe.each(SURFS)('a change whose seat is EMPTY now — tapped on the %s', s => {
  it.each(KINDS.map(k => [k.name, k] as const))('%s: the tap lands on its row, and sends him to no other page', async (_n, k) => {
    await goto(s)
    const base = k.base()!
    let key = ''
    await act(async () => { key = k.put(base).key; setSlotVal(key, ''); notify() })
    expect(slotVal(key), 'the seat is empty again').toBe('')
    await openList(s)
    const line = lineFor(key)
    expect(line, 'his move is a line that can be tapped').toBeTruthy()
    const { said, lit } = await tapped(() => click(line))
    expect(said, 'no sentence about another page, a missing row or a hidden detail').not.toMatch(WRONG)
    expect(lit, 'something on the page is marked').toBeTruthy()
    expect(rootOf(s).contains(lit), 'and it is on this page, on Monday').toBe(true)
    const own = lit!.dataset.slot === key
    if (k.emptyDrawn && k.emptyDrawn.includes(s)) {
      /* a seat drawn empty is the place itself: nothing more to say */
      expect(own, 'the empty seat itself').toBe(true)
      expect(said).toBe('')
      return
    }
    expect(own, 'the seat is not drawn while empty').toBe(false)
    const row = rowOf(key)
    if (k.nameOnly && k.nameOnly.includes(s)) expect(histKeyOf(lit!), `the mark is on the name of ${row}`).toBe(nameOf(row))
    else expect(lit!.dataset.fill, `the mark is on the people box of ${row}`).toBe(row + '.+')
    expect(said, 'one short sentence says why').toBe('That seat is empty now')
  })
})

describe('a man who IS in his seat, on a row the board draws no people on', () => {
  it('the tap lands on his row\'s name, and does not call the seat empty', async () => {
    await goto('board')
    const k = KINDS.find(x => x.name === 'an AMT brief row')!
    let key = ''
    await act(async () => { key = k.put(k.base()!).key; notify() })
    expect(slotVal(key)).toBeTruthy()
    await openList('board')
    const { said, lit } = await tapped(() => click(lineFor(key)))
    expect(said).toBe('')
    expect(lit && histKeyOf(lit), 'the name of his row').toBe(nameOf(rowOf(key)))
  })
})

describe.each(SURFS)('a change whose seat ANOTHER man has since taken (D733) — tapped on the %s', s => {
  it('lands on that place, whoever stands there now, and says nothing', async () => {
    await goto(s)
    const base = KINDS[0]!.base()!
    let key = '', other = ''
    await act(async () => {
      const a = addTo(base); key = a.key
      other = men().find(m => m !== a.man && fillSlot(base + '.+', m) && !!lastFilled())!
      /* the second man moves into the first man's place: the first leaves, the second is dropped on his seat */
      const k2 = String(lastFilled()); setSlotVal(k2, ''); setSlotVal(key, other); notify()
    })
    expect(slotVal(key)).toBe(other)
    await openList(s)
    const { said, lit } = await tapped(() => click(lineFor(key)))
    expect(said).toBe('')
    expect(lit && lit.dataset.slot, 'the place itself').toBe(key)
  })
})

describe.each(SURFS)('a change whose ROW has since been deleted — tapped on the %s', s => {
  it('keeps today\'s words: "no longer on this day"', async () => {
    await goto(s)
    const base = KINDS[0]!.base()!
    let key = ''
    await act(async () => { key = addTo(base).key; notify() })
    await openList(s)
    const line = lineFor(key)
    expect(line).toBeTruthy()
    /* the row goes, straight out of the model — the delete itself is not what is under test */
    await act(async () => { day().allhands.splice(+base.split('.')[1]!, 1); notify() })
    const { said, lit } = await tapped(() => click(line))
    expect(said).toContain('no longer on this day')
    expect(lit).toBeNull()
  })
})

/* "SHOWN ON THE SCHEDULER BOARD" / "SHOWN ON THE WEEK" ARE SAID ONLY WHERE THEY ARE TRUE — decided from the kind of box
   (histbubble.ts onlyOn), never from "not found here". The proof is the roll-call of the boxes themselves: every text
   box either page draws, on every day of the demo week, set against what the other page draws. */
describe('a box said to be on the other page really is there, and only there', () => {
  const textKeys = (root: ParentNode | null) => {
    const s = new Set<string>()
    if (root) [...root.querySelectorAll(HIST_CELLS)].forEach(e => {
      const k = histKeyOf(e as HTMLElement), p = k.slice(0, Math.max(0, k.indexOf(':')))
      /* seats and inputs' rows are places, not boxes: an empty one is the row's business, above */
      if (k && p && !['a', 'd', 's', 'g', 'iu'].includes(p)) s.add(k)
    })
    return s
  }
  it('every box one page draws and the other does not is named by onlyOn — and no box both draw is', async () => {
    const week = new Set<string>(), board = new Set<string>()
    /* the demo week flies no standby wave, and the two pages print one differently: Tuesday gets all three kinds */
    await act(async () => { for (const k of ['sc', 'avalon', 'bb']) (DAYS as any)[1].waves.push(makeStandalone(k)); ensureRowIds(DAYS); closeScheduler(); notify() })
    $$('#eWeek .day[data-day]').forEach(d => textKeys(d).forEach(k => week.add(k)))
    for (let di = 0; di < 7; di++) {
      await act(async () => { openScheduler(di); notify() })
      textKeys($('.sb-boardwrap')).forEach(k => board.add(k))
    }
    expect(week.size, 'the week drew its boxes').toBeGreaterThan(50)
    expect(board.size, 'the board drew its boxes').toBeGreaterThan(50)
    const wrong: string[] = []
    for (const k of new Set([...week, ...board])) {
      const truth = week.has(k) && board.has(k) ? null : week.has(k) ? 'week' : 'board'
      if (onlyOn(k) !== truth) wrong.push(`${k}: drawn on ${truth || 'both'}, said ${onlyOn(k) || 'both'}`)
    }
    expect(wrong).toEqual([])
  })
  it('on the board, a change to a box only the week draws says "shown on the week"', async () => {
    const i = first(day().allhands)!
    const key = `ap:${DI}.${i}.sub`
    expect(onlyOn(key)).toBe('week')
    await goto('board')
    await act(async () => { txtSet(key, 'IN THE HANGAR'); notify() })
    const { said, lit } = await tapped(() => { jumpToChange(key, DI) })
    expect(said).toBe('That detail is shown on the week, not on the board')
    expect(lit).toBeNull()
  })
})

describe('on View-only Sched, where a row has no box to add to', () => {
  const toView = async () => { await click($$('.nav a[data-page]').find(a => a.dataset.page === 'viewsched')) }
  const toEdit = async () => { await click($$('.nav a[data-page]').find(a => a.dataset.page === 'editsched')) }
  it('an emptied seat on a row that still holds someone lands on that row\'s people', async () => {
    const base = KINDS[0]!.base()!
    let key = ''
    await act(async () => { if (!slotVal(base + '.0')) addTo(base); key = addTo(base).key; setSlotVal(key, ''); notify() })
    await toView()
    try {
      const { said, lit } = await tapped(() => { jumpToChange(key, DI) })
      expect(said).toBe('That seat is empty now')
      expect(lit, 'the row\'s people are marked').toBeTruthy()
      expect(lit!.classList.contains('ppl')).toBe(true)
      expect(lit!.querySelector(`[data-slot^="${base}."]`), 'and it is the right row').toBeTruthy()
    } finally { await toEdit() }
  })
  it('an emptied seat on a row with nobody left still says the truth, and names no other page', async () => {
    const base = KINDS.find(k => k.name === 'a ground row')!.base()!
    await act(async () => { seat(base); setSlotVal(base, ''); day().ground[+base.split('.')[1]!].more = []; notify() })
    await toView()
    try {
      const { said } = await tapped(() => { jumpToChange(base, DI) })
      expect(said).toBe('That seat is empty now')
    } finally { await toEdit() }
  })
})

/* ---- A BOX NEITHER PAGE DRAWS (the break test's own find, 10 Oct 26: cutting "only where it is true" out of the jump
   turned no test red — the traffic line is typed into a window and has no box on any page) ---- */
describe.each(SURFS)('a detail no page draws — tapped on the %s', s => {
  it('says only that it is not shown here, and sends him to no other page', async () => {
    await goto(s)
    const { said, lit } = await tapped(() => { jumpToChange(`tr:${DI}.0`, DI) })
    expect(said).toBe('That detail is not shown on this page')
    expect(lit).toBeNull()
  })
})

/* ---- ASTRA'S SCENARIO READ (10 Oct 26 — docs/superpowers/briefs/2026-10-10-hist-jump-empty-seat-scenarios.md) ---- */
const EMPTY = 'That seat is empty now'
const publishMon = () => { const g = signOf(DI); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'; setDayApproved(DI, true) }
const bubble = () => document.querySelector('.histbub')
const toGoOut = async (s: Surf) => {
  if (!document.querySelector('.chgwin:not([hidden])')) await click($(s === 'board' ? '#sbHist' : '#histBtn'))
  await click($$('.chgwin .cw-day').find(b => /^Mon/.test(b.textContent || '')))
  await click($$('.chgwin .win-tab').find(b => /To go out/.test(b.textContent || '')))
}
const outLine = (words: string) => $$('.chgwin [data-pltarget], .chgwin [data-plix]').find(e => (e.textContent || '').includes(words))

/* ASTRA 1 — a To go out line carries several places to try in order (canonical.ts placeJump: the place's first cell,
   its main seat, its row's name). The jump tried every one of them as a CELL first, so an extra man taken off a desk
   landed on the desk's own man and pinned HIS history; a programme row's only man taken off pinned the row name's. The
   emptied seat's own row comes before the next place on the list. */
describe.each(SURFS)('a To go out line about an emptied seat (a published day) — tapped on the %s', s => {
  it('an extra man taken off a desk: the desk\'s people box, the sentence, and no History bubble of its own man', async () => {
    const desk = `d:${DI}.0.0`
    let key = ''
    await act(async () => { if (!slotVal(desk)) seat(desk); key = addTo(desk).key; publishMon(); notify() })
    await act(async () => { setSlotVal(key, ''); notify() })
    expect(slotVal(desk), 'the desk keeps its own man').toBeTruthy()
    await goto(s)
    await toGoOut(s)
    const line = outLine(String(day().dutywaves[0].rows[0].role))
    expect(line, 'the removal waits to go out').toBeTruthy()
    const { said, lit } = await tapped(() => click(line))
    expect(said).toBe(EMPTY)
    expect(lit && lit.dataset.fill, 'the people box of the desk').toBe(desk + '.+')
    expect(bubble(), 'no History bubble').toBeNull()
  })
  it('a programme row\'s only man taken off: the row\'s people box — not the History of its name', async () => {
    const i = (day().allhands as any[]).findIndex(r => !Array.isArray(r.who) && r.who && (PEOPLE as any)[r.who])
    expect(i, 'Monday has a programme row with one man').toBeGreaterThanOrEqual(0)
    const key = `a:${DI}.${i}.0`
    await act(async () => { publishMon(); notify() })
    await act(async () => { setSlotVal(key, ''); notify() })
    await goto(s)
    await toGoOut(s)
    const line = outLine(String(day().allhands[i].prog))
    expect(line).toBeTruthy()
    const { said, lit } = await tapped(() => click(line))
    expect(said).toBe(EMPTY)
    expect(lit && lit.dataset.fill).toBe(`a:${DI}.${i}.+`)
    expect(bubble()).toBeNull()
  })
})

/* ASTRA 2 — a look at an older version (a saved plan, an issued version) draws no live place to land on. The week left
   the look before finding the place; the board did not, so the tap said the seat was empty while the board went on
   showing the man in it. */
describe('the board is showing an older version of the day', () => {
  it('the tap goes back to the working copy first, then lands', async () => {
    const base = KINDS[0]!.base()!
    let key = ''
    await act(async () => { key = addTo(base).key; publishMon(); notify() })
    await act(async () => { setSlotVal(key, ''); notify() })
    await goto('board')
    await openList('board')
    const line = lineFor(key)
    expect(line).toBeTruthy()
    await act(async () => { view.setDayPreview(DI, (SCHED as any).orig[DI].id); notify() })
    expect(document.querySelector('#schedBoard .pv-frozen'), 'the board shows the day as it went out').toBeTruthy()
    const { said, lit } = await tapped(() => click(line))
    expect(view.DPREV.has(DI), 'the look is left').toBe(false)
    expect(document.querySelector('#schedBoard .pv-frozen')).toBeNull()
    expect(said).toBe(EMPTY)
    expect(lit && lit.dataset.fill).toBe(base + '.+')
  })
})

/* Astra's scenario 14 — a bubble already open on another detail does not stay to tell the row's landing a wrong story */
describe('a History bubble is already open on another detail', () => {
  it('the tap on an emptied seat closes it, and opens none', async () => {
    await goto('board')
    const fly = `${DI}.0.0.0.w`, base = KINDS[0]!.base()!
    let key = ''
    await act(async () => { seat(fly); key = addTo(base).key; setSlotVal(key, ''); notify() })
    await openList('board')
    await tapped(() => click(lineFor(fly)))
    expect(bubble(), 'the flying seat\'s own bubble is up').toBeTruthy()
    $$('.chgflash').forEach(e => e.classList.remove('chgflash'))
    const { said, lit } = await tapped(() => click(lineFor(key)))
    expect(said).toBe(EMPTY)
    expect(lit && lit.dataset.fill).toBe(base + '.+')
    expect(bubble()).toBeNull()
  })
})

/* Astra's scenario 11 — the placeholders are not people, and stand in a seat like one (D43) */
describe.each(SURFS)('a placeholder (ALL AVAIL) put on a row and taken off — tapped on the %s', s => {
  it('lands on the row while its place is empty; on the place itself once the other placeholder stands there (D733)', async () => {
    await goto(s)
    const base = KINDS[0]!.base()!
    let key = ''
    await act(async () => { expect(fillSlot(base + '.+', 'allavail')).toBe(true); key = String(lastFilled()); setSlotVal(key, ''); notify() })
    await openList(s)
    let r = await tapped(() => click(lineFor(key)))
    expect(r.said).toBe(EMPTY)
    expect(r.lit && r.lit.dataset.fill).toBe(base + '.+')
    $$('.chgflash').forEach(e => e.classList.remove('chgflash'))
    await act(async () => { setSlotVal(key, 'all'); notify() })
    expect(slotVal(key)).toBe('all')
    r = await tapped(() => click(lineFor(key)))
    expect(r.said).toBe('')
    expect(r.lit && r.lit.dataset.slot).toBe(key)
  })
})

/* Astra's scenario 8 — a line follows its ROW, not the place the row used to stand in */
describe.each(SURFS)('the row has been moved since — tapped on the %s', s => {
  it('lands on the same row where it stands now, not on the row that slid into its old place', async () => {
    await goto(s)
    const i = +KINDS[0]!.base()!.split('.')[1]!
    let key = ''
    await act(async () => { key = addTo(`a:${DI}.${i}`).key; setSlotVal(key, ''); notify() })
    await openList(s)
    const rk = String(ridKey(key, DAYS)), rid = day().allhands[i].rid
    expect(lineFor(key)).toBeTruthy()
    await act(async () => { moveProgRow(DI, i, i + 2); notify() })
    const now = (day().allhands as any[]).findIndex(r => r.rid === rid)
    expect(now, 'the row moved').not.toBe(i)
    const line = $$('.chgwin button.cw-l').find(l => l.dataset.cwkey === rk)
    expect(line, 'its line is still a button').toBeTruthy()
    const { said, lit } = await tapped(() => click(line))
    expect(said).toBe(EMPTY)
    expect(lit && lit.dataset.fill).toBe(`a:${DI}.${now}.+`)
  })
})

/* ASTRA 3 — OIL EARN MODE draws a row's people and its name as OIL switches, and none of them is a history cell: a tap
   on a change about a man who stood there in plain sight said "not shown on this page" (found by driving it, 10 Oct
   26). Each switch carries its row's own item, so the tap has somewhere true to go — and it only marks: it presses
   nothing, so nobody's OIL moves. */
describe('OIL Earn is on (the board, a Saturday)', () => {
  const SAT = 5
  const sat = (): any => (DAYS as any)[SAT]
  const open = async () => {
    await act(async () => { openScheduler(SAT); notify() })
    await act(async () => { if (!oilModeOn(SAT)) toggleOilMode(SAT); notify() })
    expect(oilModeOn(SAT), 'OIL Earn came on').toBe(true)
    if (!document.querySelector('.chgwin:not([hidden])')) await click($('#sbHist'))
    await click($$('.chgwin .win-tab').find(b => /All changes/.test(b.textContent || '')))
    await click($$('.chgwin .cw-day').find(b => b.textContent === 'Week'))
  }
  const off = async () => act(async () => { if (oilModeOn(SAT)) toggleOilMode(SAT); closeScheduler(); notify() })
  const desk = `d:${SAT}.0.0`
  const under = (): { key: string; man: string } => { for (const man of men()) { if (man !== slotVal(desk) && fillSlot(desk + '.+', man) && lastFilled()) return { key: String(lastFilled()), man } } throw new Error('nobody could be added') }
  it('a man who IS on the row: the tap lands on his own puck, says nothing, and his OIL does not move', async () => {
    expect(slotVal(desk), 'Saturday has a duty desk with a man on it').toBeTruthy()
    let key = '', man = ''
    await act(async () => { const a = under(); key = a.key; man = a.man; notify() })
    try {
      await open()
      const before = JSON.stringify(sat())
      const { said, lit } = await tapped(() => click(lineFor(key)))
      expect(said).toBe('')
      const pk = lit && (lit.matches('[data-person]') ? lit : lit.querySelector('[data-person]')) as HTMLElement | null
      expect(pk && pk.dataset.person, 'his own puck').toBe(man)
      expect(lit!.closest('.sb-arow')!.querySelector('[data-oilitem]')!.getAttribute('data-oilitem'), 'on his own row').toBe('r:' + sat().dutywaves[0].rows[0].rid)
      expect(JSON.stringify(sat()), 'nothing was written').toBe(before)
    } finally { await off() }
  })
  it('an emptied seat: the tap lands on the name of its row and says so', async () => {
    let key = ''
    await act(async () => { key = under().key; setSlotVal(key, ''); notify() })
    try {
      await open()
      const { said, lit } = await tapped(() => click(lineFor(key)))
      expect(said).toBe(EMPTY)
      expect(lit && lit.dataset.oilitem, 'the row').toBe('r:' + sat().dutywaves[0].rows[0].rid)
      expect(lit && lit.dataset.oilp, 'its name, not a man').toBeUndefined()
    } finally { await off() }
  })
})

/* AN INPUT OF SEVERAL — THE TAP ON ITS LINE (added with step 6 of the one-rule build, 12 Oct 26 — the dead code out; owner
   D755, D756, D661, D737). Until the build a shared input was a row a man drawn as one, and the jump asked
   ui/grouprow.ts `leadKeyOf` to send a tap that named a member's undrawn place — a box of his row, his line under
   Personal Inputs — to the ONE row or line that was drawn. An input is one record and one row now, `leadKeyOf` had
   become "return what you were given" and went with the dead code — so the jump must land by the keys the changes
   window hands it (ui/changesjump.ts jumpOf: the input's row on the programme, then `iu:<iid>~<its man>`, then
   `iu:<iid>`; a line of the history files an input under its FIRST TO JOIN — state/changelines.ts, `sub`).
   The people join Vandal, Ranger, Nomad on purpose: the first to join is NOT the first A to Z, so a landing that only
   works when the two happen to be the same man fails here. */
describe.each(SURFS)('an input of several — a tap on its line in the changes window, on the %s (was: leadKeyOf)', s => {
  const ISO = ['2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17', '2026-07-18', '2026-07-19']
  const JOINED = ['split', 'bane', 'pike']
  const make = (over: any = {}): any => ({ iid: 'hjSeveral', type: 'Meeting', title: 'Range safety brief', date: day().dt, yr: 2026, allday: false, s: 840, e: 900, remarks: '',
    by: 'stiff', at: 1, people: JOINED.map(p => ({ p, by: 'stiff', at: 1 })), ...over })
  /* the line the history keeps of it: the input, filed under its first to join */
  const lineOfIt = (inp: any): any => ({ iid: inp.iid, key: '', sub: String(leadOf(inp)), rows: [{ date: ISO[DI], wdate: ISO[DI], iid: inp.iid }] })
  const drop = async (inp: any) => act(async () => { const i = INPUTS.indexOf(inp); if (i >= 0) INPUTS.splice(i, 1); view.PIOPEN.delete(DI); notify() })
  const onIt = (el: Element | null) => [...(el ? el.querySelectorAll('[data-person]') : [])].map(p => (p as HTMLElement).dataset.person).sort()
  /* the tap: the changes window hands the jump the line's places (its own onGo does exactly this) */
  const go = (j: { keys: string[]; di: number }) => tapped(async () => { await act(async () => { jumpToChange(j.keys, j.di) }) })

  it('ON THE PROGRAMME: the tap lands on the input’s ONE row — the place of its first to join — and says nothing', async () => {
    await goto(s)
    const inp = make()
    await act(async () => { INPUTS.push(inp); expect(acceptInput(DI, inp, 'g')).toBe(true); notify() })
    try {
      const rows = (day().ground as any[]).filter(g => g.src === inp.iid)
      expect(rows, 'one row, everyone on it').toHaveLength(1)
      const ri = day().ground.indexOf(rows[0])
      const j = jumpOf(lineOfIt(inp), ISO, null)!
      expect(j, 'the line is a button').toBeTruthy()
      expect([j.keys[0], j.di], 'its row on the programme first').toEqual([`g:${DI}.${ri}`, DI])
      const { said, lit } = await go(j)
      expect(said).toBe('')
      expect(lit, 'something on the page is marked').toBeTruthy()
      expect(rootOf(s).contains(lit), 'on this page, on Monday').toBe(true)
      expect(lit!.dataset.slot, 'the name box’s own place on the one row').toBe(`g:${DI}.${ri}`)
      expect(onIt(lit!.closest('.pl-row, .sb-arow')), 'the row holding all three').toEqual(JOINED.slice().sort())
    } finally { await drop(inp) }
  })
  /* A PRODUCT FAULT, REPORTED AND NOT PINNED — this case fails, on both pages, until it is fixed. The tap opens Personal
     Inputs and then says "That input is not shown on this day", with the input's line in plain sight. The line under
     Personal Inputs is addressed by its first person A TO Z (`iu:<iid>~pike` — Nomad), while the tap is sent to the
     input's first to JOIN (`iu:<iid>~split` — Vandal) and then to the bare `iu:<iid>`; neither is drawn. Before the
     one-rule build the redirect this block is named for sent any of its people's places to the one line. (Where the
     two happen to be the same man it lands — the control, below. On the programme and under Unavailable it lands.) */
  it('WAITING UNDER PERSONAL INPUTS: the tap opens the panel and lands on the input’s one line — it never says the input is not shown', async () => {
    await goto(s)
    const inp = make()
    await act(async () => { INPUTS.push(inp); view.PIOPEN.delete(DI); notify() })
    try {
      const j = jumpOf(lineOfIt(inp), ISO, null)!
      expect(j, 'the line is a button').toBeTruthy()
      const { said, lit } = await go(j)
      expect(view.PIOPEN.has(DI), 'the tap opens Personal Inputs on that day').toBe(true)
      expect(said, 'the input IS shown on this day: its line is right there').not.toMatch(WRONG)
      expect(lit, 'its line is marked').toBeTruthy()
      expect(rootOf(s).contains(lit)).toBe(true)
      expect(String(lit!.dataset.inprow || '').split('~')[0], 'the line of THIS input').toBe(inp.iid)
      expect(onIt(lit), 'the one line, a puck a person').toEqual(JOINED.slice().sort())
    } finally { await drop(inp) }
  })
  it('THE CONTROL — the same input whose first to join IS its first A to Z (Nomad): the tap lands on its line under Personal Inputs', async () => {
    await goto(s)
    const AZ = ['pike', 'bane', 'split']
    const inp = make({ people: AZ.map(p => ({ p, by: 'stiff', at: 1 })) })
    await act(async () => { INPUTS.push(inp); view.PIOPEN.delete(DI); notify() })
    try {
      const { said, lit } = await go(jumpOf(lineOfIt(inp), ISO, null)!)
      expect(said).toBe('')
      expect(String(lit && lit.dataset.inprow || '').split('~')[0]).toBe(inp.iid)
      expect(onIt(lit)).toEqual(AZ.slice().sort())
    } finally { await drop(inp) }
  })
  it('UNDER UNAVAILABLE, a row a man (D737): the tap lands on the row of the man the line is filed under (OR9)', async () => {
    await goto(s)
    const inp = make({ type: 'OD', title: undefined, allday: true, s: undefined, e: undefined, remarks: 'det' })
    await act(async () => { INPUTS.push(inp); notify() })
    try {
      const j = jumpOf(lineOfIt(inp), ISO, null)!
      expect(j.keys, 'his own row first, then the input').toEqual([`iu:${inp.iid}~${JOINED[0]}`, `iu:${inp.iid}`])
      const { said, lit } = await go(j)
      expect(said).toBe('')
      expect(lit && lit.dataset.inprow, 'the first to join’s own row').toBe(`${inp.iid}~${JOINED[0]}`)
      expect(onIt(lit), 'one puck: his').toEqual([JOINED[0]])
    } finally { await drop(inp) }
  })
  /* ON THE PROGRAMME, A LINE ABOUT ONE MAN LANDS ON HIS PUCK (the one-rule job's walk, share C, C11 — 12 Oct 26): the tap
     on "Tally · Range brief · added" went to the row's name box and lit the FIRST man on the row. His own place on the
     row comes first now; the row's name box stays the fallback (a man taken out has no place left). */
  it('ON THE PROGRAMME: a line about ONE man put in lands on HIS puck on the row, not the first man’s', async () => {
    await goto(s)
    const inp = make()
    await act(async () => { INPUTS.push(inp); expect(acceptInput(DI, inp, 'g')).toBe(true); notify() })
    try {
      const row = (day().ground as any[]).find(g => g.src === inp.iid), ri = day().ground.indexOf(row)
      const n = (row.more || []).indexOf('pike')
      expect(row.who !== 'pike' && n >= 0, 'he stands under the name box').toBe(true)
      const line: any = { iid: inp.iid, key: '', rows: [{ date: ISO[DI], wdate: ISO[DI], iid: inp.iid, sub: 'pike', one: 1 }] }
      const j = jumpOf(line, ISO, null)!
      expect(j.keys.slice(0, 2), 'his own place first, then the row').toEqual([`g:${DI}.${ri}.x${n}`, `g:${DI}.${ri}`])
      const { said, lit } = await go(j)
      expect(said).toBe('')
      expect(lit && lit.dataset.slot, 'his puck').toBe(`g:${DI}.${ri}.x${n}`)
      const gone: any = { iid: inp.iid, key: '', rows: [{ date: ISO[DI], wdate: ISO[DI], iid: inp.iid, sub: 'rocky', one: 1 }] }
      expect(jumpOf(gone, ISO, null)!.keys[0], 'a man no longer on it: the row').toBe(`g:${DI}.${ri}`)
    } finally { await drop(inp) }
  })
  /* THE LINE AS THE CHANGES WINDOW REALLY BUILDS IT (the one-rule job's walk, share J, J2 — 12 Oct 26). The case above
     hands `jumpOf` a line carrying `sub` — but a line of the window (ui/changesmodel.ts CLine) has no `sub` of its own:
     the man a change is about is on the line's ROW (state/changelines.ts files "Nomad · OD … · added" under him). So in
     the running app the tap was sent to the bare `iu:<iid>`, which no row of an input of several answers to, and fell
     back to the FIRST row — a line about the man put in landed on another man's row. */
  it('UNDER UNAVAILABLE: a line about ONE man put in — his name on the line’s ROW, as the window builds it — lands on HIS row (OR9)', async () => {
    await goto(s)
    const inp = make({ type: 'OD', title: undefined, allday: true, s: undefined, e: undefined, remarks: 'det' })
    await act(async () => { INPUTS.push(inp); notify() })
    try {
      const line: any = { iid: inp.iid, key: '', rows: [{ date: ISO[DI], wdate: ISO[DI], iid: inp.iid, sub: 'pike', one: 1 }] }
      const j = jumpOf(line, ISO, null)!
      expect(j.keys, 'his own row first, then the input').toEqual([`iu:${inp.iid}~pike`, `iu:${inp.iid}`])
      const { said, lit } = await go(j)
      expect(said).toBe('')
      expect(lit && lit.dataset.inprow, 'the row of the man the line is about').toBe(`${inp.iid}~pike`)
    } finally { await drop(inp) }
  })
  /* …AND HISTORY'S GOLD DOT (the same walk, J2): with History on, no row of an absence filed for several wore a dot — the
     painter looked the input's lines up by the row's whole address (`<iid>~<person>`) where they are kept by the input
     (`<iid>`); a one-person absence, whose address IS its input's id, wore one. A line about ONE man put in or taken out
     dots HIS row alone (as his bubble tells only his story — storyOf); a line about the input dots every man's. */
  it('UNDER UNAVAILABLE: History’s gold dot — a line about one man dots HIS row; a line about the input dots every man’s', async () => {
    await goto(s)
    const inp = make({ type: 'OD', title: undefined, allday: true, s: undefined, e: undefined, remarks: 'det' })
    await act(async () => { INPUTS.push(inp); notify() })
    const dotted = () => [...rootOf(s)!.querySelectorAll('[data-histdot]')].map(e => histKeyOf(e as HTMLElement)).filter(k => String(k).startsWith(`iu:${inp.iid}`)).sort()
    try {
      elogClear()
      ;(ELOG.rows as any[]).push({ seq: 1, t: 1, lbl: 'Nomad · OD · added', iid: inp.iid, sub: 'pike', one: 1, date: ISO[DI], sect: 'abs' })
      await act(async () => { view.setHistMode(true); notify() })
      refreshHistDots(rootOf(s))
      expect(dotted(), 'his row, and only his').toEqual([`iu:${inp.iid}~pike`])
      ;(ELOG.rows as any[]).push({ seq: 2, t: 2, lbl: 'OD · remark', iid: inp.iid, sub: 'split', date: ISO[DI], sect: 'abs' })
      refreshHistDots(rootOf(s))
      expect(dotted(), 'a change to the input is on every man’s row').toEqual(JOINED.map(p => `iu:${inp.iid}~${p}`).sort())
    } finally { elogClear(); await act(async () => { view.setHistMode(false); notify() }); await drop(inp) }
  })
  /* …while UNDER PERSONAL INPUTS an input of several is ONE line, everyone's: a line about one man is told there, whoever
     the line happens to be addressed by (its first person as drawn) */
  it('UNDER PERSONAL INPUTS: the input’s ONE line wears the dot for a line about any one of its people', async () => {
    await goto(s)
    const inp = make()
    await act(async () => { INPUTS.push(inp); view.PIOPEN.add(DI); notify() })
    const dotted = () => [...rootOf(s)!.querySelectorAll('[data-histdot]')].map(e => histKeyOf(e as HTMLElement)).filter(k => String(k).startsWith(`iu:${inp.iid}`))
    try {
      elogClear()
      ;(ELOG.rows as any[]).push({ seq: 1, t: 1, lbl: 'Vandal · Meeting · added', iid: inp.iid, sub: 'split', one: 1, date: ISO[DI], sect: 'abs' })
      await act(async () => { view.setHistMode(true); notify() })
      refreshHistDots(rootOf(s))
      expect(dotted(), 'its one line').toHaveLength(1)
    } finally { elogClear(); await act(async () => { view.setHistMode(false); notify() }); await drop(inp) }
  })
})

/* ---- THE MAN A TO GO OUT LINE NAMES (chat 593's walk, 25 Dec 26: Wednesday's SODB held Blade when it was published, Ranger
   was put on beside him, and a tap on "SODB · Ranger" under To go out rang Blade — the row's FIRST place, whoever the
   line was about; the same change under All changes rang Ranger). Every kind of row and seat that holds a man, put on,
   taken off and swapped, from To go out, on the board and on the week: the tap lands on the place of the man the line
   names; a man taken off lands where he stood, never on somebody who was there all along.
   THE WORDS are the day count's since the two joined (27 Dec 26, D4295, D4345): "Ranger added", "Saber taken off", and a man
   put in another's place on a list is ONE line, "Ranger replaces Saber" (D4166), where there were two. Where a tap goes is as it was. ---- */
const csOf = (p: string) => String((PEOPLE as any)[p].cs)
/* the lines of To go out, each with what it says changed */
const outLines = () => $$('.chgwin .pl-item').map(e => ({ e, chg: (e.querySelector('.pl-chg')?.textContent || '').trim(), where: (e.querySelector('.pl-where')?.textContent || '').trim() }))
const outOne = (say: string, where = '') => {
  const l = outLines().filter(x => x.chg === say && (!where || x.where.includes(where)))
  expect(l.map(x => `${x.where} | ${x.chg}`), `one line says "${say}" (all: ${outLines().map(x => `${x.where} | ${x.chg}`).join(' // ')})`).toHaveLength(1)
  expect(l[0]!.e.tagName, 'it can be tapped').toBe('BUTTON')
  return l[0]!.e
}
const tapOut = async (say: string, where = '') => {
  hideHistBub()
  $$('.chgflash').forEach(e => e.classList.remove('chgflash'))
  return tapped(() => click(outOne(say, where)))
}
const newRow = (): string => { day().allhands.push({ prog: 'WALK ROUND', sub: '', str: '', end: '', who: [], rmks: '' }); ensureRowIds(DAYS); return `a:${DI}.${day().allhands.length - 1}` }
const standby = (): string => { day().waves.push(makeStandalone('sc')); ensureRowIds(DAYS); return `${DI}.${day().waves.length - 1}.0.0` }

/* a row that LISTS its men: `base` puts the row ready (its own seat or seats filled), `add` puts one more man on its list */
type ListKind = { name: string; base: () => string; add: (base: string) => { key: string; man: string }; emptyDrawn?: Surf[] }
const kind = (n: string) => KINDS.find(k => k.name === n)!
const LISTS: ListKind[] = [
  { name: 'a Common Programme row', base: () => kind('a Common Programme row').base()!, add: addTo },
  { name: 'a row added with + Add', base: newRow, add: addTo },
  { name: "a duty desk's extra people", base: () => { const b = `d:${DI}.0.0`; if (!slotVal(b)) seat(b); return b }, add: addTo },
  { name: "a sim seat's extra people", base: () => { const b = twoSeat()!; fillBoth(b); return b }, add: addTo, emptyDrawn: ['board'] },
  { name: "a sim's passengers", base: () => `s:${DI}.oft.${first(day().sims.oft, r => Array.isArray(r.pax))}`, add: b => addTo(b + '.pax'), emptyDrawn: ['board'] },
  { name: 'the AMT box', base: () => `s:${DI}.amt.${first(day().sims.amt, r => Array.isArray(r.pax))}`, add: b => addTo(b + '.pax'), emptyDrawn: ['board'] },
  { name: "a ground row's extra people", base: () => { const b = kind("a ground row's extra people").base()!; if (!slotVal(b)) seat(b); return b }, add: addTo },
]
describe.each(SURFS)('To go out, a row that lists its men — tapped on the %s', s => {
  /* the row as it goes out, two men on its list */
  const issued = async (k: ListKind) => {
    let base = '', a = { key: '', man: '' }, b = a
    await act(async () => { base = k.base(); a = k.add(base); b = k.add(base); publishMon(); notify() })
    return { base, a, b }
  }
  const see = async () => { await act(async () => { notify() }); await goto(s); await toGoOut(s) }
  const onHim = (r: { said: string; lit: HTMLElement | null }, key: string, man: string) => {
    expect(r.said, 'nothing to say: he is there').toBe('')
    expect(r.lit && r.lit.dataset.slot, 'his own place').toBe(key)
    expect(r.lit!.querySelector('[data-person]')?.getAttribute('data-person'), 'and he is the one marked').toBe(man)
    if (s === 'board') expect(bubble(), 'his History, on the board').toBeTruthy()
  }
  it.each(LISTS.map(k => [k.name, k] as const))('%s: a man PUT ON beside others — his own puck', async (_n, k) => {
    const { base } = await issued(k)
    let c = { key: '', man: '' }
    await act(async () => { c = k.add(base) })
    await see()
    onHim(await tapOut(`${csOf(c.man)} added`), c.key, c.man)
  })
  it.each(LISTS.map(k => [k.name, k] as const))('%s: TWO men put on — each line his own puck', async (_n, k) => {
    const { base } = await issued(k)
    let c = { key: '', man: '' }, d = c
    await act(async () => { c = k.add(base); d = k.add(base) })
    await see()
    onHim(await tapOut(`${csOf(d.man)} added`), d.key, d.man)
    onHim(await tapOut(`${csOf(c.man)} added`), c.key, c.man)
  })
  it.each(LISTS.map(k => [k.name, k] as const))('%s: a man TAKEN OFF from behind another — where he stood, never the man still there', async (_n, k) => {
    const { base, a, b } = await issued(k)
    await act(async () => { setSlotVal(b.key, '') })
    expect(slotVal(a.key), 'the other still stands').toBe(a.man)
    await see()
    const { said, lit } = await tapOut(`${csOf(b.man)} taken off`)
    expect(lit, 'something is marked').toBeTruthy()
    if (k.emptyDrawn && k.emptyDrawn.includes(s)) { expect(lit!.dataset.slot, 'his seat, drawn empty').toBe(b.key); expect(said).toBe(''); return }
    expect(lit!.dataset.fill, 'the people box of the row').toBe(base + '.+')
    expect(said).toBe(EMPTY)
    expect(bubble(), 'nobody else’s History').toBeNull()
  })
  it.each(LISTS.map(k => [k.name, k] as const))('%s: a man SWAPPED for another — one line, two men, that one place (D733, D4166)', async (_n, k) => {
    const { b } = await issued(k)
    let c = ''
    await act(async () => { const row = rowOf(b.key); c = men().find(m => !rowPlaces(row).some(p => p.id === m))!; setSlotVal(b.key, c) })
    await see()
    onHim(await tapOut(`${csOf(c)} replaces ${csOf(b.man)}`), b.key, c)
    expect(outLines(), 'and no second line').toHaveLength(1)
  })
  it('one place tapped twice, a second apart: the second ring lasts its whole time, not the first one’s', async () => {
    const { b } = await issued(LISTS[0]!), row = rowOf(b.key), c = men().find(m => !rowPlaces(row).some(p => p.id === m))!
    await act(async () => { setSlotVal(b.key, c) })
    await see()
    const line = `${csOf(c)} replaces ${csOf(b.man)}`
    await tapOut(line)
    await act(async () => { await new Promise(r => setTimeout(r, 1000)) })
    const { lit } = await tapOut(line), second = performance.now(); expect(lit, 'ringed at the second tap').toBeTruthy()
    await act(async () => { await new Promise(r => setTimeout(r, 900)) })
    expect(lit!.classList.contains('chgflash'), `still ringed ${Math.round(performance.now() - second)} ms after the second tap`).toBe(true)
    await act(async () => { await new Promise(r => setTimeout(r, 900)) })
    expect(lit!.classList.contains('chgflash'), 'and then gone').toBe(false)
  })
  it.each(LISTS.map(k => [k.name, k] as const))('%s: a man MOVED onto it from a desk — his own puck there', async (_n, k) => {
    const desk = `d:${DI}.1.0`
    let base = '', key = '', man = ''
    await act(async () => { base = k.base(); k.add(base); const used = new Set(rowPlaces(base).map(p => p.id)); man = men().filter(m => !used.has(m)).pop()!; setSlotVal(desk, man); publishMon(); notify() })
    await act(async () => { setSlotVal(desk, ''); expect(fillSlot(base + '.+', man)).toBe(true); key = String(lastFilled()) })
    await see()
    const line = outLines().filter(x => x.where === csOf(man))
    expect(line, 'one line: the man, from → to').toHaveLength(1)
    onHim(await tapOut(line[0]!.chg, csOf(man)), key, man)
  })
})

/* a SEAT holds one man, so its line names the seat, and a swap names two men on one line (D113) */
const SEATS: Array<{ name: string; key: () => string; nameOnly?: Surf[] }> = [
  { name: 'a flying seat', key: () => `${DI}.0.0.0.w` },
  { name: 'a standby seat', key: () => `${standby()}.p` },
  { name: 'a duty desk', key: () => `d:${DI}.0.0` },
  { name: "a sim's second seat", key: () => twoSeat()! + '.w' },
  { name: "an AMT brief row's second seat", key: () => { const b = kind('an AMT brief row').base()!; if (!slotVal(b + '.p')) seat(b + '.p'); return b + '.w' }, nameOnly: ['board'] },
  { name: 'a ground row', key: () => kind('a ground row').base()! },
]
describe.each(SURFS)('To go out, a seat of one man — tapped on the %s', s => {
  const see = async () => { await act(async () => { notify() }); await goto(s); await toGoOut(s) }
  const lands = (lit: HTMLElement | null, key: string, nameOnly?: Surf[]) => {
    if (nameOnly && nameOnly.includes(s)) expect(lit && histKeyOf(lit), 'the row’s name').toBe(nameOf(rowOf(key)))
    else expect(lit && lit.dataset.slot, 'the seat').toBe(key)
  }
  it.each(SEATS.map(k => [k.name, k] as const))('%s: a man put on it', async (_n, k) => {
    let key = '', a = ''
    await act(async () => { key = k.key(); setSlotVal(key, ''); publishMon(); notify() })
    await act(async () => { a = seat(key).man })
    await see()
    const { said, lit } = await tapOut(`${csOf(a)} added`)
    expect(said).toBe(''); lands(lit, key, k.nameOnly)
  })
  it.each(SEATS.map(k => [k.name, k] as const))('%s: swapped — one line, two men, the one seat', async (_n, k) => {
    let key = '', a = '', b = ''
    await act(async () => { key = k.key(); a = seat(key).man; publishMon(); notify() })
    await act(async () => { b = seat(key).man })
    expect(b).not.toBe(a)
    await see()
    const { said, lit } = await tapOut(`${csOf(b)} replaces ${csOf(a)}`)
    expect(said).toBe(''); lands(lit, key, k.nameOnly)
  })
})

describe.each(SURFS)('To go out, a placeholder beside a man on a programme row — tapped on the %s', s => {
  it('ALL AVAIL put on after him: its own puck, not his', async () => {
    const base = kind('a Common Programme row').base()!
    let a = { key: '', man: '' }, key = ''
    await act(async () => { a = addTo(base); publishMon(); notify() })
    await act(async () => { expect(fillSlot(base + '.+', 'allavail')).toBe(true); key = String(lastFilled()); notify() })
    expect(key).not.toBe(a.key)
    await goto(s); await toGoOut(s)
    const { said, lit } = await tapOut(`${csOf('allavail')} added`)
    expect(said).toBe('')
    expect(lit && lit.dataset.slot).toBe(key)
  })
})

describe.each(SURFS)('To go out, a man dragged to the end of his own row — tapped on the %s', s => {
  it('"order changed" lands on the first man standing there; no seat is called empty', async () => {
    const base = kind('a Common Programme row').base()!
    let a = { key: '', man: '' }, b = a
    await act(async () => { a = addTo(base); b = addTo(base); publishMon(); notify() })
    await act(async () => { setSlotVal(a.key, ''); expect(fillSlot(base + '.+', a.man)).toBe(true); notify() })
    await goto(s); await toGoOut(s)
    const { said, lit } = await tapOut('order changed')
    expect(said).toBe('')
    expect(lit && lit.dataset.slot).toBe(b.key)
  })
})

describe.each(SURFS)('To go out, a man taken out of an input of several on the programme — tapped on the %s', s => {
  it('lands on the people box of the input’s row, never on the first man still in it', async () => {
    const inp: any = { iid: 'hjOut', type: 'Meeting', title: 'Range safety brief', date: day().dt, yr: 2026, allday: false, s: 840, e: 900, remarks: '',
      by: 'stiff', at: 1, people: ['split', 'bane', 'pike'].map(p => ({ p, by: 'stiff', at: 1 })) }
    try {
      await act(async () => { INPUTS.push(inp); expect(acceptInput(DI, inp, 'g')).toBe(true); ensureRowIds(DAYS); publishMon(); notify() })
      const row = () => (day().ground as any[]).find(g => g.src === inp.iid), rk = () => `g:${DI}.${day().ground.indexOf(row())}`
      const n = row().more.indexOf('pike')
      await act(async () => { expect(rowTake(`${rk()}.x${n}`)).toBe('done'); notify() })
      expect([row().who, ...row().more], 'the other two still on it').toEqual(['split', 'bane'])
      await goto(s); await toGoOut(s)
      const { said, lit } = await tapOut(`${csOf('pike')} taken out`, 'Range safety brief')
      expect(lit && lit.dataset.fill, 'the row’s people box').toBe(rk() + '.+')
      expect(said).toBe(EMPTY)
      expect(bubble()).toBeNull()
    } finally { await act(async () => { const live = INPUTS.findIndex((x: any) => x.iid === 'hjOut'); if (live >= 0) INPUTS.splice(live, 1); notify() }) }
  })
})

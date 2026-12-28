// @vitest-environment jsdom
/* WHAT GRANT OIL OPENS ON, AND WHAT IT KEEPS — both windows through the real Leave War (the one-day window, the window of a drag),
   read beside a small model written from the rulings alone (D1394, D335, D1565, D1392, D3413, D3613): it imports nothing of the
   panel's code and keeps no state of its own but the list of what the person pressed, which it reads again from the start each time.

   The named cases are the faults found on 28 Dec 26; the walks press the events in many orders and compare, after every press: the
   button's words, which pick is lit, the amount box, the reason, the giver, the Duration, the line a refused Give leaves, the number
   of boxes "Discard what you typed?" would count (state/guard.ts warSheetCounts) and, at Give, the awards saved. */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { signInAs, useMsqWorld } from '../../test-support/msq-world'
import { notify } from '../../state/store'
import { warSheetCounts } from '../../state/guard'
import { resetAnswerTwin } from '../../ui/AskCard'
import { DiscardCard } from '../../ui/DiscardCard'
import { discardStanding } from '../../ui/discard'
import { fileAbsence } from '../testkit'
import { awardsOnDay, removeLedgerEntry, setDayAward } from '../state/store'
import { setLwOnScreen } from '../state/screen'
import { Matrix } from './Matrix'

useMsqWorld()
const pointed = document.elementFromPoint
afterEach(async () => {
  await act(async () => { discardStanding()?.answer(false) })
  resetAnswerTwin(); cleanup(); setLwOnScreen(false); document.elementFromPoint = pointed
})

/* ---------------------------------------------------------------- the model ---------------------------------------------------------------- */
type Dur = 'full' | 'am' | 'pm'
type Lit = 'ho' | 'fo' | null
type Days = 'one' | 'r1' | 'r2' | 'all' | 'drag'
type Award = { amt: number; why: string; by: string }
type Ev =
  | { k: 'dur'; v: Dur }             // a Duration pressed
  | { k: 'open' }                    // Grant OIL pressed
  | { k: 'days'; v: Days }           // the days the window acts on are others now
  | { k: 'pick'; v: 'ho' | 'fo' }    // a quick pick pressed
  | { k: 'amt'; v: string }          // the amount box typed in ('' : emptied)
  | { k: 'why'; v: string }
  | { k: 'by'; v: string }
  | { k: 'refused' }                 // Give pressed and refused
  | { k: 'again' }                   // the same cells dragged again
type Setup = { win: 'day' | 'drag'; own: Award | null; days0: Days }
const SEVERAL: Record<Days, boolean> = { one: false, r1: true, r2: true, all: true, drag: true }

/** WHAT THE RULINGS SAY THE PANEL SHOWS after these presses, read from the first press each time */
function says(setup: Setup, log: readonly Ev[]) {
  let dur: Dur = 'full', days = setup.days0, open = false, durAt: Dur = 'full', err = false
  /* the person's last word on each box: null while untouched, or taken back */
  let pick: 'ho' | 'fo' | null = null, typed: string | null = null, why: string | null = null, by: string | null = null
  /* what Grant OIL opens on for the days in hand: several days, an FO for Whole day and an HO for a half, no words; one day, its own */
  const app = (): { lit: Lit; box: string; why: string; by: string } => {
    if (SEVERAL[days]) return { lit: durAt === 'full' ? 'fo' : 'ho', box: '', why: '', by: '' }
    const o = setup.own
    if (!o) return { lit: 'fo', box: '', why: '', by: '' }
    return { lit: o.amt === 0.5 ? 'ho' : o.amt === 1 ? 'fo' : null, box: o.amt === 0.5 || o.amt === 1 ? '' : String(o.amt), why: o.why, by: o.by }
  }
  const touched = () => pick !== null || typed !== null || why !== null || by !== null
  for (const e of log) {
    if (e.k === 'dur') dur = e.v                                           // by itself it moves nothing in the panel
    else if (e.k === 'open') { open = true; durAt = dur; err = false }
    else if (e.k === 'days') { days = e.v; if (open) durAt = dur; err = false }   // as if opened now, on the new days
    else if (e.k === 'pick') { pick = e.v; typed = null; err = false }     // a pick pressed is his, and the box under it is empty
    else if (e.k === 'amt') {
      err = false
      if (e.v !== '') typed = e.v
      else if (pick !== null) typed = null                                 // the typing taken back: the pick he pressed stands again
      else typed = app().box !== '' ? '' : null                            // none pressed: untouched again — or, the day's own figure removed
    }
    else if (e.k === 'why') { err = false; why = e.v === '' && app().why === '' ? null : e.v }
    else if (e.k === 'by') { err = false; by = e.v === '' && app().by === '' ? null : e.v }
    else if (e.k === 'refused') err = true
    else if (e.k === 'again') { dur = 'full'; durAt = 'full'; err = false; open = touched() }   // a new window: Whole day, and only his own
  }
  const a = app()
  const amountMine = pick !== null || typed !== null
  const box = amountMine ? typed ?? '' : a.box
  const lit: Lit = box !== '' ? null : pick ?? a.lit ?? 'fo'
  const shownWhy = why ?? a.why, shownBy = by ?? a.by
  const n = box !== '' ? Number(box) : lit === 'ho' ? 0.5 : 1
  const changed = (shownWhy !== a.why ? 1 : 0) + (shownBy !== a.by ? 1 : 0) + (box !== a.box || lit !== a.lit ? 1 : 0)
  const others = (dur !== 'full' ? 1 : 0) + (days === 'r1' || days === 'r2' ? 1 : 0) + (days !== setup.days0 && (days === 'one' || days === 'all') && setup.days0 === 'all' ? 1 : 0)
  return { dur, days, open, lit, box, why: shownWhy, by: shownBy, n, err, boxes: changed + others }
}
const giveWords = (n: number) => (n < 1 ? 'Give HO' : n === 1 ? 'Give FO' : `Give FO · ${n} days`)

/* ---------------------------------------------------------------- the windows ---------------------------------------------------------------- */
const P = 'pump'
const DAYS = ['2026-07-13', '2026-07-14', '2026-07-15', '2026-07-16', '2026-07-17'] as const
const TAP = 1                                                   // the day tapped: 14 Jul
const RANGE: Record<Days, readonly number[]> = { one: [1], r1: [1, 2, 3], r2: [1, 2], all: [1, 2, 3], drag: [1, 2, 3] }
/* looked for inside the open window first: the grid behind it holds a box for every man and day, and is slow to search whole */
const find = (id: string): HTMLElement | null => {
  const win = document.getElementsByClassName('bidsheet')[0] as HTMLElement | undefined
  if (!win || id.startsWith('cell-') || id.startsWith('discard-')) return screen.queryByTestId(id)   // the grid's days, the question's card
  if (win.getAttribute('data-testid') === id) return win
  for (const e of win.getElementsByTagName('*')) if (e.getAttribute('data-testid') === id) return e as HTMLElement
  return null
}
const el = (id: string) => { const e = find(id); if (!e) throw new Error('not on screen: ' + id); return e }
const has = (id: string) => !!find(id)
const click = (id: string) => act(() => { fireEvent.click(el(id)) })
const type = (id: string, value: string) => act(() => { fireEvent.change(el(id), { target: { value } }) })
const val = (id: string) => (el(id) as HTMLInputElement).value
const pressed = (id: string) => el(id).getAttribute('aria-pressed') === 'true'
const boxes = () => warSheetCounts().map(c => c.boxes)
const saved = () => DAYS.map(d => awardsOnDay(P, d).map(a => [a.amount, a.reason, a.givenBy ?? '']))
const settle = async () => { await act(async () => { await Promise.resolve(); await Promise.resolve() }) }

function seed(own: Award | null, held = false) {
  act(() => {
    for (const d of DAYS) for (const a of [...awardsOnDay(P, d)]) expect(removeLedgerEntry(a.id)).toBe(true)
    if (own) expect(setDayAward(P, DAYS[TAP], own.amt, { note: own.why, givenBy: own.by })).toBeNull()
    if (held) { fileAbsence(P, 'OD', DAYS[1], DAYS[3]); notify() }
  })
}
function app(own: Award | null, held = false) {
  signInAs('saber')
  seed(own, held)
  setLwOnScreen(true)
  render(<><Matrix /><DiscardCard /></>)
}
function dragOver(from: number, to: number) {
  const a = el(`cell-${P}-${DAYS[from]}`), b = el(`cell-${P}-${DAYS[to]}`)
  document.elementFromPoint = () => b
  const at = { pointerId: 1, pointerType: 'mouse', button: 0, isPrimary: true, clientX: 30, clientY: 40, bubbles: true }
  act(() => {
    fireEvent.pointerDown(a, at)
    fireEvent.pointerMove(window, { ...at, clientX: 100 })
    fireEvent.pointerUp(window, { ...at, clientX: 100 })
    fireEvent.click(b, { ...at, clientX: 100, detail: 1 })
  })
}

/** ONE WINDOW DRIVEN AND READ: every press goes to the real window and into the model's list; `check` compares the two */
function driver(setup: Setup) {
  const day = setup.win === 'day'
  const id = day
    ? { dur: 'portion-', oil: 'bid-oil', ho: 'oil-pick-ho', fo: 'oil-pick-fo', box: 'oil-days', why: 'oil-why', by: 'oil-given-by', give: 'oil-give', err: 'oil-err', x: 'bid-cancel', win: 'bid-picker' }
    : { dur: 'sel-portion-', oil: 'sel-oil', ho: 'sel-oil-pick-ho', fo: 'sel-oil-pick-fo', box: 'sel-oil-days', why: 'sel-oil-why', by: 'sel-oil-given-by', give: 'sel-oil-give', err: 'sel-oil-err', x: 'sel-cancel', win: 'select-sheet' }
  let log: Ev[] = []
  const trail: string[] = []
  const now = () => says(setup, log)
  const openWindow = () => { if (day) click(`cell-${P}-${DAYS[TAP]}`); else dragOver(1, 3); log = [] }
  const check = () => {
    const m = now(), where = trail.slice(-14).join(' > ')
    expect(has(id.win), where).toBe(true)
    expect((['full', 'am', 'pm'] as const).find(d => pressed(id.dur + d)), `Duration | ${where}`).toBe(m.dur)
    expect(boxes(), `boxes counted | ${where}`).toEqual([m.boxes])
    expect(has(id.give), `panel open | ${where}`).toBe(m.open)
    if (!m.open) return
    expect([val(id.box), pressed(id.ho) ? 'ho' : pressed(id.fo) ? 'fo' : null, val(id.why), val(id.by)], `box, lit, reason, giver | ${where}`).toEqual([m.box, m.lit, m.why, m.by])
    if (Number.isFinite(m.n)) expect(el(id.give).textContent, `the button | ${where}`).toBe(giveWords(m.n))
    expect(!!find(id.err)?.textContent, `the refusal's line | ${where}`).toBe(m.err)
  }
  const did = (name: string, e?: Ev) => { trail.push(name); if (e) log.push(e); check() }
  const d = {
    log: () => log, now, check, openWindow,
    start() { openWindow(); did('window') },
    dur(v: Dur) { click(id.dur + v); did(v, { k: 'dur', v }) },
    open() { if (now().open) return; click(id.oil); did('Grant OIL', { k: 'open' }) },
    pick(v: 'ho' | 'fo') { if (!now().open) return; click(v === 'ho' ? id.ho : id.fo); did(v.toUpperCase(), { k: 'pick', v }) },
    amt(v: string) { if (!now().open || now().box === v) return; type(id.box, v); did(`box "${v}"`, { k: 'amt', v }) },
    why(v: string) { if (!now().open || now().why === v) return; type(id.why, v); did(`why "${v}"`, { k: 'why', v }) },
    by(v: string) { if (!now().open || now().by === v) return; type(id.by, v); did(`by "${v}"`, { k: 'by', v }) },
    /** the days changed, by the road this window has: the calendar's range, "All n days" or the day */
    days(v: Days) {
      if (!day || now().days === v) return
      if (setup.days0 === 'all') { click(v === 'all' ? 'scope-all' : 'scope-day'); return did(v, { k: 'days', v }) }
      if (!has('span-picker')) click('span-range')
      if (now().days !== 'one') { click('span-day-' + DAYS[TAP]); did('back to the day', { k: 'days', v: 'one' }) }
      if (v !== 'one') { click('span-day-' + DAYS[RANGE[v].at(-1)!]); did(v, { k: 'days', v }) }
    },
    again() { if (day) return; dragOver(1, 3); did('dragged again', { k: 'again' }) },
    /** Give with a box that holds no number: refused, the window stays, nothing is saved */
    refused() {
      if (!now().open) return
      d.amt('x')
      const before = JSON.stringify(saved())
      click(id.give)
      expect(JSON.stringify(saved())).toBe(before)
      did('Give refused', { k: 'refused' })
    },
    /** Give: the window closes and the awards saved are the ones the button named, with his reason and giver */
    give(before = saved()) {
      const m = now()
      if (!m.open || !Number.isFinite(m.n)) return false
      /* the store's own rule, not the panel's: an award that has a reason keeps one — Give says so and the window stays */
      if (!SEVERAL[m.days] && setup.own?.why && !m.why.trim()) {
        click(id.give)
        expect(saved(), 'nothing saved').toEqual(before)
        did('Give refused: a reason once given stays', { k: 'refused' })
        return false
      }
      const want = before.map(a => [...a])
      const at = RANGE[m.days]
      if (SEVERAL[m.days]) for (const i of at) want[i]!.push([m.n, m.why, m.by])
      else want[TAP] = [[m.n, m.why, m.by]]
      click(id.give)
      trail.push('Give')
      expect(has(id.win), trail.slice(-14).join(' > ')).toBe(false)
      expect(saved(), `saved | ${trail.slice(-14).join(' > ')}`).toEqual(want)
      return true
    },
    /** ✕: asked "Discard what you typed?" at two boxes or more, and only then; the window opened again is a new one */
    async close() {
      const m = now()
      click(id.x)
      await settle()
      trail.push('✕')
      expect(has('discard-card'), `asked | ${trail.slice(-14).join(' > ')}`).toBe(m.boxes >= 2)
      if (has('discard-card')) { click('discard-go'); await settle(); resetAnswerTwin() }
      expect(has(id.win)).toBe(false)
    },
  }
  return d
}

/* ---------------------------------------------------------------- the faults found ---------------------------------------------------------------- */
const HO_DAY: Award = { amt: 0.5, why: 'Night', by: 'CO' }
const TWO_DAY: Award = { amt: 2, why: 'Sat sim', by: '' }

it('(a) a day holding an HO, its award open, 2 typed, a range of three whole days, the box emptied: an FO on each, never the day’s HO', () => {
  app(HO_DAY)
  const w = driver({ win: 'day', own: HO_DAY, days0: 'one' })
  w.start(); w.open()
  expect(el('oil-give').textContent).toBe('Give HO')
  w.amt('2'); w.days('r1')
  expect(el('oil-give').textContent).toBe('Give FO · 2 days')
  w.amt('')
  expect([el('oil-give').textContent, pressed('oil-pick-fo'), val('oil-why'), boxes()]).toEqual(['Give FO', true, '', [1]])
  expect(w.give()).toBe(true)
  expect(saved()).toEqual([[], [[0.5, 'Night', 'CO'], [1, '', '']], [[1, '', '']], [[1, '', '']], []])
}, 60000)

it('(a) the day alone of an entry of three days, AM, Grant OIL, 2 typed, "All 3 days", the box emptied: an HO on each morning', () => {
  app(null, true)
  const w = driver({ win: 'day', own: null, days0: 'all' })
  w.start(); w.days('one'); w.dur('am'); w.open()
  expect(el('oil-give').textContent).toBe('Give FO')
  w.amt('2'); w.days('all'); w.amt('')
  expect([el('oil-give').textContent, pressed('oil-pick-ho'), boxes()]).toEqual(['Give HO', true, [1]])
  expect(w.give()).toBe(true)
  expect(saved()).toEqual([[], [[0.5, '', '']], [[0.5, '', '']], [[0.5, '', '']], []])
}, 60000)

for (const when of ['before', 'after'] as const) it(`(b) a drag, AM, Grant OIL, a reason, 2 typed and emptied ${when} the same cells are dragged again: Whole day beside "Give FO"`, () => {
  app(null)
  const w = driver({ win: 'drag', own: null, days0: 'drag' })
  w.start(); w.dur('am'); w.open()
  expect(el('sel-oil-give').textContent).toBe('Give HO')
  w.why('Recall'); w.amt('2')
  if (when === 'before') w.amt('')
  w.again()
  if (when === 'after') { expect(el('sel-oil-give').textContent).toBe('Give FO · 2 days'); w.amt('') }
  expect([pressed('sel-portion-full'), el('sel-oil-give').textContent, pressed('sel-oil-pick-fo'), val('sel-oil-why'), boxes()]).toEqual([true, 'Give FO', true, 'Recall', [1]])
  expect(w.give()).toBe(true)
  expect(saved()).toEqual([[], [[1, 'Recall', '']], [[1, 'Recall', '']], [[1, 'Recall', '']], []])
}, 60000)

it('(c) a day holding 2 days: a range, 2 typed, back to the one day — every box is as it opened, and none is counted; ✕ closes unasked', async () => {
  app(TWO_DAY)
  const w = driver({ win: 'day', own: TWO_DAY, days0: 'one' })
  w.start(); w.open()
  expect([val('oil-days'), boxes()]).toEqual(['2', [0]])
  w.days('r1')
  expect(el('oil-give').textContent).toBe('Give FO')
  w.amt('2'); w.days('one')
  expect([val('oil-days'), val('oil-why'), boxes()]).toEqual(['2', 'Sat sim', [0]])
  w.why('Changed')
  expect(boxes()).toEqual([1])
  await w.close()
}, 60000)

for (const half of [false, true]) it(`an HO he pressed himself ${half ? 'where the app had lit it too (AM)' : 'under Whole day'} outlasts the same cells dragged a second, a third and a fourth time`, () => {
  app(null)
  const w = driver({ win: 'drag', own: null, days0: 'drag' })
  w.start()
  if (half) w.dur('am')
  w.open(); w.pick('ho')
  expect(boxes(), half ? 'AM alone: the HO is as the panel opened' : 'the HO is his').toEqual([1])
  for (const nth of ['second', 'third', 'fourth']) {
    w.again()
    expect([pressed('sel-portion-full'), pressed('sel-oil-pick-ho'), el('sel-oil-give').textContent, boxes()], `the ${nth} drag`).toEqual([true, true, 'Give HO', [1]])
  }
  expect(w.give()).toBe(true)
  expect(saved()).toEqual([[], [[0.5, '', '']], [[0.5, '', '']], [[0.5, '', '']], []])
}, 60000)

it('nothing typed or picked, or all of it taken back: the same cells dragged again open a window with Grant OIL closed', () => {
  app(null)
  const w = driver({ win: 'drag', own: null, days0: 'drag' })
  w.start(); w.dur('pm'); w.open(); w.amt('2'); w.why('x'); w.amt(''); w.why('')
  expect(boxes()).toEqual([1])
  w.again()
  expect([has('sel-oil-give'), has('sel-oil'), boxes()]).toEqual([false, true, [0]])
}, 60000)

it('a Duration pressed after Grant OIL is open moves nothing by itself, in either window; the days changed, the panel is as if opened then', () => {
  app(null)
  const s = driver({ win: 'drag', own: null, days0: 'drag' })
  s.start(); s.dur('am'); s.open(); s.dur('full'); s.dur('pm')
  expect(el('sel-oil-give').textContent).toBe('Give HO')
  s.dur('full')
  expect([el('sel-oil-give').textContent, boxes()]).toEqual(['Give HO', [0]])
  cleanup()
  render(<><Matrix /><DiscardCard /></>)
  const w = driver({ win: 'day', own: null, days0: 'one' })
  w.start(); w.days('r1'); w.open(); w.dur('am')
  expect(el('oil-give').textContent, 'the range stays, so the FO stays').toBe('Give FO')
  w.days('r2')
  expect(el('oil-give').textContent, 'other days: opened now, on AM').toBe('Give HO')
  w.dur('full'); w.days('one')
  expect(el('oil-give').textContent, 'the one day: a day').toBe('Give FO')
}, 60000)

it('the day holding 2 days: its box emptied is empty, an FO lit and named, one box counted; Give makes the award one day', () => {
  app(TWO_DAY)
  const w = driver({ win: 'day', own: TWO_DAY, days0: 'one' })
  w.start(); w.open(); w.amt('')
  expect([val('oil-days'), pressed('oil-pick-fo'), el('oil-give').textContent, boxes()]).toEqual(['', true, 'Give FO', [1]])
  w.amt('3'); w.amt('')
  expect([val('oil-days'), el('oil-give').textContent], 'emptied again: still empty, never the 2 back under his finger').toEqual(['', 'Give FO'])
  w.days('r1'); w.days('one')
  expect([val('oil-days'), boxes()], 'he removed the day’s figure: that stays').toEqual(['', [1]])
  w.amt('2')
  expect(boxes(), 'typed back as it opened').toEqual([0])
  w.amt('')
  expect(w.give()).toBe(true)
  expect(saved()[TAP]).toEqual([[1, 'Sat sim', '']])
}, 60000)

it('words: the day’s own reason removed stays removed over a range and back; words typed over a range and emptied there give the day its own back', () => {
  app(HO_DAY)
  const w = driver({ win: 'day', own: HO_DAY, days0: 'one' })
  w.start(); w.open(); w.why('')
  expect(boxes()).toEqual([1])
  w.days('r1'); w.days('one')
  expect([val('oil-why'), val('oil-given-by'), boxes()]).toEqual(['', 'CO', [1]])
  w.days('r1'); w.by('Boss'); w.by(''); w.why('x'); w.why('')
  w.days('one')
  expect([val('oil-why'), val('oil-given-by'), boxes()], 'nothing of his stands in either box now').toEqual(['Night', 'CO', [0]])
}, 60000)

/* ---------------------------------------------------------------- the walks ---------------------------------------------------------------- */
/** a small repeatable source of chance, so a walk that fails can be walked again */
function chance(seed: number) {
  let s = seed >>> 0
  const next = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 }
  return { of: <T,>(xs: readonly T[]): T => xs[Math.floor(next() * xs.length)]!, under: (p: number) => next() < p }
}
const DURS = ['full', 'am', 'pm'] as const
const AMTS = ['2', '1.5', '0.5', '', '', '3'] as const
const WHYS = ['Recall', 'x', '', ''] as const
const BYS = ['CO', 'Boss', '', ''] as const

async function walk(setup: Setup, seedNo: number, walks: number, steps: number) {
  const c = chance(seedNo)
  const w = driver(setup)
  const ranges: Days[] = setup.win === 'drag' ? [] : setup.days0 === 'all' ? ['one', 'all'] : ['one', 'r1', 'r2']
  for (let i = 0; i < walks; i++) {
    w.start()
    if (c.under(0.8)) w.open()
    for (let j = 0; j < steps; j++) {
      const what = c.of(['dur', 'dur', 'open', 'pick', 'pick', 'amt', 'amt', 'amt', 'why', 'by', 'days', 'days', 'days', 'refused'] as const)
      if (what === 'dur') w.dur(c.of(DURS))
      else if (what === 'open') w.open()
      else if (what === 'pick') w.pick(c.of(['ho', 'fo'] as const))
      else if (what === 'amt') w.amt(c.of(AMTS))
      else if (what === 'why') w.why(c.of(WHYS))
      else if (what === 'by') w.by(c.of(BYS))
      else if (what === 'refused') { if (c.under(0.3)) w.refused() }
      else if (setup.win === 'drag') w.again()
      else w.days(c.of(ranges))
    }
    /* the walk ends at Give (the awards put back as they were for the next walk) or at ✕ */
    const before = saved()
    if (c.under(0.5) && w.give(before)) seed(setup.own)
    else await w.close()
  }
}

for (const [name, own] of [['an empty day', null], ['a day holding an HO, a reason and a giver', HO_DAY], ['a day holding 2 days and a reason', TWO_DAY]] as const) {
  for (const seedNo of [11]) it(`walks, the one-day window on ${name}, with ranges picked and dropped (${seedNo})`, async () => {
    app(own)
    await walk({ win: 'day', own, days0: 'one' }, seedNo * 7 + (own?.amt ?? 0) * 100, 4, 14)
  }, 240000)
}
for (const seedNo of [21]) it(`walks, the one-day window on an entry of three days: "All 3 days" and the day (${seedNo})`, async () => {
  app(null, true)
  const c = chance(seedNo), w = driver({ win: 'day', own: null, days0: 'all' })
  for (let i = 0; i < 5; i++) {
    w.start()
    for (let j = 0; j < 16; j++) {
      const what = c.of(['dur', 'open', 'open', 'pick', 'amt', 'amt', 'why', 'by', 'days', 'days', 'days', 'refused'] as const)
      if (what === 'dur') w.dur(c.of(DURS))
      else if (what === 'open') w.open()
      else if (what === 'pick') w.pick(c.of(['ho', 'fo'] as const))
      else if (what === 'amt') w.amt(c.of(AMTS))
      else if (what === 'why') w.why(c.of(WHYS))
      else if (what === 'by') w.by(c.of(BYS))
      else if (what === 'refused') { if (c.under(0.3)) w.refused() }
      else w.days(c.of(['one', 'all'] as const))
    }
    const before = saved()
    if (c.under(0.5) && w.give(before)) act(() => { for (const d of DAYS) for (const a of [...awardsOnDay(P, d)]) removeLedgerEntry(a.id) })
    else await w.close()
  }
}, 240000)
for (const seedNo of [31]) it(`walks, the window of a drag, the same cells dragged again and again (${seedNo})`, async () => {
  app(null)
  await walk({ win: 'drag', own: null, days0: 'drag' }, seedNo, 5, 16)
}, 240000)

it('a drag over other cells, and a window closed and dragged again, carry nothing over', async () => {
  app(null)
  const w = driver({ win: 'drag', own: null, days0: 'drag' })
  w.start(); w.dur('am'); w.open(); w.pick('fo'); w.why('Recall'); w.by('CO')
  dragOver(1, 2)
  expect([has('sel-oil-give'), pressed('sel-portion-full'), boxes()], 'other cells').toEqual([false, true, [0]])
  w.openWindow(); w.check(); w.dur('pm'); w.open(); w.why('Recall'); w.amt('2')
  await w.close()
  w.openWindow(); w.check()
  expect([has('sel-oil-give'), boxes()], 'closed, then the same cells').toEqual([false, [0]])
}, 60000)

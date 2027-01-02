// @vitest-environment jsdom
/* THE NEXT-WEEK PEEK PREVIEW (ui/peek.ts) — desktop-only, inert trailing
   `.day.peek` sections that show next week and land a click on it. Driven
   through the real App, the same shape swipeweeks.test.tsx and pan.test.tsx
   already use for a width-gated surface: jsdom has no layout, so "desktop"
   here means window.innerWidth alone, exactly what peekKey() itself reads. */
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, setSession, notify, loadWeek, writeSlot, afterSchedMutate } from '../state/store'
import { markStructuralAdd, signOf, setDayApproved } from '../engine/publish'
import { DAYS } from '../engine/data'
import { CURWEEK } from '../engine/waves'
import { weekBundle } from '../engine/weeks-data'
import * as view from '../state/view'
import { peekDayHTML, peekWeekHTML } from './peek'
import { HOOKS } from '../engine/hooks'
import { VCONF } from '../engine/rules'
import { keepRulesOn } from '../engine/faceattrs'
import { noRecordAsked } from '../testing/record-rule'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement
let root: Root
const $ = (sel: string) => host.querySelector(sel) as HTMLElement
const $$ = (sel: string) => [...host.querySelectorAll(sel)] as HTMLElement[]

beforeAll(async () => {
  initStore()
  /* desktop width, stubbed the way pan.test.tsx/swipeweeks.test.tsx do —
     jsdom's own default (1024) already clears the 820px gate, but this is
     explicit so the suite does not silently depend on that default. */
  Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true, writable: true })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
})

/* Unmount before the file ends: a render task left queued by the last test
   would otherwise fire after vitest tears jsdom down and die with "window is
   not defined" — an unhandled error that fails the job while every test
   passed (the teardown race closed across the suite, 10 Sep 26). */
afterAll(async () => {
  await act(async () => { root.unmount() })
  host.remove()
})

/* every test below is free to load a different week; return to the seed week
   so the next test starts from the same place, the same discipline
   crossweek.test.ts uses for the same reason (module state, not per-test). */
afterEach(async () => {
  if (CURWEEK !== '13/07/2026') await act(async () => { loadWeek('13/07/2026') })
})

describe('desktop: the preview strip itself', () => {
  it('#vWeek carries exactly 7 peek days, indexed 0..6, dated as next week, and inert', () => {
    const peeks = $$('#vWeek section.day.peek[data-peek-day]')
    expect(peeks.length).toBe(7)
    expect(peeks.map(p => p.dataset.peekDay)).toEqual(['0', '1', '2', '3', '4', '5', '6'])
    /* next week off the seed week (13/07) is the authored second week */
    expect(peeks.map(p => p.querySelector('.dt')!.textContent)).toEqual(weekBundle('20/07/2026').dates)
    /* nothing an existing click/drag/highlight delegate keys on */
    const whole = peeks.map(p => p.outerHTML).join('')
    expect(whole).not.toContain('data-day=')
    expect(whole).not.toContain('contenteditable')
    expect(whole).not.toContain('draggable')
    expect(whole).not.toContain('data-drag')
    expect(whole).not.toContain('data-slot')
    expect(whole).not.toContain('data-person')
  })

  it('only the first peek day carries the "Next week" label', () => {
    const peeks = $$('#vWeek section.day.peek[data-peek-day]')
    expect(peeks[0]!.textContent).toContain('Next week')
    peeks.slice(1).forEach(p => expect(p.textContent).not.toContain('Next week'))
  })

  it('#eWeek carries the same seven peek days', async () => {
    await act(async () => { view.setPage('editsched'); notify() })
    try {
      const peeks = $$('#eWeek section.day.peek[data-peek-day]')
      expect(peeks.length).toBe(7)
      expect(peeks.map(p => p.dataset.peekDay)).toEqual(['0', '1', '2', '3', '4', '5', '6'])
    } finally {
      await act(async () => { view.setPage('viewsched'); notify() })
    }
  })
})

describe('phone width shows no preview at all', () => {
  afterEach(async () => {
    Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true, writable: true })
    await act(async () => { notify() })   // repaint back to desktop for the next describe block
  })

  it('#vWeek mounts zero peek nodes once the width crosses to phone', async () => {
    Object.defineProperty(window, 'innerWidth', { value: 400, configurable: true, writable: true })
    await act(async () => { notify() })
    expect($$('#vWeek .day.peek').length).toBe(0)
    expect($$('#vWeek .day[data-day]').length).toBe(7)   // the live week itself is untouched
  })
})

describe('clicking a peek day lands and loads', () => {
  it('routes through routeClick, sets PEEKLAND then consumes it, and CURWEEK becomes next week', async () => {
    expect(CURWEEK).toBe('13/07/2026')
    const day3 = $('#vWeek section.day.peek[data-peek-day="3"]')!
    expect(day3).toBeTruthy()
    await act(async () => { day3.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
    expect(CURWEEK).toBe('20/07/2026')
    /* consumed in the same repaint the click triggered — nothing left armed */
    expect(view.PEEKLAND).toBeNull()
  })
})

describe('perf-B: an ordinary edit repaint does not rebuild the peek nodes', () => {
  it('the peek day elements keep their identity across a same-week repaint', async () => {
    const before = $$('#vWeek section.day.peek[data-peek-day]')
    expect(before.length).toBe(7)
    await act(async () => { writeSlot('0.0.0.0.p', 'bane') })
    const after = $$('#vWeek section.day.peek[data-peek-day]')
    expect(after.length).toBe(7)
    before.forEach((el, i) => expect(after[i], `peek day ${i} was rebuilt`).toBe(el))
  })
})

describe('the preview tracks whichever week is actually next', () => {
  it('after loadWeek the preview shows the NEW next week', async () => {
    await act(async () => { loadWeek('20/07/2026') })
    const dts = $$('#vWeek section.day.peek .dt').map(el => el.textContent)
    /* 20/07's own next week (27/07) is unauthored — a blank seed */
    expect(dts).toEqual(weekBundle('27/07/2026').dates)
  })
})

describe('the preview reads the session stash, not just the pure seed', () => {
  it('an edit made while next week was loaded still shows in its preview after leaving and returning', async () => {
    await act(async () => { loadWeek('20/07/2026') })   // load what is "next week" from 13/07's view
    const rows = (DAYS[0] as any).dutywaves[0].rows
    const ri = rows.length
    await act(async () => {
      rows.push({ role: 'ZZPEEKTEST', id: '', str: '0900', end: '1000' })
      markStructuralAdd(`dr:0.0.${ri}.role`)
      afterSchedMutate()
    })
    await act(async () => { loadWeek('13/07/2026') })   // stashes the edited 20/07 on the way out
    const mon = $('#vWeek section.day.peek[data-peek-day="0"]')!
    expect(mon.textContent).toContain('ZZPEEKTEST')
  })
})

/* D1010 (18 Oct 26, "as recommended"): View-only Sched's preview drew next week's WORKING copy, so a change made to a
   published day and not yet issued (a swap, a row) showed to members there before it went out. On View-only Sched a
   published day of next week shows its published version; Edit Schedule's preview keeps the working copy. */
describe('D1010 — View-only Sched’s preview shows a published day as published', () => {
  it('a row added to next Monday after it was published shows on Edit Schedule’s preview, not on View-only’s', async () => {
    await act(async () => { loadWeek('20/07/2026') })
    await act(async () => {
      const g = signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
      setDayApproved(0, true)
      afterSchedMutate()
    })
    const rows = (DAYS[0] as any).dutywaves[0].rows
    const ri = rows.length
    noRecordAsked("the day is written straight into, as no control does"); await act(async () => {
      rows.push({ role: 'ZZUNISSUED', id: '', str: '0900', end: '1000' })
      markStructuralAdd(`dr:0.0.${ri}.role`)
      afterSchedMutate()
    })
    await act(async () => { loadWeek('13/07/2026') })
    await act(async () => { view.setPage('viewsched'); notify() })
    expect($('#vWeek section.day.peek[data-peek-day="0"]')!.textContent, 'View-only: the published Monday').not.toContain('ZZUNISSUED')
    await act(async () => { view.setPage('editsched'); notify() })
    const edit = [...host.querySelectorAll('section.day.peek[data-peek-day="0"]')].map(n => n.textContent || '').join(' ')
    expect(edit, 'Edit Schedule: the working copy').toContain('ZZUNISSUED')
    await act(async () => { view.setPage('viewsched'); notify() })
    expect($('#vWeek section.day.peek[data-peek-day="0"]')!.textContent, 'and back on View-only, still the published one').not.toContain('ZZUNISSUED')
  })
})

/* ARCH-STACK 1C — sim `who` is FREE TEXT in the preview too (Codex PID-F02).
   The 1C peek fix must show the free-text who AND any overflow crew, and must
   never resolve a who that happens to equal a person id into a puck. */
describe('1C — sim who is free text in the peek preview', () => {
  const simDay = (oft: any[]): any => ({ dt: '13/07/2026', notes: [], waves: [], sims: { amt: [], oft }, dutywaves: [], ground: [], allhands: [] })
  it('shows the free-text who AND overflow crew together (PID-F02)', () => {
    const html = peekDayHTML(simDay([{ label: 'X', str: '0900', end: '1000', who: 'EXT SQN', more: ['bane'] }]), 0, false)
    expect(html).toContain('EXT SQN')          // the free text is not dropped when overflow crew are present
    expect(html).toContain('Ranger')           // and the overflow crew (bane) renders as its puck
  })
  it('renders a text-only who (no crew) as its text', () => {
    const html = peekDayHTML(simDay([{ label: 'Y', str: '1000', end: '1100', who: 'EXT SQN' }]), 0, false)
    expect(html).toContain('EXT SQN')
  })
  it('does not resolve a who equal to a person id into a puck', () => {
    const html = peekDayHTML(simDay([{ label: 'Z', str: '1100', end: '1200', who: 'bane' }]), 0, false)
    expect(html).toContain('bane')             // shown as escaped text
    expect(html).not.toContain('Ranger')       // never resolved to the callsign puck
  })
})

/* D49'S MARK REACHES THE PEEK — found by the roll-call written with the fix
   (docs/handpass/2026-09-22-oil-seats.md §2), not by the walk itself.
   This file has its OWN copy of the week's flying-line markup, deliberately: it
   must never read the live DAYS/SCHED. That is also why a mark added to
   `ui/html.ts` does not arrive here on its own, and why a line whose take-off
   and landing are the same minute would print here as an ordinary one — on the
   only surface that shows next week. The predicate is the engine's, shared with
   the warning and the two live surfaces, so the four cannot drift. */
describe('a nought-minute flying line is marked in the peek too (D49)', () => {
  const flyDay = (to: string, ld: string, crew = 'bane'): any => ({
    dt: '13/07/2026', notes: [], sims: { amt: [], oft: [] }, dutywaves: [], ground: [], allhands: [],
    waves: [{ label: 'WAVE 1', formations: [{ cs: 'RAP 1', msn: 'X', to, ld, aircraft: [{ p: crew, w: '' }] }] }],
  })
  const marks = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return [...d.querySelectorAll('.badtm')] }

  it('both time cells wear the mark, and say why where they sit', () => {
    const m = marks(peekDayHTML(flyDay('10:00', '10:00'), 0, false))
    expect(m.length, 'the take-off cell and the landing cell').toBe(2)
    for (const x of m) expect(x.getAttribute('title') || '').toMatch(/^Times look wrong: RAP 1 T\/O and landing are both 10:00\. /)
  })

  it('THE CONTROL: an ordinary line, an overnight line and a line with no times are untouched', () => {
    for (const [to, ld] of [['09:00', '11:00'], ['23:00', '01:00'], ['', '']])
      expect(marks(peekDayHTML(flyDay(to, ld), 0, false)).length, `${to || 'blank'}–${ld || 'blank'}`).toBe(0)
  })

  it('a line NOBODY is on is not marked — the mark follows the warning exactly', () => {
    expect(marks(peekDayHTML(flyDay('10:00', '10:00', ''), 0, false)).length).toBe(0)
  })
})

/* the night's fresh read of job 5 (3): the key drawn is stamped on the week, so a week holding the OTHER page's copy (a
   resize remounts both previews under the page on screen) is re-drawn even when its own remembered key looks unchanged */
describe('D1010 — the preview mounts by the key it drew', () => {
  it('a week whose stamped key differs is re-drawn, whatever the caller remembers', async () => {
    const { mountPeek, peekKey } = await import('./peek')
    const root = document.createElement('div')
    for (let i = 0; i < 7; i++) root.appendChild(document.createElement('section'))
    const first = mountPeek(root, 7, '')
    expect(root.dataset.peekKey).toBe(first)
    root.dataset.peekKey = 'e|another page'
    const marker = root.lastElementChild!
    expect(mountPeek(root, 7, first)).toBe(peekKey())
    expect(root.lastElementChild, 'the preview was drawn again').not.toBe(marker)
    expect(root.dataset.peekKey).toBe(peekKey())
  })
})

/* RB4 — the next-week peek draws its own copy of the flying table (D1026's requirement 2): R over B, TO over LD */
describe('RB4 — the peek draws the R box as the week does', () => {
  const flyDay = (rl: string): any => ({ dt: '13/07/2026', notes: [], sims: { amt: [], oft: [] }, dutywaves: [], ground: [], allhands: [],
    waves: [{ label: 'WAVE 1', intimes: [], traffic: [], formations: [{ cs: 'VL', msn: 'BFM', to: '12:40', ld: '14:05', br: '', rl, aircraft: [{ p: '', w: '', rmks: '', opts: {} }] }] }] })
  it('the headings, a typed rally above B, the take-off above the landing', () => {
    const html = peekDayHTML(flyDay('10:10'), 0, false)
    expect(html).toContain('<span class="c-c">R<br>B</span><span class="c-c">TO<br>LD</span>')
    expect(html).toMatch(/<div class="fcell bto[^"]*"[^>]*><span class="rl">10:10<\/span><b>[^<]*<\/b><\/div>/)
    expect(html).toMatch(/<div class="fcell ld[^"]*"[^>]*><span>12:40<\/span><span>14:05<\/span><\/div>/)
    expect(peekDayHTML(flyDay(''), 0, false), 'an empty R keeps its place').toContain('<span class="rl"></span>')
  })
})

/* THE BRIEF A PUBLISHED DAY PRINTED (D1991, D186 — the bug check of 12 Nov 26, the narrow read of the fixes): View-only
   Sched's next-week preview draws next week's published day from its issued copy, which carries the brief lead that
   version went out with (faceattrs.ts keepRulesOn). A blank B prints as the published face printed it, never at a
   brief lead raised since; a working copy (Edit Schedule's preview) keeps today's setting. */
describe('the next-week preview: a published day\'s blank B at the brief lead it went out with', () => {
  it('kept lead 140, today\'s 200: B 09:40 on the published copy; the working copy reads 08:40', () => {
    const lead = VCONF.briefLead
    const mk = (): any => ({ dow: 'Monday', dt: 'Jul 20', waves: [{ label: 'WAVE 1', night: false, intimes: [], traffic: [], formations: [{ cs: 'VL', msn: 'BFM', to: '12:00', ld: '13:00', br: '', rl: '', aircraft: [{ p: 'bane', w: '', rmks: '', area: '', opts: {} }] }] }], dutywaves: [], ground: [], allhands: [], sims: { amt: [], oft: [] } })
    try {
      ;(VCONF as any).briefLead = 200
      const pub = peekDayHTML(keepRulesOn(mk(), { briefLead: 140 }), 0, true)
      expect([pub.includes('09:40'), pub.includes('08:40')], 'published: 09:40, as its face printed it').toEqual([true, false])
      const work = peekDayHTML(mk(), 0, true)
      expect([work.includes('08:40'), work.includes('09:40')], 'a working copy: today\'s lead').toEqual([true, false])
    } finally { (VCONF as any).briefLead = lead }
  })
  /* the second narrow read's proof (P5, kept): the preview's cache key carried no Logic value, so Edit Schedule's preview
     served its old drawing after the brief lead changed */
  it('Edit Schedule\'s preview is drawn again when the brief lead changes', () => {
    const em = (HOOKS as any).editMode, lead = VCONF.briefLead
    try {
      ;(HOOKS as any).editMode = () => true
      const a = peekWeekHTML()
      expect(a.length, 'the preview draws').toBeGreaterThan(0)
      ;(VCONF as any).briefLead = lead + 60
      expect(peekWeekHTML() === a, 'not the cached first drawing').toBe(false)
    } finally { (HOOKS as any).editMode = em; (VCONF as any).briefLead = lead }
  })
})

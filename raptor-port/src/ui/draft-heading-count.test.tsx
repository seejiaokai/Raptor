// @vitest-environment jsdom
/* [DRAFT-COUNT-HANDOVER] — ONE PLACE IN EVERY DAY'S HEADING FOR WHAT NEEDS YOU (his D3501, D3502; 11 Dec 26, chat 361):
   "N pending" on a published day with changes waiting, else "N new" (gold), else a History button with no number — the
   top bar's History clock alone, in the quiet count's grey (D3502) — the way into the changes window; the plain "N changes"
   goes on every day. The readings told to him with it: with a count showing there is no clock beside it; the clock shows
   on any day with a line in its history, a change and its put-back included, never on a day never touched; the count
   opens the window on "New to you", the button on "All changes"; a member, and an admin on View-only Sched, get the
   button too (the walk's F5). Driven through the real doors (a drag's drop, the top bar's Undo), as
   draft-count-surfaces.test.tsx does, and drawn through the app's own builder (dayStatHTML: Edit Schedule, View-only
   Sched and the Board all draw it). */
import { describe, it, expect, beforeEach } from 'vitest'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { setPage } from '../state/view'
import { globalUndo } from '../undo/timeline'
import { applyDrop, setDrag } from './drag'
import { dayStatHTML } from './html'
import { SCHED, signOf, setDayApproved } from '../engine/publish'
import './changesmodel'

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => { DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0)) })
useMsqWorld()

const FRI = 4
const freeRows = (): number[] => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)
const cellOn = (row: number): HTMLElement => {
  const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`
  document.body.append(cell)
  return cell
}
const fromCrewList = (pid: string, row: number) => { setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cellOn(row), 0, 0), `${pid} lands on row ${row}`).toBe(true) }
const as = (who: 'saber' | 'hunter' | 'ranger', page: 'editsched' | 'viewsched' = 'editsched') => { signInAs(who); setPage(page) }
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const head = (ed = true) => el(dayStatHTML(FRI, ed))
/* what the one place shows: its words, and whether the History button is there */
const shown = (ed = true) => {
  const h = head(ed)
  const vis = [...h.querySelectorAll('.dpend')].filter(e => (e as HTMLElement).style.visibility !== 'hidden')
  return { words: vis.map(e => e.textContent!.replace(/\s+/g, ' ').trim()).filter(Boolean), hist: h.querySelectorAll('.dhist'), all: h }
}

describe('D3501 + D3502 — the History button takes the plain count\'s place', () => {
  it('your own change on a day not yet published: the History button, no number, never "1 change"', () => {
    as('saber')
    fromCrewList(PID.hunter, freeRows()[0]!)
    const s = shown()
    expect(s.hist.length, 'one History button').toBe(1)
    expect(s.words, 'no number beside it, and no "N change(s)" anywhere').toEqual([])
    expect(s.all.textContent).not.toMatch(/\d\s*change/)
  })
  it('the button is the top bar\'s clock alone, opening the window on "All changes" (D3502; reading (c))', () => {
    as('saber')
    fromCrewList(PID.hunter, freeRows()[0]!)
    const b = shown().hist[0] as HTMLElement
    expect(b.tagName).toBe('BUTTON')
    expect(b.querySelector('svg'), 'the clock is drawn').toBeTruthy()
    expect(b.textContent!.trim(), 'no word "History" beside it').toBe('')
    expect(b.dataset.chgday).toBe(String(FRI))
    expect(b.dataset.chgtab).toBe('all')
    /* no spoken words checked or written for it: no screen-reader work anywhere from 2 Dec 26 (his D3071) */
  })
  it('a change and its Undo: the day keeps the History button (it has history), still no number (reading (b), D3461)', () => {
    as('saber')
    fromCrewList(PID.hunter, freeRows()[0]!)
    globalUndo()
    const s = shown()
    expect(s.words).toEqual([])
    expect(s.hist.length).toBe(1)
  })
  it('a day never touched shows nothing at all (reading (b))', () => {
    as('saber')
    const s = shown()
    expect(s.words).toEqual([])
    expect(s.hist.length).toBe(0)
  })
  it('someone else\'s change: "1 new" in the one place, and no clock beside it (reading (a))', () => {
    as('hunter')
    fromCrewList(PID.saber, freeRows()[0]!)
    as('saber')
    const s = shown()
    expect(s.words).toEqual(['1 new'])
    expect(s.hist.length, 'with a count showing there is no clock').toBe(0)
    expect((s.all.querySelector('.dnew') as HTMLElement).dataset.chgtab, 'the count opens "New to you"').toBe('new')
  })
  it('a published day with nothing waiting: the History button, never "N changes" (K3, the walk\'s W2-2/B5)', () => {
    as('saber')
    fromCrewList(PID.hunter, freeRows()[0]!)
    const g = signOf(FRI); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
    setDayApproved(FRI, true)
    try {
      const s = shown()
      expect(s.words, 'nothing waits, nothing is new to Saber').toEqual([])
      expect(s.hist.length).toBe(1)
      expect(s.all.textContent).not.toMatch(/\d\s*change/)
    } finally { SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {} }   // the publish state outlives the world's reset
  })
  it('a member on View-only Sched gets the button too (the walk\'s F5)', () => {
    /* a change and its Undo he never saw: nothing new to him (D3462), but the day has history */
    as('saber')
    fromCrewList(PID.hunter, freeRows()[0]!)
    globalUndo()
    as('ranger', 'viewsched')
    const s = shown(false)
    expect(s.hist.length).toBe(1)
    expect(s.all.textContent).not.toMatch(/\d\s*change/)
  })
})

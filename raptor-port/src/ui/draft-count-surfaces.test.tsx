// @vitest-environment jsdom
/* [DRAFT-COUNT-HANDOVER] — "NEW" IS OUT, WHOLE (his D4585, 26 Dec 26: "We can take out new"): no "N new", no "New to you",
   no "Mark all as seen", no gold dot on a count or a day, no NEW and no OG tag, on any surface, with a change by someone
   else that the person looking has never seen. What stands instead: the plain History clock, "N pending" on a published
   day, "All changes" with who and when. Each case makes the change through the app's real doors — a drag's drop
   (ui/drag.ts applyDrop), the top bar's Undo (undo/timeline.ts globalUndo) — then draws the surface with the app's own
   builder. Before D4585 this file held the opposite (D170, D172, D3462, D3501, D3960). */
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { weekDates } from '../engine/editlog'
import { SCHED, setDayApproved, signOf, alAttr } from '../engine/publish'
import { CURWEEK } from '../engine/waves'
import { setPage, type ChgWin } from '../state/view'
import { notify } from '../state/store'
import { globalUndo } from '../undo/timeline'
import { applyDrop, setDrag } from './drag'
import { dayStatHTML, dayInfoHTML } from './html'
import { ChangesWindow } from './ChangesWindow'
import { openChanges, closeChanges } from './changesopen'
import './changesmodel'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

const WEEK0 = JSON.stringify(DAYS)
beforeEach(() => { DAYS.splice(0, DAYS.length, ...JSON.parse(WEEK0)) })
useMsqWorld()

const FRI = 4
const fri = () => weekDates(CURWEEK)[FRI]!
const freeRows = (): number[] => ((DAYS[FRI] as any).allhands as any[]).map((r, i) => (!r.who ? i : -1)).filter(i => i >= 0)
const cellOn = (row: number): HTMLElement => {
  const cell = document.createElement('div'); cell.dataset.fill = `a:${FRI}.${row}.+`
  document.body.append(cell)
  return cell
}
const fromCrewList = (pid: string, row: number) => { setDrag({ kind: 'roster', id: pid }); expect(applyDrop(cellOn(row), 0, 0), `${pid} lands on row ${row}`).toBe(true) }
const onRow = (row: number) => JSON.stringify((DAYS[FRI] as any).allhands[row].who || '')
const as = (who: 'saber' | 'hunter') => { signInAs(who); setPage('editsched') }
const el = (html: string) => { const d = document.createElement('div'); d.innerHTML = html; return d }
const publish = () => { const g = signOf(FRI); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'; setDayApproved(FRI, true) }
const unpublish = () => { SCHED.dayOK = {}; SCHED.orig = {}; SCHED.cur = {}; SCHED.sign = {} }   // the publish state outlives the world's reset
const hidden = (e: Element | null) => !!e && (e as HTMLElement).style.visibility === 'hidden' && e.getAttribute('aria-hidden') === 'true'

/* the heading's COUNTS a person can see: every .dpend that is not the History button (D3501 — it carries no number) */
const headingShown = () => [...el(dayStatHTML(FRI, true)).querySelectorAll('.dpend:not(.dhist)')].filter(e => !hidden(e))
const headingHist = () => el(dayStatHTML(FRI, true)).querySelectorAll('.dhist')
const headingRoom = () => el(dayStatHTML(FRI, true)).querySelectorAll('.dchg-room')
/* the Day details panel's count line, and its kept room */
const panelShown = () => [...el(dayInfoHTML(FRI)).querySelectorAll('.dip-chg, .dip-pend')].filter(e => !hidden(e))
const panelRoom = () => [...el(dayInfoHTML(FRI)).querySelectorAll('.dip-chg')].filter(hidden)

describe('[DRAFT-COUNT-AFTER-UNDO] the day heading\'s chip (dayStatHTML — Edit Schedule, View-only Sched, the Board)', () => {
  /* since his D3501 + D3502 ([DRAFT-COUNT-HANDOVER], 11 Dec 26) the plain "N changes" is gone from every heading: your own
     change shows the History button, no number — and its Undo still leaves no count shown (D3461), the button staying, as
     the day has history. The hidden room the heading kept went with it: the parts sit in fixed places now (D3498), and
     that nothing moves at an Undo is the browser's to measure (e2e/day-head-places.spec.ts). */
  it('a drop shows the History button and no count; its Undo leaves no count shown (D3461, D3501)', () => {
    as('saber')
    const [x] = freeRows()
    fromCrewList(PID.hunter, x!)
    expect(headingHist().length, 'the History button').toBe(1)
    const before = headingShown()
    expect(before.map(e => e.textContent), 'the drop: no count on the heading, only the History button').toEqual([])
    expect(globalUndo().ok, 'the top bar\'s Undo').toBe(true)
    expect(onRow(x!)).not.toContain(PID.hunter)
    expect(headingShown().map(e => e.textContent), 'after the Undo: no count on the heading').toEqual([])
  })

  it('…and after the Undo the History button stays — the day has history — and no hidden room is kept (D3501, D3498)', () => {
    as('saber')
    const [x] = freeRows()
    expect(headingHist().length, 'no change yet: nothing').toBe(0)
    fromCrewList(PID.hunter, x!)
    expect(globalUndo().ok).toBe(true)
    expect(headingHist().length, 'the History button').toBe(1)
    expect(headingRoom().length, 'no hidden room').toBe(0)
  })

  it('someone else\'s change, unseen: the clock, no number (D4585; before, "1 new")', () => {
    as('hunter')
    const [x] = freeRows()
    fromCrewList(PID.ranger, x!)
    as('saber')
    expect(headingShown().map(e => e.textContent), 'no count').toEqual([])
    expect(headingHist().length, 'the History clock').toBe(1)
    expect(headingHist()[0]!.textContent!.trim(), 'the clock alone').toBe('')
  })

  it('someone else\'s change and its Undo: the same clock, no number', () => {
    as('hunter')
    const [x] = freeRows()
    fromCrewList(PID.ranger, x!)
    expect(globalUndo().ok, 'Hunter\'s own Undo (the list is his: it clears when he signs out)').toBe(true)
    as('saber')
    expect(headingShown().map(e => e.textContent), 'after Hunter\'s Undo: nothing on Saber\'s heading').toEqual([])
    expect(headingHist().length).toBe(1)
  })

  it('a published day with someone else\'s change waiting: "1 pending", no gold dot, and its hover says only what waits', () => {
    as('hunter')
    publish()
    try {
      fromCrewList(PID.ranger, freeRows()[0]!)
      as('saber')
      const h = el(dayStatHTML(FRI, true)), b = h.querySelector<HTMLElement>('[data-pendlist]')!
      expect(b.textContent!.replace(/\s+/g, ' ')).toBe('1 pending')
      expect(b.children.length, 'nothing drawn inside it').toBe(0)
      expect(b.title).toMatch(/^See the 1 change waiting to go out as AL1 on \S+, and go to each$/)
      expect(h.querySelectorAll('.dhist').length, 'no clock beside a count').toBe(0)
    } finally { unpublish() }
  })
})

/* HIS D3960 (12 Dec 26), as D4585 leaves it: the Day details panel (ⓘ) of a day not yet published shows no count at all,
   as its heading shows none; a published day's keeps what waits to go out. */
describe('[DRAFT-COUNT-AFTER-UNDO] the Day details panel (dayInfoHTML) — D3960 (his ruling — ask him before changing)', () => {
  it('your own drop shows no count in the panel, never "1 change"; its Undo leaves none either (D3960, D3461)', () => {
    as('saber')
    const [x] = freeRows()
    fromCrewList(PID.hunter, x!)
    expect(panelShown().map(e => e.textContent), 'the drop: nothing new to Saber, no plain count').toEqual([])
    expect(el(dayInfoHTML(FRI)).textContent, 'no "N change(s)" anywhere in the panel').not.toMatch(/\d\s*change/)
    expect(globalUndo().ok).toBe(true)
    expect(panelShown().map(e => e.textContent), 'after the Undo: no count').toEqual([])
  })

  it('someone else\'s change, unseen: no count in the panel (D4585; before, "1 new")', () => {
    as('hunter')
    const [x] = freeRows()
    fromCrewList(PID.ranger, x!)
    as('saber')
    expect(panelShown().map(e => e.textContent), 'no count').toEqual([])
    expect(el(dayInfoHTML(FRI)).querySelector('.dip-stat')!.textContent).toBe('Draft — not yet published')
  })

  it('…and the panel keeps no hidden room for a count (D3960)', () => {
    as('saber')
    const [x] = freeRows()
    expect(panelRoom().length, 'no change yet: no room').toBe(0)
    fromCrewList(PID.hunter, x!)
    expect(globalUndo().ok).toBe(true)
    expect(panelRoom().length, 'no hidden room after an Undo').toBe(0)
  })
})

describe('the changes window, with someone else\'s change unseen (D4585)', () => {
  let host: HTMLDivElement | null = null, root: Root | null = null
  afterEach(async () => {
    await act(async () => { closeChanges() })
    if (root) await act(async () => { root!.unmount() })
    host?.remove(); host = null; root = null
  })
  const open = async (day: string, tab: ChgWin['tab'] = 'all'): Promise<HTMLElement> => {
    await act(async () => { openChanges(day, tab); notify() })
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
    await act(async () => { root!.render(<ChangesWindow />) })
    return host
  }
  const tabs = (w: HTMLElement) => [...w.querySelectorAll('.win-tab')].map(t => t.textContent!.replace(/\s+/g, ' ').trim())
  const press = async (w: HTMLElement, words: string) => { const b = [...w.querySelectorAll<HTMLElement>('button')].find(x => x.textContent!.trim() === words); expect(b, words).toBeTruthy(); await act(async () => { b!.click() }) }
  /* nothing of "new" anywhere in it: its words, its marks, its button */
  const clean = (w: HTMLElement, where: string) => {
    expect(w.innerHTML, where).not.toMatch(/new to you|\bNEW\b|mark all as seen/i)
    expect(w.querySelectorAll('.cw-dot, .cw-new, .cw-seen, .nd, .fresh').length, where).toBe(0)
  }

  it('a day not yet published: "All changes" alone, no dot on any day, no NEW, no Mark button — by item, by who, and for the week', async () => {
    as('hunter')
    fromCrewList(PID.ranger, freeRows()[0]!)
    as('saber')
    const w = await open(fri())
    expect(tabs(w)).toEqual(['All changes 1'])
    clean(w, 'the day, by item')
    await press(w, 'Who'); clean(w, 'the day, by who')
    await press(w, 'Week'); expect(tabs(w)).toEqual(['All changes 1']); clean(w, 'the week')
    await press(w, 'Item'); clean(w, 'the week, by item')
    expect(w.querySelector('.cw-l')!.textContent, 'the line still says who').toContain('Hunter')
  })

  it('a published day with it waiting: "All changes" and "To go out · AL1", nothing else', async () => {
    as('hunter')
    publish()
    try {
      fromCrewList(PID.ranger, freeRows()[0]!)
      as('saber')
      const w = await open(fri(), 'out')
      expect(tabs(w).map(t => t.replace(/ \d+$/, ''))).toEqual(['All changes', 'To go out · AL1'])
      clean(w, 'to go out')
      await press(w, tabs(w)[0]!.replace(/ (\d+)$/, ' $1')); clean(w, 'all changes')
    } finally { unpublish() }
  })

  it('a day with no change says "No changes on … yet.", never "Nothing new to you"', async () => {
    as('saber')
    const w = await open(fri())
    expect(w.querySelector('.cw-none')!.textContent).toBe('No changes on Friday yet.')
  })
})

describe('a puck on a day not yet published wears no "OG" (alAttr — D4585; before, D172)', () => {
  it('someone else\'s drop, unseen: no tag and no hover on the place he was put on', () => {
    as('hunter')
    const [x] = freeRows()
    fromCrewList(PID.ranger, x!)
    as('saber')
    expect(onRow(x!)).toContain(PID.ranger)
    expect(alAttr(`a:${FRI}.${x}.0`)).toBe('')
  })
})

/* A HALF REMOVAL IS THE LIKELY FAULT: a number reads nothing while its hover, its style or its count lives on. So the app's
   own files are read too. `state/changes.ts` — each person's saved "seen" record — is left asleep with its guards (D4585's
   reading): nothing in the app may write it or ask it. */
describe('nothing of "new" is left in the app\'s files (D4585)', () => {
  const SRC = join(__dirname, '..')
  const files = (dir: string): string[] => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : [p] })
  const app = files(SRC).filter(p => /\.(ts|tsx|css)$/.test(p) && !/\.test\.|[\\/](testing|test-support)[\\/]/.test(p)).map(p => ({ p: p.slice(SRC.length + 1).replace(/\\/g, '/'), s: readFileSync(p, 'utf8') }))
  const holding = (re: RegExp) => app.filter(f => re.test(f.s)).map(f => f.p)
  it('no app file marks a change as seen or asks whether one is new', () => {
    expect(app.length, 'the app\'s files are read').toBeGreaterThan(300)
    expect(holding(/\b(markSeen|isNewToMe|SEEN_VER)\b/)).toEqual(['state/changes.ts'])
  })
  it('its counts, hook, marks and styles are gone', () => {
    expect(holding(/\b(chgDayNew|chgDayCounts|dayFresh|weekNew|dayNewToYou|newToMe|ogPlaces|newPlaces|liveCell|netRows|dayCounts)\b/)).toEqual([])
    expect(holding(/data-og\b|\bdnew(dot)?\b|chgnum|dip-chg|cw-seen|cw-new\b|cw-dot\b/)).toEqual([])
  })
})

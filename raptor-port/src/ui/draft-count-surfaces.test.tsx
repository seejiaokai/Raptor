// @vitest-environment jsdom
/* [DRAFT-COUNT-AFTER-UNDO] — THE SURFACES THAT DRAW THE NET COUNT (his D3461, D3462; D118, D170). The count tests
   (draft-count-after-undo.test.tsx) read chgDayCounts / weekNew directly; nothing drew the places a person sees them, so
   the break tests of chat 355 (scripts/handpass/breaks/draft-count-doc-words.json) left these wires green: the day
   heading's chip and its kept room (ui/html.ts dayStatHTML — Edit Schedule, View-only Sched and the Scheduler Board all
   draw it), the Day details panel's count and its kept room (dayInfoHTML), the changes window's day-picker gold dots
   (ChangesWindow.tsx), and the OG "new to you" tag on a puck (engine/publish.ts alAttr → changesmodel.ts ogSet).
   Driven through the real doors, as the count tests are: a drag's drop (ui/drag.ts applyDrop) and the top bar's Undo
   (undo/timeline.ts globalUndo); each surface then drawn through the app's own builder. That nothing MOVES at an Undo
   is layout, which only a browser sees (e2e/board-undo-land.spec.ts); here the kept room is held to being drawn. */
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { useMsqWorld, signInAs, PID } from '../test-support/msq-world'
import { DAYS } from '../engine/data'
import { weekDates } from '../engine/editlog'
import { CURWEEK } from '../engine/waves'
import { setPage } from '../state/view'
import { notify } from '../state/store'
import { globalUndo } from '../undo/timeline'
import { applyDrop, setDrag } from './drag'
import { alAttr } from '../engine/publish'
import { dayStatHTML, dayInfoHTML } from './html'
import { ChangesWindow } from './ChangesWindow'
import { openChanges, closeChanges } from './changesopen'
import './changesmodel'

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

  it('someone else\'s change: Saber\'s heading reads "1 new"', () => {
    as('hunter')
    const [x] = freeRows()
    fromCrewList(PID.ranger, x!)
    as('saber')
    expect(headingShown().map(e => e.textContent), 'Saber sees Hunter\'s change as new').toEqual(['1 new'])
  })

  it('someone else\'s change and its Undo: no "N new" on the heading either (D3462)', () => {
    as('hunter')
    const [x] = freeRows()
    fromCrewList(PID.ranger, x!)
    expect(globalUndo().ok, 'Hunter\'s own Undo (the list is his: it clears when he signs out)').toBe(true)
    as('saber')
    expect(headingShown().map(e => e.textContent), 'after Hunter\'s Undo: nothing on Saber\'s heading').toEqual([])
  })
})

/* HIS D3960 (12 Dec 26, round 4's N7 A — his ruling, ask him before changing): the Day details panel (ⓘ) drops the
   plain "N changes" — "N new" when something on the day is new to you, otherwise no count, as on the heading; the
   hidden room it kept for the count goes with it (the heading's went by D3498 — the agent's reading). */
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

  it('someone else\'s change reads "1 new" in the panel (D3960)', () => {
    as('hunter')
    const [x] = freeRows()
    fromCrewList(PID.ranger, x!)
    as('saber')
    expect(panelShown().map(e => e.textContent!.replace(/\s+/g, ' ')), 'new to Saber').toEqual(['1 new'])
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

describe('[DRAFT-COUNT-AFTER-UNDO] the changes window\'s day picker — its gold dots (D3462)', () => {
  let host: HTMLDivElement | null = null, root: Root | null = null
  afterEach(async () => {
    await act(async () => { closeChanges() })
    if (root) await act(async () => { root!.unmount() })
    host?.remove(); host = null; root = null
  })
  const friButton = async (): Promise<HTMLElement> => {
    await act(async () => { openChanges('week', 'all'); notify() })
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
    await act(async () => { root!.render(<ChangesWindow />) })
    const days = [...host.querySelectorAll<HTMLElement>('.cw-days .cw-day')]
    expect(days.length, 'the picker: Week and the seven days').toBe(8)
    expect(weekDates(CURWEEK)[FRI]).toBe(fri())
    return days[1 + FRI]!
  }

  it('someone else\'s change: Saber\'s picker wears a gold dot on Friday', async () => {
    as('hunter')
    const [x] = freeRows()
    fromCrewList(PID.ranger, x!)
    as('saber')
    expect((await friButton()).classList.contains('nd'), 'the gold dot').toBe(true)
  })

  it('someone else\'s change and its Undo: no gold dot on Friday', async () => {
    as('hunter')
    const [x] = freeRows()
    fromCrewList(PID.ranger, x!)
    expect(globalUndo().ok, 'Hunter\'s own Undo').toBe(true)
    as('saber')
    expect((await friButton()).classList.contains('nd'), 'no gold dot').toBe(false)
  })
})

describe('[DRAFT-COUNT-AFTER-UNDO] the OG "new to you" tag on a puck (alAttr — D172, D3462)', () => {
  it('someone else\'s two drops, the second undone: the one standing wears the tag, the place undone wears none', () => {
    as('hunter')
    const [x, y] = freeRows()
    fromCrewList(PID.ranger, x!)
    fromCrewList(PID.saber, y!)
    expect(globalUndo().ok, 'Hunter undoes his second drop (his own Undo list — it clears when he signs out)').toBe(true)
    expect(onRow(x!)).toContain(PID.ranger)
    expect(onRow(y!)).not.toContain(PID.saber)
    as('saber')
    expect(alAttr(`a:${FRI}.${x}.0`), 'the change still standing keeps its tag').toContain('data-og')
    expect(alAttr(`a:${FRI}.${y}.0`), 'the change undone wears none').not.toContain('data-og')
  })
})

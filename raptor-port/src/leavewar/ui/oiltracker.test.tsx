import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setLwOnScreen } from '../state/screen'

import { balanceOf } from '../engine'
import { awardsOnDay, getState, grantTo, ingestDutyCredit, setDayAward, initStore, leaveFiguresOf, setCell, setDayEvent, setOilPolicy, setRole, setViewer } from '../state/store'
import { setMemberTodayForTests } from '../engine'
import { memoryBackend } from '../state/storage'
import { hasStood } from '../testkit'
import { Matrix } from './Matrix'
import { askLw } from './lwnav'
import { GEAR_INNER } from '../../ui/glyphs'
import { drawnAs } from '../../testing/drawn'

/* the OIL tracker opens from the OIL tab of the top row since D1254 (Chrome.tsx `Topbar`): the grid rendered alone is
   asked as the tab's press asks it (ui/lwnav.ts). */
const openOil = () => act(() => { askLw({ kind: 'oil' }) })

beforeEach(() => {
  initStore(memoryBackend())
})

const openTracker = () => {
  render(<Matrix />)
  openOil()
  return screen.getByTestId('oil-sheet')
}

/** An earned day (with the sync wire's note) and a day taken for SLAMMED (no
 *  opening figure, no grants), so the FIFO story is one credit and one debit. */
function slammedStory() {
  setRole('admin')
  expect(ingestDutyCredit('slammed', '2026-01-03', 'FO', 'FLT')).toBe('written')   // a Saturday
  setCell('slammed', '2026-01-12', 'OIL')
}

describe('the OIL tracker grid', () => {
  // WAS "is on the toolbar" — the grid card's OIL button. Since D1254 it is the top row's OIL tab, for both roles alike.
  it('opens from the OIL tab for a member and an admin alike: one row per person, the balance beside the name', () => {
    const sheet = openTracker()
    expect(sheet.textContent).toContain('OIL TRACKER')
    expect(sheet.className).toContain('full')
    const { openings, ledger, wars, people } = getState()
    expect(screen.getAllByTestId(/^oil-row-/)).toHaveLength(people.length)
    // The figure is the same number the column shows (no expiry policy).
    expect(screen.getByTestId('oil-bal-ramp').textContent).toBe(String(balanceOf(openings, ledger, wars, 'ramp', 'oil')))
    expect(screen.getByTestId('oil-bal-decal').textContent).toContain('-')
    // Group headings, in the grid's order; the year lanes as a header row.
    expect(screen.getByTestId('oil-grp-SXO')).toBeTruthy()
    expect(screen.getByTestId('oil-year-2026')).toBeTruthy()
    // A member reads only: the name is not a pick target, no settings, no bar.
    expect(screen.getByTestId('oil-name-ramp').getAttribute('role')).toBeNull()
    expect(screen.queryByTestId('oil-settings')).toBeNull()
    expect(screen.queryByTestId('oil-bar-idle')).toBeNull()
    expect(screen.queryByTestId('oil-credit-panel')).toBeNull()
  })

  /* Astra's scenario read of [OIL-WORK-START], finding F1 (6 Oct 26): a day's credit is written with EVERY worked
     period (a morning desk, then a sortie from its report to its debrief), and the tracker printed only the first — a
     full day read "06:00–06:30". The day's sheet and the day's list already print them all. */
  it('a credit worked in two periods prints both, in order — never only the first', () => {
    setRole('admin')
    expect(ingestDutyCredit('slammed', '2026-01-03', 'FO', 'Duty + FLT', [[360, 390], [600, 900]])).toBe('written')
    const sheet = openTracker()
    const row = screen.getByTestId('oil-row-slammed').textContent || ''
    expect(row).toContain('06:00–06:30, 10:00–15:00')
    expect(sheet.querySelectorAll('[data-testid="oil-row-slammed"] .oil-hrs')).toHaveLength(1)
  })

  it('the admin sees the same grid, plus settings and the idle credit bar', () => {
    setRole('admin')
    openTracker()
    expect(screen.getByTestId('oil-settings')).toBeTruthy()
    /* the one drawn gear (D1509, D1707), and Range's mark Edit Schedule's line calendar (D1508, D1707) — no typed ⚙ or 📅 */
    expect(screen.getByTestId('oil-settings').textContent).toBe('')
    expect(drawnAs(screen.getByTestId('oil-settings').querySelector('svg'), GEAR_INNER), 'the one gear').toBe(true)
    expect(screen.getByTestId('oil-range-pick').textContent).toBe('Range')
    expect(screen.getByTestId('oil-range-pick').querySelector('.ci svg.btnglyph'), 'the line calendar').toBeTruthy()
    expect(screen.getByTestId('oil-bar-idle').textContent).toContain('hold and drag')
    expect(screen.getByTestId('oil-name-ramp').getAttribute('role')).toBe('button')
  })

  it('the ? chip opens the legend', () => {
    openTracker()
    expect(screen.queryByTestId('oil-legend-text')).toBeNull()
    fireEvent.click(screen.getByTestId('oil-legend'))
    expect(screen.getByTestId('oil-legend-text').textContent).toContain('oldest credit is used first')
  })

  // WAS "a − / + zoom pair sits right after RANGE" (owner, 6 Sep 26). CHANGED by D1285 (23 Oct 26): the OIL tab is
  // pinched as the grid is (Ctrl+scroll on a desktop) and its − / + went with the grid's (D1276). The pinch itself, its
  // limits and where it lands are the browser's to prove (e2e/leavewar.spec.ts) — jsdom has no layout. RANGE keeps its
  // place, and the row goes on to ? and ⚙.
  it('carries no − / + zoom pair: the table is pinched (D1285)', () => {
    openTracker()
    for (const id of ['oil-zoom', 'oil-zoom-out', 'oil-zoom-in']) expect(screen.queryByTestId(id), id).toBeNull()
    const tools = screen.getByTestId('oil-range-pick').parentElement!
    const ids = [...tools.querySelectorAll('[data-testid]')].map(el => el.getAttribute('data-testid'))
    expect(ids.indexOf('oil-legend')).toBe(ids.indexOf('oil-range-pick') + 1)
  })
})

describe('the Cinch sheet hands over to the tracker', () => {
  /* The row is SCROLLED TO and MARKED — both halves of what `person` drives,
     and `person` has live callers (this one). The tracker's `focus` prop, which
     named a DAY and lit that credit box, was deleted on 6 Sep 26 with its only
     caller (the grid write that stopped auto-opening the tracker); the row's own
     `here` is untouched by that and is asserted below as it always was. The
     scroll is asserted beside it because nothing else pinned it — jsdom
     implements no scrolling at all, so the method has to be stood up here for
     the effect's optional call to reach anything. */
  const origScroll = Element.prototype.scrollIntoView
  let scrolled: Element[] = []
  beforeEach(() => {
    scrolled = []
    Element.prototype.scrollIntoView = function (this: Element) { scrolled.push(this) }
  })
  afterEach(() => { Element.prototype.scrollIntoView = origScroll })

  it('+OIL opens the tracker on that person\'s row; other rows still open their breakdown', () => {
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('person-ramp'))
    // his person window's "0 ›" (M5a — D1209): the window gives way to his tracker
    fireEvent.click(screen.getByTestId('pw-oil'))
    expect(screen.queryByTestId('person-window')).toBeNull()
    expect(screen.getByTestId('oil-sheet')).toBeTruthy()
    expect(screen.getByTestId('oil-row-ramp').className).toContain('here')
    expect(screen.getByTestId('oil-row-dusk').className).not.toContain('here')
    expect(scrolled).toContain(screen.getByTestId('oil-row-ramp'))
    expect(scrolled).not.toContain(screen.getByTestId('oil-row-dusk'))
  })
})

describe('the credit boxes', () => {
  it('an earned day is a box that lists the day taken from it, reads its note as the reason, and strikes out once used up', () => {
    slammedStory()
    setRole('member')
    openTracker()
    // The window opens on everything on record (owner, 2 Sep 26) — but a
    // used-up credit sits in the ARCHIVE until that column is tapped: the
    // row reads idle, its archive cell counts one.
    expect(screen.getByTestId('oil-window').textContent).toMatch(/– today$/)
    expect(screen.getByTestId('oil-range-first').className).toContain(' on')
    expect(screen.queryByTestId('oil-entry-slammed-auto:0:2026-01-03')).toBeNull()
    expect(screen.getByTestId('oil-row-slammed').className).toContain('idle')
    expect(screen.getByTestId('oil-arch-slammed').textContent).toBe('1')
    expect(screen.getByTestId('oil-archive').getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(screen.getByTestId('oil-archive'))
    expect(screen.getByTestId('oil-archive').getAttribute('aria-pressed')).toBe('true')
    const credit = screen.getByTestId('oil-entry-slammed-auto:0:2026-01-03')
    expect(credit.className).toContain('used')
    expect(credit.textContent).toContain('+1')
    expect(credit.textContent).toContain('3 Jan')
    expect(credit.textContent).toContain('FLT')
    expect(credit.textContent).toContain('Auto')
    // The take sits INSIDE the box it drew from, with what is left.
    expect(credit.textContent).toContain('−1 12 Jan')
    expect(screen.getByTestId('oil-status-slammed-auto:0:2026-01-03').textContent).toBe('0 left')
    // Covered takes get no box of their own.
    expect(screen.queryByTestId('oil-entry-take:0:2026-01-12')).toBeNull()
    expect(screen.getByTestId('oil-bal-slammed').textContent).toBe('0')
    expect(screen.getByTestId('oil-pm-slammed').textContent).toBe('+1−1')
    // A second tap folds the archive away again; a tap on the row's own
    // archive cell is the same switch.
    fireEvent.click(screen.getByTestId('oil-archive'))
    expect(screen.queryByTestId('oil-entry-slammed-auto:0:2026-01-03')).toBeNull()
    fireEvent.click(screen.getByTestId('oil-arch-slammed'))
    expect(screen.getByTestId('oil-entry-slammed-auto:0:2026-01-03')).toBeTruthy()
  })

  it('the +/− line counts the carried-in opening, and a one-sided line shows no stray 0', () => {
    setRole('admin')
    // slammed has oil 0 in the seed: a clean carry-in, nothing granted or taken. An OIL opening carried in from the old
    // system is a stored row, read as it stands (no door writes one since M5a — the old "Set" went; D1255's award is its
    // way at go-live, [LW-OIL-OPENING-AWARD]): written into the store's rows and read back.
    const be = memoryBackend()
    initStore(be)
    setRole('admin')
    be.write('opening:slammed:oil', '1.5')
    initStore(be)
    setRole('admin')
    openTracker()
    // The opening is counted as "in" (owner, 2 Sep 26 — "count it as added"),
    // and with no debit side the line is just "+1.5" — no trailing 0.
    expect(screen.getByTestId('oil-pm-slammed').textContent).toBe('+1.5')
    expect(screen.getByTestId('oil-bal-slammed').textContent).toBe('1.5')
  })

  it('every take is its own row and "n left" is the last thing in the box; a part-drawn credit is never archived', () => {
    setRole('admin')
    expect(ingestDutyCredit('slammed', '2026-01-03', 'FO', 'FLT')).toBe('written')
    expect(ingestDutyCredit('slammed', '2026-01-10', 'FO', 'SIM')).toBe('written')
    setCell('slammed', '2026-01-12', '*OIL')
    setCell('slammed', '2026-01-13', 'OIL*')
    setCell('slammed', '2026-01-20', '*OIL')
    openTracker()
    // 1.5 taken from the oldest credit (used up, archived) and the rest
    // from the next (0.5 left — still on the strip, with its one take).
    expect(screen.queryByTestId('oil-entry-slammed-auto:0:2026-01-03')).toBeNull()
    const live = screen.getByTestId('oil-entry-slammed-auto:0:2026-01-10')
    expect(live.className).not.toContain('used')
    expect(live.querySelectorAll('.tk1')).toHaveLength(1)
    fireEvent.click(screen.getByTestId('oil-archive'))
    const used = screen.getByTestId('oil-entry-slammed-auto:0:2026-01-03')
    const takes = [...used.querySelectorAll('.tk1')].map(x => x.textContent)
    expect(takes).toEqual(['−0.5 12 Jan', '−0.5 13 Jan'])
    const l3 = used.querySelector('.l3')!
    expect(l3.lastElementChild!.getAttribute('data-testid')).toBe('oil-status-slammed-auto:0:2026-01-03')
    expect(l3.lastElementChild!.textContent).toBe('0 left')
  })

  it('the CAT chip sits under the name on every row, idle ones included', () => {
    openTracker()
    for (const id of ['ramp', 'switcher']) {
      const cell = screen.getByTestId(`oil-name-${id}`)
      expect(cell.children[0]!.className).toBe('who')
      expect(cell.children[1]!.className).toContain('catchip')
    }
    expect(screen.getByTestId('oil-row-switcher').className).toContain('idle')
  })

  it('a day taken with nothing to draw from is its own red box, and the balance reads negative', () => {
    openTracker()
    fireEvent.click(screen.getByTestId('oil-range-first'))
    // The seed's DECAL carries a negative opening figure.
    expect(screen.getByTestId('oil-bal-decal').className).toContain('neg')
    const takes = screen.getAllByTestId(/^oil-entry-decal-open:decal/)
    expect(takes[0]!.className).toContain('take')
    expect(takes[0]!.textContent).toContain('not covered')
  })

  it('a picked date range narrows the window; a credit stays while a day taken from it is inside', () => {
    slammedStory()
    openTracker()
    fireEvent.click(screen.getByTestId('oil-range-pick'))
    // The picker opens on this month; page back to January 2026.
    for (let i = 0; i < 240 && !screen.queryByTestId('oilrange-day-2026-01-05'); i++) {
      fireEvent.click(screen.getByTestId('oilrange-prev'))
    }
    // 5 Jan – 31 Jan holds the day taken but not the earned day itself —
    // the box still shows, because its take is in the window.
    fireEvent.click(screen.getByTestId('oilrange-day-2026-01-05'))
    fireEvent.click(screen.getByTestId('oilrange-day-2026-01-31'))
    expect(screen.getByTestId('oil-window').textContent).toBe('5 Jan 26 – 31 Jan 26')
    fireEvent.click(screen.getByTestId('oil-archive'))   // the credit is used up
    expect(screen.getByTestId('oil-entry-slammed-auto:0:2026-01-03')).toBeTruthy()
    // 20 Jan – 31 Jan holds neither: the row is idle.
    fireEvent.click(screen.getByTestId('oilrange-day-2026-01-20'))
    fireEvent.click(screen.getByTestId('oilrange-day-2026-01-31'))
    expect(screen.queryByTestId('oil-entry-slammed-auto:0:2026-01-03')).toBeNull()
    expect(screen.getByTestId('oil-row-slammed').className).toContain('idle')
  })

  it('a tap outside the open date picker folds it away (like the credit bar)', () => {
    openTracker()
    fireEvent.click(screen.getByTestId('oil-range-pick'))
    expect(screen.queryByTestId('oilrange-picker')).not.toBeNull()
    // A tap on the window label — outside the picker and the RANGE button —
    // closes it, no Done tap needed.
    fireEvent.pointerDown(screen.getByTestId('oil-window'))
    expect(screen.queryByTestId('oilrange-picker')).toBeNull()
  })

  it('a grant box shows who gave it; an admin taps it to edit (given by too) and deletes with two taps', () => {
    setRole('admin')
    openTracker()
    fireEvent.click(screen.getByTestId('oil-range-first'))
    // The seed's CNY grant, l4, on JAGUAR.
    const box = screen.getByTestId('oil-entry-l4')
    expect(box.textContent).toContain('CNY workplan')
    expect(box.className).toContain('grant')
    fireEvent.click(box)
    /* GitHub's code check on the D2155 build, 17 Nov 26: a code note written bare inside the editor was drawn on screen as
       words. The editor shows its fields and buttons and nothing else — no line of a code note in sight. */
    const edText = screen.getByTestId('oil-entry-l4').textContent ?? ''
    expect(edText, 'no code note drawn in the award editor').not.toMatch(/FIXED LAYOUT|D2155|\/\*/)
    fireEvent.change(screen.getByTestId('oil-edit-amt'), { target: { value: '3' } })
    fireEvent.change(screen.getByTestId('oil-edit-reason'), { target: { value: 'CNY workplan (three days)' } })
    fireEvent.change(screen.getByTestId('oil-edit-given'), { target: { value: 'OC Ops' } })
    fireEvent.click(screen.getByTestId('oil-edit-save'))
    expect(getState().ledger.find(e => e.id === 'l4')).toMatchObject({ amount: 3, reason: 'CNY workplan (three days)', givenBy: 'OC Ops' })
    expect(screen.getByTestId('oil-entry-l4').textContent).toContain('+3')
    expect(screen.getByTestId('oil-entry-l4').textContent).toContain('OC Ops')
    // Re-expressed for D1245 (22 Oct 26 — "on the grid each name keeps only its LVE figure beside it"): the column used
    // to snap to +OIL on the edit; it is LVE alone now and stays so.
    expect(screen.getByTestId('counter-name').textContent).toBe('+LVE')
    fireEvent.click(screen.getByTestId('oil-entry-l4'))
    fireEvent.click(screen.getByTestId('oil-del-l4'))
    expect(screen.getByTestId('oil-del-l4').textContent).toBe('Really delete?')
    /* [LW-ARMS-PAGE-LEAVE-REST]: taken back when the Leave War leaves the screen — the next tap asks again */
    act(() => setLwOnScreen(true))
    act(() => setLwOnScreen(false))                                  // another page in front
    act(() => setLwOnScreen(true))                                   // and back
    expect(screen.getByTestId('oil-del-l4').textContent).toBe('Delete')
    fireEvent.click(screen.getByTestId('oil-del-l4'))
    expect(screen.getByTestId('oil-del-l4').textContent).toBe('Really delete?')
    fireEvent.click(screen.getByTestId('oil-del-l4'))
    expect(getState().ledger.some(e => e.id === 'l4')).toBe(false)
    expect(screen.queryByTestId('oil-entry-l4')).toBeNull()
  })

  it('an award given on the grid with no reason opens the SAME editor as a tracker credit, and takes one there', () => {
    /* one kind of award ([OIL-AWARD-IS-A-GRANT]): the grid's award is a ledger entry, so the tracker's box is its
       editor — the old "+ reason" button for a hand-typed cell went with the cell. The grid never asked a reason, so the
       tracker does not force one to change the amount; given one, it keeps one. */
    setRole('admin')
    act(() => { setDayAward('slammed', '2026-01-10', 0.5) })   // a Saturday, given on the grid
    const id = awardsOnDay('slammed', '2026-01-10')[0]!.id
    openTracker()
    fireEvent.click(screen.getByTestId('oil-range-first'))
    const box = screen.getByTestId(`oil-entry-${id}`)
    expect(box.textContent).toContain('+0.5')
    expect(box.textContent).not.toContain('Auto')
    fireEvent.click(box)
    fireEvent.change(screen.getByTestId('oil-edit-reason'), { target: { value: 'SIM' } })
    fireEvent.click(screen.getByTestId('oil-edit-save'))
    expect(getState().wars[0]!.states.slammed!['2026-01-10']).toMatchObject({ note: 'SIM' })
    expect(screen.getByTestId(`oil-entry-${id}`).textContent).toContain('SIM')
  })
})

describe('crediting OIL (admin)', () => {
  it('a tap on a name picks it; the bar credits a dated, reasoned grant with an optional given-by, and the column shows +OIL', () => {
    setRole('admin')
    openTracker()
    expect(screen.getByTestId('oil-bal-slammed').textContent).toBe('0')
    fireEvent.click(screen.getByTestId('oil-name-slammed'))
    expect(screen.getByTestId('oil-row-slammed').className).toContain(' on')
    expect(screen.getByTestId('oil-credit-who').textContent).toBe('OIL credits · SLAMMED')
    expect(screen.queryByTestId('oil-bar-idle')).toBeNull()
    fireEvent.change(screen.getByTestId('oil-amt'), { target: { value: '1.5' } })
    fireEvent.change(screen.getByTestId('oil-reason'), { target: { value: 'Det recovery' } })
    fireEvent.change(screen.getByTestId('oil-given'), { target: { value: 'CO' } })
    fireEvent.click(screen.getByTestId('oil-credit-save'))
    expect(getState().ledger.at(-1)).toMatchObject({ personId: 'slammed', counter: 'oil', amount: 1.5, reason: 'Det recovery', approvedBy: 'admin', givenBy: 'CO' })
    expect(screen.getByTestId('oil-bal-slammed').textContent).toBe('1.5')
    expect(screen.queryByTestId('oil-credit-panel')).toBeNull()
    expect(screen.getByTestId('oil-bar-idle')).toBeTruthy()
    const box = screen.getByTestId(`oil-entry-${getState().ledger.at(-1)!.id}`)
    expect(box.textContent).toContain('Det recovery')
    expect(box.textContent).toContain('CO')
    expect(box.textContent).toContain('1.5 left')
    // Re-expressed for D1245: the grant no longer turns the column to +OIL — it stays +LVE, and the credit is read
    // above, in the tracker's own balance.
    expect(screen.getByTestId('counter-name').textContent).toBe('+LVE')
  })

  /* THE CREDIT'S DATE IS THE APP'S OWN DATE BOX SINCE STEP TWO OF THE ONE DATE CALENDAR (owner D901, 15 Oct 26): its
     calendar floats on the page, outside the bar — and the tracker's "a tap outside the bar clears it" took every
     press in it for a tap outside, so the month's arrow or a date closed the bar and nothing was picked (found by the
     walk, 15 Oct 26 — C6). A press in the floating calendar is the bar's. */
  it('the credit\'s date is picked on the floating calendar — a press in it keeps the bar, and the credit is saved on that date', () => {
    setRole('admin')
    openTracker()
    fireEvent.click(screen.getByTestId('oil-name-slammed'))
    fireEvent.click(screen.getByTestId('oil-date'))
    const prev = screen.getByTestId('dcal-prev')
    fireEvent.pointerDown(prev); fireEvent.click(prev)
    expect(screen.queryByTestId('oil-credit-panel'), 'the bar stays').not.toBeNull()
    const month = screen.getByTestId('dcal').getAttribute('data-month')!
    const day = screen.getByTestId(`dcal-day-${month}-10`)
    fireEvent.pointerDown(day); fireEvent.click(day)
    expect(screen.queryByTestId('dcal-card'), 'a pick closes the calendar').toBeNull()
    expect(screen.getByTestId('oil-date').getAttribute('data-value')).toBe(`${month}-10`)
    fireEvent.change(screen.getByTestId('oil-amt'), { target: { value: '1' } })
    fireEvent.change(screen.getByTestId('oil-reason'), { target: { value: 'Dated' } })
    fireEvent.click(screen.getByTestId('oil-credit-save'))
    expect(getState().ledger.at(-1)).toMatchObject({ personId: 'slammed', amount: 1, reason: 'Dated', date: `${month}-10` })
  })

  it('a bad grant is refused with the reason, and nothing is written', () => {
    setRole('admin')
    openTracker()
    fireEvent.click(screen.getByTestId('oil-name-slammed'))
    const n = getState().ledger.length
    fireEvent.click(screen.getByTestId('oil-credit-save'))
    expect(screen.getByTestId('oil-credit-err').textContent).toBe('Give a reason')
    expect(getState().ledger).toHaveLength(n)
  })

  it('several names picked make one batch; a tap outside the bar clears it', () => {
    setRole('admin')
    openTracker()
    fireEvent.click(screen.getByTestId('oil-name-ramp'))
    fireEvent.click(screen.getByTestId('oil-name-dusk'))
    expect(screen.getByTestId('oil-credit-who').textContent).toBe('OIL credits · RAMP, DUSK')
    // A second tap on a name un-picks it.
    fireEvent.click(screen.getByTestId('oil-name-dusk'))
    expect(screen.getByTestId('oil-credit-who').textContent).toBe('OIL credits · RAMP')
    fireEvent.click(screen.getByTestId('oil-name-dusk'))
    const n = getState().ledger.length
    fireEvent.change(screen.getByTestId('oil-amt'), { target: { value: '2' } })
    fireEvent.change(screen.getByTestId('oil-reason'), { target: { value: 'Exercise weekend' } })
    fireEvent.click(screen.getByTestId('oil-credit-save'))
    const added = getState().ledger.slice(n)
    expect(added.map(e => [e.personId, e.amount, e.reason])).toEqual([
      ['ramp', 2, 'Exercise weekend'],
      ['dusk', 2, 'Exercise weekend'],
    ])
    expect(screen.queryByTestId('oil-credit-panel')).toBeNull()
    // No Deselect button now: a pointer-down outside the bar (not on a name,
    // not in the bar) cancels the pick and folds the bar away with no save.
    fireEvent.click(screen.getByTestId('oil-name-ramp'))
    expect(screen.queryByTestId('oil-credit-panel')).not.toBeNull()
    /* RE-POINTED (G1-6a — the second Fable check's F5; his D2176's rule — a slide of the list closes nothing, the award
       editor's — carried to the credit bar as the builder's change, the builder's reading, not his words — READING D2176): the fold is heard on the click,
       the let-go, never the press that starts it, so a slide of the list folds nothing; a man picked alone is one box (his
       D3442 reading 7), so the click folds it quietly, as the press did */
    fireEvent.pointerDown(screen.getByTestId('oil-window'))
    expect(screen.queryByTestId('oil-credit-panel'), 'the press alone folds nothing').not.toBeNull()
    fireEvent.click(screen.getByTestId('oil-window'))
    expect(screen.queryByTestId('oil-credit-panel')).toBeNull()
  })

  describe('a drag down the names selects the run under it (the grid\'s own gesture)', () => {
    const origEFP = document.elementFromPoint
    // A committed drag installs a one-shot click swallow that a zero-delay
    // timer removes; drain it, or it eats the next test's first click.
    afterEach(async () => { document.elementFromPoint = origEFP; await new Promise(r => setTimeout(r, 0)) })

    const pointer = (type: 'pointerdown' | 'pointermove' | 'pointerup', target: EventTarget, init: PointerEventInit) =>
      act(() => { target.dispatchEvent(new PointerEvent(type, { bubbles: true, ...init })) })

    it('a mouse drag selects every row between the anchor and where it ended, and the bar names them', () => {
      setRole('admin')
      openTracker()
      const rows = [...screen.getByTestId('oil-list').querySelectorAll('[data-oilrow]')] as HTMLElement[]
      const [a, b, c] = rows
      // jsdom has no layout: the hit-test answers with whichever row the
      // pointer "is over", scripted here.
      let over: HTMLElement = a!
      document.elementFromPoint = () => over
      pointer('pointerdown', screen.getByTestId(`oil-name-${a!.getAttribute('data-oilrow')}`), { pointerType: 'mouse', button: 0, clientX: 10, clientY: 10, pointerId: 1 })
      over = c!
      pointer('pointermove', window, { pointerType: 'mouse', clientX: 10, clientY: 90, pointerId: 1 })
      // The run is painted while the drag is live…
      expect(b!.className).toContain('selrow')
      pointer('pointerup', window, { pointerType: 'mouse', clientX: 10, clientY: 90, pointerId: 1, button: 0 })
      // …and committed on release: three rows picked, the bar up.
      for (const r of [a, b, c]) expect(r!.className).toContain(' on')
      const who = screen.getByTestId('oil-credit-who').textContent!
      expect(who.startsWith('OIL credits · ')).toBe(true)
      expect(who.split(',')).toHaveLength(3)
    })

    it('a finger that holds arms the drag; a quick flick scrolls instead', async () => {
      setRole('admin')
      openTracker()
      /* (a window just opened ignores a finger for half a second — his D4790, 29 Dec 26; ui/opened.ts) */
      await hasStood()
      const rows = [...screen.getByTestId('oil-list').querySelectorAll('[data-oilrow]')] as HTMLElement[]
      document.elementFromPoint = () => rows[2]!
      const name = screen.getByTestId(`oil-name-${rows[0]!.getAttribute('data-oilrow')}`)
      // A flick: moves past the slop before the hold → cedes to the scroll.
      pointer('pointerdown', name, { pointerType: 'touch', button: 0, clientX: 10, clientY: 10, pointerId: 2 })
      pointer('pointermove', window, { pointerType: 'touch', clientX: 10, clientY: 90, pointerId: 2 })
      pointer('pointerup', window, { pointerType: 'touch', clientX: 10, clientY: 90, pointerId: 2, button: 0 })
      expect(screen.queryByTestId('oil-credit-panel')).toBeNull()
      // A hold: 180ms still, then the drag selects the run.
      pointer('pointerdown', name, { pointerType: 'touch', button: 0, clientX: 10, clientY: 10, pointerId: 3 })
      await act(async () => { await new Promise(r => setTimeout(r, 230)) })   // past HOLD (180ms) → armed
      pointer('pointermove', window, { pointerType: 'touch', clientX: 10, clientY: 90, pointerId: 3 })
      pointer('pointerup', window, { pointerType: 'touch', clientX: 10, clientY: 90, pointerId: 3, button: 0 })
      for (const r of rows.slice(0, 3)) expect(r.className).toContain(' on')
      expect(screen.getByTestId('oil-credit-panel')).toBeTruthy()
    })
  })
})

/* This case used to read "an admin's manual OIL on the grid OPENS the
   tracker" — the 2 Sep 26 rule that a hand-typed OIL day jumped to the tracker
   so the reason could be typed there. The owner REVERSED it on 6 Sep 26 from
   his iPhone ("it should never bring me to the oil tracker page"): being
   thrown off the grid mid-pass cost more than the reason was worth, and the
   tracker is one tap away on the OIL button. So this is not a weakened
   assertion but the opposite rule, pinned as tightly.
   Re-expressed for D1245 (22 Oct 26 — "on the grid each name keeps only its LVE figure beside it"): the half that used to
   stay — the column snapping to the balance the leave comes off — went with the picker; the column stays +LVE. */
describe('an admin\'s manual OIL on the grid stays on the grid', () => {
  it('opens no tracker for either role, and the column stays +LVE (D1245)', () => {
    render(<Matrix />)
    // A member's own bid: no tracker.
    fireEvent.click(screen.getByTestId('cell-ramp-2026-02-11'))
    fireEvent.click(screen.getByTestId('bid-OIL'))
    expect(screen.queryByTestId('oil-sheet')).toBeNull()
    act(() => setRole('admin'))
    fireEvent.click(screen.getByTestId('cell-dusk-2026-02-11'))
    fireEvent.click(screen.getByTestId('bid-OIL'))
    expect(screen.queryByTestId('oil-sheet')).toBeNull()
    // The write landed and the sheet closed — the admin is left on the grid,
    // and the column beside the names is still LVE (D1245).
    expect(getState().grid.dusk['2026-02-11']).toBe('OIL')
    expect(screen.queryByTestId('bid-picker')).toBeNull()
    expect(screen.getByTestId('counter-name').textContent).toBe('+LVE')
  })
})

describe('the settings (admin): expiry and the default window', () => {
  it('an expiry retires an old credit — the box says so, the balance drops, the column agrees', () => {
    setRole('admin')
    act(() => { expect(ingestDutyCredit('slammed', '2026-01-03', 'FO', 'FLT')).toBe('written') })
    openTracker()
    expect(screen.getByTestId('oil-bal-slammed').textContent).toBe('1')
    fireEvent.click(screen.getByTestId('oil-settings'))
    fireEvent.click(screen.getByTestId('oil-exp-days'))
    expect(getState().oilPolicy.expiry).toEqual({ n: 90, unit: 'days' })
    fireEvent.change(screen.getByTestId('oil-exp-n'), { target: { value: '30' } })
    fireEvent.blur(screen.getByTestId('oil-exp-n'))
    expect(getState().oilPolicy.expiry).toEqual({ n: 30, unit: 'days' })
    fireEvent.click(screen.getByTestId('oil-settings-done'))
    expect(screen.getByTestId('oil-bal-slammed').textContent).toBe('0')
    // Expired = dead, so it is in the archive like a used-up credit.
    expect(screen.queryByTestId('oil-entry-slammed-auto:0:2026-01-03')).toBeNull()
    expect(screen.getByTestId('oil-arch-slammed').textContent).toBe('1')
    fireEvent.click(screen.getByTestId('oil-archive'))
    const credit = screen.getByTestId('oil-entry-slammed-auto:0:2026-01-03')
    expect(credit.className).toContain('expired')
    expect(screen.getByTestId('oil-status-slammed-auto:0:2026-01-03').textContent).toBe('expired 2 Feb')
    // Forever brings it back.
    fireEvent.click(screen.getByTestId('oil-settings'))
    fireEvent.click(screen.getByTestId('oil-exp-forever'))
    expect(getState().oilPolicy.expiry).toBeNull()
    fireEvent.click(screen.getByTestId('oil-settings-done'))
    expect(screen.getByTestId('oil-bal-slammed').textContent).toBe('1')
  })

  it('the default window follows the policy: from the first entry, or N months back', () => {
    setRole('admin')
    setOilPolicy({ historyMonths: null })
    openTracker()
    expect(screen.getByTestId('oil-range-first').className).toContain(' on')
    fireEvent.click(screen.getByTestId('oil-settings'))
    fireEvent.click(screen.getByTestId('oil-hist-months'))
    fireEvent.change(screen.getByTestId('oil-hist-n'), { target: { value: '3' } })
    fireEvent.blur(screen.getByTestId('oil-hist-n'))
    expect(getState().oilPolicy.historyMonths).toBe(3)
    fireEvent.click(screen.getByTestId('oil-settings-done'))
    expect(screen.getByTestId('oil-range-months').textContent).toBe('Last 3 months')
  })
})

/* THE PERSON WINDOW'S BOXES (M5a — D1203, D1242, B6). These pinned the old figures sheet's admin "Set" (the Cinch sheet,
   2 Sep 26 — "manually input and change LVE BAL … every time a LL or OL is taken it deducts from it"), which moved an
   opening; the window's boxes TYPE the figure from the official leave app (D1479) and leave taken after comes off it. The
   pins re-expressed: who gets a box, the typed figure landing, leave after it coming off, the grid's figure following, the
   weekend and PH rule reading the same draw. The app's today is moved past the seed's grants, which count only from the
   day a figure is typed (the spec §4). */
const typeFig = (id: string, v: string) => {
  const b = screen.getByTestId(id) as HTMLInputElement
  fireEvent.focus(b); fireEvent.change(b, { target: { value: v } }); fireEvent.keyDown(b, { key: 'Enter' })
}
describe('the person window: an admin types LVE and CL', () => {
  beforeEach(() => setMemberTodayForTests('2026-01-02'))
  afterEach(() => setMemberTodayForTests('2000-01-01'))

  it('a member sees no box on another man’s window; an admin types LVE and leave after it comes off', () => {
    setViewer('dusk')
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('person-ramp'))
    expect(screen.getByTestId('pw-LVE').tagName).toBe('SPAN')
    fireEvent.click(screen.getByTestId('pw-close'))
    act(() => setRole('admin'))
    fireEvent.click(screen.getByTestId('person-ramp'))
    expect(screen.getByTestId('pw-LVE').tagName).toBe('INPUT')
    typeFig('pw-LVE', '30')
    expect(leaveFiguresOf('ramp').kinds.LVE.app).toBe(30)
    expect((screen.getByTestId('pw-LVE') as HTMLInputElement).value).toBe('30')
    fireEvent.click(screen.getByTestId('pw-close'))
    // the grid's figure beside his name is his War bal (D1153): a bid after it comes off at once
    expect(screen.getByTestId('bal-ramp').querySelector('.fb')!.textContent).toBe('30')
    act(() => { setCell('ramp', '2026-01-20', 'LL') })
    expect(screen.getByTestId('bal-ramp').querySelector('.fb')!.textContent).toBe('29')
  })

  it('an admin types CL the same way, and only CL comes off it; OIL never takes a box', () => {
    act(() => setRole('admin'))
    render(<Matrix />)
    fireEvent.click(screen.getByTestId('person-ramp'))
    typeFig('pw-CL', '5')
    expect(leaveFiguresOf('ramp').kinds.CL.app).toBe(5)
    expect(getState().balances.ramp!.CL!.amount).toBe(5)
    expect(screen.getByTestId('counter-name').textContent).toBe('+LVE')
    act(() => { setCell('ramp', '2026-01-20', 'CL') })   // a Tuesday
    expect(screen.getByTestId('pw-CL-war').textContent).toBe('4')
    act(() => { setCell('ramp', '2026-01-21', 'LL') })   // annual, not CL
    expect(screen.getByTestId('pw-CL-war').textContent).toBe('4')
    // OIL is read only — its "0 ›" opens the tracker; no box (D1209)
    expect(screen.queryByTestId('pw-OIL')).toBeNull()
    expect(screen.getByTestId('pw-oil').tagName).toBe('BUTTON')
  })

  // The weekend/PH rule (charge.ts, 3 Sep 26) and the typed figure read the SAME draw. A PH marked AFTER the leave
  // excuses that day at once.
  it('a typed figure, with a weekend and a PH inside the leave', () => {
    act(() => setRole('admin'))
    render(<Matrix />)
    // Fri 23 Jan → Tue 27 Jan: five cells, Sat/Sun inside them — three working days
    act(() => { for (const d of ['2026-01-23', '2026-01-24', '2026-01-25', '2026-01-26', '2026-01-27']) setCell('ramp', d, 'LL') })
    fireEvent.click(screen.getByTestId('person-ramp'))
    typeFig('pw-LVE', '30')
    fireEvent.click(screen.getByTestId('pw-close'))
    expect(screen.getByTestId('bal-ramp').querySelector('.fb')!.textContent).toBe('27')
    // The admin now types PH on the Monday: one day fewer is charged.
    act(() => { setDayEvent('2026-01-26', 0, 'PH') })
    expect(screen.getByTestId('bal-ramp').querySelector('.fb')!.textContent).toBe('28')
    // …and takes it off again — the figure follows, nothing was stored.
    act(() => { setDayEvent('2026-01-26', 0, '') })
    expect(screen.getByTestId('bal-ramp').querySelector('.fb')!.textContent).toBe('27')
  })
})

/* THE TWO FINAL CODE READS of [OIL-AWARD-IS-A-GRANT] (29 Sep 26) — the tracker's two findings */
describe('the tracker after the final reads', () => {
  it('a correction keeps its "given by" when it is edited (Astra OA-002)', () => {
    setRole('admin')
    expect(grantTo(['slammed'], 'oil', -0.5, '2026-01-13', 'Double entry', 'OC Ops')).toBeNull()
    const id = getState().ledger.at(-1)!.id
    openTracker()
    fireEvent.click(screen.getByTestId('oil-range-first'))
    fireEvent.click(screen.getByTestId(`oil-entry-${id}`))
    fireEvent.change(screen.getByTestId('oil-edit-reason'), { target: { value: 'Double entry, fixed' } })
    fireEvent.click(screen.getByTestId('oil-edit-save'))
    expect(getState().ledger.find(e => e.id === id)).toMatchObject({ reason: 'Double entry, fixed', givenBy: 'OC Ops' })
  })

  it('an award with no reason says so — and to an admin, that a tap adds one (Fable F1)', () => {
    setRole('admin')
    act(() => { setDayAward('slammed', '2026-01-13', 1) })
    const id = awardsOnDay('slammed', '2026-01-13')[0]!.id
    openTracker()
    fireEvent.click(screen.getByTestId('oil-range-first'))
    expect(screen.getByTestId(`oil-noreason-${id}`).textContent).toBe('no reason — tap to add one')
  })

  it('…and to a member, only that none was given', () => {
    setRole('admin')
    act(() => { setDayAward('slammed', '2026-01-13', 1) })
    const id = awardsOnDay('slammed', '2026-01-13')[0]!.id
    setRole('member')
    openTracker()
    fireEvent.click(screen.getByTestId('oil-range-first'))
    expect(screen.getByTestId(`oil-noreason-${id}`).textContent).toBe('no reason given')
  })
})

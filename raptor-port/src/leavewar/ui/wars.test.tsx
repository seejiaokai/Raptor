import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { getState, initStore, selectWar, setRole } from '../state/store'
import { memoryBackend } from '../state/storage'
import { Topbar } from './Chrome'
import { Matrix } from './Matrix'

/* "+ New period" is a line of the period list since D1244 (its first since D2890) — no "+ New" button on the row: choosing it opens the
   new-period window. */
const chooseNewPeriod = () => fireEvent.change(screen.getByTestId('war-picker'), { target: { value: '\u0000new' } })

beforeEach(() => {
  initStore(memoryBackend())
})


/** Drive the range calendar to a span, the way an admin does: walk to the
 *  month, tap the start, walk again if the end is in another month, tap the
 *  end. Walking rather than jumping is the point — it is the interaction
 *  being tested, not a shortcut around it. */
function pickSpan(testid: string, from: string, to: string) {
  const goTo = (yyyymm: string) => {
    for (let i = 0; i < 72; i++) {
      /* the month shown, "yyyy-mm" (the app's one date calendar since step two — D901) */
      const at = screen.getByTestId(testid).getAttribute('data-month')!
      if (at === yyyymm) return
      fireEvent.click(screen.getByTestId(at < yyyymm ? `${testid}-next` : `${testid}-prev`))
    }
    throw new Error(`never reached ${yyyymm}`)
  }
  goTo(from.slice(0, 7))
  fireEvent.click(screen.getByTestId(`${testid}-day-${from}`))
  goTo(to.slice(0, 7))
  fireEvent.click(screen.getByTestId(`${testid}-day-${to}`))
}

describe('switching leave war', () => {
  it('lists every war, with the current one selected', () => {
    render(<Topbar />)
    const picker = screen.getByTestId('war-picker') as HTMLSelectElement
    expect([...picker.options].map(o => o.textContent)).toEqual(['JAN - DEC 26', 'JAN - DEC 27'])
    expect(picker.value).toBe(getState().wars[0].period.id)
  })

  it('switches the war on screen', () => {
    render(<Topbar />)
    fireEvent.change(screen.getByTestId('war-picker'), {
      target: { value: getState().wars[1].period.id },
    })
    expect(getState().period.name).toBe('JAN - DEC 27')
  })

  // The matrix has to follow. It reads `period`, `grid` and `states` from the
  // store, which the store republishes for whichever war is current — so
  // this is really a test that the republication happens.
  it('repaints the grid when the war changes', () => {
    render(<Matrix />)
    expect(screen.getByTestId('cell-ramp-2026-01-01').textContent).toBe('OL')
    act(() => selectWar(getState().wars[1].period.id))
    expect(screen.queryByTestId('cell-ramp-2026-01-01')).toBeNull()
    expect(screen.getByTestId('cell-reset-2027-04-13').textContent).toBe('LL')
  })

  // A balance is the same figure whichever war is being looked at, because
  // entitlements are continuous and wars are only windows onto them.
  /* the balance (the box's top line, his War bal) counts every war, so it does not move; since M5a the line under it is
     his LL and OL days in the period on view (the build spec §1.4), which does — RESET's four are in 2027 */
  it('leaves a balance unchanged when the war changes', () => {
    render(<Matrix />)
    const fb = () => screen.getByTestId('bal-reset').querySelector('.fb')!.textContent
    const before = fb()
    act(() => selectWar(getState().wars[1].period.id))
    expect(fb()).toBe(before)
    expect(screen.getByTestId('bal-reset').querySelector('.fu')?.textContent).toBe('4')
  })

  // RESET opens at 2 annual and has four days pending in Apr–Jun, so his
  // annual balance is −2 — and it reads −2 from the Jan–Mar screen, where
  // none of that leave is visible. That is the whole point. Read off `.fb`,
  // not the cell's whole textContent (6 Sep 26): the two-line box now stacks
  // the days-taken line under the balance in the same cell, so the raw
  // textContent would read the two numbers run together.
  it('counts leave from a war that is not on screen', () => {
    render(<Matrix />)
    const fb = screen.getByTestId('bal-reset').querySelector('.fb')!
    expect(fb.textContent).toBe('−2')                 // its true minus, as every surface writes it (walker D's FAIL 5)
    expect(fb.classList.contains('neg')).toBe(true)
  })
})

describe('creating a leave war', () => {
  it('offers no create control to a member', () => {
    render(<Topbar />)
    expect(screen.queryByTestId('war-new')).toBeNull()
  })

  it('offers one to an admin', () => {
    setRole('admin')
    render(<Topbar />)
    expect(screen.getByTestId('war-new')).toBeTruthy()
  })

  it('creates a war over the span given, and lists it', () => {
    setRole('admin')
    render(<Topbar />)
    chooseNewPeriod()
    fireEvent.change(screen.getByTestId('war-name'), { target: { value: 'JUL 28' } })
    pickSpan('war', '2028-07-01', '2028-07-31')
    fireEvent.click(screen.getByTestId('war-create'))

    expect(getState().wars.some(w => w.period.name === 'JUL 28')).toBe(true)
    const picker = screen.getByTestId('war-picker') as HTMLSelectElement
    expect([...picker.options].map(o => o.textContent)).toContain('JUL 28')
  })

  it('closes the sheet once the war is made', () => {
    setRole('admin')
    render(<Topbar />)
    chooseNewPeriod()
    fireEvent.change(screen.getByTestId('war-name'), { target: { value: 'JUL 28' } })
    pickSpan('war', '2028-07-01', '2028-07-31')
    fireEvent.click(screen.getByTestId('war-create'))
    expect(screen.queryByTestId('war-sheet')).toBeNull()
  })

  /* [LW-WAR-AUTONAME] (his D2158): the Name fills itself from the dates, in the periods' own form, and follows them; a name
     he types is kept; a box he empties follows again at the dates' next change. */
  describe('the name fills itself from the dates (D2158)', () => {
    const nameBox = () => screen.getByTestId('war-name') as HTMLInputElement
    it('is empty, with its grey hint, until the dates are picked; then reads the months and the year', () => {
      setRole('admin')
      render(<Topbar />)
      chooseNewPeriod()
      expect(nameBox().value).toBe('')
      pickSpan('war', '2028-01-01', '2028-03-31')
      expect(nameBox().value).toBe('JAN - MAR 28')
    })
    it('follows the dates whenever they change, and is the name the war is created with', () => {
      setRole('admin')
      render(<Topbar />)
      chooseNewPeriod()
      pickSpan('war', '2028-01-01', '2028-03-31')
      pickSpan('war', '2028-07-15', '2028-07-20')
      expect(nameBox().value).toBe('JUL 28')
      pickSpan('war', '2028-12-01', '2029-02-28')
      expect(nameBox().value).toBe('DEC 28 - FEB 29')
      fireEvent.click(screen.getByTestId('war-create'))
      expect(getState().wars.some(w => w.period.name === 'DEC 28 - FEB 29' && w.period.start === '2028-12-01')).toBe(true)
    })
    it('keeps a name he typed when the dates change afterwards', () => {
      setRole('admin')
      render(<Topbar />)
      chooseNewPeriod()
      pickSpan('war', '2028-01-01', '2028-03-31')
      fireEvent.change(nameBox(), { target: { value: 'Q1 trial' } })
      pickSpan('war', '2028-04-01', '2028-06-30')
      expect(nameBox().value).toBe('Q1 trial')
    })
    it('a box he empties stays empty as he clears it, and follows the dates again at their next change', () => {
      setRole('admin')
      render(<Topbar />)
      chooseNewPeriod()
      pickSpan('war', '2028-01-01', '2028-03-31')
      fireEvent.change(nameBox(), { target: { value: 'Q1 trial' } })
      fireEvent.change(nameBox(), { target: { value: '' } })
      expect(nameBox().value).toBe('')
      expect((screen.getByTestId('war-create') as HTMLButtonElement).disabled).toBe(true)
      pickSpan('war', '2028-04-01', '2028-06-30')
      expect(nameBox().value).toBe('APR - JUN 28')
    })
  })

  // Refusing has to SAY why, or the button reads as broken.
  it('refuses dates that clash with a war that exists, and keeps the sheet open', () => {
    setRole('admin')
    render(<Topbar />)
    chooseNewPeriod()
    fireEvent.change(screen.getByTestId('war-name'), { target: { value: 'CLASH' } })
    pickSpan('war', '2026-03-15', '2026-05-15')
    fireEvent.click(screen.getByTestId('war-create'))

    expect(screen.getByTestId('war-sheet')).toBeTruthy()
    expect(getState().wars.every(w => w.period.name !== 'CLASH')).toBe(true)
  })

  // Naming the war is the whole message. The owner typed Apr–Aug 27, was told
  // only "those dates overlap", and reported it as a bug — reasonably, since
  // the dates plainly did not touch 2026 and nothing on screen mentioned the
  // 2027 war that already existed. The clash is with JAN - DEC 27, and the
  // sentence has to say so and say over what dates.
  it('names the war it clashed with, and the span that war covers', () => {
    setRole('admin')
    render(<Topbar />)
    chooseNewPeriod()
    fireEvent.change(screen.getByTestId('war-name'), { target: { value: 'JUL - SEP 27' } })
    pickSpan('war', '2027-04-30', '2027-08-31')
    fireEvent.click(screen.getByTestId('war-create'))

    const said = screen.getByTestId('war-problem').textContent!
    expect(said).toContain('JAN - DEC 27')
    expect(said).toContain('1 Jan 27 – 31 Dec 27')
    expect(said).toContain('30 Apr 27 – 31 Aug 27')
    // And it must be the war actually hit, not simply the first in the list.
    expect(said).not.toContain('JAN - DEC 26')
  })

  // A backwards range is no longer REACHABLE from this sheet, and that is the
  // improvement rather than a gap. With two date fields an admin could type
  // an end before a start and had to be told off for it; the calendar treats
  // an earlier second tap as "I meant to start there" and restarts, which is
  // what someone reaching back actually means. The store's `backwards`
  // refusal stays and is still tested there — it guards every other caller.
  it('cannot be driven into a backwards range at all', () => {
    setRole('admin')
    render(<Topbar />)
    chooseNewPeriod()
    fireEvent.change(screen.getByTestId('war-name'), { target: { value: 'BACK' } })
    pickSpan('war', '2028-07-31', '2028-07-01')
    expect(screen.getByTestId('war-selection').textContent).toBe('1 Jul 28')
    fireEvent.click(screen.getByTestId('war-create'))
    expect(screen.queryByTestId('war-problem')).toBeNull()
    expect(getState().wars.some(w => w.period.name === 'BACK')).toBe(true)
  })

  it('cannot be created until it has a name and both dates', () => {
    setRole('admin')
    render(<Topbar />)
    chooseNewPeriod()
    expect(screen.getByTestId('war-create').hasAttribute('disabled')).toBe(true)
    fireEvent.change(screen.getByTestId('war-name'), { target: { value: 'JUL 28' } })
    expect(screen.getByTestId('war-create').hasAttribute('disabled')).toBe(true)
    pickSpan('war', '2028-07-01', '2028-07-31')
    expect(screen.getByTestId('war-create').hasAttribute('disabled')).toBe(false)
  })

  // Creating a war now SWITCHES to it and lands on its first day (owner,
  // 2 Sep 26 — "when I create a new period it should snap me to the earliest
  // date I created, and the period button will show the newly created
  // period"). This reverses the old "a new war doesn't take the screen" rule:
  // the owner's flow is create-then-work-in-it.
  it('switches to the new war and snaps to its first date', () => {
    setRole('admin')
    render(<Topbar />)
    const before = getState().currentId
    chooseNewPeriod()
    fireEvent.change(screen.getByTestId('war-name'), { target: { value: 'JUL 28' } })
    pickSpan('war', '2028-07-01', '2028-07-31')
    fireEvent.click(screen.getByTestId('war-create'))
    const made = getState().wars.find(w => w.period.name === 'JUL 28')!
    expect(getState().currentId).not.toBe(before)
    expect(getState().currentId).toBe(made.period.id)
    // The Period button reads the new war, and the grid is asked to jump to
    // its opening day.
    expect(getState().period.name).toBe('JUL 28')
    expect(getState().focusDate).toBe('2028-07-01')
  })
})

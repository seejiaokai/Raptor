/* [PO-NEED-OUTCOME] — A POSTING ALWAYS HAS ONE CHOICE PICKED (his D3164, 3 Dec 26, replacing D303).

   "Every Post out sheet always has one lit — it opens on Overseas Sqn, and tapping the lit one does not switch it off."
   The chips are one part shared by every posting sheet (the one-day sheet, the drag window, an existing posting's sheet —
   OutcomeChips.tsx), so the rule is pinned here once on the part; the writer's refusal of a posting with none is pinned in
   leavewar/postout-outcomes.test.ts. */
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { PostOutcome } from '../engine'
import { OutcomeChips } from './OutcomeChips'

describe('the posting choices never end with none lit (D3164)', () => {
  it('tapping the lit choice does nothing — it stays lit and nothing is sent', () => {
    const onChange = vi.fn<(o: PostOutcome) => void>()
    render(<OutcomeChips value="overseas" onChange={onChange} testid="po" />)
    const lit = screen.getByTestId('po-overseas')
    expect(lit.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(lit)
    expect(onChange).not.toHaveBeenCalled()
  })
  it('tapping another choice picks it — never "none"', () => {
    const onChange = vi.fn<(o: PostOutcome) => void>()
    render(<OutcomeChips value="overseas" onChange={onChange} testid="po" />)
    fireEvent.click(screen.getByTestId('po-sans'))
    fireEvent.click(screen.getByTestId('po-delete'))
    expect(onChange.mock.calls.map(c => c[0])).toEqual(['sans', 'delete'])
  })
  it('a lit SANS or Delete tapped again stays lit too', () => {
    for (const v of ['sans', 'delete'] as const) {
      const onChange = vi.fn<(o: PostOutcome) => void>()
      const { unmount } = render(<OutcomeChips value={v} onChange={onChange} testid="po" />)
      fireEvent.click(screen.getByTestId(`po-${v}`))
      expect(onChange, v).not.toHaveBeenCalled()
      unmount()
    }
  })
})
